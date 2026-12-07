import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";

type Step = { id?: string; uses?: string; run?: string; with?: Record<string, unknown>; env?: Record<string, string> };
const text = readFileSync(new URL("../../.github/workflows/pages.yml", import.meta.url), "utf8");
const workflow = parse(text);
const build = workflow.jobs.build;
const deploy = workflow.jobs.deploy;
const steps = build.steps as Step[];
const action = (name: string) => steps.find((step) => step.uses?.startsWith(`actions/${name}@`))!;

describe("main-only Pages workflow", () => {
  it("only deploys main, after a successful isolated build, with serialized deployment", () => {
    expect(workflow.on.push.branches).toEqual(["main"]);
    expect(Object.hasOwn(workflow.on, "workflow_dispatch")).toBe(true);
    expect(Object.keys(workflow.on).sort()).toEqual(["push", "workflow_dispatch"]);
    expect(build.if).toBe("github.ref == 'refs/heads/main'");
    expect(deploy.if).toBe("github.ref == 'refs/heads/main'");
    expect(deploy.needs).toBe("build");
    expect(workflow.concurrency).toEqual({ group: "github-pages-${{ github.ref }}", "cancel-in-progress": false });
    expect(build["runs-on"]).toBe("ubuntu-latest");
    expect(build.defaults.run).toEqual({ "working-directory": "source", shell: "bash" });
    expect(deploy.environment).toEqual({ name: "github-pages", url: "${{ steps.deployment.outputs.page_url }}" });
  });
  it("pins official action commits and uses only required job permissions", () => {
    const allSteps: Step[] = [...steps, ...deploy.steps];
    expect(allSteps.filter((step) => step.uses).map((step) => step.uses!.split("@")[0]).sort())
      .toEqual(["actions/checkout", "actions/configure-pages", "actions/deploy-pages", "actions/setup-node", "actions/upload-pages-artifact"]);
    for (const step of allSteps.filter((step) => step.uses))
      expect(step.uses).toMatch(/^actions\/[a-z-]+@[0-9a-f]{40}$/);
    expect(workflow.permissions).toEqual({ contents: "read" });
    expect(build.permissions).toEqual({ contents: "read", pages: "read" });
    expect(deploy.permissions).toEqual({ pages: "write", "id-token": "write" });
    expect(action("checkout").with?.["persist-credentials"]).toBe(false);
    expect(action("configure-pages").with?.enablement).toBe(false);
    expect(text).not.toContain("secrets.");
  });
  it("uses the source version pins and tests before uploading only the built assets", () => {
    const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
    expect(pkg.scripts.build).toContain("npm run typecheck");
    expect(action("setup-node").with).toEqual({
      "node-version-file": "source/.nvmrc", cache: "npm", "cache-dependency-path": "source/package-lock.json",
    });
    const runSteps = steps.filter((step) => step.run).map((step) => step.run!);
    expect(runSteps).toEqual([
      `npm install --global ${pkg.packageManager}`, "npm ci", "npm test",
      'npm run build -- --base "${PAGES_BASE_PATH%/}/"',
    ]);
    const buildStep = steps.find((step) => step.run?.startsWith("npm run build"))!;
    expect(buildStep.env).toEqual({ PAGES_BASE_PATH: "${{ steps.pages.outputs.base_path }}" });
    expect(action("configure-pages").id).toBe("pages");
    expect(action("upload-pages-artifact").with).toEqual({ path: "${{ github.workspace }}/source/dist" });
    expect(steps.indexOf(action("upload-pages-artifact"))).toBeGreaterThan(steps.indexOf(buildStep));
    expect(deploy.steps).toEqual([expect.objectContaining({
      id: "deployment", uses: expect.stringMatching(/^actions\/deploy-pages@[0-9a-f]{40}$/),
    })]);
  });
});
