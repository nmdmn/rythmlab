import type { Page } from "@playwright/test";
import { Buffer } from "node:buffer";
import { readFile } from "node:fs/promises";
import { parseMidi } from "midi-file";
import { expect } from "./browser";
import { defaults, validateProject } from "../src/domain/model";
import { storageKey } from "../src/ui/persistence";

export async function checkTimelineGrid(page: Page): Promise<void> {
  const p = defaults();
  p.beatsPerBar = 7; p.bars = 1;
  p.layers = [{ ...p.layers[0]!, steps: 7, hits: 3 }, { ...p.layers[1]!, steps: 28, hits: 7 }];
  await page.goto("/");
  await page.getByLabel("Import JSON", { exact: true }).setInputFiles({
    name: "7-over-28.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(p)),
  });
  const rows = page.locator("#grid tbody tr");
  await expect(page.locator(".grid-cell")).toHaveCount(56);
  const mask = (index: number) => rows.nth(index).locator(".grid-cell")
    .evaluateAll((nodes) => nodes.map((node) => Number(node.getAttribute("aria-pressed") === "true")).join(""));
  expect(await mask(0)).toBe("1001010".repeat(4));
  expect(await mask(1)).toBe("1000".repeat(7));
  expect(await rows.evaluateAll((nodes) => {
    const first = Array.from(nodes[0]!.querySelectorAll(".grid-cell"));
    const second = Array.from(nodes[1]!.querySelectorAll(".grid-cell"));
    return first.every((cell, i) => Math.abs(cell.getBoundingClientRect().x - second[i]!.getBoundingClientRect().x) < 0.1);
  })).toBe(true);
  expect(await rows.nth(0).locator(".cycle-start .grid-cell").evaluateAll((nodes) =>
    nodes.map((node) => Number((node as HTMLElement).dataset.column)))).toEqual([0, 7, 14, 21]);
  await expect(page.locator("#grid-range")).toContainText("Steps 1–28 · 1 bar");
  await expect(rows.nth(0).locator(".grid-cell").nth(7)).toHaveAccessibleName(/timeline step 8, pattern step 1, cycle start, hit/);
  const initialStorage = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), storageKey);
  await rows.nth(0).locator(".grid-cell").nth(7).click();
  expect(await mask(0)).toBe("0001010".repeat(4));
  await expect(rows.nth(0).locator(".grid-cell.manual")).toHaveCount(4);
  await expect(page.locator(".layer-ring").first().locator(".marker").first()).toHaveAttribute("aria-pressed", "false");
  await expect(rows.nth(0).locator(".grid-cell").nth(7)).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  expect(await mask(0)).toBe("0101010".repeat(4));
  await expect(page.locator(".layer-ring").first().locator(".marker").nth(1)).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("ArrowDown");
  await expect(rows.nth(1).locator(".grid-cell").nth(8)).toBeFocused();
  await page.keyboard.press("End");
  await expect(rows.nth(1).locator(".grid-cell").last()).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(rows.nth(1).locator(".grid-cell").first()).toBeFocused();
  const stored = validateProject(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), storageKey));
  expect(stored.layers[0]).toMatchObject({ steps: 7, hits: 3, overrides: { 0: false, 1: true } });
  expect(stored.layers[1]).toEqual(initialStorage.layers[1]);
  await page.reload();
  expect(await mask(0)).toBe("0101010".repeat(4));
  await page.locator("summary").click();
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "↓ Export MIDI", exact: true }).click();
  const midi = parseMidi(await readFile((await (await pending).path())!));
  for (let row = 0; row < 2; row++) {
    const cells = (await mask(row)).split("");
    let tick = 0;
    const notes = midi.tracks[row + 1]!.map((e) => ({ ...e, tick: tick += e.deltaTime })).filter((e) => e.type === "noteOn");
    expect(notes.map((e) => e.tick)).toEqual(cells.flatMap((hit, column) => hit === "1" ? [column * 120] : []));
  }
  // Follow a nondivisor pattern into the next window, not a phase-reset copy.
  await page.getByLabel("Steps", { exact: true }).fill("5");
  await page.getByLabel("Steps", { exact: true }).press("Tab");
  await page.getByLabel("BPM", { exact: true }).fill("300");
  await page.getByLabel("BPM", { exact: true }).press("Tab");
  const beforePlay = await page.evaluate((key) => localStorage.getItem(key), storageKey);
  await page.locator("#global-controls").evaluate((node) => {
    (window as unknown as { timelineControls: Element[] }).timelineControls = [node.firstElementChild!, document.querySelector("#layer-controls input")!];
  });
  await page.getByRole("button", { name: "▶ Play", exact: true }).click();
  await expect.poll(() => page.locator("#grid table").getAttribute("data-start")).not.toBe("0");
  const snapshot = await page.locator("#grid").evaluate((node) => ({
    start: Number((node.querySelector("table") as HTMLElement).dataset.start),
    row: Array.from(node.querySelectorAll("tbody tr:first-child .grid-cell")).map((cell) => ({
      step: Number((cell as HTMLElement).dataset.step), local: Number((cell as HTMLElement).dataset.cell),
      hit: cell.getAttribute("aria-pressed") === "true",
    })),
    current: Array.from(node.querySelectorAll(".grid-cell.is-current")).map((cell) => (cell as HTMLElement).dataset.column),
  }));
  expect(snapshot.start).toBeGreaterThanOrEqual(28);
  expect(snapshot.row[0]!.local).toBe(snapshot.start % 5);
  expect(snapshot.row.every((cell) => cell.local === cell.step % 5)).toBe(true);
  expect(snapshot.current).toHaveLength(2);
  expect(snapshot.current[0]).toBe(snapshot.current[1]);
  expect(await page.locator("#global-controls").evaluate((node) => {
    const originals = (window as unknown as { timelineControls: Element[] }).timelineControls;
    return originals[0] === node.firstElementChild && originals[1] === document.querySelector("#layer-controls input");
  })).toBe(true);
  expect(await page.evaluate((key) => localStorage.getItem(key), storageKey)).toBe(beforePlay);
  // A click in a later window edits that absolute step's local cell before reset.
  await rows.nth(0).locator('.grid-cell[data-cell="2"]').first().evaluate((node: HTMLButtonElement) => node.click());
  await expect(page.locator("#notice")).toContainText("stopped and reset");
  const editedLater = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), storageKey);
  expect(editedLater.layers[0]).toMatchObject({ steps: 5, hits: 3, overrides: { 0: false, 1: true, 2: false } });
  expect(editedLater.layers[1]).toEqual(initialStorage.layers[1]);
  await expect(page.locator("#grid table")).toHaveAttribute("data-start", "0");
  await expect(rows.nth(0).locator('.grid-cell[data-cell="2"][aria-pressed="false"]')).toHaveCount(6);
  await page.getByRole("button", { name: "▶ Play", exact: true }).click();
  await expect.poll(() => page.locator("#grid table").getAttribute("data-start")).not.toBe("0");
  await page.getByRole("button", { name: "■ Stop", exact: true }).click();
  await expect(page.locator("#grid table")).toHaveAttribute("data-start", "0");
  await expect(page.locator("#grid-range")).toContainText("Steps 1–28");
  await expect(rows.nth(0).locator(".grid-cell.is-current")).toHaveAttribute("data-column", "0");
}
