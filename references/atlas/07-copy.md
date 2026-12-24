# 07 — Copy: what winners write

Source: the deep sample of 732 entries and the descriptions attached to the corpus rows.

## The description is one sentence

| Measure | Value |
| --- | --- |
| Median description length | **21 words** |
| Mean | 21.3 words |

The studio writes one line: what it is, who it is for, what makes it. Then it stops.

Examples of the shape (paraphrased from the corpus, not copied):

- "A browser drift-racer built with three.js and Bullet physics, mixing arcade racing
  with vehicular combat."
- "An immersive architectural experience blending cinematic storytelling, motion and 3D."
- "Signal-A is an interface and experience design studio building crafted digital
  experiences."

Note what is missing: no "we are passionate", no "seamlessly", no "cutting-edge", no
"elevate", no "unlock", no "in today's fast-paced world".

## The copy rules

1. **One sentence for the page, one per section.** If a section needs a paragraph to
   explain itself, the section is wrong.
2. **Concrete nouns, real numbers.** "Fourteen rooms", "1998", "42 ms", "one truck".
   Numbers are the cheapest proof and they are never slop.
3. **Verbs at the front of the line.** "Bake it. Break it. Ship it." Beats "We provide
   baking solutions."
4. **No adjectives about yourself.** The work is the adjective.
5. **The ban list.** Words that mark a page as generated, in this project's lint:
   *seamless, elevate, unlock, empower, unleash, cutting-edge, state-of-the-art,
   revolutionary, game-changing, cutting edge, world-class, next-level, journey,
   in today's, passionate, robust, leverage, synergy, holistic, tailored, bespoke
   solutions, we believe.*
6. **No invented statistics.** A number either exists or the line goes.
7. **Labels in the site's own voice.** Instead of "Our Services" use the actual thing:
   "What we do", "Index", "Open work", "The list". Instead of "Get in touch" use
   "Write to us" or the email address itself.
8. **Case does work.** All lower case reads quiet and contemporary. All caps at small
   size with wide tracking reads technical. Title case reads corporate. Pick one and
   hold it everywhere, including buttons and captions.

## Structure of a line that reads designed

```
<small label>      the fact           the ask
Est. 2014          Fourteen rooms.    Book a night
```

Three registers on one line — mono label, display sentence, plain action — is the shape
most of the corpus uses for a first screen. It gives the eye three sizes to land on.

## The small-model failure, in one line

A small model writes "Elevate your brand with our cutting-edge solutions" and three
cards titled "Fast", "Reliable", "Secure". The fix is mechanical: replace every claim
with a specific noun or number, and delete every word from the ban list.
