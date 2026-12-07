# Release verification — real device and actual DAW

Automated change review is delegated and dev integration is authorized. This is
not a request to approve code: these are observations that automation cannot supply.
After this checklist was published, the operator instructed final integration and
closure. Phase 5 therefore closes by explicit override with these checks unverified,
not passed. The unchecked items below remain optional follow-up procedures; they
are not evidence of physical audio quality or actual DAW compatibility.

## Environment to record

| Item | Observed value |
|---|---|
| Application commit | P4: 0a3ee8a; final release candidate in Phase 5 evidence |
| Automated host | macOS 27.2.1, Node 24.17.0, npm 11.13.0 |
| Automated browser | Playwright 1.65.2 / Chromium 159; real silent sink for clock tests |
| Physical browser/version | Not observed — pending |
| Audio interface/output device and sample rate | Not observed — pending |
| Headphones/speakers and volume | Not observed — pending |
| Actual DAW/version and drum map | Not supplied — pending |
| Original sound issue symptom/reproduction steps | Unspecified — not claimed fixed |

## Physical listening

Start `npm run dev` from `source/` and open 127.0.0.1:5173 in a visible browser.
Use low device/master volume initially; do not make a first test at maximum volume.

- [ ] Reset defaults; Play directly. Four layers are audible as short percussive
  pitched clicks, not sustained instruments. Stop leaves no stuck sound.
- [ ] Solo each layer to distinguish preview pitches, then un-solo. All layers have
  the same timbre; pitches follow layer order. Preview pitch is not the MIDI export note.
- [ ] Try C major and E Phrygian, 10/30/65ms duration, master/metronome volumes,
  and quarter-note metronome/downbeat distinction. Record subjective feedback.
- [ ] At 20/84/300 BPM with eighth, triplet and 32nd subdivisions, verify rhythm
  and click character; coincident layers do not produce objectionable clipping.
- [ ] Change Steps to 7, toggle a hit and change tempo while playing: transport
  stops/reset with a notice. All rings share one playhead and wrap together.
- [ ] Rapid Play/Stop, tab hiding and output interruption leave no stuck sound or
  invisible background playback; explicit Play resumes from step zero.
- [ ] Reproduce the original reported symptom if describable. Record whether it
  persists; absence of a description is not proof of resolution.

Listening observations: **Not observed — pending physical-device evidence.**

## Actual DAW import

- [ ] Reset defaults and export 8 bars at BPM 84, 16 steps, sixteenths.
  Import into the operator's actual DAW; verify Type 1 / 480 PPQ, tempo 84,
  4/4, conductor and four named layer tracks ending at 8 bars.
- [ ] Verify mappings: Guitar guide note 28/ch1, Kick 36/ch10, Snare 38/ch10,
  Synth 40/ch2. Compare the DAW's octave-label convention and actual drum map,
  not just the displayed pitch name.
- [ ] Compare first-cycle onsets to the grid: guitar steps 1/7/12; kick
  1/4/6/8/11/13/15; snare 5/13; synth 1/9. Verify gate lengths and no stuck notes.
- [ ] Test Steps 7 with Fit cycle (7 bars at sixteenths), manual overrides,
  accents, triplets, mute/solo and independent export notes. Compare imported
  onsets to the application; metronome must not be exported.
- [ ] Record DAW/version, drum map, imported file and observed results.

DAW observations: **Not observed — actual DAW/drum map unavailable to the session.**

## Completion

Record any later observations/fixes in [Phase 5](phase-05-release-validation.md).
Final closure is authorized without those observations; repeat all automated
validation and use guarded integration, with P5 documenting the unverified limits.
No release promotion to main is authorized.
