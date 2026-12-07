import { describe, expect, it } from "vitest";
import { defaults, denominators, newLayer, subdivisions } from "../src/domain/model";
import { cyclePosition, subdivisionLabel, wheelGeometry } from "../src/ui/wheel";

describe("outer global time and inner local cycles", () => {
  it("groups every supported meter/subdivision into the correct beats and ticks", () => {
    for (let beatsPerBar = 1; beatsPerBar <= 16; beatsPerBar++) for (const subdivision of subdivisions) {
      const p = { ...defaults(), beatsPerBar, subdivision };
      const geometry = wheelGeometry(p);
      expect(geometry.beats).toHaveLength(beatsPerBar);
      expect(geometry.ticks).toHaveLength(beatsPerBar * subdivision);
      for (let beat = 0; beat < beatsPerBar; beat++) {
        const group = geometry.ticks.filter((tick) => tick.beat === beat);
        expect(group.map((tick) => tick.subdivision)).toEqual(Array.from({ length: subdivision }, (_, i) => i));
        expect(group[0]!.cell).toBe(beat * subdivision);
        expect(geometry.beats[beat]!.path).not.toMatch(/NaN|Infinity/);
        for (const tick of group) {
          expect(tick.label).toContain(`subdivision ${tick.subdivision + 1} of ${subdivision} (${subdivisionLabel(subdivision)} layer grid)`);
          expect(tick.angle).toBeCloseTo(tick.cell * 2 * Math.PI / (beatsPerBar * subdivision) - Math.PI / 2);
        }
      }
    }
  });
  it("keeps all geometry finite, inside the canvas and global time outside all local rings", () => {
    for (let beatsPerBar = 1; beatsPerBar <= 16; beatsPerBar++) for (const subdivision of subdivisions) for (const denominator of denominators)
      for (const lengths of [[], [1], [64], Array(32).fill(64) as number[]]) {
        const p = { ...defaults(), beatsPerBar, denominator, subdivision,
          layers: lengths.map((steps, index) => newLayer(steps, `layer-${index}`)) };
        const geometry = wheelGeometry(p);
        expect(geometry.radii).toHaveLength(lengths.length);
        for (const radius of geometry.radii) {
          expect(radius + 12).toBeLessThan(geometry.globalRadius - 19);
          expect(Number.isFinite(radius)).toBe(true);
        }
        for (const tick of geometry.ticks) for (const point of [tick.from, tick.to]) {
          expect(point.x).toBeGreaterThan(0); expect(point.x).toBeLessThan(geometry.size);
          expect(point.y).toBeGreaterThan(0); expect(point.y).toBeLessThan(geometry.size);
        }
        for (const beat of geometry.beats) {
          expect(beat.label.x - 12).toBeGreaterThan(0);
          expect(beat.label.x + 12).toBeLessThan(geometry.size);
          expect(beat.label.y - 12).toBeGreaterThan(0);
          expect(beat.label.y + 12).toBeLessThan(geometry.size);
        }
      }
  });
  it("tracks global bars and every local length independently across wraps and long playback", () => {
    for (let beats = 1; beats <= 16; beats++) for (const d of subdivisions) {
      const bar = beats * d;
      for (let n = 1; n <= 64; n++) for (const step of [0, 1, n, bar - 1, bar, bar + 1, bar * 101 + 17]) {
        expect(cyclePosition(step, bar)).toEqual({ cell: step % bar, degrees: (step % bar) * 360 / bar });
        expect(cyclePosition(step, n)).toEqual({ cell: step % n, degrees: (step % n) * 360 / n });
      }
    }
    expect(cyclePosition(28, 28).cell).toBe(0);
    expect(cyclePosition(28, 7).cell).toBe(0);
    expect(cyclePosition(28, 5).cell).toBe(3);
    expect(cyclePosition(0, 64)).toEqual({ cell: 0, degrees: 0 });
  });
});
