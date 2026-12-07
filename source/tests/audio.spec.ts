import { expect, test } from "./browser";

test("offline click renders: matrix, coincident headroom, onset and silence", async ({ page }) => {
  await page.goto("/");
  const results = await page.evaluate(async () => {
    const path = "/src/audio/click.ts";
    const { click } = await import(/* @vite-ignore */ path);
    const results: { bpm: number; d: number; peak: number; first: number; tail: number; finite: boolean }[] = [];
    for (const bpm of [20, 84, 300]) for (const d of [2, 3, 4, 6, 8]) {
      const rate = 48000, interval = 60 / bpm / d, onset = 0.01;
      const context = new OfflineAudioContext(1, rate / 4, rate);
      const bus = context.createGain(); bus.gain.value = 0.7 / 33; bus.connect(context.destination);
      for (let i = 0; i < 33; i++) click(context, bus, 60 + (i % 7), onset, 65, interval, 1);
      const buffer = (await context.startRendering()).getChannelData(0);
      let peak = 0, first = -1, tail = 0, finite = true;
      const end = Math.ceil((onset + Math.min(0.065, interval * 0.8)) * rate) + 2;
      for (let i = 0; i < buffer.length; i++) {
        const value = Math.abs(buffer[i]!);
        finite &&= Number.isFinite(value);
        peak = Math.max(peak, value);
        if (value > 1e-10 && first < 0) first = i;
        if (i > end) tail = Math.max(tail, value);
      }
      results.push({ bpm, d, peak, first, tail, finite });
    }
    return results;
  });
  for (const result of results) {
    expect(result.finite).toBe(true);
    expect(result.peak).toBeGreaterThan(0.005);
    expect(result.peak).toBeLessThan(0.95);
    expect(Math.abs(result.first - 480)).toBeLessThanOrEqual(1);
    expect(result.tail).toBe(0);
  }
});

test("real AudioContext rapid start/stop, resume cancellation and teardown", async ({ page }) => {
  await page.goto("/");
  const result = await page.evaluate(async () => {
    const transportPath = "/src/audio/transport.ts", modelPath = "/src/domain/model.ts";
    const { Transport } = await import(/* @vite-ignore */ transportPath);
    const { defaults } = await import(/* @vite-ignore */ modelPath);
    const transport = new Transport();
    const pending = transport.start(defaults()); transport.stop(); await pending;
    const cancelled = transport.diagnostics.status;
    for (let i = 0; i < 50; i++) { await transport.start(defaults()); transport.stop(); }
    await new Promise((resolve) => setTimeout(resolve, 30));
    const final = transport.diagnostics;
    await transport.dispose();
    return { cancelled, final };
  });
  expect(result.cancelled).toBe("stopped");
  expect(result.final.status).toBe("stopped");
  expect(result.final.voices).toBe(0);
});

test("audio interruption stops owned playback rather than silently continuing", async ({ page }) => {
  await page.goto("/");
  const result = await page.evaluate(async () => {
    const transportPath = "/src/audio/transport.ts", modelPath = "/src/domain/model.ts";
    const { Transport } = await import(/* @vite-ignore */ transportPath);
    const { defaults } = await import(/* @vite-ignore */ modelPath);
    const context = new AudioContext();
    const messages: string[] = [];
    let stopped!: () => void;
    const interrupted = new Promise<void>((resolve) => { stopped = resolve; });
    const transport = new Transport({ status: (_state: string, message: string) => {
      messages.push(message); if (message.includes("suspended")) stopped();
    } }, () => context);
    await transport.start(defaults());
    await context.suspend();
    await interrupted;
    const final = transport.diagnostics;
    await transport.dispose();
    return { final, messages };
  });
  expect(result.final.status).toBe("stopped");
  expect(result.final.voices).toBe(0);
  expect(result.messages.some((message) => message.includes("suspended"))).toBe(true);
});
