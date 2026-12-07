import { describe, expect, it } from "vitest";
import { activeLayers, addLayer, removeLayer, resetSequence, resize, updateLayer, validateProject } from "../src/domain/model";
import { fourLayerFixture } from "./four-layer-fixture";
import { actualPattern, fitProjectBars, pattern, toggleCell } from "../src/domain/rhythm";
import { frequency, modes, pitches } from "../src/domain/scale";
import { eventGenerator, finiteEvents } from "../src/domain/timeline";

const bits = (hits: boolean[]) => hits.map(Number).join("");
describe("Euclidean domain", () => {
  it("matches fixtures and every K/N count for N=1..64, and positive rotation", () => {
    expect(bits(pattern(7, 3))).toBe("1001010");
    expect(bits(pattern(5, 2))).toBe("10010");
    expect(bits(pattern(5, 2, 1))).toBe("01001");
    for (let n = 1; n <= 64; n++) for (let k = 0; k <= n; k++) {
      expect(pattern(n, k).filter(Boolean)).toHaveLength(k);
      expect(pattern(n, k, n)).toEqual(pattern(n, k));
    }
  });
  it("normalizes a batch of layer lengths atomically without resurrecting overrides", () => {
    const p = fourLayerFixture(), id = p.layers[0]!.id;
    const edited = updateLayer(p, id, { hits: 15, rotation: 15, overrides: { 15: true, 2: false } });
    const small = resize(edited, 7);
    expect(small.layers[0]).toMatchObject({ hits: 7, rotation: 1, overrides: { 2: false } });
    expect(resize(small, 16).layers[0]!.overrides).toEqual({ 2: false });
    expect(p.layers[0]!.steps).toBe(16);
    expect(fitProjectBars(resize(p, 7))).toBe(7);
    expect(fitProjectBars(p)).toBe(1);
  });
  it("keeps stable IDs, absolute overrides and independent copies", () => {
    let p = fourLayerFixture();
    const original = p.layers[0]!;
    const kickId = p.layers[1]!.id;
    p = toggleCell(p, original.id, 0);
    p = updateLayer(p, original.id, { rotation: 4, hits: 16 });
    expect(actualPattern(p.layers[0]!)[0]).toBe(false);
    p = addLayer(p, original.id);
    expect(p.layers.at(-1)!.id).not.toBe(original.id);
    p = removeLayer(p, original.id);
    expect(p.layers[0]!.id).toBe(kickId);
    expect(p.layers[0]!.name).toBe("Kick");
    expect(p.layers.at(-1)!.overrides).toEqual({ 0: false });
  });
  it("uses mute-wins solo rules, preserving cycle length and pitch positions", () => {
    let p = fourLayerFixture();
    p = updateLayer(p, p.layers[0]!.id, { mute: true, solo: true });
    expect(activeLayers(p)).toHaveLength(0);
    p = updateLayer(p, p.layers[1]!.id, { solo: true, hits: 16 });
    expect(eventGenerator(p)(0)).toMatchObject([{ previewNote: 62, note: 36 }]);
    expect(p.layers[0]!.steps).toBe(16);
  });
  it("assigns all ten modes across octaves, wraps and keeps MIDI independent", () => {
    expect(Object.keys(modes)).toHaveLength(10);
    expect(pitches(0, 4, "Ionian", 4)).toEqual([60, 62, 64, 65]);
    expect(pitches(4, 4, "Phrygian", 4)).toEqual([64, 65, 67, 69]);
    expect(pitches(11, 5, "Chromatic", 32).every((n) => n <= 96)).toBe(true);
    expect(frequency(69)).toBe(440);
  });
  it("accents actual hits including overrides, resets accent ordinal each cycle", () => {
    let p = fourLayerFixture();
    const id = p.layers[0]!.id;
    p = validateProject({ ...p, layers: [{ ...p.layers[0], steps: 4, hits: 4, rotation: 0, accent: 2, velocity: 120, overrides: { 1: false } }] });
    const generate = eventGenerator(p);
    expect([0, 1, 2, 3, 4].map((s) => generate(s)[0]?.velocity)).toEqual([127, undefined, 120, 127, 127]);
    expect([...finiteEvents(p, 5)].every((e) => e.layerId === id)).toBe(true);
  });
  it("rejects malformed, duplicate-ID and legacy state; accepts zero layers", () => {
    const p = fourLayerFixture();
    for (const patch of [{ version: 1 }, { steps: 0 }, { bpm: NaN }, { mode: "__proto__" }, { layers: [p.layers[0], p.layers[0]] },
      { layers: [{ ...p.layers[0], steps: 0 }] }, { layers: [{ ...p.layers[0], overrides: { "-1": true } }] }])
      expect(() => validateProject({ ...p, ...patch })).toThrow();
    expect(validateProject({ ...p, layers: [] }).layers).toEqual([]);
  });
  it("resets all layers and timing immutably, preserving every other global setting", () => {
    let project = validateProject({ ...resize(fourLayerFixture(), 7), bpm: 137, subdivision: 8,
      root: 4, octave: 5, mode: "Phrygian", volume: 0.35, duration: 65,
      metronome: true, metronomeVolume: 0.2, bars: 3 });
    project = updateLayer(project, project.layers[0]!.id, { kind: "drum", drumPart: "bell" });
    const before = structuredClone(project);
    Object.freeze(project.layers); Object.freeze(project);
    const empty = resetSequence(project);
    expect(empty).toEqual({ ...before, layers: [], bpm: 120, subdivision: 4 });
    expect(project).toEqual(before);
    expect(resetSequence(empty)).toEqual(empty);
    expect(activeLayers(empty)).toEqual([]);
    expect(eventGenerator(empty)(0)).toEqual([]);
  });
});
