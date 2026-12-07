# Euclidean Lab — product contract

## Goal and scope

A local browser-based composition instrument for THALL/progressive metal: multiple
Euclidean layers with independent cycles on one circular sequencer, pitched metronome clicks and DAW-ready MIDI.
No backend, account, cloud APIs, telemetry, VST, external samples, Web MIDI or full DAW.
Local serving remains the default; optional static GitHub Pages hosting is explicitly
authorized in Phase 8, without server-side project storage or runtime cloud APIs.
The archived [legacy prototype](legacy-v1_1.html) is reference only; do not run it as the
new application or assume its behavior is correct. User reported a sound problem without
specifying its symptom. Diagnose before claiming a fix.

## Proposed architecture (confirm in Phase 0)

TypeScript strict, Vite, vanilla DOM/CSS, native Web Audio, Vitest and Playwright Chromium.
Use an actively supported Node LTS compatible with chosen dependencies; record exact Node/npm
versions and pin dependencies with a lockfile. No runtime third-party services. All application
files under `source/`; bind dev/preview to 127.0.0.1, strict port 5173/4173.
The required root `.github/workflows/pages.yml` is a tooling-layout exception:
main-only GitHub Pages deployment builds source/dist using the site base path.
This session never pushes/promotes main or changes repository/Pages settings.
Pure domain modules do not import DOM or audio. A shared event generator feeds playback and MIDI.
UI dispatches validated immutable state updates; audio transport owns its clock and resources.
Proposed files: `source/src/domain/{model,rhythm,scale,timeline}.ts`,
`source/src/audio/{transport,click}.ts`, `source/src/midi/export.ts`,
`source/src/ui/`, `source/src/main.ts`, `source/tests/`, `source/index.html`,
`source/package.json`, `source/package-lock.json`. Document deviations.

## Rhythm and state semantics

Global BPM integer 20–300 (default 84), meter numerator 1–16 and denominator
1/2/4/8/16 in separate number inputs (default 5/4), subdivision steps per quarter = 2,3,4,6,8
(eighth, eighth triplet, sixteenth, sixteenth triplet, thirty-second). Default 4.
Each layer has its own steps N 1–64 (factory pair both 20); no global Steps control.
Layer: stable ID, name, hits K 0–N, rotation 0–N−1, overrides keyed by
absolute zero-based cell (boolean), MIDI note 0–127, channel 1–16, velocity 1–127,
accent every A hits (0–64, 0 off), gate 1–100%, mute, solo; kind (melodic/drum) and
validated drumPart identifier from the [confirmed drum map](drum-map.md).
Limit 32 layers; allow zero. Existing projects and new default layers remain melodic
until explicitly changed; numeric melodic note/channel settings are retained while drum.
Default layers: only Melodic 5 E(5,20) note60 ch1 and Melodic 4 E(4,20) note60 ch2.
Both are melodic, velocity100, gate45%, rotation0, accents off, unmuted and not soloed.
The common 20-step cycle provides evenly spaced hits every 4/5 cells: exact 5:4
rhythm. Factory meter is also 5/4 from Phase 14, aligning one 20-step cycle per bar.
Phase 9 replaces the original four factory layers;
existing saved/imported projects are not rewritten or merged with defaults.

Use legacy-compatible Euclidean rule: base[i] = ((i*K) mod N) < K; rotated[i] =
base[(i−rotation+N) mod N]. Overrides take precedence. E(3,7) = 1001010;
E(2,5) = 10010; E(0,N) all rests; E(N,N) all hits. Positive rotation shifts right.
Manual toggle sets override; reset clears overrides; changing layer N updates only that layer,
discards its out-of-range overrides, clamps K and normalizes rotation; K/rotation changes retain absolute overrides.
New layers use ceil(one bar in layer steps), clamped 1–64; duplicates retain their source N. Increasing N never resurrects discarded overrides. Show generated and
actual hit counts separately. Duplicate copies settings with fresh ID; deletion never changes other IDs.
If any layer is soloed, only unmuted soloed layers are active; mute wins. Same rule for export.
At global step s, every layer uses index s mod its own N; no bar reset. Accent every A-th actual hit starting
with first hit within each local cycle, +20 capped127. Fit cycles finds the least whole bars
containing complete cycles for all layers (including muted), bounded at 512 bars.
Empty projects fit one bar. If no fit exists within the limit, disable Fit with a clear message.
N=7 at d=4 fits 7 bars in 4/4 and one bar in 7/4. Export fixed bars 1–512,
default 8; fixed length may end mid-cycle. State edits while playing:
structural/rhythm/tempo/scale edits stop playback and reset to step zero (visible notice); mute/solo
also stop for v1 consistency. UI-only edits need not stop. Play always restarts; no pause/seek in MVP.

## Preview pitch and sound

All layers use the same short tonal percussive click, differentiated by pitch only. Root all
12 semitones, octave 3/4/5 default4, mode default major. Scale intervals:
Ionian 0,2,4,5,7,9,11; Dorian 0,2,3,5,7,9,10; Phrygian 0,1,3,5,7,8,10;
Lydian 0,2,4,6,7,9,11; Mixolydian 0,2,4,5,7,9,10; Aeolian 0,2,3,5,7,8,10;
Locrian 0,1,3,5,6,8,10; harmonic minor 0,2,3,5,7,8,11;
melodic minor ascending 0,2,3,5,7,9,11; chromatic 0–11.
MIDI base=12*(octave+1)+root, assign successive degrees across octaves up to MIDI96,
then wrap; assignment follows layer order including muted layers. Warn when pitches repeat.
C major octave4 first four = 60,62,64,65. E Phrygian = 64,65,67,69.
Frequency=440*2^((note−69)/12). Preview pitch is never written to export notes.
Optional metronome denominator-note click, downbeat higher pitch, independent toggle
and volume. BPM stays quarter-note BPM. Schedule metronome independently of layer
steps, so beats between layer cells remain exact; no automatic compound-beat grouping.
Master volume and click duration controls (default 30ms, range 10–65ms), audible but not sustained.

Audio engine: single lazily created AudioContext resumed from direct Play gesture; guard async
start with generation token so Stop during resume cannot start later. Surface suspended/interrupted
state and errors. Schedule on audio clock (25ms polling, 100ms lookahead, initial 50ms lead),
absolute step time = origin + s*interval; never use DOM timers as audible clock. If late by more
than a step, skip missed events, report underrun, do not burst catch-up. Stop on hidden tab or
interruption (document this policy); no invisible background playback. Visual playhead from
requestAnimationFrame and audio clock; never drive audio from animation. Stop invalidates generation,
cancels timer/frame, fades master over ~5ms and stops/disconnects all owned voices; restart uses
fresh session bus. Handle rapid play/stop and teardown without leaking nodes.

Click: start with triangle or sine plus short decaying second harmonic, no sustained notes, no
random noise required. Envelope starts/ends at zero with linear ramps, attack <=2ms, fast decay;
clamp total duration to <=80% of step interval, segment times strictly ordered even at 300 BPM/32nds.
Gain staging: sum voices via bus, cap worst-case coincident gain with 1/max(1,active voices + metro)
or equivalent proven headroom; master volume 0–1 default0.7. Avoid hard clipping and automatic
makeup gain. Use OfflineAudioContext tests for peak, envelope, timing and silence. Real listening
required to judge click character. Allow tuning envelope based on operator feedback.

## MIDI contract

SMF Type 1, 480 PPQ, conductor track tempo (round 60e6/BPM), selected n/d meta and named tracks.
One track per active melodic layer, followed by one **Drums** track for all active
drum layers on channel 10, using the [confirmed map](drum-map.md), C1=MIDI36.
The same event generator resolves effective export note/channel without changing
scale-based preview clicks. No metronome export. Tick at layer step s =
s*480/r, where r is the selected steps-per-quarter subdivision (all supported r
divide 480); off=min(end,on+max(1,round(stepTicks*gate/100))).
Sort note-off before note-on at same tick; no stuck notes; end-of-track at bars*n*1920/d.
UTF-8 track names, proper VLQ deltas and chunk lengths, explicit channel index ch−1.
Block duplicate effective note/channel mappings involving melodic layers, with an
actionable message; preview still works. Within the combined drum track, simultaneous
same-part hits coalesce using maximum velocity and longest gate. Distinct articulations
and noncoincident onsets are retained; note-offs precede same-tick note-ons. Export empty
active melodic layers as named silent tracks, and an active silent drum group as one Drums track;
block if no active layers. Download `.mid` via Blob, revoke URL. No program changes or synth patches.
Test with independent decoder, including tempo, channels, note 0/127, 100% gates, triplets, mute/solo,
manual edits and exact track end. Verify DAW import manually using operator's actual DAW/drum map.

## UX and persistence

Dark compact desktop-first lab, transport sticky, one shared circular sequencer, layer controls and
a shared-timeline linear grid repeating each local pattern over aligned absolute
columns. Edits to any repeat update the underlying local override and every
occurrence; copies are view-only, never additional stored layers/events. Follow
[shared wheel UI contract](shared-wheel-ui.md). Explicit preview pitch vs MIDI note labels,
global bar indicator and local cycle pointers, active status, cycle stats.
The global indicator is an explicit outer ring with beatsPerBar numbered
denominator-note arcs. Use the smallest common lattice of denominator beats and
the selected quarter-note subdivision; label finer alignment ticks and distinguish
them from actual layer-step onsets, whose phase may shift across bars.
Its pointer/highlight follows the continuous audio clock, not only layer-step changes.
All editable layer rings lie inside it and follow their own absolute-step phase;
global ticks never imply a shared local length. Keep global time visible when empty.
Keyboard-accessible controls, visible focus, aria-pressed for cells, no color-only information.
Responsive to 768px; scroll long grids. No full DOM rebuild every audio tick. LocalStorage schema
version 4 (per-layer N, global beatsPerBar numerator and denominator). Strictly validated v2 shared-N projects
migrate in memory by assigning their N to every layer and using 4/4; v3 projects
retain their numerator with denominator 4, retaining IDs,
patterns and mappings. Do not write migrated storage until edit; JSON export emits v4.
Reject mixed/ambiguous schemas and legacy v1 independent-length projects.
Phase 6 adds kind/drumPart fields compatibly: old v2 layers without them normalize
to melodic without changing their IDs, patterns or numeric note/channel mappings;
explicit invalid kinds/parts are rejected. Validated load uses safe defaults and a
visible warning on invalid data; save settings on
edit, no transport state. JSON project import/export with schema validation and size cap 1 MiB;
invalid import leaves current state unchanged. Reset defaults requires confirmation. No external calls.

Reset sequence is a separate confirmed action: remove all melodic/drum layers,
set BPM to 120 and subdivision to 4 (1/16 notes), stop/reset playback and save
the empty project. Keep meter, scale settings, volumes, click duration,
metronome toggle and export bars. It remains safe when already empty; Reset
defaults still restores the original full factory project.

## Release evidence

All tests/build pass; browser manual audio test with headphones/speakers at low volume and multiple
layers; compare actual MIDI import to grid. Record browser/OS/audio device and operator feedback.
Do not treat synthetic rendering as proof that the user's unspecified sound issue is resolved.
