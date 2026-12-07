# Drum map — confirmed C1 = MIDI 36

Operator-supplied mapping, confirmed 2026-12-07. Drum labels use C1=36
(middle C is C3=60 in this convention), not scientific C1=24. Preview pitch
labels retain their existing scientific convention, C4=60. MIDI numbers are definitive.

| Drum part | Map pitch | MIDI note |
|---|---|---|
| Kick Left | B0 | 35 |
| Kick Right | C1 | 36 |
| Snare | D1 | 38 |
| Snare Flam | D#1 | 39 |
| Tom 4 | F1 | 41 |
| Tom 3 | G1 | 43 |
| Tom 2 | A1 | 45 |
| Tom 1 | B1 | 47 |
| HH Open 3 | C2 | 48 |
| HH Open 2 | C#2 | 49 |
| HH Open 1 | D2 | 50 |
| HH Closed Tip | D#2 | 51 |
| HH Closed Edge | E2 | 52 |
| Crash Left | F#2 | 54 |
| Choke (Crash Left) | G2 | 55 |
| Crash Right | G#2 | 56 |
| Choke (Crash Right) | A2 | 57 |
| Ride Tip | A#2 | 58 |
| Ride Bell | B2 | 59 |
| Ride Crash | C3 | 60 |
| Big Crash | C#3 | 61 |
| Choke (Big Crash) | D3 | 62 |
| China Left | D#3 | 63 |
| Choke (China Left) | E3 | 64 |
| China Right | F3 | 65 |
| Choke (China Right) | F#3 | 66 |
| Stack | G3 | 67 |
| Splash Left | G#3 | 68 |
| Choke (Splash Left) | A3 | 69 |
| Splash Right | A#3 | 70 |
| Choke (Splash Right) | B3 | 71 |
| Bell | C4 | 72 |
| Choke (Bell) | C#4 | 73 |

The supplied repeated “Choke” entries are qualified by their preceding instrument
in the selector; their MIDI notes stay exactly as supplied. Choke is an exported
articulation note, not a local audio/sample simulation.

All active drum layers export to one **Drums** track on MIDI channel 10, after
the separate melodic tracks. Coincident hits for the same part combine into one
note with maximum velocity and longest gate; other onsets/parts remain independent.
Mute/solo applies before grouping. An active but silent drum group still exports
one named silent track; no active drums means no Drums track.

Melodic mapping collisions (including a melodic ch10/note matching an active drum)
remain blocked with an actionable error. Audio preview remains tonal clicks, not
drum sounds. Existing v2 projects/defaults remain melodic until explicitly selected
as Drum, so old mappings/rhythms are never silently reinterpreted.
