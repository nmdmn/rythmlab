import type { Page } from "@playwright/test";
import { Buffer } from "node:buffer";
import { expect } from "./browser";
import { defaults, newLayer, subdivisions, type Project } from "../src/domain/model";
import { storageKey } from "../src/ui/persistence";

export async function checkWheel(page: Page): Promise<void> {
  await page.goto("/");
  // Use real controls across all 80 supported setups, not only a selected example.
  for (let beats = 1; beats <= 16; beats++) {
    await page.getByLabel("Time signature", { exact: true }).selectOption(String(beats));
    for (const d of subdivisions) {
      await page.getByLabel("Subdivision", { exact: true }).selectOption(String(d));
      const state = await page.locator("svg.shared-wheel").evaluate((wheel) => {
        const ring = wheel.querySelector(".global-time-ring") as SVGElement;
        const ticks = Array.from(ring.querySelectorAll<SVGElement>(".global-tick"));
        return {
          description: ring.getAttribute("aria-label"),
          groups: ring.querySelectorAll(".global-beat-segment").length,
          labels: Array.from(ring.querySelectorAll(".global-beat-label")).map((node) => node.textContent),
          ticks: ticks.map((tick) => [Number(tick.dataset.beat), Number(tick.dataset.subdivision)]),
          strong: ring.querySelectorAll(".global-tick.beat").length,
          current: ring.querySelectorAll(".global-tick.is-current").length,
          outside: Array.from(wheel.querySelectorAll<SVGElement>(".layer-ring"))
            .every((layer) => Number(layer.dataset.radius) + 12 < Number(ring.dataset.radius) - 19),
          step: wheel.querySelector(".center-step")?.textContent,
        };
      });
      expect(state.groups).toBe(beats);
      expect(state.labels).toEqual(Array.from({ length: beats }, (_, i) => String(i + 1)));
      expect(state.ticks).toEqual(Array.from({ length: beats * d }, (_, i) => [Math.floor(i / d), i % d]));
      expect(state.strong).toBe(beats); expect(state.current).toBe(1); expect(state.outside).toBe(true);
      expect(state.description).toContain(`${d} subdivisions per beat`);
      expect(state.step).toBe(`1 / ${beats * d}`);
    }
  }
  const importProject = async (project: Project) => {
    await page.getByLabel("Import JSON", { exact: true }).setInputFiles({
      name: "wheel.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(project)),
    });
    await expect(page.locator("#notice")).toContainText("Project imported");
    await expect.poll(() => page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), storageKey)).toEqual(project);
  };
  const p = defaults();
  p.beatsPerBar = 7; p.bpm = 300;
  p.layers = [{ ...p.layers[0]!, steps: 7, hits: 3 }, { ...p.layers[1]!, steps: 5, hits: 2 }];
  await importProject(p);
  await expect(page.locator(".global-beat-segment")).toHaveCount(7);
  await expect(page.locator(".global-tick")).toHaveCount(28);
  await expect(page.locator(".marker")).toHaveCount(12);
  await page.getByRole("button", { name: "Mute", exact: true }).click();
  await expect(page.locator(".layer-ring.inactive")).toHaveCount(1);
  await expect(page.locator(".global-time-ring.inactive")).toHaveCount(0);
  await page.getByRole("button", { name: "Mute", exact: true }).click();
  await page.getByRole("button", { name: "Solo", exact: true }).click();
  await expect(page.locator(".layer-ring.inactive")).toHaveCount(1);
  await page.getByRole("button", { name: "Solo", exact: true }).click();
  await page.locator("#wheel").evaluate((node) => {
    (window as unknown as { wheelNodes: Element[] }).wheelNodes =
      [node.firstElementChild!, document.querySelector("#global-controls input")!, document.querySelector("#layer-controls input")!];
  });
  await page.getByRole("button", { name: "▶ Play", exact: true }).click();
  await expect.poll(async () => Number(await page.locator("#wheel").getAttribute("data-absolute-step"))).toBeGreaterThanOrEqual(29);
  const phase = await page.locator("#wheel").evaluate((node) => ({
    step: Number((node as HTMLElement).dataset.absoluteStep),
    global: Number((node.querySelector(".global-playhead") as SVGElement).dataset.cell),
    local: Array.from(node.querySelectorAll<SVGElement>(".local-playhead")).map((p) => ({
      length: Number(p.dataset.length), cell: Number(p.dataset.cell), transform: p.getAttribute("transform"),
    })),
    tick: Number((node.querySelector(".global-tick.is-current") as SVGElement).dataset.spoke),
    activeBeat: Number((node.querySelector(".global-beat-segment.active-beat") as SVGElement).dataset.beat),
    sameNodes: (window as unknown as { wheelNodes: Element[] }).wheelNodes.every((element, index) =>
      element === [node.firstElementChild, document.querySelector("#global-controls input"), document.querySelector("#layer-controls input")][index]),
  }));
  expect(phase.global).toBe(phase.step % 28);
  expect(phase.tick).toBe(phase.global);
  expect(phase.activeBeat).toBe(Math.floor(phase.global / 4));
  expect(phase.sameNodes).toBe(true);
  for (const local of phase.local) {
    expect(local.cell).toBe(phase.step % local.length);
    expect(Number(local.transform!.match(/rotate\(([^ ]+)/)![1])).toBeCloseTo(local.cell * 360 / local.length);
  }
  // Live meter/subdivision edits stop/reset and derive a new correct global ring.
  await page.getByLabel("Subdivision", { exact: true }).selectOption("6");
  await expect(page.locator("#notice")).toContainText("stopped and reset");
  await expect(page.locator(".global-tick")).toHaveCount(42);
  await expect(page.locator(".global-position")).toHaveText("BEAT 1 · SUB 1/6");
  await expect(page.locator(".global-playhead")).toHaveAttribute("data-cell", "0");
  await page.getByLabel("Time signature", { exact: true }).selectOption("3");
  await expect(page.locator(".global-tick")).toHaveCount(18);
  await expect(page.locator(".global-beat-label")).toHaveCount(3);
  await expect(page.locator(".marker")).toHaveCount(12);
  await importProject({ ...p, beatsPerBar: 16, subdivision: 8, layers: [] });
  await expect(page.locator(".global-tick")).toHaveCount(128);
  await expect(page.locator(".layer-ring")).toHaveCount(0);
  await expect(page.locator(".global-beat-label")).toHaveCount(16);
  await expect(page.getByRole("button", { name: "+ Add the first layer", exact: true })).toBeVisible();
  await importProject({ ...p, beatsPerBar: 1, subdivision: 3, layers: [{ ...newLayer(1), hits: 1 }] });
  await expect(page.locator(".global-beat-segment")).toHaveCount(1);
  await expect(page.locator(".global-tick")).toHaveCount(3);
  await expect(page.locator(".marker")).toHaveCount(1);
  await page.locator(".marker").click();
  await expect(page.locator(".marker")).toHaveAttribute("aria-pressed", "false");
  await importProject({ ...p, beatsPerBar: 16, subdivision: 8,
    layers: Array.from({ length: 32 }, (_, i) => ({ ...newLayer(64), name: `Layer ${i + 1}` })) });
  await expect(page.locator(".layer-ring")).toHaveCount(32);
  await expect(page.locator(".marker")).toHaveCount(2048);
  await expect(page.locator(".global-tick")).toHaveCount(128);
  expect(await page.locator("svg.shared-wheel").evaluate((wheel) => {
    const ring = wheel.querySelector(".global-time-ring") as SVGElement;
    return Array.from(wheel.querySelectorAll<SVGElement>(".layer-ring"))
      .every((local) => Number(local.dataset.radius) + 12 < Number(ring.dataset.radius) - 19);
  })).toBe(true);
  await page.setViewportSize({ width: 768, height: 1000 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByLabel("Inspection zoom", { exact: true }).evaluate((input: HTMLInputElement) => {
    input.value = "5"; input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await expect(page.locator("#wheel")).toHaveAttribute("style", /500%/);
  await expect(page.locator("#overview")).toBeVisible();
  await page.getByRole("button", { name: "Full wheel", exact: true }).click();
  await expect(page.locator("#wheel")).toHaveAttribute("style", /100%/);
}
