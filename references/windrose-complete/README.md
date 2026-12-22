# windrose-complete — turn the wind

The eighth page built from the skill alone: a round knob turns one weathervane through eight winds,
and the address keeps the wind you chose (`#nw`).

```
index.html      the page: bar, the knob, the reading, the live words, the DOM mirror
style.css       tokens, the knob, the no-script and no-WebGL fallbacks
windrose.js     sky, the drawn compass rose, turn logic, hash state
assets/fonts/   Geist + Geist Mono (local only, not in the repo)
```

```
node ../../scripts/serve.mjs .. --port 3000
# http://127.0.0.1:3000/windrose-complete/#sw
```

What it taught: shareable state belongs in the address, and a bad hash must fall back to the opening state.
