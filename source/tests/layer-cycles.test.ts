import { describe, expect, it } from "vitest";
import { parseMidi } from "midi-file";
import { addLayer, barSteps, defaults, resize, updateLayer, validateProject } from "../src/domain/model";
import { actualPattern, fitProjectBars, toggleCell } from "../src/domain/rhythm";
import { finiteEvents } from "../src/domain/timeline";
import { exportMidi } from "../src/midi/export";
import { loadProject, parseProject, saveProject } from "../src/ui/persistence";
import { historicalV2 } from "./four-layer-fixture";

describe("independent layer cycles", () => {
  it("repeats seven sixteenths four times in 7/4, exports exact meter and bar ends", () => {
    const p = defaults();
    p.beatsPerBar = 7; p.bars = 2;
    p.layers = [{ ...p.layers[0]!, steps: 7, hits: 1, kind: "drum", drumPart: "kick-right" },
      { ...p.layers[1]!, steps: 7, hits: 1, rotation: 3, kind: "drum", drumPart: "snare" }];
    expect(barSteps(p)).toBe(28);
    expect(fitProjectBars(p)).toBe(1);
    const events = [...finiteEvents(p, 56)];
    expect(events.filter((e) => e.note === 36).map((e) => e.step)).toEqual([0, 7, 14, 21, 28, 35, 42, 49]);
    expect(events.filter((e) => e.note === 38).map((e) => e.step)).toEqual([3, 10, 17, 24, 31, 38, 45, 52]);
    const midi = parseMidi(exportMidi(p));
    expect(midi.tracks[0]).toContainEqual(expect.objectContaining({ type: "timeSignature", numerator: 7, denominator: 4 }));
    let tick = 0;
    const track = midi.tracks[1]!.map((e) => ({ ...e, tick: tick += e.deltaTime }));
    expect(track.filter((e) => e.type === "noteOn").map((e) => [e.tick, e.noteNumber, e.channel]))
      .toEqual(events.map((e) => [e.step * 120, e.note, 9]));
    for (const track of midi.tracks) expect(track.reduce((n, e) => n + e.deltaTime, 0)).toBe(6720);
    expect(fitProjectBars({ ...p, beatsPerBar: 4 })).toBe(7);
  });
  it("never resets different lengths at bar lines; local overrides and accents repeat", () => {
    let p = defaults();
    p.beatsPerBar = 7;
    p.layers = [{ ...p.layers[0]!, steps: 7, hits: 1, accent: 2 },
      { ...p.layers[1]!, steps: 5, hits: 1 }];
    p = toggleCell(p, p.layers[0]!.id, 1);
    const events = [...finiteEvents(p, 57)];
    const first = events.filter((e) => e.layerId === p.layers[0]!.id);
    expect(first.slice(0, 6).map((e) => [e.step, e.cell, e.velocity]))
      .toEqual([[0, 0, 120], [1, 1, 100], [7, 0, 120], [8, 1, 100], [14, 0, 120], [15, 1, 100]]);
    expect(events.filter((e) => e.layerId === p.layers[1]!.id).map((e) => e.step))
      .toEqual(Array.from({ length: 12 }, (_, i) => i * 5));
    expect(fitProjectBars(p)).toBe(5);
    expect(fitProjectBars(updateLayer(p, p.layers[1]!.id, { mute: true }))).toBe(5);
  });
  it("resizes only its target, clones lengths and never resurrects overrides", () => {
    let p = defaults();
    p = updateLayer(p, p.layers[0]!.id, { hits: 19, rotation: 19, overrides: { 19: true, 2: false } });
    const before = structuredClone(p);
    const small = resize(p, 7, p.layers[0]!.id);
    expect(small.layers[0]).toMatchObject({ steps: 7, hits: 7, rotation: 5, overrides: { 2: false } });
    expect(small.layers[1]).toEqual(before.layers[1]);
    expect(p).toEqual(before);
    expect(resize(small, 20, small.layers[0]!.id).layers[0]!.overrides).toEqual({ 2: false });
    expect(addLayer(small, small.layers[0]!.id).layers.at(-1)).toMatchObject({ steps: 7, hits: 7 });
    expect(addLayer({ ...small, beatsPerBar: 7 }).layers.at(-1)!.steps).toBe(28);
    expect(addLayer({ ...small, beatsPerBar: 16, subdivision: 8 }).layers.at(-1)!.steps).toBe(64);
    expect(() => resize(p, 7, "missing")).toThrow();
    expect(() => toggleCell(small, small.layers[0]!.id, 7)).toThrow();
    expect(actualPattern(small.layers[0]!)).toHaveLength(7);
  });
  it("bounds fit cycles without unsafe LCM growth and handles empty and max-meter projects", () => {
    const p = defaults();
    p.layers = [61, 59, 53, 47].map((steps, i) => ({ ...p.layers[0]!, id: String(i), steps }));
    expect(fitProjectBars(p)).toBeUndefined();
    expect(fitProjectBars({ ...p, layers: [] })).toBe(1);
    expect(fitProjectBars({ ...p, beatsPerBar: 16, subdivision: 8,
      layers: [{ ...p.layers[0]!, steps: 64 }] })).toBe(1);
  });
});

describe("v2 to v3 compatibility", () => {
  it("migrates only validated shared N, retaining all timing/mappings and untouched storage", () => {
    const old = historicalV2();
    const text = JSON.stringify(old);
    const loaded = loadProject({ getItem: () => text });
    expect(loaded.warning).toBe("");
    const p = loaded.project;
    expect(p).toMatchObject({ version: 4, beatsPerBar: 4, denominator: 4 });
    expect(p).not.toHaveProperty("steps");
    p.layers.forEach((layer, i) => expect(layer).toEqual({ ...old.layers[i], steps: 16 }));
    expect([...finiteEvents(p, 32)].map((e) => [e.layerId, e.step, e.note, e.channel]))
      .toEqual(old.layers.flatMap((layer) => Array.from({ length: 32 }, (_, s) => s)
        .filter((s) => (((s % 16 - layer.rotation + 16) % 16) * layer.hits) % 16 < layer.hits)
        .map((s) => [layer.id, s, layer.note, layer.channel])).sort((a, b) =>
        Number(a[1]) - Number(b[1]) || old.layers.findIndex((l) => l.id === a[0]) - old.layers.findIndex((l) => l.id === b[0])));
    expect(JSON.stringify(old)).toBe(text);
    let saved = "";
    saveProject({ setItem: (_key, value) => { saved = value; } }, p);
    expect(parseProject(saved)).toEqual(p);
    expect(JSON.parse(saved).version).toBe(4);
  });
  it("rejects ambiguous/invalid schemas, meters, local bounds and legacy v1", () => {
    const p = defaults(), old = historicalV2();
    for (const value of [
      { ...old, steps: 0 }, { ...old, beatsPerBar: 7 },
      { ...old, layers: [{ ...old.layers[0], steps: 7 }] },
      { ...p, steps: 20 }, { ...p, version: 1 },
      ...[0, 17, 1.5, "7", null].map((beatsPerBar) => ({ ...p, beatsPerBar })),
      ...[0, 65, undefined].map((steps) => ({ ...p, layers: [{ ...p.layers[0], steps }] })),
      { ...p, layers: [{ ...p.layers[0], steps: 7, overrides: { 7: true } }] },
    ]) expect(() => validateProject(value)).toThrow();
  });
});
