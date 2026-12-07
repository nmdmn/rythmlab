# Euclidean Rhythm Lab

A local browser-based composition instrument for THALL/progressive metal: multiple
Euclidean layers with independent cycle lengths, pitched clicks and DAW-ready MIDI.
The local instrument is implemented: one concentric wheel and shared grid, independent
layer step/hit/rotation patterns, scale-based click preview, multitrack MIDI export with
optional mapped drum layers on one shared Drums track, and
validated local persistence. See [PLAN](PLAN.md) and the [product contract](plan/product-spec.md).
Physical listening and import into the operator's actual DAW remain unverified;
synthetic audio and independent MIDI decoding do not replace them. The operator
authorized final closure with these limitations, not a claim that those checks passed.
Follow-up procedures and observations are in the
[release checklist](plan/release-checklist.md).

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
opening the HTML as a `file://` URL is not supported. Optional GitHub Pages deployment
is provided by the main-only workflow below; normal local ports are unchanged.

## GitHub Pages deployment

[`.github/workflows/pages.yml`](.github/workflows/pages.yml) builds and deploys
**pushes to `main`**. Manual runs also require selecting `main`; other branches
cannot deploy. One-time repository setup:

1. Publish the repository to GitHub with Actions enabled and a plan/repository
   eligible for GitHub Pages. No GitHub remote is configured by this package.
2. In **Settings → Pages → Build and deployment**, select **GitHub Actions** as Source.
3. Promote reviewed changes to `main` yourself and push, or run **Build and deploy
   GitHub Pages** manually from the Actions tab with `main` selected.
4. The successful deploy job exposes the site URL in the `github-pages` environment.
   Any repository/environment approval rules still apply and must allow `main`.

The workflow uses the pinned Node version from `source/.nvmrc`, npm 11.13.0,
`npm ci`, unit tests and the typechecked production build. Official actions are
pinned to commit SHAs. Only `source/dist` is uploaded; the deployment uses GitHub's
built-in token/OIDC, with no custom deployment secrets. Build permissions are read-only;
Pages write/OIDC permissions exist only on the dependent deployment job.

The Pages configuration's `base_path` is passed to Vite, supporting repository
sites (`/repo-name/`), root sites and configured custom domains without hardcoding
an owner/repository URL. Pages is not enabled automatically and no live GitHub run
or published URL has been verified locally.

Application data still stays in the browser. The Pages origin has separate local
storage from localhost; use JSON export/import to move a project. No project data
is uploaded by deployment or synchronized to a server. Hosted Pages needs network
access to fetch site assets; no service-worker/offline-hosting guarantee is added.

## Validation

From `source/`:

```sh
npm run typecheck
npm test
npm run build
npm run lint:docs
npx playwright install chromium
npm run test:e2e
npm run build
npm run test:preview
```

`npm test` runs domain, audio lifecycle, MIDI decoder and persistence fixtures.
Documentation lint uses the existing root `.markdownlint.json`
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
operator listening and actual DAW import remain unverified follow-up checks under
the explicit final closure override.
The browser suite owns its local dev server and never reuses or stops another server.
If 5173 is occupied, choose a free test-only port, for example
`PLAYWRIGHT_DEV_PORT=5174 npm run test:e2e`. The app's normal dev port stays 5173.
The suite runs one worker to avoid cross-tab output-device interruptions
invalidating active-clock observations. Real-time browser tests use Chromium's
silent audio sink (real graph and clock, no physical device or audible output);
offline renders check samples, and an explicit suspension fixture checks interruption
handling. This intentionally cannot establish headphone/speaker behavior.
`test:preview` runs a separate suite against built assets at 127.0.0.1:4173:
production timeline/MIDI agreement, local-only requests, storage/audio failure
messages and safe rendering of imported names. Build first; the suite owns its
preview server and stops it afterward.

At initiation, `npm audit` reports four low-severity advisories in the development-only
Markdown linter chain (KaTeX / `GHSA-238p-pmpm-9mq7`). `npm audit --omit=dev` reports
zero production vulnerabilities. No forced downgrade or transitive override is applied;
review upstream fixes before installing updates. These are dependency-audit results,
not a claim that the project is security-certified.

## Configuration and troubleshooting

No backend, accounts, credentials or environment variables are required. All settings
are in the interface; `localStorage` key `euclidean-rhythm-lab` stores schema version 4
on edit, never transport state. Web MIDI, samples, VST and full DAW features are excluded.

- If setup rejects your engine, use the exact Node/npm versions above.
- If a port is occupied, stop the conflicting process yourself; the project does not
  kill other processes or silently use a different port.
- If audio is suspended/interrupted, return to the visible tab and press Play directly.
  Start at low master volume and verify your output device. Errors appear in transport status.
- If MIDI export reports duplicate mappings, give melodic layers distinct note/channel
  pairs or mute one. Melodic ch10 mappings must not collide with active mapped drum
  notes. Same-part drum layers are safely combined, not blocked. Preview pitch is
  intentionally separate from MIDI export note.
- Invalid saved data falls back visibly to safe defaults. Invalid/oversized imports leave
  the current project unchanged; legacy v1 projects are rejected. Shared-step v2
  projects migrate with each layer inheriting their original step count; v3 projects
  retain their n/4 timing. Both normalize to v4 with denominator 4.
- If local storage is unavailable/full, export JSON to keep your work. The app has no cloud backup.
- The archived prototype is reference only, not evidence that the reported sound issue is fixed.

Audio policy: one lazy context resumes from a direct Play gesture. Scheduling uses
the audio clock, 25ms polling / 100ms lookahead and a 50ms lead; missed steps are
skipped with a visible underrun report. Stop cancels pending starts, fades the owned
bus and releases voices. Tab hiding or audio interruption stops playback; there is
no hidden background playback. Perceptual sound acceptance remains unverified.

## Using the lab

New projects contain only **Melodic 5** and **Melodic 4**: five and four evenly
spaced hits over a shared **20-step** cycle, an exact **5:4 cross-rhythm** in a
**5/4 time signature**. Both export C4/MIDI 60 on separate channels 1 and 2; preview pitches follow
the selected scale. The original four factory layers are removed. Saved/imported
projects are unchanged; use **Reset defaults** to replace an existing setup.
Tempo remains 84 BPM at 1/16 notes. **Fit cycles** selects one 5/4 bar, containing
one complete cycle (5 versus 4 hits). The default eight-bar export contains eight
complete cycles. Fresh projects and **Reset defaults** use 5/4; saved/imported
projects keep their own meter.

1. Choose global BPM, subdivision and the two **Time signature numerator** (1–16)
   and **Time signature denominator** (**1, 2, 4, 8, 16**) number boxes.
   Denominator arrow keys skip invalid values. Tempo is always quarter-note BPM.
   A bar lasts numerator × 4 ÷ denominator quarter notes. The metronome clicks
   denominator-note beats, accenting the bar start (6/8 means six eighth-note clicks,
   not an automatic dotted-quarter grouping). Layer pattern lengths stay independent.
2. Select a layer in the legend. Set its **Steps** (1–64), then adjust hits/rotation,
   velocity, accents and gate. Each layer loops independently without resetting at
   bar lines; shortening clamps only that layer and discards out-of-range overrides.
   The inspector distinguishes generated and actual hit counts. Click wheel markers or
   grid cells to create local-cycle overrides; **Reset overrides** restores generation.
3. Use **Add layer**, **Duplicate layer** or **Remove layer** (0–32 layers). Mute wins;
   when any layer is soloed, only unmuted soloed layers are active.
4. Choose preview key/mode/octave. Play always restarts at step zero; Stop resets.
   Musical/settings edits also stop/reset with a visible notice. Selection and zoom
   do not stop playback. There is no pause/seek or hidden-background playback.
5. Expand **Sound & export settings** for master/click/metronome controls, export
   bars (1–512), **Fit cycles**, and MIDI download. Fit finds complete cycles for all
   layers (including muted), or disables itself if more than 512 bars are required.
   Melodic layers use independent
   note/channel mappings and separate tracks; drum layers use their selected parts
   in one shared Drums track. Neither uses the scale-based preview pitch for export.
   Only active layers are exported, including named silent tracks/groups, with no
   metronome or instrument patches.
6. Use **Export JSON** for backups and **Import JSON** for validated v2/v3/v4 projects
   up to 1 MiB. Reset requires confirmation. Export MIDI for your DAW/drum map separately.

**Reset sequence** (beside Reset defaults) removes every layer and sets **120 BPM /
1/16 notes**, after confirmation. It stops playback, resets the playhead and saves
the empty project. Your meter, scale, volumes, click duration, metronome and
export bars stay unchanged; add new layers to start again. **Reset defaults** is
separate and restores the full factory project, including its original 84 BPM and layers.

### A repeating 7/16 groove inside 7/4

Choose **Time signature 7/4**, **Subdivision 1/16**, then give kick/snare layers
**Steps 7**. Program their seven-cell phrases with Hits/Rotation and manual overrides.
Each phrase repeats four times in the 28-sixteenth-note bar. Other layers can use
different step lengths on the same clock. This enables that rhythmic structure;
it is not a transcription of *The Sound of Muzak*.

The **outer ring** is always one global bar: one numbered arc per denominator-note
beat. In **7/4 at 1/16** it shows **7 groups × 4 ticks = 28 positions**; **7/8**
at the same resolution has **7 × 2 = 14**. The numerator and denominator both
affect bar duration and MIDI metadata without changing quarter-note BPM.

Some combinations put beat/bar boundaries between layer steps—for example **1/16
with eighth-note layers**, or **7/8 with eighth triplets**. The outer ring then
uses the smallest common timing grid. **Dashed alignment ticks are not extra
layer hits**; the explanation states how many ticks separate actual layer steps.
Their positions continue across bars rather than restarting or rounding the meter.

The outer pointer completes one revolution per bar and highlights the current beat
and tick. Every **inner ring** is a layer's local cycle with its own moving pointer:
a 7-step layer completes four revolutions inside a 7/4 sixteenth-note bar.
Nondivisor lengths continue across bar boundaries without resetting. The center
shows bar position, current beat/subdivision and the selected meter/resolution.
Different inner-ring angles represent local phase, not aligned absolute time.
New layers start at the ceiling of one bar's layer steps (clamped to 1–64);
duplicates retain their source length.
Global time remains visible with no layers; zoom and overview support dense setups.

The **Aligned groove grid** below repeats every layer over the **same timeline**.
For example, in 7/4 at sixteenths, a **7-step / 3-hit** layer repeats four times
(12 hits) alongside a **28-step / 7-hit** layer (7 hits), across 28 aligned columns.
**↻** marks each layer's cycle restart; header marks distinguish bars and beats.
Editing any repeated cell updates the underlying local override, all matching
copies and the wheel—not a separate per-repeat pattern.

The grid shows enough whole bars to include the longest layer and whole layer
steps (at most 512 columns), not a potentially huge combined cycle. A fractional-step
bar may require multiple bars per window; columns remain actual layer steps, not
the finer alignment ticks. During playback it follows subsequent windows
without restarting patterns; the step range identifies the visible absolute time.
One column lights up across all rows. Stop or a musical edit returns to step zero.

Projects now export schema **v4**. Valid v2 projects migrate in memory to equal
layer lengths in 4/4; v3 projects retain their original n/4 meter. IDs, notes,
patterns and overrides are preserved. Loading alone does not rewrite storage;
the next edit saves v4. Export JSON backups before editing
if you need files compatible with an older release.

### Drum layers

Select a layer, set **Layer type → Drum**, then choose **Drum part**. The selector
contains all 33 supplied articulations, including separately labelled choke targets.
The [confirmed map](plan/drum-map.md) uses **C1 = MIDI 36**: Kick Left B0=35,
Kick Right C1=36, Snare D1=38, Bell C4=72. MIDI numbers are definitive; preview
labels retain their existing scientific convention, C4=60.

All active drum layers export into a single **Drums** track on **channel 10**, after
the separate melodic tracks. Each layer retains its own programmed rhythm, manual
overrides, accents, velocity and gate. Coincident hits for the same part combine
using the strongest velocity and longest gate; distinct parts/noncoincident onsets
remain independent. Mute/solo applies before grouping. An active silent drum group
gets one named silent track; no active drums means no Drums track.

Preview still plays tonal clicks, **not drum samples**; choke choices export their
mapped notes, leaving instrument behavior to the DAW. Changing type/part stops and
resets playback like other musical edits. Switching back to **Melodic** restores
the layer's stored melodic MIDI note/channel, while retaining the last drum choice.

Existing schema-2 JSON/local projects without type/part fields normalize as melodic
without changing IDs, rhythms or numeric MIDI mappings. Defaults also remain melodic
until explicitly changed, even layers named Kick/Snare. Invalid explicit type/part
values are rejected; there is no name-based automatic conversion.

The wheel orders layers inner-to-outer and steps clockwise from twelve o'clock.
Use inspection zoom/scroll at high densities; a noninteractive full-wheel canvas
overview stays visible and **Full wheel** resets zoom. The grid offers equivalent
keyboard editing: Tab into it, arrow keys/Home/End to navigate, Enter/Space to toggle.
Filled/hollow markers and dashed override outlines distinguish states without color alone.

## Architecture and layout

- `source/src/main.ts`, `style.css`, `ui/`: vanilla DOM/CSS entry, shared wheel/grid,
  controls, accessible interactions and validated persistence.
- `source/src/domain/`: pure independent-cycle model, patterns, scales, confirmed drum map
  and common event generator with effective MIDI mapping.
- `source/src/audio/`: audio-clock transport and short click synthesis.
- `source/src/midi/`: dependency-free Type 1 MIDI encoding and download adapter.
- `source/tests/`: Vitest fixtures and Playwright audio/interface scenarios. The
  obsolete foundation-only notice/fixture was replaced by real domain and UI checks.
- `source/`: all application code, dependency lockfile, TypeScript/Vite configuration
  and tooling; no framework-required source-layout exceptions.
- `source/_tools/`: retained Python link checker and regression tests.
- `plan/`: phase specifications, product and shared-wheel contracts, historical prototype
  and template-maintenance evidence.
- `_shared/`, `_templates/`: workflow contracts and phase starters.
- `worktrees/`: trackable onboarding contract and ignored isolated checkouts.
- Root documentation, `LICENSE`, `.gitignore` and `.markdownlint.json` are intentional
  repository-level metadata, not alternate application roots.
- `.github/workflows/pages.yml` is a required root tooling-layout exception because
  GitHub discovers workflows only under the repository root `.github/workflows/`.

Confirmed architecture: strict TypeScript, Vite, vanilla DOM/CSS, native Web Audio,
Vitest and later Playwright Chromium. Future pure domain modules must not import DOM
or audio; a shared event generator feeds playback and MIDI. The transport owns its audio
clock and resources, independently of visual updates.

## Workflow and license

Start at [AGENTS.md](AGENTS.md). Work is phase-assigned, isolated and sequential.
Integration is **guarded-automatic**, explicitly authorized after Phase 0 acceptance.
The same session continues assigned phases sequentially, with recorded technical and
model review checks. This session never promotes to `main`; external operator changes
are preserved. Work and integration use the recorded owned worktree. Completed phases
receive annotated `P0`, `P1`, etc. tags on dev, each with a descriptive phase message.
The operator authorized Phase 5 closure with physical listening/actual DAW checks
explicitly unverified. Its completion tag records that limitation, not measured success.

[MIT license](LICENSE), copyright © 2026 Ádám Faragó, confirmed for this project.
The bundled documentation checker retains its separate
[MIT notice](source/_tools/LICENSE), copyright © 2026 Jake Van Clief.
