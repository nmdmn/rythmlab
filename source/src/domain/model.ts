import { modes, type Mode } from "./scale";
import { drumParts, getDrumPart, type DrumPartId } from "./drums";

export const subdivisions = [2, 3, 4, 6, 8] as const;
export type Subdivision = (typeof subdivisions)[number];
export const denominators = [1, 2, 4, 8, 16] as const;
export type Denominator = (typeof denominators)[number];
export interface Layer {
  id: string;
  steps: number;
  name: string;
  hits: number;
  rotation: number;
  overrides: Record<string, boolean>;
  note: number;
  channel: number;
  kind: "melodic" | "drum";
  drumPart: DrumPartId;
  velocity: number;
  accent: number;
  gate: number;
  mute: boolean;
  solo: boolean;
}
export interface Project {
  version: 4;
  bpm: number;
  subdivision: Subdivision;
  beatsPerBar: number;
  denominator: Denominator;
  root: number;
  octave: number;
  mode: Mode;
  volume: number;
  duration: number;
  metronome: boolean;
  metronomeVolume: number;
  bars: number;
  layers: Layer[];
}
export const modulo = (value: number, n: number): number => ((value % n) + n) % n;
export function integer(value: unknown, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > max)
    throw new Error(`Expected an integer from ${min} to ${max}.`);
  return value;
}
function decimal(value: unknown, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max)
    throw new Error(`Expected a number from ${min} to ${max}.`);
  return value;
}
function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Expected an object.");
  return value as Record<string, unknown>;
}
function bool(value: unknown): boolean {
  if (typeof value !== "boolean") throw new Error("Expected true or false.");
  return value;
}
function text(value: unknown, max: number): string {
  if (typeof value !== "string" || !value.trim() || value.length > max) throw new Error(`Expected nonempty text (max ${max}).`);
  return value;
}
export function newLayer(steps: number, id: string = crypto.randomUUID()): Layer {
  integer(steps, 1, 64);
  return { id, steps, name: "New layer", hits: Math.min(3, steps), rotation: 0, overrides: {},
    note: 60, channel: 1, kind: "melodic", drumPart: "kick-right",
    velocity: 100, accent: 0, gate: 45, mute: false, solo: false };
}
export function defaults(): Project {
  const steps = 20;
  const layers = [
    { name: "Melodic 5", hits: 5, note: 60, channel: 1, rotation: 0 },
    { name: "Melodic 4", hits: 4, note: 60, channel: 2, rotation: 0 },
  ].map((settings) => ({ ...newLayer(steps), ...settings,
    drumPart: drumParts.find((part) => part.note === settings.note)?.id ?? "kick-right" }));
  return { version: 4, bpm: 84, subdivision: 4, beatsPerBar: 4, denominator: 4, root: 0, octave: 4,
    mode: "Ionian", volume: 0.7, duration: 30, metronome: false,
    metronomeVolume: 0.4, bars: 8, layers };
}
/** Strict boundary validator. Returns fresh, allow-listed data, never an input reference. */
export function validateProject(input: unknown): Project {
  const p = record(input);
  if (p.version !== 2 && p.version !== 3 && p.version !== 4) throw new Error("Unsupported project version. Legacy v1 projects cannot be loaded.");
  const legacy = p.version === 2;
  if ((legacy && "beatsPerBar" in p) || (!legacy && "steps" in p))
    throw new Error("Mixed project schemas are unsupported.");
  if (p.version !== 4 && "denominator" in p) throw new Error("Mixed project schemas are unsupported.");
  const denominator = p.version === 4 ? p.denominator : 4;
  if (!denominators.includes(denominator as Denominator)) throw new Error("Time signature denominator must be 1, 2, 4, 8 or 16.");
  const sharedSteps = legacy ? integer(p.steps, 1, 64) : undefined;
  const beatsPerBar = legacy ? 4 : integer(p.beatsPerBar, 1, 16);
  if (!Array.isArray(p.layers) || p.layers.length > 32) throw new Error("Expected 0–32 layers.");
  const ids = new Set<string>();
  const layers = p.layers.map((inputLayer): Layer => {
    const l = record(inputLayer);
    if ("length" in l || (legacy && "steps" in l)) throw new Error("Mixed or legacy per-layer lengths are unsupported.");
    const steps = sharedSteps ?? integer(l.steps, 1, 64);
    const id = text(l.id, 128);
    if (ids.has(id)) throw new Error("Duplicate layer ID.");
    ids.add(id);
    const overrides: Record<string, boolean> = {};
    for (const [key, value] of Object.entries(record(l.overrides))) {
      if (!/^(0|[1-9]\d*)$/.test(key)) throw new Error("Invalid override cell.");
      integer(Number(key), 0, steps - 1);
      overrides[key] = bool(value);
    }
    const note = integer(l.note, 0, 127);
    const kind = l.kind === undefined ? "melodic" : l.kind;
    if (kind !== "melodic" && kind !== "drum") throw new Error("Layer type must be Melodic or Drum.");
    // Older v2 layers retain their original melodic export, never inferred from names/ch10.
    const part = l.drumPart === undefined && kind === "melodic"
      ? drumParts.find((part) => part.note === note) ?? getDrumPart("kick-right")
      : getDrumPart(l.drumPart);
    return { id, steps, name: text(l.name, 120), hits: integer(l.hits, 0, steps),
      rotation: integer(l.rotation, 0, steps - 1), overrides, note, kind, drumPart: part.id,
      channel: integer(l.channel, 1, 16), velocity: integer(l.velocity, 1, 127),
      accent: integer(l.accent, 0, 64), gate: integer(l.gate, 1, 100),
      mute: bool(l.mute), solo: bool(l.solo) };
  });
  if (!subdivisions.includes(p.subdivision as Subdivision)) throw new Error("Invalid subdivision.");
  if (typeof p.mode !== "string" || !Object.hasOwn(modes, p.mode)) throw new Error("Invalid scale mode.");
  return { version: 4, beatsPerBar, denominator: denominator as Denominator, layers, bpm: integer(p.bpm, 20, 300),
    subdivision: p.subdivision as Subdivision, root: integer(p.root, 0, 11),
    octave: integer(p.octave, 3, 5), mode: p.mode as Mode, volume: decimal(p.volume, 0, 1),
    duration: integer(p.duration, 10, 65), metronome: bool(p.metronome),
    metronomeVolume: decimal(p.metronomeVolume, 0, 1), bars: integer(p.bars, 1, 512) };
}
/** May be fractional: a meter never changes or rounds the layer-step clock. */
export const barSteps = (project: Project): number => project.beatsPerBar * 4 * project.subdivision / project.denominator;
/** Explicit batch utility; the UI only resizes the selected layer. */
export function resize(project: Project, steps: number, id?: string): Project {
  integer(steps, 1, 64);
  if (id !== undefined && !project.layers.some((layer) => layer.id === id)) throw new Error("Layer not found.");
  return validateProject({ ...project, layers: project.layers.map((layer) => id !== undefined && layer.id !== id ? layer : ({
    ...layer, steps, hits: Math.min(layer.hits, steps), rotation: modulo(layer.rotation, steps),
    overrides: Object.fromEntries(Object.entries(layer.overrides).filter(([cell]) => Number(cell) < steps)),
  })) });
}
export function updateLayer(project: Project, id: string, patch: Partial<Omit<Layer, "id">>): Project {
  if (!project.layers.some((l) => l.id === id)) throw new Error("Layer not found.");
  return validateProject({ ...project, layers: project.layers.map((l) => l.id === id ? { ...l, ...patch } : l) });
}
export function addLayer(project: Project, copyId?: string): Project {
  if (project.layers.length >= 32) throw new Error("Maximum 32 layers.");
  const original = copyId === undefined ? undefined : project.layers.find((l) => l.id === copyId);
  if (copyId !== undefined && !original) throw new Error("Layer not found.");
  const layer = original ? { ...original, id: crypto.randomUUID(), name: `${original.name.slice(0, 113)} copy` } : newLayer(Math.max(1, Math.min(64, Math.ceil(barSteps(project)))));
  return validateProject({ ...project, layers: [...project.layers, layer] });
}
export function removeLayer(project: Project, id: string): Project {
  return validateProject({ ...project, layers: project.layers.filter((l) => l.id !== id) });
}
export function resetSequence(project: Project): Project {
  return validateProject({ ...project, layers: [], bpm: 120, subdivision: 4 });
}
export function activeLayers(project: Project): Layer[] {
  const solo = project.layers.some((l) => l.solo);
  return project.layers.filter((l) => !l.mute && (!solo || l.solo));
}
