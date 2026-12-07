export const modes = {
  Ionian: [0, 2, 4, 5, 7, 9, 11],
  Dorian: [0, 2, 3, 5, 7, 9, 10],
  Phrygian: [0, 1, 3, 5, 7, 8, 10],
  Lydian: [0, 2, 4, 6, 7, 9, 11],
  Mixolydian: [0, 2, 4, 5, 7, 9, 10],
  Aeolian: [0, 2, 3, 5, 7, 8, 10],
  Locrian: [0, 1, 3, 5, 6, 8, 10],
  "Harmonic minor": [0, 2, 3, 5, 7, 8, 11],
  "Melodic minor": [0, 2, 3, 5, 7, 9, 11],
  Chromatic: Array.from({ length: 12 }, (_, i) => i),
} as const;
export type Mode = keyof typeof modes;
export const noteNames = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"] as const;
export function pitches(root: number, octave: number, mode: Mode, count: number): number[] {
  const base = 12 * (octave + 1) + root;
  const notes: number[] = [];
  for (let oct = 0; base + oct * 12 <= 96; oct++) {
    for (const interval of modes[mode]) if (base + oct * 12 + interval <= 96) notes.push(base + oct * 12 + interval);
  }
  return Array.from({ length: count }, (_, i) => notes[i % notes.length]!);
}
export const frequency = (note: number): number => 440 * 2 ** ((note - 69) / 12);
export const pitchLabel = (note: number): string => `${noteNames[note % 12]}${Math.floor(note / 12) - 1}`;
