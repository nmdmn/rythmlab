import { expect, test } from "./browser";
import { Buffer } from "node:buffer";
import { readFile } from "node:fs/promises";
import { parseMidi } from "midi-file";
import { addLayer, resize, validateProject } from "../src/domain/model";
import { fourLayerFixture, openFourLayerFixture } from "./four-layer-fixture";
import { storageKey } from "../src/ui/persistence";
import { eventGenerator } from "../src/domain/timeline";
import { checkSequenceReset } from "./sequence-reset";
import { checkDefaults } from "./defaults-workflow";
import { checkLayerCycles } from "./layer-cycles-workflow";
import { checkTimelineGrid } from "./timeline-grid-workflow";
import { checkWheel } from "./wheel-workflow";
import { checkMeterInputs } from "./meter-workflow";

test("numerator/denominator inputs, 400 meter setups, exact MIDI and v3 migration", async ({ page }) => {
  test.setTimeout(120_000);
  await checkMeterInputs(page);
});

test("global outer ring covers all meters/subdivisions and independent inner layers", async ({ page }) => {
  test.setTimeout(60_000);
  await checkWheel(page);
});

test("repeated 7/3 and 28/7 rows align, link edits and follow absolute playback", async ({ page }) => {
  await checkTimelineGrid(page);
});

test("7/16 layer cycles inside 7/4, local Steps, migration and decoded drum MIDI", async ({ page }) => {
  await checkLayerCycles(page);
});

test("fresh and factory defaults use only the 5:4 pair; saved four-layer projects stay intact", async ({ page }) => {
  await checkDefaults(page);
});

test("one wheel, synchronized local overrides and independent layer Steps", async ({ page, baseURL }) => {
  const external: string[] = [];
  const origin = new URL(baseURL!).origin;
  page.on("request", (request) => { if (!request.url().startsWith(`${origin}/`) && !request.url().startsWith("data:")) external.push(request.url()); });
  await openFourLayerFixture(page);
  await expect(page.getByRole("heading", { name: "Euclidean Rhythm Lab01" })).toBeVisible();
  await expect(page.locator("svg.shared-wheel")).toHaveCount(1);
  await expect(page.locator(".layer-ring")).toHaveCount(4);
  await expect(page.locator(".spoke")).toHaveCount(16);
  await expect(page.locator(".grid-cell")).toHaveCount(64);
  await page.locator(".marker").first().click();
  await expect(page.locator(".grid-cell").first()).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(".grid-cell").first()).toHaveClass(/manual/);
  await page.locator(".grid-cell").first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".grid-cell").nth(1)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator(".marker").nth(1)).toHaveAttribute("aria-pressed", "true");
  await page.getByLabel("Steps", { exact: true }).fill("7");
  await page.getByLabel("Steps", { exact: true }).press("Tab");
  await expect(page.locator(".spoke")).toHaveCount(16);
  await expect(page.locator(".grid-cell")).toHaveCount(64);
  await expect(page.locator("input[aria-label='Steps']")).toHaveCount(1);
  await expect(page.locator(".center-step")).toHaveText("1 / 16");
  const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), storageKey);
  const generate = eventGenerator(validateProject(saved));
  const firstId = saved.layers[0].id;
  expect(generate(0).some((event) => event.layerId === firstId)).toBe(false);
  expect(generate(1).some((event) => event.layerId === firstId)).toBe(true);
  await page.locator("summary").click();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "↓ Export MIDI", exact: true }).click();
  const midi = parseMidi(await readFile((await (await downloadPromise).path())!));
  let tick = 0;
  const firstTrack = midi.tracks[1]!.map((event) => ({ ...event, tick: tick += event.deltaTime }));
  expect(firstTrack.filter((event) => event.type === "noteOn").slice(0, 1).map((event) => event.tick)).toEqual([120]);
  expect(external).toEqual([]);
});

test("layer add/duplicate/remove, stop-on-edit, mode, mute/solo and MIDI downloads", async ({ page }) => {
  await openFourLayerFixture(page);
  await page.getByRole("button", { name: "+ Add layer", exact: true }).click();
  await expect(page.locator(".layer-ring")).toHaveCount(5);
  await page.getByLabel("Layer name", { exact: true }).fill("Lead");
  await page.getByLabel("Layer name", { exact: true }).press("Tab");
  await page.getByRole("button", { name: "Duplicate layer", exact: true }).click();
  await expect(page.locator(".layer-ring")).toHaveCount(6);
  await page.locator("summary").click();
  await page.getByRole("button", { name: "↓ Export MIDI", exact: true }).click();
  await expect(page.locator("#notice")).toContainText("Duplicate MIDI mapping");
  await page.getByRole("button", { name: "Mute", exact: true }).click();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "↓ Export MIDI", exact: true }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/\.mid$/);
  const midi = parseMidi(await readFile((await download.path())!));
  expect(midi.header.numTracks).toBe(6);
  await page.getByRole("button", { name: "Remove layer", exact: true }).click();
  await expect(page.locator(".layer-ring")).toHaveCount(5);
  await page.getByRole("button", { name: "Solo", exact: true }).click();
  await expect(page.locator("#cycle-stats")).toContainText("1/5 active");
  await page.getByLabel("Preview mode", { exact: true }).selectOption("Phrygian");
  await page.getByRole("button", { name: "▶ Play", exact: true }).click();
  await expect(page.locator("#transport-status")).toContainText("Playing");
  await page.getByLabel("Steps", { exact: true }).fill("7");
  await page.getByLabel("Steps", { exact: true }).press("Tab");
  await expect(page.locator("#notice")).toContainText("stopped and reset");
  await expect(page.locator(".center-step")).toHaveText("1 / 16");
  const jsonDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export JSON", exact: true }).click();
  const exported = JSON.parse(await readFile((await (await jsonDownload).path())!, "utf8"));
  expect(exported.version).toBe(4); expect(exported).not.toHaveProperty("steps");
  expect(exported.layers[0].steps).toBe(7);
  expect(exported.layers.at(-1).steps).toBe(16);
  await page.reload();
  await expect(page.getByLabel("Steps", { exact: true })).toHaveValue("7");
  await page.getByRole("button", { name: "Select Lead", exact: true }).click();
  await expect(page.getByLabel("Steps", { exact: true })).toHaveValue("16");
});

test("validated import, failed import preservation, reset confirmation and corrupted storage", async ({ page }) => {
  await openFourLayerFixture(page);
  const file = (text: string) => ({ name: "project.json", mimeType: "application/json", buffer: Buffer.from(text) });
  const p = resize(fourLayerFixture(), 7);
  await page.getByLabel("Import JSON", { exact: true }).setInputFiles(file(JSON.stringify(p)));
  await expect(page.getByLabel("Steps", { exact: true })).toHaveValue("7");
  for (const text of ["{", JSON.stringify({ ...p, version: 1 }), JSON.stringify({ ...p, layers: [{ ...p.layers[0], steps: 0 }] }), " ".repeat(1024 * 1024 + 1)]) {
    await page.getByLabel("Import JSON", { exact: true }).setInputFiles(file(text));
    await expect(page.locator("#notice")).toHaveClass(/error/);
    await expect(page.getByLabel("Steps", { exact: true })).toHaveValue("7");
  }
  page.once("dialog", (dialog) => dialog.dismiss());
  await page.getByRole("button", { name: "Reset defaults", exact: true }).click();
  await expect(page.getByLabel("Steps", { exact: true })).toHaveValue("7");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Reset defaults", exact: true }).click();
  await expect(page.getByLabel("Steps", { exact: true })).toHaveValue("20");
  await expect(page.locator(".layer-ring")).toHaveCount(2);
  await page.evaluate((key) => localStorage.setItem(key, "{bad"), storageKey);
  await page.reload();
  await expect(page.locator("#notice")).toContainText("safe defaults");
});

test("64 steps / 32 layers retain every ring and support zoom and 768px layout", async ({ page }) => {
  let project = fourLayerFixture();
  while (project.layers.length < 32) project = addLayer(project);
  project = validateProject({ ...project, layers: project.layers.map((l, i) => ({ ...l, steps: 64, note: i, channel: 1 })) });
  await page.goto("/");
  await page.getByLabel("Import JSON", { exact: true }).setInputFiles({ name: "max.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(project)) });
  await expect(page.locator(".layer-ring")).toHaveCount(32);
  await expect(page.locator(".grid-cell")).toHaveCount(2048);
  await expect(page.locator(".spoke")).toHaveCount(16);
  await page.getByLabel("Inspection zoom", { exact: true }).evaluate((input: HTMLInputElement) => { input.value = "5"; input.dispatchEvent(new Event("input", { bubbles: true })); });
  await expect(page.locator("#wheel")).toHaveAttribute("style", /500%/);
  await expect(page.locator("#overview")).toBeVisible();
  await page.getByRole("button", { name: "Full wheel", exact: true }).click();
  await expect(page.locator("#wheel")).toHaveAttribute("style", /100%/);
  await page.setViewportSize({ width: 768, height: 1000 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await expect(page.getByRole("button", { name: "+ Add layer", exact: true })).toBeDisabled();
});

test("rapid transport, no control rebuild on ticks, and hidden-tab stop", async ({ page }) => {
  await openFourLayerFixture(page);
  await page.getByLabel("BPM", { exact: true }).fill("300");
  await page.getByLabel("BPM", { exact: true }).press("Tab");
  await page.getByLabel("Subdivision", { exact: true }).selectOption("8");
  await page.locator("#global-controls").evaluate((node) => { (window as unknown as { controls: Element }).controls = node.firstElementChild!; });
  for (let i = 0; i < 10; i++) {
    await page.getByRole("button", { name: "▶ Play", exact: true }).click();
    await page.getByRole("button", { name: "■ Stop", exact: true }).click();
  }
  await page.getByRole("button", { name: "▶ Play", exact: true }).click();
  await expect(page.locator("#transport-status")).toContainText("Playing");
  await expect.poll(async () => page.locator(".center-step").textContent()).not.toBe("1 / 32");
  expect(await page.locator("#global-controls").evaluate((node) => (window as unknown as { controls: Element }).controls === node.firstElementChild)).toBe(true);
  await page.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, value: true }); document.dispatchEvent(new Event("visibilitychange")); });
  await expect(page.locator("#transport-status")).toContainText("tab is hidden");
  await expect(page.locator(".center-step")).toHaveText("1 / 32");
});

test("zero layers retain bar spokes and safe export error; reset overrides restores generated pattern", async ({ page }) => {
  await openFourLayerFixture(page);
  await page.locator(".marker").first().click();
  await page.getByRole("button", { name: "Reset overrides", exact: true }).click();
  await expect(page.locator(".grid-cell").first()).toHaveAttribute("aria-pressed", "true");
  for (let i = 0; i < 4; i++) await page.getByRole("button", { name: "Remove layer", exact: true }).click();
  await expect(page.locator(".layer-ring")).toHaveCount(0);
  await expect(page.locator(".spoke")).toHaveCount(16);
  await expect(page.getByRole("button", { name: "+ Add the first layer", exact: true })).toBeVisible();
  await page.locator("summary").click();
  await page.getByRole("button", { name: "↓ Export MIDI", exact: true }).click();
  await expect(page.locator("#notice")).toContainText("No active layers");
});

test("confirmed sequence reset removes every layer and restores 120 BPM / sixteenths", async ({ page }) => {
  await checkSequenceReset(page);
});
