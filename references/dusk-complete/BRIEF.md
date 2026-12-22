# BRIEF — Dusk, step the hour on the roof

**Concept:** a demo rooftop log; seven hours from late light to full dark.

**Mode:** built from the skill alone (`SKILL.md` §2.5 and §2.9). The verb is **turn**.

**Palette:** ground `#0b0910` · ink `#f3ede4` · quiet `#b3aa9f` · faint `#6f6660` · accent `#f2a65a`
with `--signal-deep #4a2a12`.

**Place layer:** `data-tasty="place" data-mood="calm-to-night"` around the canvas.

**Signature:** the drawn rooftop clock: seven ticks, a hand to the chosen hour, the reading, a row of
stars that grows and two lamps that come on at 18:00.

**Structure:** `manipulable-index`, verb `turn`. A round knob with `role="slider"`, `aria-valuemin`
16, `aria-valuemax` 22, `aria-valuetext` in words; pointer capture turns it by angle, arrow keys step
it. The hour is kept in the address (`#19`) and read back on load (rule 13).

**Print (rule 14):** a print block hides the stage and the controls and shows `.script` as plain
text.

**Reduced motion:** the script reads the setting, freezes time and skips the pointer lean.

**Gate:** 0 FAIL, 0 WARN, 0 NOTE.

**Truth:** Dusk, its hours and the address are demo content.
