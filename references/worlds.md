# World catalog

Twelve worlds. Each is a complete look, not a layout. `tasty.mjs deal` pairs them with a constraint and a signature.

## National Design Studio  `monument` · family: monumental

- **Look:** The US National Design Studio look (ndstudio.gov, the team behind America.gov): one flat paper-grey (#f2f2f2) or black ground, near-black ink, 1px hairlines, no cards, no shadows. Colour comes only from grainy full-bleed photographs. Whole empty columns and huge air between blocks.
- **Type:** One neo-grotesk used at every size (PP Neue Montreal; open substitutes Instrument Sans or Inter). Display 700 at 96-170px, tight tracking -0.02em, line-height 0.98-1.08, caps or tight sentence case. Body 18px, nav 16px, source labels 14px. Extreme scale jumps: 16px UI next to 130px+ statements.
- **Palette:** paper #f2f2f2, ink #010101, hairline #d9d9d9, caption grey #6b6b6b, white type on dark photos. No accent colour; pictures are the only colour.
- **Composition:** Label column left, content right; leave whole columns empty. A giant factual statement with a superscript source (1). Work as a three-up photo grid with small captions; news as hairline-separated rows; the text CTA is a bare label with a trailing arrow. Footer leads with a giant stacked-bar lettermark and a "Designed in D.C." style imprint.
- **Motion:** Almost none. One quiet rise on the hero lines; underline on links; arrow nudges 2px on hover. No parallax.
- **Risk:** Copy is the design. A weak or invented fact makes it look like a template. Every big claim needs a real source.

## Risograph Sheet  `riso` · family: print

- **Look:** Two spot inks printed slightly off-register. Paper grain, halftone dots, visible misprint edges. Flat fills only.
- **Type:** Heavy condensed or slab display, alphabet-block big, with a small honest text face. Misregistered second colour behind display words.
- **Palette:** paper + two spot inks only (e.g. fluorescent pink + federal blue). No third colour, no gradients.
- **Composition:** Poster logic: one loud block per screen, lots of margin, text set like a gig poster with real details.
- **Motion:** Tiny step-and-hold flips, like flipping a print. No easing chrome.
- **Risk:** Can look costume-y if the copy is not real and specific.

## Folio  `folio` · family: editorial

- **Look:** Magazine pages on warm paper. High-contrast serif display against a quiet sans or mono for captions. Folio numbers, rules, drop caps.
- **Type:** Display serif 72-160px, italic for one whole phrase (never one word). Body serif 18-20px. Captions in small caps or mono, 13px.
- **Palette:** paper, ink, one rule grey, one editorial red or mustard used like a proof mark.
- **Composition:** Asymmetric columns, one oversized image that bleeds off one edge, pull quotes with real words, marginal notes.
- **Motion:** Slow reveal, like pages settling. No parallax.
- **Risk:** Slips into generic "editorial AI" if the serif is a cliché or the layout stays symmetric.

## Datasheet  `datasheet` · family: technical

- **Look:** Cream or white ground, black rules, registration marks, numbered rows, monospaced figures. Reads like a spec sheet or a parts catalogue.
- **Type:** Mono for labels and numbers (12-13px, uppercase only in table heads), one grotesk for headlines 56-140px. Tables that actually align.
- **Palette:** ground, ink, one safety colour (signal orange or hi-vis yellow) on 2% of pixels.
- **Composition:** Full-width tables, hairline grids, big index numbers, one exploded diagram drawn in SVG.
- **Motion:** Counter ticking, row highlight. Precise, fast, no bounce.
- **Risk:** Can feel cold. One human picture or one warm line of copy fixes it.

## Night Reel  `nightreel` · family: cinematic

- **Look:** Near-black ground, one film-still photograph with grain and glow, type floating in the dark. Light is the subject.
- **Type:** Wide or elegant display face in mixed case at 64-150px, generous letter-spacing on small caps labels only if the theme is film credits. Body light weight, 17px, 55ch.
- **Palette:** black, bone white, one glow colour pulled from the photograph (amber, sodium orange, teal).
- **Composition:** Full-bleed still with type over the dark third. Long quiet gaps between sections. Credits roll in the footer.
- **Motion:** Slow scale drift on the image, type fading up. Respect reduced motion.
- **Risk:** Dark hero + centered text + two buttons is the default AI dark SaaS look. Must be composed like a film frame.

## Folk Hand  `folk` · family: handmade

- **Look:** Warm uncoated paper, ink that looks drawn, hand-made SVG marks, wobbly rules, real handwriting energy without being childish.
- **Type:** One characterful serif or brush-influenced display at 64-120px, one humanist sans body. Slight rotations (0.5-2 deg) on marks only.
- **Palette:** paper, ink-brown or ink-black, two earthy accents (tomato red, olive).
- **Composition:** Single column, centered or left, with hand-drawn arrows and circled words as wayfinding. One big drawn illustration as the hero.
- **Motion:** SVG line draws itself once. Cursor-follow on a small drawn mark.
- **Risk:** Can tip into craft-fair kitsch. Keep the typography grown-up.

## Loud Pop  `bigpop` · family: pop

- **Look:** Flat saturated colour blocks that meet edge to edge, chunky type, one playful shape language. No gradients, no soft shadows.
- **Type:** Fat rounded or extended display at 80-160px, tight leading, mixed case for friendliness. Body in a clean geometric sans, 17px.
- **Palette:** one loud ground (tomato, cobalt, butter) + ink + one contrast pop. Max three colours, flat.
- **Composition:** Stacked colour fields, big shapes that crop off-screen, stickers and badges rotated a few degrees, one huge wordmark.
- **Motion:** Springy press states, one marquee, one bouncing shape. Nothing decorative spins.
- **Risk:** Noise without hierarchy. One idea per screen, never two loud things fighting.

## Cut & Tape  `cuttape` · family: collage

- **Look:** Xeroxed photos cut out with white edges, tape strips, torn paper, typewriter labels, xerox grain and multiply blends. Deliberately imperfect grid.
- **Type:** Typewriter or grotesk caps for labels, one fat cut-out display face at 90-160px, rotated a few degrees. Underlines from a marker.
- **Palette:** newsprint grey-white, photocopy black, one highlighter colour.
- **Composition:** Overlapping scraps, each section a different found-composition, photos with halftone. Numbering like a zine.
- **Motion:** A scrap slides in on scroll; tape wobbles on hover.
- **Risk:** Can get messy. Keep one strong reading order; text never sits on busy grain.

## Rational Grid  `rational` · family: swiss

- **Look:** White or pale ground, strict columns, one huge neo-grotesque word, small precise sans body. Rules, indices, dates, a single diagonal or arrow.
- **Type:** Neo-grotesk display 88-180px, tracking -0.02em to -0.04em, sentence case or caps. Body 16px. Labels 13px, lowercase.
- **Palette:** white, ink, one primary signal (red or cobalt) used as rules and one word of the headline.
- **Composition:** 12-column grid visible only through alignment. One giant type gesture per screen; one image column bleeding off the right edge.
- **Motion:** Wipe reveals tied to scroll position. No easing flourishes.
- **Risk:** Plain if there is no giant gesture. The big word does the work.

## Atelier  `atelier` · family: luxury

- **Look:** Bone or ink ground, vast empty space, thin high-contrast serif at huge sizes, tiny wide-tracked caps used sparingly, one material photograph.
- **Type:** Thin display serif 96-190px, line-height 0.95, sentence case. Body 15-16px light, 48ch. Captions 11px caps, tracking 0.2em (one role only).
- **Palette:** bone, ink, one metal or earth tone. Photography carries the richness.
- **Composition:** Extreme whitespace, one object per screen, text low and off to one side. The image is treated like a product still.
- **Motion:** Very slow fades and 1.03 scale on images. Nothing moves fast.
- **Risk:** Can look like an empty template. The single photograph and the words must carry real weight.

## Chrome Foyer  `chrome` · family: retro

- **Look:** Y2K / 80s terminal foyer: dark or metallic ground, chrome or gradient-free metallic type, grid lines as architecture, bitmap details, blinking cursor used once.
- **Type:** Wide extended display 72-150px with metallic treatment (repeating-linear-gradient inside text is allowed as texture, not as colour slop), mono for UI text 14px.
- **Palette:** dark ground, silver-white, one electric accent (acid lime or hot magenta) on small areas.
- **Composition:** Grid-lined stage, perspective floor or horizon line, type in the centre of a drawn room. A status bar as nav.
- **Motion:** Marquee ticker, cursor blink, one scan sweep. Timed, not springy.
- **Risk:** Gimmick without substance. Needs real content and one clear action.

## Colossal Type  `colossal` · family: type-as-image

- **Look:** Type is the image. A word or numeral fills the viewport, cropped by the edges. No photographs except tiny ones used like stamps.
- **Type:** One variable or ultra-bold display face pushed to 18-40vw, tracking -0.05em, line-height 0.78. Everything else small and precise (14-16px).
- **Palette:** ground + ink + one signal. The giant letterforms are the visual.
- **Composition:** Giant words stacked or interlocked, scroll shifts the word, small text tucked into negative space.
- **Motion:** Word slides/replaces on scroll; letters compress on hover.
- **Risk:** Legibility collapses on phones. Test at 390px; reflow to stacked words, never shrink to fit.

## Constraints

- `two-inks` — Only two colours in the whole design. All other colour must come from pictures.
- `one-number` — One colossal numeral dominates one screen and carries a real number.
- `no-photos` — No photographs. Type, drawn marks and diagrams carry everything.
- `one-rule` — One continuous vertical rule runs the whole page and every section hangs off it.
- `one-break` — Every section sits on the grid, except one element that breaks it loudly, once.
- `ticket` — Design the page like a 1970s airline ticket: fields, codes, stub.
- `bleed-only` — Pictures are full-bleed only. Never framed, never rounded, never in a card.
- `table` — The main content is one giant, precisely aligned table or list, not cards.
- `caps-only` — All display type is caps, tight tracking, at least 120px on desktop.
- `one-signal` — One signal colour appears exactly once on the page. Make it count.
- `rotated` — One whole section is rotated or set sideways on purpose.
- `numbered` — Every section is numbered like chapters and the numbers are oversized.
- `edge-to-edge` — No container. Content runs to the viewport edges at every size, and the margins are the only air.
- `one-typeface` — One typeface for everything, display and body. Size and width do all the work.
- `photo-once` — Exactly one photograph on the page. It must be the best picture on the internet for this job.
- `one-screen` — No vertical scroll: the whole site fits one viewport and moves by scene, panel or drag.

## Signatures

- `wordmark-clip` (type) — A viewport-filling wordmark that deliberately clips the viewport edges.
- `ticker` (motion) — A marquee ticker that runs real items (specials, opening hours, prices).
- `canvas-layer` (canvas) — A generative canvas layer in the hero (steam, embers, flour dust, rain) drawn by hand in code.
- `scrub-sequence` (motion) — A scroll-scrubbed sequence where one gesture plays out as you scroll.
- `flap-board` (motion) — A split-flap board flipping between real items or numbers.
- `cursor-list` (motion) — An oversized list where the hovered row reveals a picture and follows the cursor.
- `pin-turn` (motion) — A pin-and-reveal section where one object turns or opens as you scroll past.
- `screen-type` (type) — A screen-filling word that changes with each section as you scroll.
- `drawn-line` (svg) — A hand-drawn SVG line that draws itself on scroll and connects the sections.
- `real-counter` (motion) — A giant counter or clock showing a real live value.
- `side-gallery` (motion) — A horizontal gallery that scrolls sideways inside a vertical page.
- `shader-haze` (canvas) — A heat-haze or grain effect written in canvas over the hero picture.
- `svg-illustration` (svg) — One large hand-coded SVG illustration as the hero art.
- `sticker-move` (motion) — A big badge or seal that pops/rotates into place and stays as the anchor.
- `webgl-field` (canvas) — A real-time WebGL field (particles, tubes, terrain, fluid) that reacts to the pointer and to scroll, with a 2D fallback.
- `scroll-film` (motion) — A pinned scene scrubbed by scroll like a film timeline, with snap points at each beat.
- `audio-room` (motion) — An ambient sound layer the visitor opts into, with visible level and a hard mute.
- `wordmark-swap` (motion) — The wordmark itself changes weight, width or counter-form as the page moves.
- `data-orbit` (canvas) — A real dataset drawn as orbiting bodies or a live map; the numbers are real and labelled.
- `page-turn` (motion) — Whole sections turn like sheets on a hinge, shadowed at the fold.
- `live-map` (svg) — A real place drawn as a plan, with live status pinned to it.
- `morph-object` (canvas) — One object morphs between states as you scroll (raw → made, seed → bottle).
- `thread-gl` (canvas) — One braided filament in real WebGL: two strands crossing, lit at the core, following the pointer and the scroll. One curve, no scene inside a scene.

## Archetypes (composition engines)

- `split-poster` — Two fields on one screen: type in the left field, one tall picture in the right, a hairline between them. The picture is the argument; the words are the caption.
- `edge-bleed` — One mass — picture, object or letterform — bleeds off one edge. Type lives in the air that is left, never on top of the mass.
- `monolith` — One block of type, dead still, with more air around it than content. The emptiness is the composition.
- `sticky-index` — A fixed index on one side names where you are; the content scrolls past it like a document being read.
- `horizontal-act` — The page moves sideways: scenes arrive from the right as the wheel turns. Never vertical sections stacked.
- `vertical-film` — Full-height scenes, one idea per viewport, no section longer than the screen. Each scene is a shot.
- `catalogue` — One precise table or list is the page. Columns align, figures line up, and everything else is caption. Every row is a door: a name, a number and a way in.
- `chapter-book` — The page is read as numbered chapters. Each chapter opens with an oversized numeral and one line.
- `map-room` — A map, plan or diagram is the navigation: you move through the content by moving through the drawing.
- `stacked-words` — Words stack to fill the viewport and crop at the edges. The layout is the letterforms.
- `framed-window` — The work sits inside one large frame with a wide margin around it, like a print in a mount. Nothing bleeds.
- `folded-sheet` — The page is divided by rules into unequal fields, like a folded sheet of paper. Fields can be empty.
- `floating-object` — One object, drawn or rendered, floats in an empty field. Text sits at the edges, never on the object.
- `full-bleed-tunnel` — One scene fills the viewport and the type sits over its dark part. The scene changes as you move; the type stays put.
- `ticker-stage` — A live band of real data runs across the page. Content sits under it and the band never stops being useful.
- `gallery-wall` — A wall of pictures at one crop and one margin, with small captions. The rhythm is the design.

## Type pairs

- `instrument-plex` — Instrument Sans + Instrument Sans + IBM Plex Mono. One family at extreme size jumps, mono for labels. Civic and precise.
- `fraunces-inter` — Fraunces + Inter + IBM Plex Mono. Soft serif display with optical size pushed high; plain sans body. Warm authority.
- `archivo-black` — Archivo Black + Archivo + Space Mono. Heavy grotesk caps, tight tracking; lean body. Poster voice.
- `bodoni-work` — Bodoni Moda + Work Sans + IBM Plex Mono. High-contrast serif at huge sizes, hairline thin. Fashion and print.
- `space-grotesk` — Space Grotesk + Space Grotesk + Space Mono. Technical grotesk, slightly odd letterforms; mono captions. Product and lab.
- `syne-inter` — Syne + Inter + Space Mono. Wide art-school display, mixed case, very tight leading. Culture and design.
- `bricolage-instrument` — Bricolage Grotesque + Instrument Sans + Fragment Mono. Bricolage at width 100+ and tight tracking; quiet body. Contemporary studio.
- `anton-public` — Anton + Public Sans + IBM Plex Mono. Condensed heavy caps, alphabet-block. Sport and news.
- `dm-serif-dm` — DM Serif Display + DM Sans + DM Mono. Big friendly serif, sentence case, normal tracking. Editorial with a smile.
- `playfair-source` — Playfair Display + Source Sans 3 + IBM Plex Mono. Playfair italic for whole phrases only, never one word. Classic magazine.
- `unbounded-manrope` — Unbounded + Manrope + Space Mono. Rounded-wide display, all caps, wide tracking. Tech launch.
- `cormorant-jost` — Cormorant Garamond + Jost + IBM Plex Mono. Very light serif at 140px+, vast leading. Luxury and beauty.
- `familjen-fragment` — Familjen Grotesk + Familjen Grotesk + Fragment Mono. Swiss grotesk with a human wobble; mono data. Studio and architecture.
- `caslon-karla` — Libre Caslon Display + Karla + IBM Plex Mono. Bookish high-contrast serif, generous measure. Archive and publishing.

## Colour logics

- `paper-ink-signal` — Warm paper, near-black ink, one rust signal used on 1% of the page.
- `ink-paper-glow` — Near-black ground, bone type, one acid glow that only appears in motion.
- `blackout-neon` — Blackout with one hot orange; everything else is grey. Photographs supply all other colour.
- `civic-grey` — Government paper grey, black ink, one institutional blue for links and rules only.
- `warm-archive` — Aged paper and brown ink; every picture toned warm. Archive drawer, not museum shop.
- `riso-two-ink` — Paper plus two spot inks, printed off-register. The second ink is #2b4cff.
- `bone-earth` — Bone, ink and one earth tone. No second accent; the material photo is the colour.
- `acid-pop` — One loud acid field, black type, red used once. Flat fills only, no gradients.
- `monochrome-photo` — Strict black and white; grainy photographs carry every tone. No accent at all.
- `midnight-teal` — Deep teal ground, pale type, one mint signal on live data.
- `clay-cream` — Cream and clay, terracotta accent, soft edges only where the material is soft.
- `chrome-silver` — Graphite ground, silver type, one cold periwinkle signal. Metal, not neon.

## Motion engines

- `pointer-tubes` — Pointer position drives a WebGL/canvas field: trails, ribbons or particles that follow the cursor and settle. Mobile: touch, then idle drift. Avoid: Fixed particle background that ignores the visitor.
- `scroll-scrub` — One gesture plays out under scroll control (a door opens, a bottle turns, a page folds). Map scrollY to a timeline; no autoplay. Avoid: A looping hero video with no relationship to the scroll.
- `kinetic-marquee` — A band of real content runs on a loop, pauses on hover, and is readable at any speed. One band only. Avoid: Two or three marquees with invented slogans.
- `magnetic-cursor` — The cursor becomes a small labelled disc; interactive targets pull toward it by 6–10px and scale on hover. Keep the system cursor for text. Avoid: A giant custom cursor that hides where you are clicking.
- `flip-reveal` — Panels or letters flip in sequence with a hard, short easing (cubic-bezier(.7,0,.2,1)), like a split-flap board. Timed, not springy. Avoid: Every element fading up from 20px on scroll.
- `parallax-layers` — Two or three layers at different rates inside one framed scene, capped at ±12%. Depth, not decoration. Avoid: Five layers moving at random speeds.
- `text-mask` — Media is clipped by a word or shape; the word is the window. Works with one picture and one short phrase. Avoid: Text over a generic gradient with blend-mode.
- `shader-grain` — A subtle animated grain or heat-haze over one picture, made in canvas. Adds material, never colour. Avoid: A full-screen shader that hides the content.
- `snap-scenes` — Scroll snaps to scene positions, with a short easing and a visible index. Only for 3–5 scenes, and never hijack the keyboard. Avoid: Scroll-jacking with no way out.
- `drag-gallery` — A horizontal rail you can drag, with momentum, arrows for keyboards, and a visible position. Real items only. Avoid: An auto-playing carousel.
- `type-scramble` — A short scramble or decode on one heading, once, on load or first view. Never on body text. Avoid: Scramble on every heading, forever.
- `page-turn` — Sections turn like pages or cards on a hinge, with a shadow that follows the fold. Three turns at most. Avoid: Cards that rotate 360° for no reason.
- `cursor-trail` — A thin line or ink trail follows the pointer and decays. Canvas, capped at 60fps, off for reduced motion. Avoid: Sparkles or stars.
- `quiet-none` — Almost no motion: one 400ms rise on the hero, underlines on links, 2px arrow nudges. The restraint is the statement. Avoid: Nothing at all, including hover feedback.

## Materials

- `grain` — A fine 3–5% film grain over the whole page (SVG turbulence or canvas), static, never animated over text.
- `halftone` — Pictures screened to dots at one angle, one dot size, like a printed programme.
- `paper-fibre` — A faint paper texture behind the ground, visible only up close, plus slightly soft edges on rules.
- `scanlines` — A 1px horizontal line every 3px at 4% opacity, only inside dark panels.
- `glass` — One frosted panel, used once, over a moving picture. No glass cards in a grid.
- `specular` — One soft light sweep across a metal or glass object, tied to the pointer.
- `riso-offset` — Display words printed twice, the second impression 2–3px off in the second ink.
- `clean` — No texture. Flat ground, crisp rules, pure type. Pictures, if any, supply the surface.

## Grids

- `twelve` — A 12-column grid with 24px gutters, visible only through alignment. Content may span 4, 5, 7 or 12.
- `asymmetric-7-5` — Two fields, 7 and 5 columns, never equal. The narrow field holds captions or nothing.
- `single-column` — One column with a wide margin, measure 55–70 characters, everything hung from the left.
- `modular` — A square module repeated: every block is 1, 2 or 4 modules. Pictures crop to the module.
- `baseline-rule` — A baseline grid of 8px, and hairline rules at every section boundary, full width.
- `free-collage` — No grid. Elements placed by eye with 2–6° rotations and overlaps, one reading order kept.

## Directions

- `flat` — matches `\bno[- ]3d\b|\bflat\b|pure type|type[- ]only|typographic|\b2d only\b|no webgl`. Flat is a discipline, not an absence: flat fills, hairline rules, type at huge jumps. Depth comes from the structure the visitor works and from the words; the doorway — a real action — is in the first screen.
- `threed` — matches `3d|webgl|three\.?js|immersive|interactive 3d|spatial`. One scene, one material, one light. Build a real WebGL or canvas object with geometry and a light source — never a stock particle field. Give it a 2D fallback and stop rendering off-screen.
- `animated` — matches `animat|motion|kinetic|moving|scroll`. Motion must explain the subject: something is made, opened, poured, cut or travelled. One idea, one easing, a reduced-motion version that still looks composed.
- `minimal` — matches `minimal|clean|simple|quiet|reduced`. Remove until one thing is left, then make that thing enormous or exact. Minimal is not empty: it is one decision held without wobble.
- `luxury` — matches `luxury|fashion|beauty|perfume|jewel|premium|couture`. One object, one light, vast air. The product is photographed like evidence. Type is thin, large and quiet.
- `brutalist` — matches `brutal|raw|harsh|anti-?design|system`. Expose the structure: real rules, real numbers, default-ish type at huge size, links that look like links.
- `editorial` — matches `editorial|magazine|news|journal|publish|archive|museum`. The page reads like an issue: a masthead, a lead, departments, folios, captions with sources. Text and pictures are edited, not stacked.
- `playful` — matches `play|fun|toy|kid|game|joy|colourful|colorful`. One game-like rule the whole site obeys (gravity, stickers, a deck of cards). Interaction is the joke; the content is real.
- `tech` — matches `saas|startup|tech|ai|software|platform|app|launch|developer`. Show the product working: a real interface, real numbers, one live element. The product is the picture — never an abstract shape standing in for it.
- `cinematic` — matches `cinema|film|movie|trailer|dark|night|moody`. Compose every screen as a frame: one subject, one light, a deliberate horizon. Type sits in the dark third, and the credits are real.
- `retro` — matches `retro|y2k|80s|90s|arcade|vintage|terminal|pixel`. Pick one real era and obey its limits: palette, resolution, type, sound. Do not mix three decades.
- `organic` — matches `organic|natural|farm|food|coffee|wine|beer|garden|outdoor|craft`. One season, one place, one process. Use the real dates, the real field, the real hands; colour comes from the material.
- `fashion` — matches `fashion|streetwear|drop|lookbook|collection|apparel|sneaker`. The garment is the composition: one crop, one attitude, real product data. Let the grid break exactly once.

## Structures (the tenth axis — how the page works)

- `time-spine` — The spine of the page is real dates. The thing the visitor came for (the next nights, the next sailings, the next trains) is the structure, and every other section hangs off a date instead of off a section number.
  - build: A vertical spine of real dates with entries pinned to it; a hairline runs through the dates; each entry opens in place. Not a row of cards, and not a timeline drawn as decoration beside normal sections.
  - not: A "timeline" graphic that only illustrates a section that would work without it.
  - control: [scrub] The date rail is scrubbed or stepped, and the spine answers with the date the visitor set. A row that opens is not a control.
  - bar: AI Milestones — Site of the Day, 15 Dec 2024, Hook (https://www.awwwards.com/sites/ai-milestones)
- `one-path` — One thing travels through the page — a drop of water, a parcel, a photon, a coin. Each section is the next place it reaches, so the page is a route with stations, not a stack of blocks.
  - build: The travelling thing is a real element that moves with the reader (position, colour or label changes at each station). The stations are the site's content: price, place, condition. The route is stated once, plainly, so a visitor who does not scroll still understands it.
  - not: A dotted line drawn down the margin while the sections stay a stack.
  - control: [scrub] The traveller is dragged along the route (or stepped with keys) and the station under it becomes the content.
  - bar: Into The Amazon — Site of the Day, 21 Apr 2025, Gladeye (https://www.awwwards.com/sites/into-the-amazon)
- `manipulable-index` — The index is a physical control — a dial, a wheel, a draggable rail, a stack of cards. Content changes because the control moved, and the control is the navigation.
  - build: One real control (buttons plus drag or a native select behind it) reorders or swaps the content. Keyboard works, the current position is always written in words, and the page still reads top to bottom with scripts off.
  - not: A carousel with arrows called an index, while the real page is sections underneath.
  - control: [drag] The index is dragged, turned or cranked with the pointer, and the position is always written out in words beside it.
  - bar: De Maldè — Canvas Chronicles — Site of the Day, 13 Apr 2025, empi / studio zerotredici (https://www.awwwards.com/sites/de-malde-canvas-chronicles)
- `live-status` — The page opens on a live state that the real world sets — open or closed, clear or clouded, next departure, today's date, how full a room is. Every other section is written as the answer to that state.
  - build: A real clock and real rules compute the state in the browser, not a hard-coded word. The state changes the headline, the colour of one band and the first action. It is honest: it says what it does not know, and it names the time it was computed.
  - not: A hard-coded "Open now" badge. A countdown that always starts at the same number.
  - control: [type] The visitor sets the date or hour the answer is for (a date field, a time field, or a stepper), and the page recomputes in front of them.
  - bar: AI Milestones — Site of the Day, 15 Dec 2024, Hook (https://www.awwwards.com/sites/ai-milestones)
- `elimination` — The page asks one question and removes options as the visitor answers. What is left is the answer, so the reader shapes the page instead of scrolling past it.
  - build: Three or four plain questions in a row, each one narrowing a real list. The remaining list is the visible result, with the reason written out. No scores, no personality quiz, and a way to undo every answer.
  - not: A quiz that ends in the same paragraph for everyone.
  - control: [step] Each answer is a step that removes rows, with one visible control that steps back and restores them.
  - bar: AI Milestones — Site of the Day, 15 Dec 2024, Hook (https://www.awwwards.com/sites/ai-milestones)
- `parallel-record` — Two columns run the whole page: the record on one side (figures, dates, codes, times) and the plain explanation on the other, paired at every height. The reader picks a side and both stay true.
  - build: A real two-column pairing that holds at every section, with one shared vertical rule and a pairing that survives at 390px as a stacked pair (record first, plain words second). The record column carries mono figures that line up down the page.
  - not: A sidebar that repeats headings, or a two-column layout that collapses into one column above 900px.
  - control: [drag] A divider between the record and the plain words is dragged, so the reader sets how much of each they read at every height.
  - bar: De Maldè — Canvas Chronicles — Site of the Day, 13 Apr 2025, empi / studio zerotredici (https://www.awwwards.com/sites/de-malde-canvas-chronicles)
- `constant-scale` — One scale runs the whole page — a ruler of hours, a scale of brightness, a thermometer of cloud. Every item sits at its true position on that scale, so distance on the page means something.
  - build: One drawn scale, fixed beside or under the content, with every item placed at its measured position and a tick that marks where the reader is. The scale is real data, labelled with units.
  - not: A decorative ruler or grid that nothing is actually placed against.
  - control: [scrub] A cursor is dragged along the drawn scale (arrow keys step it, day ticks jump it), and the cursor is the real control: it sets the date the page answers for.
  - bar: Into The Amazon — Site of the Day, 21 Apr 2025, Gladeye (https://www.awwwards.com/sites/into-the-amazon)
- `fold-out` — The page is one sheet that unfolds. Each fold is pulled open, and the opened state is the content — not a hover effect.
  - build: Real folds, opened by pulling a flap or dragging a tab along its hinge (pointer drag, plus step buttons and arrow keys). The first fold starts open, the reader can open any fold in any order, and printing or reading with scripts off still shows every word.
  - not: Accordions: a stack of rows that open on a click. That is a disclosure, not a structure.
  - control: [drag] The flap is pulled open with the pointer or stepped with its buttons. A label you click in a list is exactly what F30 refuses.
  - bar: De Maldè — Canvas Chronicles — Site of the Day, 13 Apr 2025, empi / studio zerotredici (https://www.awwwards.com/sites/de-malde-canvas-chronicles)
- `thread-scrub` — One continuous thing runs behind the whole page and the visitor moves along it. Each position on the thread is a chapter, so the page is one line with stations, not a stack of sections. The thread is the index, the progress bar and the signature in one.
  - build: A fixed real-time canvas (WebGL or 2D) behind the type, one scroll value from 0 to 1 drives both the thread and the chapters, and the page keeps a readable copy of every chapter in the DOM for a reader without scripts. The thread answers the pointer, bends at each station, and freezes on one composed frame under reduced motion.
  - not: A decorative squiggle in the margin with normal stacked sections beside it, or a particle field that ignores the scroll and the words.
  - control: [scrub] The whole scroll is the scrub: its position is the thread’s position, written as a chapter number and a rail, and the rail is clicked or keyed to jump. The canvas is not a background decoration; it is the thing that says where you are.
  - bar: Yogi Suria — One Thread — Site of the Day, 14 Dec 2026, Yogi Suria (https://ysuriadesign.co/)

## Studios

- `activetheory` — Active Theory (https://activetheory.net). Near-black room. A live WebGL field of ribbons or tubes answers the pointer and links visitors. Huge tight wordmark, tiny pill nav, one line of studio copy, then work as full scenes. Everything moves but the type stays still.
- `ndstudio` — National Design Studio (https://ndstudio.gov). Paper grey or black, hairline rules, whole empty columns, one giant sourced fact, grainy monochrome photography, bare arrow links, giant stacked-bar footer lettermark. Almost no motion.
- `lusion` — Lusion (https://lusion.co). Black studio space with one beautifully lit 3D object that assembles or morphs. Type is small and technical against the object; work is shown as real-time scenes.
- `noomo` — Noomo (https://noomoagency.com). Futuristic chrome and glass, iridescent 3D, big centred statements, work as full-screen scenes. Polished, cold, expensive.
- `locomotive` — Locomotive (https://locomotive.ca). Editorial Swiss with attitude: huge tight grotesk, horizontal project rails, cursor-following previews, smooth scrolling, monochrome plus one hot accent.
- `resn` — Resn (https://resn.co.nz). Playful 3D characters in flat colour worlds, chunky type, things that react to the cursor. Joyful, not childish.
- `immersivegarden` — Immersive Garden (https://immersive-g.com). Luxury digital craft: engraved maps, gold-on-ink detail, slow cinematic transitions, product photography treated like still life.
- `makemepulse` — makemepulse (https://makemepulse.com). Storybook 3D worlds with one strong metaphor per project, rich lighting, playful narration, scenes that connect.
- `offbrand` — OFF+BRAND. (https://www.itsoffbrand.com). Cinematic product films scrubbed by scroll, snap points, cursor light, one huge light grotesk wordmark, real numbers as proof.
- `basicdept` — BASIC/DEPT® (https://basicagency.com). Confident black-and-white portfolio: giant grotesk statements, work in a precise grid, case studies as editorial spreads.
- `studiofreight` — Studio Freight (https://studiofreight.com). Engineering-precise editorial: modular blocks, mono meta, oversized headlines, technical diagrams, dark and light sections that meet on a rule.
- `unseen` — Unseen Studio (https://unseen.co). Quiet, tactile, art-directed: big serif, one material photograph, restrained motion, work shown large with wide margins.
- `hellomonday` — Hello Monday (https://hellomonday.com). Friendly illustrated worlds, warm colour, big serif or rounded display, stories told in chapters with playful transitions.
- `monks` — Monks (https://monks.com). Data-led, systematic, slightly cold: live counters, technical labels, monochrome with one signal, work presented as evidence.

## Combinations: 71,791,017,984
