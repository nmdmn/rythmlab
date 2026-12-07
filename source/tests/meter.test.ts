import { describe, expect, it } from "vitest";
import { parseMidi } from "midi-file";
import { barSteps, defaults, denominators, subdivisions, validateProject } from "../src/domain/model";
import { meterPhase, meterTiming } from "../src/domain/meter";
import { fitProjectBars } from "../src/domain/rhythm";
import { exportMidi } from "../src/midi/export";
import { wheelGeometry } from "../src/ui/wheel";
import { gridWindow } from "../src/ui/timeline-grid";
import { loadProject, parseProject } from "../src/ui/persistence";

describe("power-of-two denominator meters", () => {
  it("uses an exact common lattice and integer whole-bar grid windows for all 400 setups", () => {
    for (let beatsPerBar = 1; beatsPerBar <= 16; beatsPerBar++)
      for (const denominator of denominators) for (const subdivision of subdivisions) {
        const p = { ...defaults(), beatsPerBar, denominator, subdivision };
        expect(validateProject(p)).toEqual(p);
        const timing = meterTiming(p), geometry = wheelGeometry(p), window = gridWindow(p);
        const perQuarter = Array.from({ length: 24 }, (_, i) => i + 1)
          .find((n) => n % subdivision === 0 && n * 4 % denominator === 0)!;
        expect(timing.ticksPerQuarter).toBe(perQuarter);
        expect(timing.barQuarters).toBe(beatsPerBar * 4 / denominator);
        expect(barSteps(p)).toBe(beatsPerBar * 4 * subdivision / denominator);
        expect(geometry.beats).toHaveLength(beatsPerBar);
        expect(geometry.ticks).toHaveLength(beatsPerBar * perQuarter * 4 / denominator);
        for (let beat = 0; beat < beatsPerBar; beat++)
          expect(geometry.ticks.filter((t) => t.beat === beat)).toHaveLength(perQuarter * 4 / denominator);
        expect(Number.isInteger(window.columns)).toBe(true);
        expect(Number.isInteger(window.columns / barSteps(p))).toBe(true);
        expect(window.columns).toBeLessThanOrEqual(512);
        expect(window.columns).toBeGreaterThanOrEqual(20);
        const barEnd = meterPhase(p, timing.barQuarters);
        expect(barEnd).toMatchObject({ bar: 1, cell: 0, beat: 0, degrees: 0 });
        for (let step = 0; step < 25; step++) {
          const phase = meterPhase(p, step / subdivision);
          // Every actual layer onset lands on a common-grid tick even across bars.
          expect((phase.bar * timing.barTicks + phase.cell) % timing.stepStride).toBe(0);
        }
        const fit = fitProjectBars(p);
        const brute = Array.from({ length: 512 }, (_, i) => i + 1).find((bars) =>
          p.layers.every((layer) => bars * beatsPerBar * 4 * subdivision % (layer.steps * denominator) === 0));
        expect(fit).toBe(brute);
      }
  });
  it("independently decodes all 400 MIDI signatures, exact ends and balanced clipped notes", () => {
    for (let beatsPerBar = 1; beatsPerBar <= 16; beatsPerBar++)
      for (const denominator of denominators) for (const subdivision of subdivisions) {
        const p = { ...defaults(), beatsPerBar, denominator, subdivision, bars: 2 };
        p.layers = [{ ...p.layers[0]!, steps: 1, hits: 1, gate: 100 }];
        const midi = parseMidi(exportMidi(p));
        const end = 2 * beatsPerBar * 1920 / denominator, stepTicks = 480 / subdivision;
        expect(midi.tracks[0]).toContainEqual(expect.objectContaining({
          type: "timeSignature", numerator: beatsPerBar, denominator,
          metronome: 96 / denominator,
        }));
        let tick = 0, sounding = 0;
        const notes: number[] = [];
        for (const event of midi.tracks[1]!) {
          tick += event.deltaTime;
          if (event.type === "noteOn") { notes.push(tick); sounding++; }
          if (event.type === "noteOff") sounding--;
          expect(sounding).toBeGreaterThanOrEqual(0); expect(sounding).toBeLessThanOrEqual(1);
          expect(tick).toBeLessThanOrEqual(end);
        }
        expect(sounding).toBe(0);
        expect(notes).toEqual(Array.from({ length: Math.ceil(end / stepTicks) }, (_, n) => n * stepTicks));
        for (const track of midi.tracks) expect(track.reduce((sum, e) => sum + e.deltaTime, 0)).toBe(end);
      }
  });
  it("does not round short bars, force local restarts or hide fractional-step resolution", () => {
    const p = { ...defaults(), beatsPerBar: 1, denominator: 16 as const, subdivision: 3 as const, bars: 1 };
    expect(barSteps(p)).toBe(0.75);
    expect(meterTiming(p)).toMatchObject({ barQuarters: 0.25, barTicks: 3, stepStride: 4, ticksPerBeat: 3 });
    expect(gridWindow(p).columns).toBe(21);
    expect(meterPhase(p, 1 / 3)).toMatchObject({ bar: 1, cell: 1 });
    expect(meterPhase(p, 2 / 3)).toMatchObject({ bar: 2, cell: 2 });
    p.layers = [{ ...p.layers[0]!, hits: 1, gate: 100 }];
    const notes = parseMidi(exportMidi(p)).tracks[1]!.filter((e) => e.type === "noteOn" || e.type === "noteOff");
    expect(notes).toMatchObject([{ type: "noteOn", deltaTime: 0 }, { type: "noteOff", deltaTime: 120 }]);
  });
  it("migrates valid v3 to denominator four without rewriting stored bytes; v4 round-trips", () => {
    const current = defaults(), { denominator: _denominator, ...fields } = current;
    const old = { ...fields, version: 3, beatsPerBar: 7 }, text = JSON.stringify(old);
    const loaded = loadProject({ getItem: () => text });
    expect(loaded.warning).toBe("");
    expect(loaded.project).toEqual({ ...current, beatsPerBar: 7 });
    expect(parseProject(JSON.stringify(loaded.project))).toEqual(loaded.project);
    expect(exportMidi(loaded.project)).toEqual(exportMidi({ ...current, beatsPerBar: 7 }));
    expect(JSON.stringify(old)).toBe(text);
  });
  it("rejects unsupported/missing denominators and mixed legacy schemas", () => {
    const p = defaults();
    for (const denominator of [0, 3, 5, 6, 12, 32, -1, 1.5, "8", null, undefined])
      expect(() => validateProject({ ...p, denominator })).toThrow("denominator");
    for (const version of [2, 3]) expect(() => validateProject({ ...p, version })).toThrow("Mixed");
  });
});
