# BRIEF — Reel, four frames you step

**Concept:** a demo film club; one strip of four frames in a dark room, stepped with a number.

**Mode:** built from the skill alone (`SKILL.md` §2.5 and §2.9). The verb is **step** — a real number
input is the control and the strip answers.

**Palette:** ground `#09080c` · ink `#f3f0ea` · quiet `#b3aabf` · faint `#6a6278` · accent `#b48cff`.
Each frame carries its own hue.

**Type:** Geist for the frame titles, Geist Mono for the numbers and the caption.

**Composition:** one strip plane, 3.45 units wide in portrait (a 3.9-unit frame), camera at z 8.4 on
44°. The chosen frame is drawn wider and brighter than its three neighbours.

**Signature:** the filmstrip, redrawn on every step. `data-tasty="signature"` on the canvas.

**Structure:** `manipulable-index`, verb `step`. A real `<input type="number" min="1" max="4">` sits
inside the form that carries `data-tasty="structure"`; the caption line is `aria-live` and reports
the frame, title and year.

**Motion:** the strip slides 0.05 units and settles as the step lands; the projector spill breathes.
Reduced motion stops the breath.

**Gate:** 0 FAIL, 0 WARN, 1 NOTE (F31 — a film club is not a place).

**Truth:** Reel, its four films and the address are demo content.
