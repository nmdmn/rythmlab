import { type Project, type Subdivision } from "../domain/model";
import { meterTiming } from "../domain/meter";

export const subdivisionLabel = (subdivision: Subdivision): string =>
  ({ 2: "1/8", 3: "1/8 triplet", 4: "1/16", 6: "1/16 triplet", 8: "1/32" })[subdivision];

export function cyclePosition(step: number, length: number) {
  const cell = step % length;
  return { cell, degrees: cell * 360 / length };
}
export const wheelPoint = (center: number, radius: number, angle: number) =>
  ({ x: center + radius * Math.cos(angle), y: center + radius * Math.sin(angle) });

/** Separate scales: the outside is one bar, each inside ring is a local cycle. */
export function wheelGeometry(project: Project) {
  const timing = meterTiming(project), steps = timing.barTicks, count = project.layers.length;
  const spread = Math.max(0, count - 1) * 28;
  const inner = Math.max(90, ...project.layers.map((layer) => layer.steps * 3.5), steps * 4.5 - spread - 48);
  const radii = project.layers.map((_layer, index) => inner + index * 28);
  const globalRadius = Math.max(inner + spread + 48, steps * 4.5);
  const center = globalRadius + 44;
  const anglePerBeat = 2 * Math.PI / project.beatsPerBar;
  const gap = Math.min(0.025, anglePerBeat * 0.06);
  const beats = Array.from({ length: project.beatsPerBar }, (_, beat) => {
    const start = beat * anglePerBeat - Math.PI / 2 + gap;
    const end = (beat + 1) * anglePerBeat - Math.PI / 2 - gap;
    const a = wheelPoint(center, globalRadius, start), b = wheelPoint(center, globalRadius, end);
    return { beat, label: wheelPoint(center, globalRadius + 28, (beat + 0.5) * anglePerBeat - Math.PI / 2),
      path: `M ${a.x} ${a.y} A ${globalRadius} ${globalRadius} 0 ${end - start > Math.PI ? 1 : 0} 1 ${b.x} ${b.y}` };
  });
  const ticks = Array.from({ length: steps }, (_, cell) => {
    const beat = Math.floor(cell / timing.ticksPerBeat), subdivision = cell % timing.ticksPerBeat;
    const angle = 2 * Math.PI * cell / steps - Math.PI / 2;
    return { cell, beat, subdivision, angle,
      from: wheelPoint(center, globalRadius - (subdivision === 0 ? 13 : 6), angle),
      to: wheelPoint(center, globalRadius + (subdivision === 0 ? 13 : 6), angle),
      label: `Beat ${beat + 1}, ${timing.stepStride === 1 ? "subdivision" : "timing tick"} ${subdivision + 1} of ${timing.ticksPerBeat} (${subdivisionLabel(project.subdivision)} layer grid), bar tick ${cell + 1} of ${steps}` };
  });
  return { ...timing, steps, radii, globalRadius, center, size: center * 2, beats, ticks };
}
