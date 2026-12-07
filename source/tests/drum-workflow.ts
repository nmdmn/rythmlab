import type { Page } from "@playwright/test";
import { Buffer } from "node:buffer";
import { readFile } from "node:fs/promises";
import { parseMidi, type MidiEvent } from "midi-file";
import { expect } from "./browser";
import { validateProject } from "../src/domain/model";
import { finiteEvents } from "../src/domain/timeline";
import { storageKey } from "../src/ui/persistence";
import { openFourLayerFixture } from "./four-layer-fixture";

const trackName = (track: MidiEvent[]) => {
  const event = track.find((event) => event.type === "trackName");
  return event?.type === "trackName" ? event.text : undefined;
};
async function downloadMidi(page: Page) {
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "↓ Export MIDI", exact: true }).click();
  return parseMidi(await readFile((await (await pending).path())!));
}
/** The same UI/download scenario runs against source dev and built production assets. */
export async function checkDrumWorkflow(page: Page): Promise<void> {
  await openFourLayerFixture(page);
  await expect(page.getByLabel("Layer type", { exact: true })).toHaveValue("melodic");
  await page.getByRole("button", { name: "Select Kick", exact: true }).click();
  await page.getByLabel("Layer type", { exact: true }).selectOption("drum");
  const part = page.getByLabel("Drum part", { exact: true });
  await expect(part).toHaveValue("kick-right");
  await expect(part.locator("option")).toHaveCount(33);
  await expect(part.locator('option[value="kick-left"]')).toHaveText("Kick Left · B0 · MIDI 35");
  await expect(part.locator('option[value="bell"]')).toHaveText("Bell · C4 · MIDI 72");
  await expect(part.locator('option[value="choke-crash-left"]')).toHaveText("Choke (Crash Left) · G2 · MIDI 55");
  await expect(part.locator('option[value="choke-bell"]')).toHaveText("Choke (Bell) · C#4 · MIDI 73");
  await expect(page.getByLabel("MIDI note", { exact: true })).toHaveCount(0);
  await expect(page.getByLabel("MIDI channel", { exact: true })).toHaveCount(0);
  await part.selectOption("kick-left");
  await expect(page.locator(".pitch-info")).toContainText("Preview pitch D4 · MIDI 62");
  await expect(page.locator(".pitch-info")).toContainText("Kick Left B0 · MIDI 35 · channel 10");
  await expect(page.locator("#layer-controls")).toContainText("C1 = MIDI 36");
  await page.getByRole("button", { name: "Select Snare", exact: true }).click();
  await page.getByLabel("Layer type", { exact: true }).selectOption("drum");
  await expect(part).toHaveValue("snare");
  await part.selectOption("snare-flam");
  await page.getByRole("button", { name: "▶ Play", exact: true }).click();
  await expect(page.locator("#transport-status")).toContainText("Playing");
  await part.selectOption("choke-bell");
  await expect(page.locator("#notice")).toContainText("stopped and reset");
  await expect(page.locator(".center-step")).toHaveText("1 / 16");
  await part.selectOption("snare-flam");
  await expect(page.locator("svg.shared-wheel")).toHaveCount(1);
  await expect(page.locator(".layer-ring")).toHaveCount(4);
  await expect(page.locator(".grid-cell")).toHaveCount(64);
  await page.locator("summary").click();
  const midi = await downloadMidi(page);
  expect(midi.header.numTracks).toBe(4);
  expect(midi.tracks.map(trackName)).toEqual(["Euclidean Rhythm Lab", "Guitar guide", "Synth", "Drums"]);
  const project = validateProject(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), storageKey));
  const drumIds = new Set(project.layers.filter((layer) => layer.kind === "drum").map((layer) => layer.id));
  const generated = [...finiteEvents(project, project.bars * 4 * project.subdivision)].filter((event) => drumIds.has(event.layerId));
  let tick = 0;
  const notes = midi.tracks[3]!.map((event) => ({ ...event, tick: tick += event.deltaTime })).filter((event) => event.type === "noteOn");
  expect(notes.map((event) => event.type === "noteOn" ? [event.tick, event.noteNumber, event.channel, event.velocity] : []))
    .toEqual(generated.map((event) => [event.step * 480 / project.subdivision, event.note, 9, event.velocity]));
  expect(new Set(notes.map((event) => event.type === "noteOn" ? event.noteNumber : -1))).toEqual(new Set([35, 39]));
  await page.getByRole("button", { name: "Duplicate layer", exact: true }).click();
  await expect(page.getByLabel("Layer type", { exact: true })).toHaveValue("drum");
  await expect(part).toHaveValue("snare-flam");
  const duplicate = await downloadMidi(page);
  expect(duplicate.header.numTracks).toBe(4);
  expect(duplicate.tracks[3]).toEqual(midi.tracks[3]); // Identical coincident hits are not doubled.
  await page.getByRole("button", { name: "Remove layer", exact: true }).click();
  await page.reload();
  await page.getByRole("button", { name: "Select Kick", exact: true }).click();
  await expect(page.getByLabel("Layer type", { exact: true })).toHaveValue("drum");
  await expect(part).toHaveValue("kick-left");
  const jsonPending = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export JSON", exact: true }).click();
  const json = await readFile((await (await jsonPending).path())!, "utf8");
  const saved = validateProject(JSON.parse(json));
  expect(saved.layers[1]).toMatchObject({ kind: "drum", drumPart: "kick-left", note: 36, channel: 10 });
  expect(saved.layers[2]).toMatchObject({ kind: "drum", drumPart: "snare-flam" });
  await page.getByLabel("Layer type", { exact: true }).selectOption("melodic");
  await expect(page.getByLabel("MIDI note", { exact: true })).toHaveValue("36");
  await expect(page.getByLabel("MIDI channel", { exact: true })).toHaveValue("10");
  await expect(part).toHaveCount(0);
  await page.getByLabel("Layer type", { exact: true }).selectOption("drum");
  await expect(part).toHaveValue("kick-left");
  await page.getByLabel("Import JSON", { exact: true }).setInputFiles({
    name: "drums.json", mimeType: "application/json", buffer: Buffer.from(json),
  });
  await expect(page.locator("#notice")).toContainText("Project imported");
  await page.getByRole("button", { name: "Select Snare", exact: true }).click();
  await expect(page.getByLabel("Layer type", { exact: true })).toHaveValue("drum");
  await expect(part).toHaveValue("snare-flam");
}
