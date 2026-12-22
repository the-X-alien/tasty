# tide-complete — drag the night across the harbour

The sixth one-stage page built from the skill alone, and the first whose verb is **drag**. Verbs so
far: scrub, turn, type, step, hold, drag.

```
index.html      the page: bar, the track, the live time line, the DOM mirror
style.css       tokens, the track and knob, the no-script and no-WebGL fallbacks
tide.js         sky, the drawn harbour, drag logic
assets/fonts/   Geist + Geist Mono (local only, not in the repo)
```

```
node ../../scripts/serve.mjs .. --port 3000
# http://127.0.0.1:3000/tide-complete/
```

What it taught: keep `.script` readable by default and hide it only under `.js .script`; the script
adds `js` to `<html>` itself.
