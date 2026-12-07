import { afterEach, describe, expect, it, vi } from "vitest";
import { defaults } from "../src/domain/model";
import { Transport } from "../src/audio/transport";

function fakeContext(resume: () => Promise<void> = async () => {}) {
  const starts: number[] = [];
  let nodes = 0;
  const param = () => ({ value: 1, setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn(), cancelScheduledValues: vi.fn() });
  const node = () => {
    nodes++;
    let disconnected = false;
    const self = { gain: param(), frequency: param(), onended: null,
      connect: (_target: unknown) => self,
      disconnect: () => { if (!disconnected) { disconnected = true; nodes--; } },
      start: (time: number) => starts.push(time), stop: vi.fn() };
    return self;
  };
  const context = { currentTime: 0, state: "running", resume, close: async () => {}, onstatechange: null,
    destination: {}, createGain: node, createOscillator: node };
  return { context: context as unknown as AudioContext, clock: context, starts, nodes: () => nodes };
}
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
describe("audio clock ownership", () => {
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
