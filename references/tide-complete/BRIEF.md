# BRIEF — Tide, drag the night across the harbour

**Concept:** a demo ferry crossing; the last boat leaves at 20:00 and the first comes back at 06:00.

**Mode:** built from the skill alone (`SKILL.md` §2.5 and §2.9). The verb is **drag**.

**Palette:** ground `#06090c` · ink `#eef2f0` · quiet `#a9b6ba` · faint `#66757a` · accent `#6fd6c8`
with `--signal-deep #123a3a`.

**Composition:** the harbour plane is 3.46 units wide in portrait, camera at z 8.2 on 42°.

**Signature:** the harbour, redrawn as the night moves: sky, stars, moon road, far shore, ferry.

**Structure:** `manipulable-index`, verb `drag`. One track with `role="slider"`, `tabindex="0"` and
`aria-valuenow` / `aria-valuetext`; pointer capture drags the knob, arrow keys nudge it by 4, Home
and End go to the ends. An `aria-live` line gives the time and the hour: Dusk, Night falls,
Midnight, Turning, Dawn.

**Gate:** 0 FAIL, 0 WARN, 0 NOTE. The harbour is a place layer (`data-tasty="place" data-light="dusk-to-dawn"`) holding the canvas.

**Truth:** Tide, its timetable and the address are demo content.
