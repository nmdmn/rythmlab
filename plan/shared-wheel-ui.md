# Shared circular sequencer — UI contract

Phase 10 supersedes the earlier shared-N constraint: independent cycle lengths now
share one clock and one wheel, not separate wheel panels. The
[product contract](product-spec.md) governs timing. The archived HTML is historical only.

## Layout

- Sticky transport: Play, Stop, BPM, subdivision, global Time signature numerator
  (1–16) and denominator (1/2/4/8/16) number boxes,
  preview key/mode/octave, metronome, export bars, bounded Fit cycles and MIDI export.
- One SVG wheel beside a compact inspector; stack on narrow screens. Each ring
  represents one layer-local cycle, with its own N markers and short moving pointer.
  Rings share a center, not a step length. Clockwise from step one at twelve o'clock.
- A separate outer global-time ring represents one n/d bar with n denominator-note
  beat arcs/labels. Ticks use the exact common lattice of beats and layer subdivision.
  If finer alignment ticks are needed, label them explicitly and dash those that
  are not actual layer-step onsets; update onset phase across bars.
  Strong boundaries distinguish beats; ticks and a continuous outer pointer never
  cross layer rings. Center shows meter and bar step / steps per bar.
  Local pointers advance independently, never resetting at bar boundaries.
  Equal angles across different-length rings are local phase, not simultaneous events.
- Grid rows share one absolute timeline. Repeat each layer's local pattern across
  the entire window, with equal columns for simultaneous steps and visible local
  cycle boundaries. Show at least one bar and one longest layer rounded to full
  bars and whole layer steps (at most 512 columns), not the all-layer LCM. Label the displayed step range.
- Playback follows subsequent windows using absolute phase; highlight only the
  actual timeline column in each row, not every copy of a local cell. Stop resets
  the window to zero; only the grid updates when the window changes.
- Show all rings including muted ones. Empty projects keep the bar spokes and Add
  layer action. Inspector includes Steps (1–64), hits, rotation, actual hit count,
  pitch/mapping, velocity, accents, gate, mute/solo and duplicate/remove/reset.

## Interaction and rendering

For local step i, angle = 2*pi*i/layer.steps - pi/2. Filled = hit, hollow = rest,
manual override = dashed outline; local pointer and highlighted cells show cycle
position. Outer ticks use the common beat/subdivision lattice instead. Keep clear explanatory
labels; do not imply that different ring phase angles are a shared time grid.

Clicking a marker/grid cell toggles that layer's local override. Every displayed
occurrence of that local position updates together; no per-repeat copies are saved.
Grid labels distinguish timeline step, local pattern step and cycle starts. Steps edits
normalize only the selected layer. Selection highlights ring/row without hiding
others; mute/solo does not change cycle length or Fit cycles.

Use stable IDs and accessible name/step/hit-state labels. Keyboard grid navigation
wraps within the displayed timeline and keeps the same column on vertical moves.
Keep zoom/scroll and overview for 32 layers / 64 local steps; no filtering.
Update playheads/highlights from audio time without rebuilding controls per tick.

## Acceptance fixture

The historical four-layer v2 fixture migrates to four 16-step layers in 4/4.
The current factory contains only the two 5:4 melodic layers, both 20 steps, in 5/4.

Choose 7/4 and sixteenths. Set kick/snare Steps to 7, Hits to 1, rotations to 0/3.
Expect 28 bar spokes, two 7-marker rings, 56 grid cells and four repeats per bar.
Export one bar: kick ticks 0/840/1680/2520, snare 360/1200/2040/2880, end 3360,
MIDI signature 7/4. Resize only snare to 5; kick stays 7 and both continue across
bar boundaries. Changing rhythm while playing stops/resets. Verify old fixture,
32-layer density, empty state, keyboard, reset and v3 persistence coverage.

## Scope decision

No independent layer tempos/subdivisions, non-power-of-two meter denominators or song
transcription. Seven layer steps at 1/16 means a repeating 7/16 phrase, not seven
hits across sixteen steps. Meter and layer lengths remain separate.
