import type { Page } from "@playwright/test";
import { Buffer } from "node:buffer";
import { readFile } from "node:fs/promises";
import { parseMidi } from "midi-file";
import { expect, setNumerator } from "./browser";
import { defaults, denominators, newLayer, subdivisions } from "../src/domain/model";
import { storageKey } from "../src/ui/persistence";

export async function checkMeterInputs(page: Page): Promise<void> {
  await page.goto("/");
  const numerator = page.getByLabel("Time signature numerator", { exact: true });
  const denominator = page.getByLabel("Time signature denominator", { exact: true });
  await expect(numerator).toHaveAttribute("type", "number");
  await expect(denominator).toHaveAttribute("type", "number");
  await expect(numerator).toHaveValue("5"); await expect(denominator).toHaveValue("4");
  await denominator.press("ArrowUp"); await expect(denominator).toHaveValue("8");
  await denominator.press("ArrowUp"); await expect(denominator).toHaveValue("16");
  await denominator.press("ArrowUp"); await expect(denominator).toHaveValue("16");
  await denominator.press("ArrowDown"); await expect(denominator).toHaveValue("8");
  await denominator.fill("4"); await denominator.press("Tab");
  const before = await page.evaluate((key) => localStorage.getItem(key), storageKey);
  for (const bad of ["3", "5", "6", "12", "0", "32", "1.5", ""]) {
    await denominator.fill(bad); await denominator.press("Tab");
    await expect(denominator).toHaveValue("4");
    await expect(page.locator("#notice")).toContainText("allowed values are 1, 2, 4, 8, 16");
    expect(await page.evaluate((key) => localStorage.getItem(key), storageKey)).toBe(before);
  }
  for (const bad of ["0", "17", "2.5", ""]) {
    await numerator.fill(bad); await numerator.press("Tab");
    await expect(numerator).toHaveValue("5");
    expect(await page.evaluate((key) => localStorage.getItem(key), storageKey)).toBe(before);
  }
  // All 400 supported combinations through the two real inputs and subdivision control.
  for (let n = 1; n <= 16; n++) {
    await setNumerator(page, String(n));
    for (const d of denominators) {
      await denominator.fill(String(d)); await denominator.press("Tab");
      for (const subdivision of subdivisions) {
        await page.getByLabel("Subdivision", { exact: true }).selectOption(String(subdivision));
        const perQuarter = Array.from({ length: 24 }, (_, i) => i + 1)
          .find((q) => q % subdivision === 0 && q * 4 % d === 0)!;
        const ticksPerBeat = perQuarter * 4 / d;
        const state = await page.locator(".global-time-ring").evaluate((ring) => ({
          beats: ring.querySelectorAll(".global-beat-segment").length,
          ticks: Array.from(ring.querySelectorAll<SVGElement>(".global-tick")).map((tick) =>
            [Number(tick.dataset.beat), Number(tick.dataset.subdivision)]),
          description: ring.getAttribute("aria-label"),
          current: ring.querySelectorAll(".global-tick.is-current").length,
        }));
        expect(state.beats).toBe(n);
        expect(state.ticks).toEqual(Array.from({ length: n * ticksPerBeat }, (_, i) => [Math.floor(i / ticksPerBeat), i % ticksPerBeat]));
        expect(state.description).toContain(`Global bar ${n}/${d}`);
        expect(state.current).toBe(1);
        await expect(page.locator(".meter-badge")).toHaveText(`${n} / ${d}`);
        expect(await page.locator("#grid table").getAttribute("data-columns")).toMatch(/^\d+$/);
      }
    }
  }
  const p = defaults();
  p.beatsPerBar = 7; p.denominator = 8; p.bars = 1;
  p.layers = [{ ...p.layers[0]!, steps: 7, hits: 3, gate: 100 }];
  await page.getByLabel("Import JSON", { exact: true }).setInputFiles({
    name: "7-8.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(p)),
  });
  await expect(denominator).toHaveValue("8");
  await expect(numerator).toHaveValue("7");
  await expect(page.locator(".global-tick")).toHaveCount(14);
  await page.reload();
  await expect(denominator).toHaveValue("8");
  await page.locator("summary").click();
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "↓ Export MIDI", exact: true }).click();
  const midi = parseMidi(await readFile((await (await pending).path())!));
  expect(midi.tracks[0]).toContainEqual(expect.objectContaining({ type: "timeSignature", numerator: 7, denominator: 8 }));
  expect(midi.tracks[1]!.reduce((tick, e) => tick + e.deltaTime, 0)).toBe(1680);
  let tick = 0;
  expect(midi.tracks[1]!.map((e) => ({ ...e, tick: tick += e.deltaTime })).filter((e) => e.type === "noteOn").map((e) => e.tick))
    .toEqual([0, 360, 600, 840, 1200, 1440]);
  // An old v3 loads as n/4 in memory, without rewriting the original bytes.
  const { denominator: _denominator, ...oldFields } = defaults();
  const old = JSON.stringify({ ...oldFields, version: 3, beatsPerBar: 6 });
  await page.evaluate(({ key, old }) => localStorage.setItem(key, old), { key: storageKey, old });
  await page.reload();
  await expect(numerator).toHaveValue("6"); await expect(denominator).toHaveValue("4");
  expect(await page.evaluate((key) => localStorage.getItem(key), storageKey)).toBe(old);
  // A bar may end between layer steps. The outer clock must still advance/wrap.
  await setNumerator(page, "1");
  await denominator.fill("16"); await denominator.press("Tab");
  await page.getByLabel("Subdivision", { exact: true }).selectOption("2");
  await page.getByLabel("BPM", { exact: true }).fill("20"); await page.getByLabel("BPM", { exact: true }).press("Tab");
  await expect(page.locator(".global-tick")).toHaveCount(1);
  await expect(page.locator("#wheel-explanation")).toContainText("every 2 ticks");
  await page.getByRole("button", { name: "▶ Play", exact: true }).click();
  await expect.poll(async () => Number(await page.locator("#wheel").getAttribute("data-quarter"))).toBeGreaterThan(0.27);
  const phase = await page.locator("#wheel").evaluate((node) => ({
    quarter: Number((node as HTMLElement).dataset.quarter),
    step: Number((node as HTMLElement).dataset.absoluteStep),
    rotation: Number((node.querySelector(".global-playhead")!.getAttribute("transform")!).match(/rotate\(([^ ]+)/)![1]),
  }));
  expect(phase.rotation).toBeCloseTo((phase.quarter % 0.25) * 1440);
  expect(phase.step).toBe(Math.floor(phase.quarter * 2));
  // Change while playing must stop/reset, retain layer patterns, and save v4.
  await denominator.fill("8"); await denominator.press("Tab");
  await expect(page.locator("#notice")).toContainText("stopped and reset");
  await expect(page.locator("#wheel")).toHaveAttribute("data-quarter", "0");
  const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), storageKey);
  expect(saved).toMatchObject({ version: 4, denominator: 8, beatsPerBar: 1 });
  expect(saved.layers).toEqual(oldFields.layers);
  const maximum = { ...defaults(), beatsPerBar: 16, denominator: 1 as const, subdivision: 8 as const,
    layers: Array.from({ length: 32 }, (_, i) => ({ ...newLayer(64), name: `Max ${i + 1}` })) };
  await page.getByLabel("Import JSON", { exact: true }).setInputFiles({
    name: "maximum-meter.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(maximum)),
  });
  await expect(page.locator(".global-tick")).toHaveCount(512);
  await expect(page.locator(".layer-ring")).toHaveCount(32);
  await expect(page.locator("#grid .grid-cell")).toHaveCount(16384);
  await page.setViewportSize({ width: 768, height: 1000 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
}
