import { expect, test } from "./browser";
import { checkDrumWorkflow } from "./drum-workflow";
import { Buffer } from "node:buffer";
import { resize } from "../src/domain/model";
import { fourLayerFixture } from "./four-layer-fixture";
import { storageKey } from "../src/ui/persistence";

test("drum selectors persist exact mapped parts and download one combined track", async ({ page }) => {
  await checkDrumWorkflow(page);
});

test("bad drum imports preserve current state; older v2 projects stay melodic", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Steps", { exact: true }).fill("7");
  await page.getByLabel("Steps", { exact: true }).press("Tab");
  const before = await page.evaluate((key) => localStorage.getItem(key), storageKey);
  const project = fourLayerFixture();
  const file = (text: string) => ({ name: "project.json", mimeType: "application/json", buffer: Buffer.from(text) });
  for (const patch of [{ kind: "unknown" }, { kind: "drum", drumPart: "choke" }, { kind: "drum", drumPart: null },
    { kind: "drum", drumPart: undefined }]) {
    await page.getByLabel("Import JSON", { exact: true }).setInputFiles(file(JSON.stringify({ ...project, layers: [{ ...project.layers[0], ...patch }] })));
    await expect(page.locator("#notice")).toHaveClass(/error/);
    await expect(page.getByLabel("Steps", { exact: true })).toHaveValue("7");
    expect(await page.evaluate((key) => localStorage.getItem(key), storageKey)).toBe(before);
  }
  const legacy = JSON.parse(JSON.stringify(resize(project, 7)));
  for (const layer of legacy.layers) { delete layer.kind; delete layer.drumPart; }
  await page.getByLabel("Import JSON", { exact: true }).setInputFiles(file(JSON.stringify(legacy)));
  await expect(page.locator("#notice")).toContainText("Project imported");
  await page.getByRole("button", { name: "Select Kick", exact: true }).click();
  await expect(page.getByLabel("Layer type", { exact: true })).toHaveValue("melodic");
  await expect(page.getByLabel("Drum part", { exact: true })).toHaveCount(0);
  await expect(page.getByLabel("MIDI note", { exact: true })).toHaveValue("36");
  await expect(page.getByLabel("MIDI channel", { exact: true })).toHaveValue("10");
  const saved = JSON.parse((await page.evaluate((key) => localStorage.getItem(key), storageKey))!);
  expect(saved.layers.every((layer: { kind: string }) => layer.kind === "melodic")).toBe(true);
});
