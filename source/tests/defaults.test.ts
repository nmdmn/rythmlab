import { expect, it } from "vitest";
import { parseMidi } from "midi-file";
import { defaults, validateProject } from "../src/domain/model";
import { actualPattern, fitProjectBars } from "../src/domain/rhythm";
import { pitches } from "../src/domain/scale";
import { exportMidi } from "../src/midi/export";
import { fourLayerFixture } from "./four-layer-fixture";

it("starts with the evenly spaced 5:4 melodic pair in 5/4 and unchanged other globals", () => {
  const project = defaults();
  expect(validateProject(project)).toEqual(project);
  expect(project).toMatchObject({ beatsPerBar: 5, denominator: 4, bpm: 84, subdivision: 4, root: 0,
    octave: 4, mode: "Ionian", volume: 0.7, duration: 30, metronome: false,
    metronomeVolume: 0.4, bars: 8 });
  expect(project.layers).toHaveLength(2);
  project.layers.forEach((layer, index) => {
    expect(layer).toMatchObject({ name: `Melodic ${index === 0 ? 5 : 4}`,
      steps: 20, hits: index === 0 ? 5 : 4, kind: "melodic", note: 60, channel: index + 1,
      rotation: 0, overrides: {}, velocity: 100, gate: 45, accent: 0, mute: false, solo: false });
    const mask = actualPattern(layer);
    expect(mask.map(Number).join("")).toBe(index === 0 ? "10001000100010001000" : "10000100001000010000");
    const onsets = mask.flatMap((on, cell) => on ? [cell] : []);
    expect(onsets.map((cell, i) => ((onsets[(i + 1) % onsets.length]! - cell + 20) % 20)))
      .toEqual(Array(layer.hits).fill(index === 0 ? 4 : 5));
  });
  expect(new Set(project.layers.map((layer) => layer.id)).size).toBe(2);
  expect(pitches(0, 4, "Ionian", 2)[0]).not.toBe(pitches(0, 4, "Ionian", 2)[1]);
  const old = fourLayerFixture();
  expect(validateProject(JSON.parse(JSON.stringify(old)))).toEqual(old);
});

it("exports 5:4 as separate C4 channels in one 5/4 bar with exact fit-cycle onsets", () => {
  const project = defaults();
  project.bars = fitProjectBars(project)!;
  expect(project.bars).toBe(1);
  const midi = parseMidi(exportMidi(project));
  expect(midi.header.numTracks).toBe(3);
  expect(midi.tracks[0]).toContainEqual(expect.objectContaining({ type: "timeSignature", numerator: 5, denominator: 4 }));
  for (let index = 0; index < 2; index++) {
    let tick = 0;
    const events = midi.tracks[index + 1]!.map((event) => ({ ...event, tick: tick += event.deltaTime }));
    const notes = events.filter((event) => event.type === "noteOn");
    expect(notes.map((event) => event.tick)).toEqual(Array.from({ length: index === 0 ? 5 : 4 },
      (_, n) => n * (index === 0 ? 480 : 600)));
    for (const note of notes) expect(note).toMatchObject({ channel: index, noteNumber: 60 });
    expect(events.at(-1)).toMatchObject({ type: "endOfTrack", tick: 2400 });
  }
});
