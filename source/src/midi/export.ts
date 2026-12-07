import { activeLayers, validateProject, type Project } from "../domain/model";
import { eventGenerator } from "../domain/timeline";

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
export function exportMidi(input: Project): Uint8Array {
  const project = validateProject(input), layers = activeLayers(project);
  if (!layers.length) throw new Error("No active layers. Unmute or add a layer before exporting.");
  const mappings = new Set<string>();
  for (const layer of layers) {
    const key = `${layer.channel}:${layer.note}`;
    if (mappings.has(key)) throw new Error(`Duplicate MIDI mapping: channel ${layer.channel}, note ${layer.note}. Give active layers unique note/channel pairs or mute one.`);
    mappings.add(key);
  }
  const end = project.bars * 1920;
  const conductor = [
    nameEvent("Euclidean Rhythm Lab"),
    { tick: 0, order: -1, bytes: meta(81, be(Math.round(60e6 / project.bpm), 3)) },
    { tick: 0, order: -1, bytes: meta(88, [4, 2, 24, 8]) },
  ];
  const tracks = new Map(layers.map((l) => [l.id, [nameEvent(l.name)]]));
  const generate = eventGenerator(project), stepTicks = 480 / project.subdivision;
  for (let step = 0; step < project.bars * 4 * project.subdivision; step++) {
    for (const event of generate(step)) {
      const events = tracks.get(event.layerId)!;
      const on = step * stepTicks;
      events.push({ tick: on, order: 1, bytes: [0x90 | (event.channel - 1), event.note, event.velocity] });
      events.push({ tick: Math.min(end, on + Math.max(1, Math.round(stepTicks * event.gate / 100))),
        order: 0, bytes: [0x80 | (event.channel - 1), event.note, 0] });
    }
  }
  const result = chunk("MThd", [0, 1, ...be(layers.length + 1, 2), 1, 224]);
  append(result, track(conductor, end));
  for (const events of tracks.values()) append(result, track(events, end));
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
