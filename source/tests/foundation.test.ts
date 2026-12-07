import { describe, expect, it } from "vitest";
import { foundation } from "../src/app";

describe("project foundation", () => {
  it("identifies the app without claiming later-phase capabilities", () => {
    expect(foundation.title).toBe("Euclidean Rhythm Lab");
    expect(foundation.status).toContain("later phases");
  });
});
