# BRIEF — Windrose, turn the wind

**Concept:** a demo weather log for one hill; eight winds, and what each does to the day.

**Mode:** built from the skill alone (`SKILL.md` §2.5 and §2.9). The verb is **turn**.

**Palette:** ground `#070b0d` · ink `#eef3f2` · quiet `#a7b6b8` · faint `#63757a` · accent `#7fd4c4`
with `--signal-deep #123c3c`.

**Place layer:** `data-tasty="place" data-mood="calm-to-squall"` around the canvas; the sky leans
rough as the force rises.

**Signature:** the drawn compass rose: eight spokes, letters, a needle to the chosen wind, the
reading, and water streaks that lean with the force.

**Structure:** `manipulable-index`, verb `turn`. A round knob with `role="slider"`, `tabindex="0"`,
`aria-valuenow` 0–7 and `aria-valuetext` in words; pointer capture turns it by angle, arrow keys
step it. The chosen wind is kept in the address (`#nw`) and read back on load.

**Reduced motion:** the script reads the setting, freezes time and skips the pointer lean.

**Gate:** 0 FAIL, 0 WARN, 0 NOTE.

**Truth:** Windrose, its readings and the address are demo content.
