# BRIEF — Kiln, hold to bring the heat up

**Concept:** a demo ceramics studio; one kiln and one firing a week. Hold the pad to raise the heat.

**Mode:** built from the skill alone (`SKILL.md` §2.5 and §2.9). The verb is **hold**.

**Palette:** ground `#0a0908` · ink `#f4efe6` · quiet `#b8ad9d` · faint `#7a7065` · accent `#ff9a4a`
with `--signal-deep #3a1c08`.

**Type:** Geist for the mark; Geist Mono for the state line.

**Composition:** the kiln wall plane is 3.46 units wide in portrait, camera at z 8.2 on 42°.

**Signature:** the kiln mouth, redrawn when the heat crosses each whole percent.

**Structure:** `manipulable-index`, verb `hold`. A pad with `role="slider"`, `tabindex="0"`, and
`aria-valuenow` / `aria-valuetext`; pointer hold with capture, Space or Enter holds, arrows nudge.
An `aria-live` line says the state: Cold, Waking, Warm, Glow, Firing.

**Motion:** hold climbs at 0.26 a second, release cools at 0.14 a second. Reduced motion stops the
pad's fade, the sway and the pointer lean.

**Address:** the heat is kept in the hash (`#76` for 76 percent), written on every change and read
back on load and on `hashchange`. A hash over 100 falls back to the opening state. A heat opened
from the address stays put (no cooling) until the visitor touches the pad.

**Depth:** the kiln wall leans with the pointer and sways a little when idle.

**Gate:** 0 FAIL, 0 WARN, 1 NOTE (F31 — a studio page is not a place).

**Truth:** Kiln, its firing schedule and the address are demo content.
