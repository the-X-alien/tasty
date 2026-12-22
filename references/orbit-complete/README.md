# orbit-complete — the ring

A second mechanism for the same grammar: instead of rooms along an axis, four covers on a ring that
turns past a fixed lens. Built from `../../SKILL.md` §2.9 to test the teaching.

```
index.html      the page: bar, rail control, DOM mirror
style.css       tokens, rail, mail button
orbit.js        sky, ring, four drawn sleeves, dust
assets/fonts/   Geist + Geist Mono
```

Run it with the skill's server from `references/`:

```
node ../../scripts/serve.mjs .. --port 3000
# http://127.0.0.1:3000/orbit-complete/  ·  #2 opens on the second sleeve (?cover=2 also works)
```

The rail is the control, and it is a real slider — drag, wheel, arrow keys, `aria-valuetext` in words.
The sleeve in front is kept in the address (`#1`–`#4`).
A label needs an address, so the page carries a real `mailto:` in a pill, not only type in the room.
