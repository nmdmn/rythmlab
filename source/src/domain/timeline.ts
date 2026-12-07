import { activeLayers, type Project } from "./model";
import { actualPattern } from "./rhythm";
import { pitches } from "./scale";
import { exportMapping } from "./drums";

export interface StepEvent {
  layerId: string;
  step: number;
  cell: number;
  previewNote: number;
  note: number;
  channel: number;
  velocity: number;
  gate: number;
}
/** Compile once per immutable project snapshot; both audio and MIDI consume this. */
export function eventGenerator(project: Project): (step: number) => StepEvent[] {
  const assigned = pitches(project.root, project.octave, project.mode, project.layers.length);
  const active = new Set(activeLayers(project).map((l) => l.id));
  const tracks = project.layers.map((layer, index) => {
    const mask = actualPattern(layer);
    let hitIndex = 0;
    const velocities = mask.map((hit) => {
      if (!hit) return 0;
      const accented = layer.accent > 0 && hitIndex % layer.accent === 0;
      hitIndex++;
      return Math.min(127, layer.velocity + (accented ? 20 : 0));
    });
    return { layer, mask, velocities, previewNote: assigned[index]!, mapping: exportMapping(layer) };
  });
  return (step) => {
    return tracks.flatMap(({ layer, mask, velocities, previewNote, mapping }) => {
      const cell = step % layer.steps;
      return active.has(layer.id) && mask[cell] ? [{ layerId: layer.id, step, cell,
        previewNote, note: mapping.note, channel: mapping.channel,
        velocity: velocities[cell]!, gate: layer.gate }] : [];
    });
  };
}
export function* finiteEvents(project: Project, steps: number): Generator<StepEvent> {
  const generate = eventGenerator(project);
  for (let step = 0; step < steps; step++) yield* generate(step);
}
export const stepInterval = (project: Project): number => 60 / project.bpm / project.subdivision;
