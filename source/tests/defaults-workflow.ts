import type { Page } from "@playwright/test";
import { Buffer } from "node:buffer";
import { expect } from "./browser";
import { fourLayerFixture } from "./four-layer-fixture";
import { storageKey } from "../src/ui/persistence";
import { readFile } from "node:fs/promises";
import { parseMidi } from "midi-file";

export async function checkDefaults(page: Page): Promise<void> {
  await page.goto("/");
  const checkPair = async () => {
    await expect(page.locator(".layer-ring")).toHaveCount(2);
    await expect(page.getByLabel("Time signature numerator", { exact: true })).toHaveValue("5");
    await expect(page.getByLabel("Time signature denominator", { exact: true })).toHaveValue("4");
    await expect(page.locator(".meter-badge")).toHaveText("5 / 4");
    await expect(page.locator(".global-beat-segment")).toHaveCount(5);
    await expect(page.locator(".spoke")).toHaveCount(20);
    await expect(page.locator(".grid-cell")).toHaveCount(40);
    await expect(page.getByLabel("Steps", { exact: true })).toHaveValue("20");
    for (const hits of [5, 4]) {
      await page.getByRole("button", { name: `Select Melodic ${hits}`, exact: true }).click();
      await expect(page.getByLabel("Layer type", { exact: true })).toHaveValue("melodic");
      await expect(page.getByLabel("Hits", { exact: true })).toHaveValue(String(hits));
    }
  };
  await checkPair();
  const old = fourLayerFixture();
  await page.getByLabel("Import JSON", { exact: true }).setInputFiles({
    name: "historical.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(old)),
  });
  await expect(page.locator(".layer-ring")).toHaveCount(4);
  await expect(page.getByLabel("Time signature numerator", { exact: true })).toHaveValue("4");
  await expect.poll(() => page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), storageKey)).toEqual(old);
  await page.reload();
  await expect(page.locator(".layer-ring")).toHaveCount(4);
  expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), storageKey)).toEqual(old);
  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: "Reset defaults", exact: true }).click();
  await checkPair();
  await page.locator("summary").click();
  await page.getByRole("button", { name: "Fit cycles · 1 bars", exact: true }).click();
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "↓ Export MIDI", exact: true }).click();
  const midi = parseMidi(await readFile((await (await pending).path())!));
  expect(midi.tracks[0]).toContainEqual(expect.objectContaining({ type: "timeSignature", numerator: 5, denominator: 4 }));
  expect(midi.tracks.slice(1).map((track) => track.filter((event) => event.type === "noteOn").length)).toEqual([5, 4]);
  for (const track of midi.tracks) expect(track.reduce((ticks, event) => ticks + event.deltaTime, 0)).toBe(2400);
  await page.reload();
  await checkPair();
}
