import { test, expect } from "./browser";
import { readFile } from "node:fs/promises";
import { Buffer } from "node:buffer";
import { parseMidi } from "midi-file";
import { barSteps, defaults, validateProject } from "../src/domain/model";
import { finiteEvents } from "../src/domain/timeline";
import { storageKey } from "../src/ui/persistence";
import { checkDrumWorkflow } from "./drum-workflow";
import { checkSequenceReset } from "./sequence-reset";
import { checkDefaults } from "./defaults-workflow";
import { checkLayerCycles } from "./layer-cycles-workflow";
import { checkTimelineGrid } from "./timeline-grid-workflow";
import { checkWheel } from "./wheel-workflow";
import { checkMeterInputs } from "./meter-workflow";

test("production meter input matrix, fractional bars, persistence and exact MIDI", async ({ page }) => {
  test.setTimeout(120_000);
  await checkMeterInputs(page);
});

test("production outer global ring matrix, local phases and boundary setups", async ({ page }) => {
  test.setTimeout(60_000);
  await checkWheel(page);
});

test("production repeated timeline comparison, linked edits and absolute playback", async ({ page }) => {
  await checkTimelineGrid(page);
});

test("production independent 7/16 cycles inside 7/4 and v2 migration", async ({ page }) => {
  await checkLayerCycles(page);
});

test("production fresh/factory defaults and historical project preservation", async ({ page }) => {
  await checkDefaults(page);
});

test("production workflow uses built local assets and exports exactly the shared timeline", async ({ page }) => {
  const external: string[] = [], errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/*", (route) => {
    if (route.request().url().startsWith("http://127.0.0.1:4173/")) void route.continue();
    else { external.push(route.request().url()); void route.abort(); }
  });
  await page.goto("/");
  await expect(page.locator("svg.shared-wheel")).toHaveCount(1);
  expect(await page.locator("script[src]").getAttribute("src")).toMatch(/^\/assets\/.+\.js$/);
  await page.getByLabel("Steps", { exact: true }).fill("7");
  await page.getByLabel("Steps", { exact: true }).press("Tab");
  await page.getByLabel("BPM", { exact: true }).fill("123");
  await page.getByLabel("BPM", { exact: true }).press("Tab");
  await page.getByLabel("Subdivision", { exact: true }).selectOption("6");
  await page.locator(".grid-cell").nth(1).click();
  await page.locator("summary").click();
  await page.getByRole("button", { name: /Fit cycle/ }).click();
  const project = validateProject(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), storageKey));
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "↓ Export MIDI", exact: true }).click();
  const midi = parseMidi(await readFile((await (await downloadPromise).path())!));
  const generated = [...finiteEvents(project, project.bars * barSteps(project))];
  project.layers.forEach((layer, index) => {
    let tick = 0;
    const notes = midi.tracks[index + 1]!.map((event) => ({ ...event, tick: tick += event.deltaTime }))
      .filter((event) => event.type === "noteOn");
    const expected = generated.filter((event) => event.layerId === layer.id);
    expect(notes.map((event) => event.tick)).toEqual(expected.map((event) => event.step * 480 / project.subdivision));
    expect(notes.map((event) => event.type === "noteOn" ? event.noteNumber : -1)).toEqual(expected.map((event) => event.note));
  });
  await page.getByRole("button", { name: "▶ Play", exact: true }).click();
  await expect(page.locator("#transport-status")).toContainText("Playing");
  await expect.poll(() => page.locator(".center-step").textContent()).not.toBe("1 / 30");
  await page.getByRole("button", { name: "■ Stop", exact: true }).click();
  await expect(page.locator(".center-step")).toHaveText("1 / 30");
  expect(external).toEqual([]); expect(errors).toEqual([]);
});

test("storage and audio failures are visible without losing editable state", async ({ page }) => {
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException("Quota exceeded", "QuotaExceededError"); }; });
  await page.goto("/");
  await page.locator(".grid-cell").first().click();
  await expect(page.locator("#notice")).toContainText("Local save failed");
  await expect(page.locator(".grid-cell").first()).toHaveAttribute("aria-pressed", "false");
  await page.evaluate(() => { AudioContext.prototype.resume = () => Promise.reject(new Error("Test resume denied")); });
  await page.getByRole("button", { name: "▶ Play", exact: true }).click();
  await expect(page.locator("#transport-status")).toContainText("Test resume denied");
  await expect(page.locator("#play")).toHaveAttribute("aria-pressed", "false");
});

test("imported layer names render as text rather than executable markup", async ({ page }) => {
  const project = defaults();
  project.layers[0]!.name = "<img src=x onerror=alert(1)>";
  await page.goto("/");
  await page.getByLabel("Import JSON", { exact: true }).setInputFiles({
    name: "text.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(project)),
  });
  await expect(page.getByRole("button", { name: `Select ${project.layers[0]!.name}`, exact: true })).toBeVisible();
  await expect(page.locator("img")).toHaveCount(0);
});

test("production drum choices persist and export together with exact mapped notes", async ({ page }) => {
  await checkDrumWorkflow(page);
});

test("production reset empties the sequence and persists 120 BPM / sixteenths", async ({ page }) => {
  await checkSequenceReset(page);
});
