# Euclidean Rhythm Lab

A local browser-based composition instrument for THALL/progressive metal: multiple
Euclidean layers on a shared circular step grid, pitched clicks and DAW-ready MIDI.
**Current implementation: domain, audio engine and MIDI encoder.** The page still shows
the foundation notice; the validated shared-cycle model, Euclidean patterns, pitch
assignment and common event timeline are implemented and tested independently.
The audio clock and click synthesis are browser-tested but not yet wired to controls.
Type 1 MIDI export is independently decoder-tested, including the maximum project.
The wheel, controls and persistence are planned. See [PLAN](PLAN.md) and the
[product contract](plan/product-spec.md).

## Requirements and setup

- Node **24.17.0** (supported Node 24 LTS) and npm **11.13.0**, verified on macOS.
  Version and engine pins live in `source/.nvmrc`, `.npmrc` and `package.json`.
- Python 3 for the standard-library documentation checker and its tests.
- A modern browser; Playwright **1.65.2** Chromium is used for offline audio validation.
- Installation needs npm registry access. Application runtime uses no external services,
  fonts or assets and works offline while the local server is running.

Run these commands from `source/` in your assigned checkout:

```sh
npm ci
npm run dev
```

Open `http://127.0.0.1:5173`. Stop with Ctrl-C. The server binds to loopback only
and refuses to choose another port if 5173 is occupied.

## Build and local preview

From `source/`:

```sh
npm run build
npm run preview
```

Open `http://127.0.0.1:4173`; stop with Ctrl-C. Preview also uses loopback and a
strict port. `dist/` is generated and ignored. Keep the local server running;
opening the HTML as a `file://` URL is not supported. No hosted deployment is provided.

## Validation

From `source/`:

```sh
npm run typecheck
npm test
npm run build
npm run lint:docs
npx playwright install chromium
npm run test:e2e
```

`npm test` runs the foundation smoke fixture now; later phases add actual domain
and audio tests. Documentation lint uses the existing root `.markdownlint.json`
policy and includes the workspace contract, but excludes real checkouts and dependencies.

From the checkout root:

```sh
python3 -I source/_tools/links.py . --skip worktrees
python3 -I -m unittest discover -s source/_tools -p 'test_*.py'
git diff --check
```

Playwright was introduced in Phase 2 for real-browser OfflineAudioContext tests;
Phase 4 extends it with interface scenarios. Browser installation requires network
access once; downloaded browsers are cached outside the repository. Synthetic tests will not establish audio quality:
operator listening and actual DAW import are required in later phases.

At initiation, `npm audit` reports four low-severity advisories in the development-only
Markdown linter chain (KaTeX / `GHSA-238p-pmpm-9mq7`). `npm audit --omit=dev` reports
zero production vulnerabilities. No forced downgrade or transitive override is applied;
review upstream fixes before installing updates. These are dependency-audit results,
not a claim that the project is security-certified.

## Configuration and troubleshooting

No backend, accounts, credentials or environment variables are required. No runtime
configuration is implemented yet. Future controls and persistence follow the product
contract; no transport state is persisted. Web MIDI, samples, VST and full DAW features
are excluded.

- If setup rejects your engine, use the exact Node/npm versions above.
- If a port is occupied, stop the conflicting process yourself; the project does not
  kill other processes or silently use a different port.
- No sound or export controls are expected in Phase 0. The archived prototype is
  reference only, not the application or evidence that the reported sound issue is fixed.

Audio policy: one lazy context resumes from a direct Play gesture. Scheduling uses
the audio clock, 25ms polling / 100ms lookahead and a 50ms lead; missed steps are
skipped with a visible underrun report. Stop cancels pending starts, fades the owned
bus and releases voices. Tab hiding or audio interruption stops playback; there is
no hidden background playback. Perceptual sound acceptance remains unverified.

## Architecture and layout

- `source/src/main.ts`, `app.ts`, `style.css`: minimal vanilla DOM/CSS entry and foundation notice.
- `source/tests/foundation.test.ts`: Vitest smoke test.
- `source/`: all application code, dependency lockfile, TypeScript/Vite configuration
  and tooling; no framework-required source-layout exceptions.
- `source/_tools/`: retained Python link checker and regression tests.
- `plan/`: phase specifications, product and shared-wheel contracts, historical prototype
  and template-maintenance evidence.
- `_shared/`, `_templates/`: workflow contracts and phase starters.
- `worktrees/`: trackable onboarding contract and ignored isolated checkouts.
- Root documentation, `LICENSE`, `.gitignore` and `.markdownlint.json` are intentional
  repository-level metadata, not alternate application roots.

Confirmed architecture: strict TypeScript, Vite, vanilla DOM/CSS, native Web Audio,
Vitest and later Playwright Chromium. Future pure domain modules must not import DOM
or audio; a shared event generator feeds playback and MIDI. The transport owns its audio
clock and resources, independently of visual updates.

## Workflow and license

Start at [AGENTS.md](AGENTS.md). Work is phase-assigned, isolated and sequential.
Integration is **guarded-automatic**, explicitly authorized after Phase 0 acceptance.
The same session continues assigned phases sequentially, with recorded technical and
model review checks. No promotion to `main` is authorized. The primary checkout remains
at the supplied baseline; work and integration use the recorded owned worktree.

[MIT license](LICENSE), copyright © 2026 Ádám Faragó, confirmed for this project.
The bundled documentation checker retains its separate
[MIT notice](source/_tools/LICENSE), copyright © 2026 Jake Van Clief.
