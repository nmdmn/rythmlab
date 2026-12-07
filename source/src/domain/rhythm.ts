import { integer, modulo, type Layer, type Project, updateLayer } from "./model";

export function pattern(steps: number, hits: number, rotation = 0): boolean[] {
  integer(steps, 1, 64);
  integer(hits, 0, steps);
  if (!Number.isInteger(rotation)) throw new Error("Rotation must be an integer.");
  return Array.from({ length: steps }, (_, i) => (modulo(i - rotation, steps) * hits) % steps < hits);
}
export function actualPattern(layer: Layer, steps: number): boolean[] {
  return pattern(steps, layer.hits, layer.rotation).map((hit, cell) => layer.overrides[cell] ?? hit);
}
export function toggleCell(project: Project, id: string, cell: number): Project {
  integer(cell, 0, project.steps - 1);
  const layer = project.layers.find((l) => l.id === id);
  if (!layer) throw new Error("Layer not found.");
  return updateLayer(project, id, { overrides: { ...layer.overrides, [cell]: !actualPattern(layer, project.steps)[cell] } });
}
export function gcd(a: number, b: number): number {
  while (b !== 0) [a, b] = [b, a % b];
  return a;
}
export const fitBars = (steps: number, subdivision: number): number => steps / gcd(steps, 4 * subdivision);
