import { describe, expect, it } from "vitest";
import { defaults } from "../src/domain/model";
import { importLimit, loadProject, parseProject, saveProject } from "../src/ui/persistence";

describe("versioned persistence boundaries", () => {
  it("round-trips an allow-listed project without transport state", () => {
    let data = "";
    const project = defaults();
    saveProject({ setItem: (_key, value) => { data = value; } }, project);
    expect(parseProject(data)).toEqual(project);
    expect(loadProject({ getItem: () => data })).toEqual({ project, warning: "" });
    expect(data).not.toContain("playing");
  });
  it("reports bad/legacy/oversized data and storage failures", () => {
    for (const data of ["{", JSON.stringify({ version: 1 }), JSON.stringify({ ...defaults(), layers: [{ ...defaults().layers[0], steps: 7 }] })]) {
      expect(() => parseProject(data)).toThrow();
      expect(loadProject({ getItem: () => data }).warning).toContain("safe defaults");
    }
    expect(() => parseProject(" ".repeat(importLimit + 1))).toThrow("1 MiB");
    expect(loadProject({ getItem: () => { throw new Error("disabled"); } }).warning).toContain("disabled");
  });
});
