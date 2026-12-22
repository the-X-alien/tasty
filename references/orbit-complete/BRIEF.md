# BRIEF — Keel, four covers on a ring

**Concept:** a demo record label kept as four sleeves on a ring you turn; the camera never leaves the room.

**Mode:** built from the skill alone (`SKILL.md` §2.9 and `references/active-theory.md`), not from a
screenshot. This page is the test of whether that teaching holds with a different mechanism: a ring
that rotates, not an axis that dollies.

**Palette:** ground `#08090b` · ink `#f4f1ea` · quiet `#a39c90` · faint `#5f5a52` · accent `#e8b25c`.
Colour comes from the four drawn sleeves.

**Type:** Geist for the sleeve titles and label, Geist Mono for the meta line and the rail. Type is
drawn inside the scene on the sleeves; the small type lives in the DOM bar and mirror.

**Composition:** one ring of radius 2.02, four sleeves, camera at z 8 on a 40° field of view (portrait).
The front sleeve owns the frame; its neighbours show at the edges.

**Signature:** the ring of covers, drawn live. `data-tasty="signature"` is on the canvas.

**Structure:** `manipulable-index`, verb `turn`. The rail at the bottom is a real `role="slider"`: drag
it, roll the wheel, or press the arrow keys. State is written in words under the rail and in
`aria-valuetext`.

**Address:** the sleeve in front is kept in the hash (`#1`–`#4`), written when it changes and read
back on load and on `hashchange`. A hash outside 1–4 falls back to the sleeve on screen, and the
address is rewritten to it. `?cover=N` still works when there is no hash.

**Motion:** ring eased at 0.08 per frame, camera lean 0.36, a slow breath on the field of view.
Reduced motion keeps the ring still and stops the pointer lean.

**Gate:** 0 FAIL, 0 WARN, 1 NOTE (F31 — a label is not a place).

**Truth:** Keel, its four releases and its address are demo content. Replace them before publishing.
