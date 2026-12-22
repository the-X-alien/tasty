# reel-complete — the stepped strip

The fourth mechanism for the one-stage grammar, and the first page whose verb is **step**: a real
number field moves a strip of four frames one at a time. Built from `../../SKILL.md` alone.

```
index.html      the page: bar, the number field, the live caption, the DOM mirror
style.css       tokens, the number field, focus ring
reel.js         sky, the drawn strip, four frames, dust
assets/fonts/   Geist + Geist Mono
```

```
node ../../scripts/serve.mjs .. --port 3000
# http://127.0.0.1:3000/reel-complete/
```

What it taught: a step must land (ease toward the value, do not repaint), and a number field sends an
empty string while it is cleared — accept only valid values on input, settle on change and blur.
