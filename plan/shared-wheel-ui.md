# Shared circular sequencer — UI contract

This user-directed revision supersedes the legacy prototype's independent step lengths and separate wheels. The [product contract](product-spec.md) governs all data and timing. Implement in Phase 4; domain semantics belong to Phase 1. The archived HTML is unchanged historical reference.

## Layout

- Sticky transport: Play, Stop, BPM, subdivision, global Steps (1–64, default 20), preview key/mode/octave, metronome, export length and MIDI export.
- Main workspace: one SVG circular sequencer beside a compact layer inspector; stack vertically on narrow screens. Shared linear step grid below, with one row per layer and N aligned columns.
- Each layer has exactly one concentric ring, ordered inner to outer in layer order. All rings share a centre and N radial spokes, with step 1 at twelve o'clock and clockwise progression. No individual layer wheels. Show every ring, including muted layers, with subdued styling and explicit legend status. Zero layers: show empty N-spoke wheel and Add layer action.
- One radial playhead crosses all rings. Beat markers derive from subdivision and transport position, not from assumptions that N is one bar. Centre shows current step / N. At wrap, all rings return to step 1 together.
- Layer inspector: name, colour/label, hits, rotation, actual hit count, preview pitch, MIDI note/channel, velocity, accents, gate, mute/solo and duplicate/remove/reset. No layer-specific step count.

## Interaction and rendering

For zero-based step i, angle = 2*pi*i/N - pi/2. Position = centre + radius(layer)*[cos(angle), sin(angle)]. Use the same angle for every layer. Active hit = filled marker; rest = hollow marker; manual override = distinct outline; current step = radial line. Provide accessible text and distinguish states without colour alone. Avoid overlapping polygons that obscure hits.

Clicking a ring marker toggles that layer's override at i; the matching grid cell updates immediately, and vice versa. A hit-count or rotation edit affects only its layer. Global N edits apply the product contract's normalization to all layers in one transaction. Layer selection highlights the ring and row without hiding any other layer. Mute/solo changes audibility/export selection, not ring visibility or cycle length.

Use stable layer IDs for hit targets, not array positions. Provide accessible button labels containing layer name, step number and hit/rest state; keyboard users can operate the equivalent grid. For many rings or 64 steps, scale the logical SVG canvas and offer zoom/scroll rather than shrinking markers into unusable targets; maintain a full-wheel overview and allow inspection without filtering out layers. Do not rebuild controls during playback; update the shared playhead via animation frame from audio time.

## Acceptance fixture

The four-layer/16-step fixture below is retained for compatibility testing, not the
current factory setup. Import that historical fixture explicitly; the factory now
contains only the two 5:4 melodic layers over 20 steps.

Set N=16, guitar hits=3 rotation=0, kick hits=7 rotation=0, snare hits=2 rotation=4, synth hits=2 rotation=0. Expect four concentric rings, 16 aligned spokes and 4x16 grid cells; all share step 1. Change N to 7: all rings and rows have seven cells; each layer keeps its own clamped hit count and normalized rotation. Add/duplicate a layer: new ring uses seven cells. Toggle a ring hit and verify corresponding grid, audio event and exported MIDI onset. Change N during playback: stop and reset. Verify single wheel and common playhead at N=64/32 layers with scrolling/zoom, keyboard access, and no per-layer step input.

## Scope decision

Independent cycle lengths are intentionally excluded in this revision. A global 7-step loop over a 4/4 transport still shifts against bar lines. Do not add a polymeter toggle or silently keep old per-layer lengths. Audio timbre, scale selection and independent MIDI mappings remain unchanged by this UI revision.
