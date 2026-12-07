/** Operator-confirmed DAW convention: C1=36. Preview pitch labels use C4=60. */
export const drumParts = [
  { id: "kick-left", name: "Kick Left", pitch: "B0", note: 35 },
  { id: "kick-right", name: "Kick Right", pitch: "C1", note: 36 },
  { id: "snare", name: "Snare", pitch: "D1", note: 38 },
  { id: "snare-flam", name: "Snare Flam", pitch: "D#1", note: 39 },
  { id: "tom-4", name: "Tom 4", pitch: "F1", note: 41 },
  { id: "tom-3", name: "Tom 3", pitch: "G1", note: 43 },
  { id: "tom-2", name: "Tom 2", pitch: "A1", note: 45 },
  { id: "tom-1", name: "Tom 1", pitch: "B1", note: 47 },
  { id: "hh-open-3", name: "HH Open 3", pitch: "C2", note: 48 },
  { id: "hh-open-2", name: "HH Open 2", pitch: "C#2", note: 49 },
  { id: "hh-open-1", name: "HH Open 1", pitch: "D2", note: 50 },
  { id: "hh-closed-tip", name: "HH Closed Tip", pitch: "D#2", note: 51 },
  { id: "hh-closed-edge", name: "HH Closed Edge", pitch: "E2", note: 52 },
  { id: "crash-left", name: "Crash Left", pitch: "F#2", note: 54 },
  { id: "choke-crash-left", name: "Choke (Crash Left)", pitch: "G2", note: 55 },
  { id: "crash-right", name: "Crash Right", pitch: "G#2", note: 56 },
  { id: "choke-crash-right", name: "Choke (Crash Right)", pitch: "A2", note: 57 },
  { id: "ride-tip", name: "Ride Tip", pitch: "A#2", note: 58 },
  { id: "ride-bell", name: "Ride Bell", pitch: "B2", note: 59 },
  { id: "ride-crash", name: "Ride Crash", pitch: "C3", note: 60 },
  { id: "big-crash", name: "Big Crash", pitch: "C#3", note: 61 },
  { id: "choke-big-crash", name: "Choke (Big Crash)", pitch: "D3", note: 62 },
  { id: "china-left", name: "China Left", pitch: "D#3", note: 63 },
  { id: "choke-china-left", name: "Choke (China Left)", pitch: "E3", note: 64 },
  { id: "china-right", name: "China Right", pitch: "F3", note: 65 },
  { id: "choke-china-right", name: "Choke (China Right)", pitch: "F#3", note: 66 },
  { id: "stack", name: "Stack", pitch: "G3", note: 67 },
  { id: "splash-left", name: "Splash Left", pitch: "G#3", note: 68 },
  { id: "choke-splash-left", name: "Choke (Splash Left)", pitch: "A3", note: 69 },
  { id: "splash-right", name: "Splash Right", pitch: "A#3", note: 70 },
  { id: "choke-splash-right", name: "Choke (Splash Right)", pitch: "B3", note: 71 },
  { id: "bell", name: "Bell", pitch: "C4", note: 72 },
  { id: "choke-bell", name: "Choke (Bell)", pitch: "C#4", note: 73 },
] as const;

export type DrumPart = (typeof drumParts)[number];
export type DrumPartId = DrumPart["id"];
const partsById = new Map<string, DrumPart>(drumParts.map((part) => [part.id, part]));
export function getDrumPart(id: unknown): DrumPart {
  const part = typeof id === "string" ? partsById.get(id) : undefined;
  if (!part) throw new Error("Unknown drum part. Choose one of the supplied drum articulations.");
  return part;
}
export function exportMapping(layer: {
  kind: "melodic" | "drum"; drumPart: DrumPartId; note: number; channel: number;
}): { note: number; channel: number } {
  return layer.kind === "drum" ? { note: getDrumPart(layer.drumPart).note, channel: 10 }
    : { note: layer.note, channel: layer.channel };
}
