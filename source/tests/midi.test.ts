import { describe, expect, it } from "vitest";
import { parseMidi, type MidiEvent } from "midi-file";
import { addLayer, resize, updateLayer, validateProject } from "../src/domain/model";
import { fourLayerFixture } from "./four-layer-fixture";
import { finiteEvents } from "../src/domain/timeline";
import { exportMidi, vlq } from "../src/midi/export";

const absolute = (events: MidiEvent[]) => {
  let tick = 0;
  return events.map((e) => ({ ...e, tick: tick += e.deltaTime }));
};
describe("independently decoded SMF", () => {
  it("encodes conductor, Unicode names, channels, note extremes and exact ends", () => {
    const p = fourLayerFixture();
    p.layers = [{ ...p.layers[0]!, name: "ギター É", note: 0, channel: 16 },
      { ...p.layers[1]!, note: 127, channel: 1 }];
    const midi = parseMidi(exportMidi(p));
    expect(midi.header).toMatchObject({ format: 1, ticksPerBeat: 480, numTracks: 3 });
    expect(midi.tracks[0]).toContainEqual({ deltaTime: 0, meta: true, type: "setTempo", microsecondsPerBeat: Math.round(60e6 / 84) });
    expect(midi.tracks[0]).toContainEqual(expect.objectContaining({ type: "timeSignature", numerator: 4, denominator: 4 }));
    const track = absolute(midi.tracks[1]!);
    const name = track.find((e) => e.type === "trackName");
    if (name?.type !== "trackName") throw new Error("Missing track name.");
    expect(new TextDecoder().decode(Uint8Array.from(name.text, (c) => c.charCodeAt(0)))).toBe("ギター É");
    expect(track).toContainEqual(expect.objectContaining({ type: "noteOn", noteNumber: 0, channel: 15 }));
    for (const events of midi.tracks) expect(absolute(events).at(-1)).toMatchObject({ type: "endOfTrack", tick: p.bars * 1920 });
  });
  it("matches the common timeline with triplets, N=7, overrides, accents and 100% gates", () => {
    let p = resize(fourLayerFixture(), 7);
    p = validateProject({ ...p, bars: 7, subdivision: 6, layers: [{ ...p.layers[0], gate: 100, accent: 2, overrides: { 0: false, 1: true } }] });
    const bytes = exportMidi(p), parsed = parseMidi(bytes);
    const events = absolute(parsed.tracks[1]!);
    const on = events.filter((e) => e.type === "noteOn");
    const generated = [...finiteEvents(p, 7 * 4 * 6)];
    expect(on.map((e) => e.tick)).toEqual(generated.map((e) => e.step * 80));
    expect(on.map((e) => e.type === "noteOn" ? e.velocity : 0)).toEqual(generated.map((e) => e.velocity));
    let sounding = 0;
    for (const event of events) {
      if (event.type === "noteOff") sounding--;
      if (event.type === "noteOn") sounding++;
      expect(sounding).toBeGreaterThanOrEqual(0);
      expect(sounding).toBeLessThanOrEqual(1);
    }
    expect(sounding).toBe(0);
    expect(exportMidi({ ...p, root: 11, mode: "Locrian", octave: 5 })).toEqual(bytes);
  });
  it("blocks colliding active mappings and zero selection, preserves silent named tracks", () => {
    let p = fourLayerFixture();
    p = updateLayer(p, p.layers[1]!.id, { note: 28, channel: 1 });
    expect(() => exportMidi(p)).toThrow("Duplicate MIDI mapping");
    p = updateLayer(p, p.layers[1]!.id, { mute: true });
    expect(parseMidi(exportMidi(p)).header.numTracks).toBe(4);
    p = validateProject({ ...p, layers: [{ ...p.layers[0], hits: 0, solo: true }] });
    expect(parseMidi(exportMidi(p)).tracks[1]).toHaveLength(2);
    expect(() => exportMidi({ ...p, layers: [] })).toThrow("No active layers");
    expect(() => exportMidi({ ...p, bars: 513 })).toThrow();
  });
  it("exports maximum 512 bars / 32 layers without stack argument overflow", () => {
    let p = fourLayerFixture();
    while (p.layers.length < 32) p = addLayer(p);
    p = validateProject({ ...p, bars: 512, subdivision: 8,
      layers: p.layers.map((l, i) => ({ ...l, steps: 64, hits: 64, note: i, channel: 1 })) });
    const bytes = exportMidi(p);
    const midi = parseMidi(bytes);
    expect(midi.header.numTracks).toBe(33);
    expect(bytes.length).toBeGreaterThan(1_000_000);
    expect(absolute(midi.tracks[32]!).at(-1)!.tick).toBe(983040);
  });
  it("encodes variable-length quantities at boundaries", () => {
    expect(vlq(0)).toEqual([0]); expect(vlq(127)).toEqual([127]);
    expect(vlq(128)).toEqual([129, 0]); expect(vlq(16383)).toEqual([255, 127]);
    expect(vlq(0x0fffffff)).toEqual([255, 255, 255, 127]);
    expect(() => vlq(-1)).toThrow();
  });
});
