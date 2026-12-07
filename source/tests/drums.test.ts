import { describe, expect, it } from "vitest";
import { parseMidi, type MidiEvent } from "midi-file";
import { drumParts, exportMapping, getDrumPart } from "../src/domain/drums";
import { addLayer, resize, updateLayer, validateProject } from "../src/domain/model";
import { fourLayerFixture } from "./four-layer-fixture";
import { eventGenerator, finiteEvents } from "../src/domain/timeline";
import { exportMidi } from "../src/midi/export";
import { parseProject, saveProject } from "../src/ui/persistence";

const absolute = (events: MidiEvent[]) => {
  let tick = 0;
  return events.map((event) => ({ ...event, tick: tick += event.deltaTime }));
};
const name = (events: MidiEvent[]) => {
  const event = events.find((event) => event.type === "trackName");
  return event?.type === "trackName" ? event.text : undefined;
};
describe("confirmed drum map and layer model", () => {
  it("matches all 33 supplied entries with C1=36, not scientific C1=24", () => {
    expect(drumParts.map((part) => [part.name, part.pitch, part.note])).toEqual([
      ["Kick Left", "B0", 35], ["Kick Right", "C1", 36], ["Snare", "D1", 38],
      ["Snare Flam", "D#1", 39], ["Tom 4", "F1", 41], ["Tom 3", "G1", 43],
      ["Tom 2", "A1", 45], ["Tom 1", "B1", 47], ["HH Open 3", "C2", 48],
      ["HH Open 2", "C#2", 49], ["HH Open 1", "D2", 50], ["HH Closed Tip", "D#2", 51],
      ["HH Closed Edge", "E2", 52], ["Crash Left", "F#2", 54],
      ["Choke (Crash Left)", "G2", 55], ["Crash Right", "G#2", 56],
      ["Choke (Crash Right)", "A2", 57], ["Ride Tip", "A#2", 58], ["Ride Bell", "B2", 59],
      ["Ride Crash", "C3", 60], ["Big Crash", "C#3", 61], ["Choke (Big Crash)", "D3", 62],
      ["China Left", "D#3", 63], ["Choke (China Left)", "E3", 64], ["China Right", "F3", 65],
      ["Choke (China Right)", "F#3", 66], ["Stack", "G3", 67], ["Splash Left", "G#3", 68],
      ["Choke (Splash Left)", "A3", 69], ["Splash Right", "A#3", 70],
      ["Choke (Splash Right)", "B3", 71], ["Bell", "C4", 72], ["Choke (Bell)", "C#4", 73],
    ]);
    expect(new Set(drumParts.map((part) => part.id)).size).toBe(33);
    expect(new Set(drumParts.map((part) => part.note)).size).toBe(33);
    expect(() => getDrumPart("choke")).toThrow("Unknown drum part");
  });
  it("keeps older v2 projects melodic without changing their mappings, IDs or rhythms", () => {
    const project = fourLayerFixture();
    const legacy = JSON.parse(JSON.stringify(project));
    for (const layer of legacy.layers) { delete layer.kind; delete layer.drumPart; }
    const normalized = validateProject(legacy);
    expect(normalized).toEqual(project);
    expect(normalized.layers.every((layer) => layer.kind === "melodic")).toBe(true);
    expect(exportMidi(normalized)).toEqual(exportMidi(project));
  });
  it("rejects malformed types, missing drum choices and ambiguous/unknown part IDs", () => {
    const p = fourLayerFixture(), base = p.layers[0]!;
    for (const patch of [{ kind: null }, { kind: "percussion" }, { drumPart: 36 },
      { drumPart: "choke" }, { drumPart: "__proto__" }, { drumPart: null },
      { kind: "drum", drumPart: undefined }]) {
      expect(() => validateProject({ ...p, layers: [{ ...base, ...patch }] })).toThrow();
    }
  });
  it("preserves melodic settings, preview pitch, copy IDs and mapping through resize/JSON", () => {
    let p = fourLayerFixture();
    const id = p.layers[0]!.id, original = eventGenerator(p)(0)[0]!;
    p = updateLayer(p, id, { kind: "drum", drumPart: "bell" });
    const event = eventGenerator(p)(0)[0]!;
    expect(event).toMatchObject({ note: 72, channel: 10, previewNote: original.previewNote, velocity: original.velocity });
    expect(p.layers[0]).toMatchObject({ note: 28, channel: 1 });
    p = addLayer(p, id);
    expect(p.layers.at(-1)).toMatchObject({ kind: "drum", drumPart: "bell" });
    expect(p.layers.at(-1)!.id).not.toBe(id);
    p = resize(p, 7);
    expect(p.layers[0]).toMatchObject({ kind: "drum", drumPart: "bell", note: 28, channel: 1 });
    let saved = "";
    saveProject({ setItem: (_key, value) => { saved = value; } }, p);
    expect(parseProject(saved)).toEqual(p);
    p = updateLayer(p, id, { kind: "melodic" });
    expect(exportMapping(p.layers[0]!)).toEqual({ note: 28, channel: 1 });
    expect(p.layers[0]!.drumPart).toBe("bell");
  });
});

describe("independently decoded grouped drum export", () => {
  it("exports every supplied articulation with its exact note and channel 10", () => {
    const p = fourLayerFixture();
    for (const part of drumParts) {
      const project = validateProject({ ...p, bars: 1, layers: [{
        ...p.layers[0], steps: 1, kind: "drum", drumPart: part.id, hits: 1, rotation: 0, note: 0, channel: 16,
      }] });
      const parsed = parseMidi(exportMidi(project));
      expect(parsed.header).toMatchObject({ format: 1, ticksPerBeat: 480, numTracks: 2 });
      expect(name(parsed.tracks[1]!)).toBe("Drums");
      const notes = absolute(parsed.tracks[1]!).filter((e) => e.type === "noteOn");
      expect(notes).toHaveLength(16);
      expect(notes.every((e) => e.type === "noteOn" && e.noteNumber === part.note && e.channel === 9)).toBe(true);
      expect(absolute(parsed.tracks[1]!).at(-1)).toMatchObject({ type: "endOfTrack", tick: 1920 });
    }
  });
  it("combines drums after separate melodic tracks, preserving triplets, overrides and accents", () => {
    let p = resize(fourLayerFixture(), 7);
    p = updateLayer(p, p.layers[1]!.id, { kind: "drum", drumPart: "kick-left", overrides: { 0: false, 1: true }, accent: 2, velocity: 117 });
    p = updateLayer(p, p.layers[2]!.id, { kind: "drum", drumPart: "snare-flam", gate: 100, overrides: { 1: true } });
    p = { ...p, bars: 7, subdivision: 6 };
    const bytes = exportMidi(p), parsed = parseMidi(bytes);
    expect(parsed.header.numTracks).toBe(4);
    expect(parsed.tracks.map(name)).toEqual(["Euclidean Rhythm Lab", "Guitar guide", "Synth", "Drums"]);
    const drums = new Set(p.layers.filter((l) => l.kind === "drum").map((l) => l.id));
    const expected = [...finiteEvents(p, 7 * 4 * 6)].filter((event) => drums.has(event.layerId));
    const events = absolute(parsed.tracks[3]!);
    const notes = events.filter((event) => event.type === "noteOn");
    expect(notes.map((e) => e.type === "noteOn" ? [e.tick, e.noteNumber, e.channel, e.velocity] : []))
      .toEqual(expected.map((e) => [e.step * 80, e.note, 9, e.velocity]));
    for (const track of parsed.tracks) expect(absolute(track).at(-1)!.tick).toBe(7 * 1920);
    expect(exportMidi({ ...p, root: 11, mode: "Locrian", octave: 5 })).toEqual(bytes);
  });
  it("coalesces same-part simultaneous hits using max velocity/gate, with balanced retriggers", () => {
    const p = fourLayerFixture();
    const project = validateProject({ ...p, bars: 1, layers: [
      { ...p.layers[0], steps: 2, kind: "drum", drumPart: "kick-right", hits: 1, rotation: 0, velocity: 80, gate: 100 },
      { ...p.layers[1], steps: 2, kind: "drum", drumPart: "kick-right", hits: 2, rotation: 0, velocity: 110, gate: 20 },
    ] });
    const events = absolute(parseMidi(exportMidi(project)).tracks[1]!);
    const on = events.filter((e) => e.type === "noteOn"), off = events.filter((e) => e.type === "noteOff");
    expect(on).toHaveLength(16); expect(off).toHaveLength(16);
    expect(on.map((e) => e.type === "noteOn" ? [e.tick, e.velocity] : [])).toEqual(Array.from({ length: 16 }, (_, i) => [i * 120, 110]));
    expect(off.map((e) => e.tick)).toEqual(Array.from({ length: 16 }, (_, i) => i * 120 + (i % 2 === 0 ? 120 : 24)));
    let sounding = 0;
    for (const event of events) {
      if (event.type === "noteOff") sounding--;
      if (event.type === "noteOn") sounding++;
      expect(sounding).toBeGreaterThanOrEqual(0); expect(sounding).toBeLessThanOrEqual(1);
    }
    expect(sounding).toBe(0);
  });
  it("groups only active drum layers, retains a named silent group and omits muted drums", () => {
    let p = fourLayerFixture();
    const id = p.layers[1]!.id;
    p = updateLayer(p, id, { kind: "drum", drumPart: "kick-left", solo: true, hits: 0 });
    expect(parseMidi(exportMidi(p)).tracks.map(name)).toEqual(["Euclidean Rhythm Lab", "Drums"]);
    expect(parseMidi(exportMidi(p)).tracks[1]).toHaveLength(2);
    p = updateLayer(p, id, { mute: true, solo: false });
    expect(parseMidi(exportMidi(p)).tracks.map(name)).not.toContain("Drums");
    p = updateLayer(p, id, { solo: true });
    expect(() => exportMidi(p)).toThrow("No active layers");
  });
  it("blocks melodic collisions against effective drum notes in either layer order", () => {
    const p = fourLayerFixture();
    const melodic = { ...p.layers[0]!, note: 36, channel: 10 };
    const drum = { ...p.layers[1]!, kind: "drum", drumPart: "kick-right", note: 0, channel: 1 };
    for (const layers of [[melodic, drum], [drum, melodic]])
      expect(() => exportMidi(validateProject({ ...p, layers }))).toThrow("channel 10, note 36");
    expect(parseMidi(exportMidi(validateProject({ ...p, layers: [{ ...melodic, channel: 1 }, drum] }))).header.numTracks).toBe(3);
  });
  it("handles all 32 full drum layers at 512 bars in one large track without spread overflow", () => {
    let p = fourLayerFixture();
    while (p.layers.length < 32) p = addLayer(p);
    p = validateProject({ ...resize(p, 64), bars: 512, subdivision: 8, layers: p.layers.map((l, i) => ({
      ...l, steps: 64, hits: 64, kind: "drum", drumPart: drumParts[i]!.id,
    })) });
    const bytes = exportMidi(p), parsed = parseMidi(bytes);
    expect(parsed.header.numTracks).toBe(2);
    expect(name(parsed.tracks[1]!)).toBe("Drums");
    expect(parsed.tracks[1]!.filter((e) => e.type === "noteOn")).toHaveLength(32 * 512 * 4 * 8);
    expect(absolute(parsed.tracks[1]!).at(-1)!.tick).toBe(983040);
    expect(bytes.length).toBeGreaterThan(1_000_000);
  }, 15_000);
});
