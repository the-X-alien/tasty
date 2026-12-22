# static-complete — scrub the dial and find the station

The seventh page built from the skill alone: a range input tunes a drawn radio band, and the wave
clears on a station. Verbs so far: scrub, turn, type, step, hold, drag.

```
index.html      the page: bar, the range, the live words, the DOM mirror
style.css       tokens, the range, the no-script and no-WebGL fallbacks
static.js       sky, the drawn tuner, station logic, calm path
assets/fonts/   Geist + Geist Mono (local only, not in the repo)
```

```
node ../../scripts/serve.mjs .. --port 3000
# http://127.0.0.1:3000/static-complete/
```

What it taught: reduced motion must reach the script, not only the stylesheet.
