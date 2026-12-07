import { integer, modulo, type Layer, type Project, updateLayer } from "./model";

export function pattern(steps: number, hits: number, rotation = 0): boolean[] {
  integer(steps, 1, 64);
  integer(hits, 0, steps);
  if (!Number.isInteger(rotation)) throw new Error("Rotation must be an integer.");
  return Array.from({ length: steps }, (_, i) => (modulo(i - rotation, steps) * hits) % steps < hits);
}
export function actualPattern(layer: Layer): boolean[] {
  return pattern(layer.steps, layer.hits, layer.rotation).map((hit, cell) => layer.overrides[cell] ?? hit);
}
export function toggleCell(project: Project, id: string, cell: number): Project {
  const layer = project.layers.find((l) => l.id === id);
  if (!layer) throw new Error("Layer not found.");
  integer(cell, 0, layer.steps - 1);
  return updateLayer(project, id, { overrides: { ...layer.overrides, [cell]: !actualPattern(layer)[cell] } });
}
export function gcd(a: number, b: number): number {
  while (b !== 0) [a, b] = [b, a % b];
  return a;
}
/** LCM in bars, not steps. Bound each multiplication before it can grow large. */
export function fitProjectBars(project: Project): number | undefined {
  const bar = project.beatsPerBar * project.subdivision;
  let bars = 1;
  for (const layer of project.layers) {
    const needed = layer.steps / gcd(layer.steps, bar);
    const factor = needed / gcd(bars, needed);
    if (bars > 512 / factor) return undefined;
    bars *= factor;
  }
  return bars;
}
