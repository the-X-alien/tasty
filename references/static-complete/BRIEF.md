# BRIEF — Static, scrub the dial and find the station

**Concept:** a demo late-night radio band; five voices on 88 to 108 and hiss everywhere else.

**Mode:** built from the skill alone (`SKILL.md` §2.5 and §2.9). The verb is **scrub**.

**Palette:** ground `#0a0809` · ink `#f4efee` · quiet `#b6aaab` · faint `#74676a` · accent `#ff5b5b`
with `--signal-deep #4a1418`.

**Composition:** the tuner panel is 3.46 units wide in portrait, camera at z 8.2 on 42°.

**Signature:** the drawn tuner: scale, needle, frequency, station name and a wave of 64 bars that
clears on a station and turns to hiss between them. The wave is alive: the hiss jitters with time
and a station breathes at its own pace. It is repainted about ten times a second, not every frame.

**Depth:** the tuner panel leans with the pointer and sways a little when idle.

**Address:** the frequency is kept in the hash (`#942`, `#1035`), written on every change and read
back on load and on `hashchange`. A hash outside 88–108 falls back to the opening state.

**Structure:** `manipulable-index`, verb `scrub`. A real `<input type="range" min="880" max="1080">`
inside the marked block, with `aria-valuetext` in words and an `aria-live` line: name and kind when
clear, "drifting in" when close, "static" otherwise.

**Reduced motion:** the script reads the setting, freezes time, stops the sway and the pointer lean;
the wave holds still and scrubbing still works.

**Gate:** 0 FAIL, 0 WARN, 0 NOTE. The band is a place layer (`data-tasty="place" data-mood="static-to-clear"`) holding the canvas.

**Truth:** Static, its stations and the address are demo content.
