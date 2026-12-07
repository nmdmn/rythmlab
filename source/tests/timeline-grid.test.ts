import { describe, expect, it } from "vitest";
import { defaults, type Project } from "../src/domain/model";
import { finiteEvents } from "../src/domain/timeline";
import { gridCells, gridWindow } from "../src/ui/timeline-grid";
import { toggleCell } from "../src/domain/rhythm";

function fixture(): Project {
  const project = defaults();
  return { ...project, beatsPerBar: 7, layers: [
    { ...project.layers[0]!, steps: 7, hits: 3 },
    { ...project.layers[1]!, steps: 28, hits: 7 },
  ] };
}
describe("shared timeline projections", () => {
  it("repeats the 7/3 pattern four times alongside 28/7 over one 7/4 bar", () => {
    const p = fixture(), window = gridWindow(p);
    expect(window).toEqual({ start: 0, columns: 28 });
    const rows = p.layers.map((l) => gridCells(l, window.start, window.columns));
    expect(rows[0]!.map((c) => Number(c.hit)).join("")).toBe("1001010".repeat(4));
    expect(rows[1]!.map((c) => Number(c.hit)).join("")).toBe("1000".repeat(7));
    expect(rows.map((row) => row.filter((c) => c.hit).length)).toEqual([12, 7]);
    expect(rows[0]!.filter((c) => c.cycleStart).map((c) => c.column)).toEqual([0, 7, 14, 21]);
    expect(rows[1]!.filter((c) => c.cycleStart).map((c) => c.column)).toEqual([0]);
  });
  it("links repeated edits to a single local override without touching other layers", () => {
    const p = fixture(), before = structuredClone(p);
    const occurrence = gridCells(p.layers[0]!, 0, 28)[21]!;
    const edited = toggleCell(p, p.layers[0]!.id, occurrence.cell);
    const cells = gridCells(edited.layers[0]!, 0, 28);
    expect(edited.layers[0]).toMatchObject({ steps: 7, hits: 3, overrides: { 0: false } });
    expect(cells.filter((c) => c.manual).map((c) => [c.column, c.hit]))
      .toEqual([[0, false], [7, false], [14, false], [21, false]]);
    expect(edited.layers[1]).toEqual(before.layers[1]);
    expect(p).toEqual(before);
  });
  it("projects absolute phase across windows, including partial cycles and overrides", () => {
    let p = fixture();
    p.layers[0] = { ...p.layers[0]!, steps: 5, hits: 2, rotation: 1, overrides: { 2: true, 4: false } };
    for (const step of [0, 27, 28, 55, 56, 1001]) {
      const { start, columns } = gridWindow(p, step);
      expect(start % 28).toBe(0);
      expect(step).toBeGreaterThanOrEqual(start);
      expect(step).toBeLessThan(start + columns);
      const events = [...finiteEvents(p, start + columns)].filter((e) => e.step >= start);
      for (const layer of p.layers) {
        const row = gridCells(layer, start, columns);
        expect(row.filter((c) => c.hit).map((c) => c.step))
          .toEqual(events.filter((e) => e.layerId === layer.id).map((e) => e.step));
        expect(row[0]!.cell).toBe(start % layer.steps);
      }
    }
  });
  it("uses whole bars covering the longest layer, bounded even for coprime lengths", () => {
    const p = defaults();
    expect(gridWindow(p)).toEqual({ start: 0, columns: 20 });
    expect(gridWindow({ ...p, layers: [] })).toEqual({ start: 0, columns: 20 });
    for (let beatsPerBar = 1; beatsPerBar <= 16; beatsPerBar++)
      for (const subdivision of [2, 3, 4, 6, 8] as const) {
        const project = { ...p, beatsPerBar, subdivision,
          layers: [61, 59, 64].map((steps, i) => ({ ...p.layers[0]!, id: String(i), steps })) };
        const { columns } = gridWindow(project);
        expect(columns % (beatsPerBar * subdivision)).toBe(0);
        expect(columns).toBeGreaterThanOrEqual(64);
        expect(columns).toBeLessThanOrEqual(128);
      }
  });
});
