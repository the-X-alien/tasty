# BRIEF — Measure, a specimen wall you type into

**Concept:** a demo type specimen; type a word and it is set at once on a dark wall in three weights.

**Mode:** built from the skill alone (`SKILL.md` §2.9). The verb is new: **type** — a real text field
is the control, and every keystroke re-sets the wall. No screenshot, no reference bundle.

**Palette:** ground `#0b0908` · ink `#f6efe4` · quiet `#b9ac9a` · faint `#6e6355` · accent `#ff6a3d`.

**Type:** Geist, three weights (300 / 560 / 850), bundled. The word is drawn into a texture and hung
on a plane in the room; the field at the bottom uses the same face.

**Composition:** one wall plane, camera at z 8.6 (portrait) on a 46° field, pointer lean 0.34.
The wall is sized to the frame before it is drawn: 3.7 units wide in portrait, 5.6 on a desk.

**Signature:** the specimen wall, redrawn on every keystroke. `data-tasty="signature"` on the canvas.

**Structure:** `live-status`, verb `type`. The form carries `data-tasty="structure"` and
`data-manip="type"`; a real `<input type="text">` sits inside it; the measure line (`aria-live`)
reports letters and width at 100 px.

**Motion:** the wall is still; the only motion is the lamp's breath on the field of view and pointer lean.
Reduced motion stops both.

**Gate:** 0 FAIL, 0 WARN, 1 NOTE (F31 — a specimen is not a place).

**Truth:** Measure is a demo specimen. Geist is open; the words are placeholders.
