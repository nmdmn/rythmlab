import type { Project } from "./model";

export function gcd(a: number, b: number): number {
  while (b !== 0) [a, b] = [b, a % b];
  return a;
}
/** Exact common lattice for denominator beats and the independent layer grid. */
export function meterTiming(project: Project) {
  const { denominator, subdivision, beatsPerBar } = project;
  const beatDivisor = denominator / gcd(denominator, 4);
  const ticksPerQuarter = subdivision * beatDivisor / gcd(subdivision, beatDivisor);
  const ticksPerBeat = ticksPerQuarter * 4 / denominator;
  return { ticksPerQuarter, ticksPerBeat, barTicks: beatsPerBar * ticksPerBeat,
    stepStride: ticksPerQuarter / subdivision, beatQuarters: 4 / denominator,
    barQuarters: beatsPerBar * 4 / denominator };
}
export function meterPhase(project: Project, quarter: number) {
  const timing = meterTiming(project);
  const bar = Math.floor(quarter / timing.barQuarters);
  const position = quarter - bar * timing.barQuarters;
  const cell = Math.min(timing.barTicks - 1, Math.floor(position * timing.ticksPerQuarter + 1e-8));
  return { ...timing, bar, cell, beat: Math.floor(cell / timing.ticksPerBeat),
    degrees: position * 360 / timing.barQuarters };
}
