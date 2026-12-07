import type { Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { parseMidi } from "midi-file";
import { expect } from "./browser";
import { storageKey } from "../src/ui/persistence";
import { historicalV2 } from "./four-layer-fixture";
import { defaults } from "../src/domain/model";
import { Buffer } from "node:buffer";

/** Same real UI/MIDI scenario on source and production builds. Not a song transcription. */
export async function checkLayerCycles(page: Page): Promise<void> {
  await page.goto("/");
  await expect(page.locator("#global-controls").getByLabel("Steps", { exact: true })).toHaveCount(0);
  await page.getByLabel("Time signature", { exact: true }).selectOption("7");
  await page.getByLabel("Steps", { exact: true }).fill("7");
  await page.getByLabel("Steps", { exact: true }).press("Tab");
  await page.getByLabel("Hits", { exact: true }).fill("1");
  await page.getByLabel("Hits", { exact: true }).press("Tab");
  await page.getByLabel("Layer type", { exact: true }).selectOption("drum");
  await page.getByLabel("Drum part", { exact: true }).selectOption("kick-right");
  await page.getByRole("button", { name: "Select Melodic 4", exact: true }).click();
  await expect(page.getByLabel("Steps", { exact: true })).toHaveValue("20");
  await page.getByLabel("Steps", { exact: true }).fill("7");
  await page.getByLabel("Steps", { exact: true }).press("Tab");
  await page.getByLabel("Hits", { exact: true }).fill("1");
  await page.getByLabel("Hits", { exact: true }).press("Tab");
  await page.getByLabel("Rotation", { exact: true }).fill("3");
  await page.getByLabel("Rotation", { exact: true }).press("Tab");
  await page.getByLabel("Layer type", { exact: true }).selectOption("drum");
  await page.getByLabel("Drum part", { exact: true }).selectOption("snare");
  await expect(page.locator(".spoke")).toHaveCount(28);
  await expect(page.locator(".grid-cell")).toHaveCount(56);
  await expect(page.locator(".local-playhead")).toHaveCount(2);
  await expect(page.locator(".meter-badge")).toHaveText("7 / 4");
  await expect(page.locator(".center-step")).toHaveText("1 / 28");
  await page.locator("summary").click();
  await page.getByRole("button", { name: "Fit cycles · 1 bars", exact: true }).click();
  await expect(page.getByLabel("Export bars", { exact: true })).toHaveValue("1");
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "↓ Export MIDI", exact: true }).click();
  const midi = parseMidi(await readFile((await (await pending).path())!));
  expect(midi.header.numTracks).toBe(2);
  expect(midi.tracks[0]).toContainEqual(expect.objectContaining({ type: "timeSignature", numerator: 7, denominator: 4 }));
  let tick = 0;
  const track = midi.tracks[1]!.map((e) => ({ ...e, tick: tick += e.deltaTime }));
  expect(track.filter((e) => e.type === "noteOn").map((e) => [e.tick, e.noteNumber]))
    .toEqual([[0, 36], [360, 38], [840, 36], [1200, 38], [1680, 36], [2040, 38], [2520, 36], [2880, 38]]);
  expect(track.at(-1)).toMatchObject({ type: "endOfTrack", tick: 3360 });
  await page.getByLabel("BPM", { exact: true }).fill("300");
  await page.getByLabel("BPM", { exact: true }).press("Tab");
  await page.getByRole("button", { name: "▶ Play", exact: true }).click();
  await expect(page.locator("#transport-status")).toContainText("Playing");
  await expect.poll(() => page.locator(".center-step").textContent()).not.toBe("1 / 28");
  // Every ring has one local current marker, independently of global bar position.
  await expect(page.locator(".marker.is-current")).toHaveCount(2);
  await expect(page.locator(".grid-cell.is-current")).toHaveCount(2);
  await page.getByLabel("Steps", { exact: true }).fill("5");
  await page.getByLabel("Steps", { exact: true }).press("Tab");
  await expect(page.locator("#notice")).toContainText("stopped and reset");
  await expect(page.locator(".grid-cell")).toHaveCount(56);
  const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), storageKey);
  expect(saved.layers.map((l: { steps: number }) => l.steps)).toEqual([7, 5]);
  await page.reload();
  await expect(page.getByLabel("Time signature", { exact: true })).toHaveValue("7");
  await expect(page.getByLabel("Steps", { exact: true })).toHaveValue("7");
  await expect(page.locator(".grid-cell")).toHaveCount(56);
  // Arrow navigation keeps the same absolute column across different local lengths.
  await page.locator(".grid-cell").nth(6).focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("#grid tbody tr").nth(1).locator(".grid-cell").nth(6)).toBeFocused();
  // A v2 load migrates in memory only, retaining the exact original storage bytes.
  const old = JSON.stringify(historicalV2());
  await page.evaluate(({ key, old }) => localStorage.setItem(key, old), { key: storageKey, old });
  await page.reload();
  await expect(page.locator(".grid-cell")).toHaveCount(64);
  expect(await page.evaluate((key) => localStorage.getItem(key), storageKey)).toBe(old);
  await expect(page.getByLabel("Time signature", { exact: true })).toHaveValue("4");
  const project = defaults();
  project.layers = [61, 59, 53].map((steps, index) => ({ ...project.layers[0]!, id: `fit-${index}`, steps }));
  await page.getByLabel("Import JSON", { exact: true }).setInputFiles({
    name: "large-fit.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(project)),
  });
  await expect(page.locator(".layer-ring")).toHaveCount(3);
  await page.locator("summary").click();
  await expect(page.getByRole("button", { name: "Fit cycles · exceeds 512 bars", exact: true })).toBeDisabled();
  const before = await page.evaluate((key) => localStorage.getItem(key), storageKey);
  await page.getByLabel("Import JSON", { exact: true }).setInputFiles({
    name: "mixed-schema.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify({ ...project, steps: 16 })),
  });
  await expect(page.locator("#notice")).toContainText("Mixed project schemas");
  expect(await page.evaluate((key) => localStorage.getItem(key), storageKey)).toBe(before);
}
