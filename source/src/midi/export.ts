import { activeLayers, validateProject, type Project } from "../domain/model";
import { eventGenerator, type StepEvent } from "../domain/timeline";
import { exportMapping } from "../domain/drums";

type TimedBytes = { tick: number; order: number; bytes: number[] };
const append = (destination: number[], values: ArrayLike<number>): void => {
  for (let i = 0; i < values.length; i++) destination.push(values[i]!);
};
const be = (value: number, size: number): number[] =>
  Array.from({ length: size }, (_, i) => (value >>> ((size - i - 1) * 8)) & 255);
export function vlq(value: number): number[] {
  if (!Number.isInteger(value) || value < 0 || value > 0x0fffffff) throw new Error("Invalid MIDI delta.");
  const bytes = [value & 127];
  while ((value = Math.floor(value / 128)) > 0) bytes.unshift((value & 127) | 128);
  return bytes;
}
function chunk(name: string, data: number[]): number[] {
  const result = Array.from(name, (c) => c.charCodeAt(0));
  append(result, be(data.length, 4)); append(result, data);
  return result;
}
function meta(type: number, bytes: number[]): number[] {
  return [255, type, ...vlq(bytes.length), ...bytes];
}
function nameEvent(name: string): TimedBytes {
  return { tick: 0, order: -2, bytes: meta(3, Array.from(new TextEncoder().encode(name))) };
}
function track(events: TimedBytes[], end: number): number[] {
  events.sort((a, b) => a.tick - b.tick || a.order - b.order);
  const bytes: number[] = [];
  let previous = 0;
  for (const event of events) {
    append(bytes, vlq(event.tick - previous));
    append(bytes, event.bytes);
    previous = event.tick;
  }
  append(bytes, vlq(end - previous)); append(bytes, [255, 47, 0]);
  return chunk("MTrk", bytes);
}
function appendNote(events: TimedBytes[], event: StepEvent, on: number, end: number, stepTicks: number): void {
  events.push({ tick: on, order: 1, bytes: [0x90 | (event.channel - 1), event.note, event.velocity] });
  events.push({ tick: Math.min(end, on + Math.max(1, Math.round(stepTicks * event.gate / 100))),
    order: 0, bytes: [0x80 | (event.channel - 1), event.note, 0] });
}
export function exportMidi(input: Project): Uint8Array {
  const project = validateProject(input), layers = activeLayers(project);
  if (!layers.length) throw new Error("No active layers. Unmute or add a layer before exporting.");
  const mappings = new Map<string, "melodic" | "drum">();
  for (const layer of layers) {
    const { note, channel } = exportMapping(layer);
    const key = `${channel}:${note}`, existing = mappings.get(key);
    if (existing && !(existing === "drum" && layer.kind === "drum"))
      throw new Error(`Duplicate MIDI mapping: channel ${channel}, note ${note}. Give melodic layers unique note/channel pairs or mute one. Drum parts use channel 10.`);
    mappings.set(key, layer.kind);
  }
  const end = project.bars * project.beatsPerBar * 1920 / project.denominator;
  const conductor = [
    nameEvent("Euclidean Rhythm Lab"),
    { tick: 0, order: -1, bytes: meta(81, be(Math.round(60e6 / project.bpm), 3)) },
    { tick: 0, order: -1, bytes: meta(88, [project.beatsPerBar, Math.log2(project.denominator), 96 / project.denominator, 8]) },
  ];
  const tracks = new Map(layers.filter((l) => l.kind === "melodic").map((l) => [l.id, [nameEvent(l.name)]]));
  const drumIds = new Set(layers.filter((l) => l.kind === "drum").map((l) => l.id));
  const drumEvents = drumIds.size ? [nameEvent("Drums")] : undefined;
  const generate = eventGenerator(project), stepTicks = 480 / project.subdivision;
  for (let step = 0; step * stepTicks < end; step++) {
    const drumHits = new Map<number, StepEvent>();
    for (const event of generate(step)) {
      if (drumIds.has(event.layerId)) {
        const existing = drumHits.get(event.note);
        drumHits.set(event.note, existing ? { ...event, velocity: Math.max(existing.velocity, event.velocity),
          gate: Math.max(existing.gate, event.gate) } : event);
      } else appendNote(tracks.get(event.layerId)!, event, step * stepTicks, end, stepTicks);
    }
    if (drumEvents) for (const event of drumHits.values())
      appendNote(drumEvents, event, step * stepTicks, end, stepTicks);
  }
  const result = chunk("MThd", [0, 1, ...be(tracks.size + 1 + Number(!!drumEvents), 2), 1, 224]);
  append(result, track(conductor, end));
  for (const events of tracks.values()) append(result, track(events, end));
  if (drumEvents) append(result, track(drumEvents, end));
  return new Uint8Array(result);
}
export function downloadMidi(project: Project): void {
  const bytes = exportMidi(project);
  const url = URL.createObjectURL(new Blob([new Uint8Array(bytes).buffer], { type: "audio/midi" }));
  const anchor = document.createElement("a");
  anchor.href = url; anchor.download = "euclidean-rhythm.mid";
  document.body.append(anchor); anchor.click(); anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
