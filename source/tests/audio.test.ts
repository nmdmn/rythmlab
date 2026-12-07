import { afterEach, describe, expect, it, vi } from "vitest";
import { defaults } from "../src/domain/model";
import { Transport } from "../src/audio/transport";
import { frequency } from "../src/domain/scale";

function fakeContext(resume: () => Promise<void> = async () => {}) {
  const starts: number[] = [];
  const tones: { time: number; hz: number }[] = [];
  let nodes = 0;
  const param = () => ({ value: 1, setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn(), cancelScheduledValues: vi.fn() });
  const node = () => {
    nodes++;
    let disconnected = false;
    const self = { gain: param(), frequency: param(), onended: null,
      connect: (_target: unknown) => self,
      disconnect: () => { if (!disconnected) { disconnected = true; nodes--; } },
      start: (time: number) => { starts.push(time); tones.push({ time, hz: self.frequency.value }); }, stop: vi.fn() };
    return self;
  };
  const context = { currentTime: 0, state: "running", resume, close: async () => {}, onstatechange: null,
    destination: {}, createGain: node, createOscillator: node };
  return { context: context as unknown as AudioContext, clock: context, starts, tones, nodes: () => nodes };
}
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
describe("audio clock ownership", () => {
  it("schedules sixteenth metronome beats independently of slower eighth-note layer steps", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("requestAnimationFrame", (_cb: FrameRequestCallback) => 1);
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    const fake = fakeContext(), p = defaults();
    p.bpm = 120; p.beatsPerBar = 3; p.denominator = 16; p.subdivision = 2; p.metronome = true;
    p.layers = [{ ...p.layers[0]!, steps: 1, hits: 1 }];
    const transport = new Transport({}, () => fake.context);
    await transport.start(p);
    for (let i = 1; i <= 30; i++) { fake.clock.currentTime = i * 0.025; transport.pump(); }
    const times = (note: number) => fake.tones.filter((t) => Math.abs(t.hz - frequency(note)) < 0.001)
      .map((t) => Number(t.time.toFixed(5)));
    expect(times(60)).toEqual([0.05, 0.3, 0.55, 0.8]);
    expect(times(84)).toEqual([0.05, 0.425, 0.8]);
    expect(times(79)).toEqual([0.175, 0.3, 0.55, 0.675]);
    fake.clock.currentTime = 3; fake.tones.length = 0; transport.pump();
    expect(fake.tones.every((tone) => tone.time >= 3)).toBe(true);
    await transport.dispose(); await vi.advanceTimersByTimeAsync(20);
    expect(fake.nodes()).toBe(0);
  });
  it("uses 7/4 downbeats, a shared clock and independent 7/16 layer onsets", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("requestAnimationFrame", (_cb: FrameRequestCallback) => 1);
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    const fake = fakeContext();
    const p = defaults();
    p.bpm = 120; p.beatsPerBar = 7; p.metronome = true;
    p.layers = [{ ...p.layers[0]!, steps: 7, hits: 1 }];
    const transport = new Transport({}, () => fake.context);
    await transport.start(p);
    for (let step = 1; step <= 28; step++) {
      fake.clock.currentTime = 0.05 + step * 0.125 - 0.05;
      transport.pump();
    }
    const times = (note: number) => fake.tones.filter((tone) => Math.abs(tone.hz - frequency(note)) < 0.001)
      .map((tone) => Number(tone.time.toFixed(5)));
    expect(times(60)).toEqual([0.05, 0.925, 1.8, 2.675, 3.55]);
    expect(times(84)).toEqual([0.05, 3.55]);
    expect(times(79)).toEqual([0.55, 1.05, 1.55, 2.05, 2.55, 3.05]);
    await transport.dispose();
    await vi.advanceTimersByTimeAsync(20);
    expect(fake.nodes()).toBe(0);
  });
  it("cancels a pending resume and does not create resources later", async () => {
    vi.useFakeTimers();
    let resolve!: () => void;
    const fake = fakeContext(() => new Promise<void>((done) => { resolve = done; }));
    const transport = new Transport({}, () => fake.context);
    const pending = transport.start(defaults());
    transport.stop(); resolve(); await pending;
    expect(transport.diagnostics.status).toBe("stopped");
    expect(fake.nodes()).toBe(0);
    await transport.dispose();
  });
  it("cleans 50 rapid sessions, uses absolute timing and skips stalls", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("requestAnimationFrame", (_cb: FrameRequestCallback) => 1);
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    const fake = fakeContext();
    const reports: string[] = [];
    const transport = new Transport({ status: (_s, message) => reports.push(message) }, () => fake.context);
    for (let i = 0; i < 50; i++) { await transport.start(defaults()); transport.stop(); }
    await vi.advanceTimersByTimeAsync(20);
    expect(fake.nodes()).toBe(0);
    expect(vi.getTimerCount()).toBe(0);
    await transport.start(defaults());
    fake.starts.length = 0;
    fake.clock.currentTime = 3;
    transport.pump();
    expect(fake.starts.every((time) => time >= 3)).toBe(true);
    expect(reports.some((message) => message.includes("underrun"))).toBe(true);
    transport.stop(); await vi.advanceTimersByTimeAsync(20);
    expect(fake.nodes()).toBe(0);
    await transport.dispose();
  });
});
