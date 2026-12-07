import type { Page } from "@playwright/test";
import { newLayer, validateProject, type Project } from "../src/domain/model";
import { storageKey } from "../src/ui/persistence";

/** Historical v2 compatibility data, deliberately independent of current factory defaults. */
export function fourLayerFixture(): Project {
  return validateProject(historicalV2());
}
export function historicalV2() {
  const oldLayer = (id: string) => {
    const { steps: _steps, ...layer } = newLayer(16, id);
    return layer;
  };
  return {
    version: 2, bpm: 84, subdivision: 4, steps: 16, root: 0, octave: 4, mode: "Ionian",
    volume: 0.7, duration: 30, metronome: false, metronomeVolume: 0.4, bars: 8,
    layers: [
      { ...oldLayer("00000000-0000-4000-8000-000000000001"), name: "Guitar guide", hits: 3, note: 28 },
      { ...oldLayer("00000000-0000-4000-8000-000000000002"), name: "Kick", hits: 7, note: 36, channel: 10 },
      { ...oldLayer("00000000-0000-4000-8000-000000000003"), name: "Snare", hits: 2, note: 38, channel: 10, rotation: 4, drumPart: "snare" },
      { ...oldLayer("00000000-0000-4000-8000-000000000004"), name: "Synth", hits: 2, note: 40, channel: 2 },
    ],
  };
}
/** Explicitly open a saved historical project; never hide the real fresh/default state globally. */
export async function openFourLayerFixture(page: Page): Promise<void> {
  await page.goto("/");
  await page.evaluate(({ key, project }) => localStorage.setItem(key, JSON.stringify(project)),
    { key: storageKey, project: historicalV2() });
  await page.reload();
}
