import { barSteps, type Layer, type Project } from "../domain/model";
import { actualPattern } from "../domain/rhythm";
import { gcd } from "../domain/meter";

/** A bounded whole-bar window, long enough to inspect every local pattern. */
export function gridWindow(project: Project, step = 0): { start: number; columns: number } {
  const bar = barSteps(project);
  const longest = Math.max(bar, ...project.layers.map((layer) => layer.steps));
  const numerator = project.beatsPerBar * 4 * project.subdivision;
  // Whole bars AND whole layer cells: e.g. 1/16 at eighths needs two bars per cell.
  const aligned = numerator / gcd(numerator, project.denominator);
  const columns = Math.ceil(longest / aligned) * aligned;
  return { start: Math.floor(step / columns) * columns, columns };
}

/** Repeated cells are projections of one local pattern, never independent copies. */
export function gridCells(layer: Layer, start: number, columns: number) {
  const mask = actualPattern(layer);
  return Array.from({ length: columns }, (_, column) => {
    const step = start + column, cell = step % layer.steps;
    return { column, step, cell, hit: mask[cell]!,
      manual: Object.hasOwn(layer.overrides, cell), cycleStart: cell === 0 };
  });
}
