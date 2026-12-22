# BRIEF — Ferry, step the hour and the board lets sailings go

**Concept:** a demo island crossing; one timetable for the day. Step the hour and every sailing
that has gone drops off the board.

**Mode:** built from the skill alone (`SKILL.md` §2.5 and §2.9), with no finished page open.
The verb is **step**.

**Palette:** ground `#0a1412` · ink `#e9efe9` · quiet `#9db0a8` · faint `#5f736c` · accent `#f2a33a`.

**Type:** Geist for the mark and the clock; Geist Mono for the hours, names and the count.

**Signature:** the harbour water line, redrawn every frame; the swell speed, sky and sun follow
the hour from dawn to night.

**Structure:** `elimination`, verb `step`. A real range input (`#hour`) steps the hour from 06:00
to 21:00. Earlier sailings are struck out and dimmed; the next crossing keeps the accent.

**State and address:** the hour lives in the address as `#06` … `#21`. A bad hash (`#99`, `#xx`)
is ignored and the address is written back to the hour on screen.

**Motion:** swell, sun road and stars move on one canvas loop; pointer moves lean the horizon and
sun by a few pixels. Reduced motion freezes the scene at a fixed frame and skips the pointer
listener.

**Steps that failed while building from the skill alone** (fixed in `SKILL.md` 6.11.0):

1. Rule 13 said a bad hash falls back to the opening state. It did not say to write the real key
   back to the address, so a bad link left `#99` in the bar while showing 06:00.
2. Rule 13 and rule 10 did not say what happens when a hold page is opened from its own address:
   the shared value cooled away within seconds. A value from the address must stay pinned until
   the visitor touches the control.
3. Rule 14's print block named `.place` and `#ui` only. It did not name the canvas, loader, or
   controls, so with a different wrapper the canvas still printed on paper.
4. Rule 12 stopped the clock in the scene but not the idle sway, the sunset position or the
   pointer lean. Calm must zero every ambient term, not only time.
