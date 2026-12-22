// deck.mjs — Tasty 4.0's mixed deck.
// A site is not one "world". It is eight decisions that multiply: what carries the page
// (archetype), what it is set in (type pair), where colour comes from (logic), how it moves
// (motion), what surface it sits on (material), how it is ruled (grid), what a visitor
// remembers (signature), and what it may not do (constraint).
// 16 × 14 × 12 × 14 × 8 × 6 × 22 × 18 ≈ 85 million combinations, so two builds rarely meet.
// Seeded: the same seed always gives the same card, so a result can be reproduced.
// MIT.

export const ARCHETYPES = [
  { id: 'split-poster', text: 'Two fields on one screen: type in the left field, one tall picture in the right, a hairline between them. The picture is the argument; the words are the caption.' },
  { id: 'edge-bleed', text: 'One mass — picture, object or letterform — bleeds off one edge. Type lives in the air that is left, never on top of the mass.' },
  { id: 'monolith', text: 'One block of type, dead still, with more air around it than content. The emptiness is the composition.' },
  { id: 'sticky-index', text: 'A fixed index on one side names where you are; the content scrolls past it like a document being read.' },
  { id: 'horizontal-act', text: 'The page moves sideways: scenes arrive from the right as the wheel turns. Never vertical sections stacked.' },
  { id: 'vertical-film', text: 'Full-height scenes, one idea per viewport, no section longer than the screen. Each scene is a shot.' },
  { id: 'catalogue', text: 'One precise table or list is the page. Columns align, figures line up, and everything else is caption. Every row is a door: a name, a number and a way in.' },
  { id: 'chapter-book', text: 'The page is read as numbered chapters. Each chapter opens with an oversized numeral and one line.' },
  { id: 'map-room', text: 'A map, plan or diagram is the navigation: you move through the content by moving through the drawing.' },
  { id: 'stacked-words', text: 'Words stack to fill the viewport and crop at the edges. The layout is the letterforms.' },
  { id: 'framed-window', text: 'The work sits inside one large frame with a wide margin around it, like a print in a mount. Nothing bleeds.' },
  { id: 'folded-sheet', text: 'The page is divided by rules into unequal fields, like a folded sheet of paper. Fields can be empty.' },
  { id: 'floating-object', text: 'One object, drawn or rendered, floats in an empty field. Text sits at the edges, never on the object.' },
  { id: 'full-bleed-tunnel', text: 'One scene fills the viewport and the type sits over its dark part. The scene changes as you move; the type stays put.' },
  { id: 'ticker-stage', text: 'A live band of real data runs across the page. Content sits under it and the band never stops being useful.' },
  { id: 'gallery-wall', text: 'A wall of pictures at one crop and one margin, with small captions. The rhythm is the design.' }
];

export const TYPE_PAIRS = [
  { id: 'instrument-plex', display: 'Instrument Sans', body: 'Instrument Sans', mono: 'IBM Plex Mono', note: 'One family at extreme size jumps, mono for labels. Civic and precise.' },
  { id: 'fraunces-inter', display: 'Fraunces', body: 'Inter', mono: 'IBM Plex Mono', note: 'Soft serif display with optical size pushed high; plain sans body. Warm authority.' },
  { id: 'archivo-black', display: 'Archivo Black', body: 'Archivo', mono: 'Space Mono', note: 'Heavy grotesk caps, tight tracking; lean body. Poster voice.' },
  { id: 'bodoni-work', display: 'Bodoni Moda', body: 'Work Sans', mono: 'IBM Plex Mono', note: 'High-contrast serif at huge sizes, hairline thin. Fashion and print.' },
  { id: 'space-grotesk', display: 'Space Grotesk', body: 'Space Grotesk', mono: 'Space Mono', note: 'Technical grotesk, slightly odd letterforms; mono captions. Product and lab.' },
  { id: 'syne-inter', display: 'Syne', body: 'Inter', mono: 'Space Mono', note: 'Wide art-school display, mixed case, very tight leading. Culture and design.' },
  { id: 'bricolage-instrument', display: 'Bricolage Grotesque', body: 'Instrument Sans', mono: 'Fragment Mono', note: 'Bricolage at width 100+ and tight tracking; quiet body. Contemporary studio.' },
  { id: 'anton-public', display: 'Anton', body: 'Public Sans', mono: 'IBM Plex Mono', note: 'Condensed heavy caps, alphabet-block. Sport and news.' },
  { id: 'dm-serif-dm', display: 'DM Serif Display', body: 'DM Sans', mono: 'DM Mono', note: 'Big friendly serif, sentence case, normal tracking. Editorial with a smile.' },
  { id: 'playfair-source', display: 'Playfair Display', body: 'Source Sans 3', mono: 'IBM Plex Mono', note: 'Playfair italic for whole phrases only, never one word. Classic magazine.' },
  { id: 'unbounded-manrope', display: 'Unbounded', body: 'Manrope', mono: 'Space Mono', note: 'Rounded-wide display, all caps, wide tracking. Tech launch.' },
  { id: 'cormorant-jost', display: 'Cormorant Garamond', body: 'Jost', mono: 'IBM Plex Mono', note: 'Very light serif at 140px+, vast leading. Luxury and beauty.' },
  { id: 'familjen-fragment', display: 'Familjen Grotesk', body: 'Familjen Grotesk', mono: 'Fragment Mono', note: 'Swiss grotesk with a human wobble; mono data. Studio and architecture.' },
  { id: 'caslon-karla', display: 'Libre Caslon Display', body: 'Karla', mono: 'IBM Plex Mono', note: 'Bookish high-contrast serif, generous measure. Archive and publishing.' }
];

export const COLOUR_LOGICS = [
  { id: 'paper-ink-signal', ground: '#f2f1ec', ink: '#111110', surface: '#e6e4dc', accent: '#9c3a1e', rule: 'Warm paper, near-black ink, one rust signal used on 1% of the page.' },
  { id: 'ink-paper-glow', ground: '#0b0b0c', ink: '#f4f2ec', surface: '#16161a', accent: '#c8ff3d', rule: 'Near-black ground, bone type, one acid glow that only appears in motion.' },
  { id: 'blackout-neon', ground: '#050506', ink: '#ececec', surface: '#111114', accent: '#ff4a1c', rule: 'Blackout with one hot orange; everything else is grey. Photographs supply all other colour.' },
  { id: 'civic-grey', ground: '#f1f1ef', ink: '#0a0a0a', surface: '#dededb', accent: '#1f3a8a', rule: 'Government paper grey, black ink, one institutional blue for links and rules only.' },
  { id: 'warm-archive', ground: '#e8e2d4', ink: '#2b2620', surface: '#d8cfbc', accent: '#7a4b2a', rule: 'Aged paper and brown ink; every picture toned warm. Archive drawer, not museum shop.' },
  { id: 'riso-two-ink', ground: '#f4f2e9', ink: '#1b1b1f', surface: '#f4f2e9', accent: '#ff3d7f', rule: 'Paper plus two spot inks, printed off-register. The second ink is #2b4cff.' },
  { id: 'bone-earth', ground: '#efece4', ink: '#1c1a17', surface: '#e2ddd2', accent: '#7d6b4f', rule: 'Bone, ink and one earth tone. No second accent; the material photo is the colour.' },
  { id: 'acid-pop', ground: '#d8ff2b', ink: '#101010', surface: '#f4ffb8', accent: '#ff3b1f', rule: 'One loud acid field, black type, red used once. Flat fills only, no gradients.' },
  { id: 'monochrome-photo', ground: '#ffffff', ink: '#000000', surface: '#f0f0f0', accent: '#000000', rule: 'Strict black and white; grainy photographs carry every tone. No accent at all.' },
  { id: 'midnight-teal', ground: '#07181a', ink: '#e7f0ee', surface: '#0d2427', accent: '#31d0b0', rule: 'Deep teal ground, pale type, one mint signal on live data.' },
  { id: 'clay-cream', ground: '#f6efe3', ink: '#33261d', surface: '#ecdcc6', accent: '#c0552e', rule: 'Cream and clay, terracotta accent, soft edges only where the material is soft.' },
  { id: 'chrome-silver', ground: '#111214', ink: '#e9ebee', surface: '#1c1e22', accent: '#8b9bff', rule: 'Graphite ground, silver type, one cold periwinkle signal. Metal, not neon.' }
];

export const MOTIONS = [
  { id: 'pointer-tubes', text: 'Pointer position drives a WebGL/canvas field: trails, ribbons or particles that follow the cursor and settle. Mobile: touch, then idle drift.', slop: 'Fixed particle background that ignores the visitor.' },
  { id: 'scroll-scrub', text: 'One gesture plays out under scroll control (a door opens, a bottle turns, a page folds). Map scrollY to a timeline; no autoplay.', slop: 'A looping hero video with no relationship to the scroll.' },
  { id: 'kinetic-marquee', text: 'A band of real content runs on a loop, pauses on hover, and is readable at any speed. One band only.', slop: 'Two or three marquees with invented slogans.' },
  { id: 'magnetic-cursor', text: 'The cursor becomes a small labelled disc; interactive targets pull toward it by 6–10px and scale on hover. Keep the system cursor for text.', slop: 'A giant custom cursor that hides where you are clicking.' },
  { id: 'flip-reveal', text: 'Panels or letters flip in sequence with a hard, short easing (cubic-bezier(.7,0,.2,1)), like a split-flap board. Timed, not springy.', slop: 'Every element fading up from 20px on scroll.' },
  { id: 'parallax-layers', text: 'Two or three layers at different rates inside one framed scene, capped at ±12%. Depth, not decoration.', slop: 'Five layers moving at random speeds.' },
  { id: 'text-mask', text: 'Media is clipped by a word or shape; the word is the window. Works with one picture and one short phrase.', slop: 'Text over a generic gradient with blend-mode.' },
  { id: 'shader-grain', text: 'A subtle animated grain or heat-haze over one picture, made in canvas. Adds material, never colour.', slop: 'A full-screen shader that hides the content.' },
  { id: 'snap-scenes', text: 'Scroll snaps to scene positions, with a short easing and a visible index. Only for 3–5 scenes, and never hijack the keyboard.', slop: 'Scroll-jacking with no way out.' },
  { id: 'drag-gallery', text: 'A horizontal rail you can drag, with momentum, arrows for keyboards, and a visible position. Real items only.', slop: 'An auto-playing carousel.' },
  { id: 'type-scramble', text: 'A short scramble or decode on one heading, once, on load or first view. Never on body text.', slop: 'Scramble on every heading, forever.' },
  { id: 'page-turn', text: 'Sections turn like pages or cards on a hinge, with a shadow that follows the fold. Three turns at most.', slop: 'Cards that rotate 360° for no reason.' },
  { id: 'cursor-trail', text: 'A thin line or ink trail follows the pointer and decays. Canvas, capped at 60fps, off for reduced motion.', slop: 'Sparkles or stars.' },
  { id: 'quiet-none', text: 'Almost no motion: one 400ms rise on the hero, underlines on links, 2px arrow nudges. The restraint is the statement.', slop: 'Nothing at all, including hover feedback.' }
];

export const MATERIALS = [
  { id: 'grain', text: 'A fine 3–5% film grain over the whole page (SVG turbulence or canvas), static, never animated over text.' },
  { id: 'halftone', text: 'Pictures screened to dots at one angle, one dot size, like a printed programme.' },
  { id: 'paper-fibre', text: 'A faint paper texture behind the ground, visible only up close, plus slightly soft edges on rules.' },
  { id: 'scanlines', text: 'A 1px horizontal line every 3px at 4% opacity, only inside dark panels.' },
  { id: 'glass', text: 'One frosted panel, used once, over a moving picture. No glass cards in a grid.' },
  { id: 'specular', text: 'One soft light sweep across a metal or glass object, tied to the pointer.' },
  { id: 'riso-offset', text: 'Display words printed twice, the second impression 2–3px off in the second ink.' },
  { id: 'clean', text: 'No texture. Flat ground, crisp rules, pure type. Pictures, if any, supply the surface.' }
];

export const GRIDS = [
  { id: 'twelve', text: 'A 12-column grid with 24px gutters, visible only through alignment. Content may span 4, 5, 7 or 12.' },
  { id: 'asymmetric-7-5', text: 'Two fields, 7 and 5 columns, never equal. The narrow field holds captions or nothing.' },
  { id: 'single-column', text: 'One column with a wide margin, measure 55–70 characters, everything hung from the left.' },
  { id: 'modular', text: 'A square module repeated: every block is 1, 2 or 4 modules. Pictures crop to the module.' },
  { id: 'baseline-rule', text: 'A baseline grid of 8px, and hairline rules at every section boundary, full width.' },
  { id: 'free-collage', text: 'No grid. Elements placed by eye with 2–6° rotations and overlaps, one reading order kept.' }
];

export const SIGNATURES = [
  { id: 'wordmark-clip', type: 'type', text: 'A viewport-filling wordmark that deliberately clips the viewport edges.' },
  { id: 'ticker', type: 'motion', text: 'A marquee ticker that runs real items (specials, opening hours, prices).' },
  { id: 'canvas-layer', type: 'canvas', text: 'A generative canvas layer in the hero (steam, embers, flour dust, rain) drawn by hand in code.' },
  { id: 'scrub-sequence', type: 'motion', text: 'A scroll-scrubbed sequence where one gesture plays out as you scroll.' },
  { id: 'flap-board', type: 'motion', text: 'A split-flap board flipping between real items or numbers.' },
  { id: 'cursor-list', type: 'motion', text: 'An oversized list where the hovered row reveals a picture and follows the cursor.' },
  { id: 'pin-turn', type: 'motion', text: 'A pin-and-reveal section where one object turns or opens as you scroll past.' },
  { id: 'screen-type', type: 'type', text: 'A screen-filling word that changes with each section as you scroll.' },
  { id: 'drawn-line', type: 'svg', text: 'A hand-drawn SVG line that draws itself on scroll and connects the sections.' },
  { id: 'real-counter', type: 'motion', text: 'A giant counter or clock showing a real live value.' },
  { id: 'side-gallery', type: 'motion', text: 'A horizontal gallery that scrolls sideways inside a vertical page.' },
  { id: 'shader-haze', type: 'canvas', text: 'A heat-haze or grain effect written in canvas over the hero picture.' },
  { id: 'svg-illustration', type: 'svg', text: 'One large hand-coded SVG illustration as the hero art.' },
  { id: 'sticker-move', type: 'motion', text: 'A big badge or seal that pops/rotates into place and stays as the anchor.' },
  { id: 'webgl-field', type: 'canvas', text: 'A real-time WebGL field (particles, tubes, terrain, fluid) that reacts to the pointer and to scroll, with a 2D fallback.' },
  { id: 'scroll-film', type: 'motion', text: 'A pinned scene scrubbed by scroll like a film timeline, with snap points at each beat.' },
  { id: 'audio-room', type: 'motion', text: 'An ambient sound layer the visitor opts into, with visible level and a hard mute.' },
  { id: 'wordmark-swap', type: 'motion', text: 'The wordmark itself changes weight, width or counter-form as the page moves.' },
  { id: 'data-orbit', type: 'canvas', text: 'A real dataset drawn as orbiting bodies or a live map; the numbers are real and labelled.' },
  { id: 'page-turn', type: 'motion', text: 'Whole sections turn like sheets on a hinge, shadowed at the fold.' },
  { id: 'live-map', type: 'svg', text: 'A real place drawn as a plan, with live status pinned to it.' },
  { id: 'morph-object', type: 'canvas', text: 'One object morphs between states as you scroll (raw → made, seed → bottle).' },
  { id: 'thread-gl', type: 'canvas', text: 'One braided filament in real WebGL: two strands crossing, lit at the core, following the pointer and the scroll. One curve, no scene inside a scene.' }
];

export const CONSTRAINTS = [
  { id: 'two-inks', text: 'Only two colours in the whole design. All other colour must come from pictures.' },
  { id: 'one-number', text: 'One colossal numeral dominates one screen and carries a real number.' },
  { id: 'no-photos', text: 'No photographs. Type, drawn marks and diagrams carry everything.' },
  { id: 'one-rule', text: 'One continuous vertical rule runs the whole page and every section hangs off it.' },
  { id: 'one-break', text: 'Every section sits on the grid, except one element that breaks it loudly, once.' },
  { id: 'ticket', text: 'Design the page like a 1970s airline ticket: fields, codes, stub.' },
  { id: 'bleed-only', text: 'Pictures are full-bleed only. Never framed, never rounded, never in a card.' },
  { id: 'table', text: 'The main content is one giant, precisely aligned table or list, not cards.' },
  { id: 'caps-only', text: 'All display type is caps, tight tracking, at least 120px on desktop.' },
  { id: 'one-signal', text: 'One signal colour appears exactly once on the page. Make it count.' },
  { id: 'rotated', text: 'One whole section is rotated or set sideways on purpose.' },
  { id: 'numbered', text: 'Every section is numbered like chapters and the numbers are oversized.' },
  { id: 'edge-to-edge', text: 'No container. Content runs to the viewport edges at every size, and the margins are the only air.' },
  { id: 'one-typeface', text: 'One typeface for everything, display and body. Size and width do all the work.' },
  { id: 'photo-once', text: 'Exactly one photograph on the page. It must be the best picture on the internet for this job.' },
  { id: 'one-screen', text: 'No vertical scroll: the whole site fits one viewport and moves by scene, panel or drag.' }
];

// ───────────────────────────────────────────── direction words → decisions

export const DIRECTIONS = [
  {
    id: 'flat', match: /\bno[- ]3d\b|\bflat\b|pure type|type[- ]only|typographic|\b2d only\b|no webgl/i,
    axes: { archetypes: ['monolith', 'stacked-words', 'framed-window', 'folded-sheet', 'catalogue', 'chapter-book', 'sticky-index', 'vertical-film'], motions: ['quiet-none', 'flip-reveal', 'type-scramble', 'kinetic-marquee', 'magnetic-cursor'], signatures: ['wordmark-clip', 'screen-type', 'flap-board', 'wordmark-swap', 'real-counter', 'ticker'], worlds: ['colossal', 'riso', 'monument', 'datasheet', 'folk', 'bigpop'] },
    rule: 'Flat is a discipline, not an absence: flat fills, hairline rules, type at huge jumps. Depth comes from the structure the visitor works and from the words; the doorway — a real action — is in the first screen.',
    slop: 'Tilt cards, glassmorphism, drop shadows faking depth, a stock hero photo, an icon row and a grid of equal cards.'
  },
  {
    id: 'threed', match: /3d|webgl|three\.?js|immersive|interactive 3d|spatial/i,
    axes: { archetypes: ['full-bleed-tunnel', 'floating-object'], motions: ['pointer-tubes', 'scroll-scrub'], signatures: ['webgl-field', 'morph-object', 'scroll-film'], worlds: ['nightreel', 'chrome'] },
    rule: 'One scene, one material, one light. Build a real WebGL or canvas object with geometry and a light source — never a stock particle field. Give it a 2D fallback and stop rendering off-screen.',
    slop: 'Purple particles on black, a glowing sphere, "Welcome to the future", and a loading screen that hides a page that does not exist.'
  },
  {
    id: 'animated', match: /animat|motion|kinetic|moving|scroll/i,
    axes: { archetypes: ['vertical-film', 'stacked-words', 'horizontal-act'], motions: ['scroll-scrub', 'flip-reveal', 'kinetic-marquee'], signatures: ['scroll-film', 'wordmark-swap', 'canvas-layer'], worlds: ['colossal', 'riso'] },
    rule: 'Motion must explain the subject: something is made, opened, poured, cut or travelled. One idea, one easing, a reduced-motion version that still looks composed.',
    slop: 'Everything fades up from below, a looping abstract blob, and a marquee of slogans.'
  },
  {
    id: 'minimal', match: /minimal|clean|simple|quiet|reduced/i,
    axes: { archetypes: ['monolith', 'framed-window'], motions: ['quiet-none'], signatures: ['wordmark-clip', 'real-counter'], worlds: ['monument', 'atelier'] },
    rule: 'Remove until one thing is left, then make that thing enormous or exact. Minimal is not empty: it is one decision held without wobble.',
    slop: 'Grey-on-grey, 14px body, a small centred headline, and three icons in a row.'
  },
  {
    id: 'luxury', match: /luxury|fashion|beauty|perfume|jewel|premium|couture/i,
    axes: { archetypes: ['edge-bleed', 'framed-window'], motions: ['parallax-layers', 'quiet-none'], signatures: ['wordmark-swap', 'side-gallery'], worlds: ['atelier'] },
    rule: 'One object, one light, vast air. The product is photographed like evidence. Type is thin, large and quiet.',
    slop: 'Gold gradients, script fonts, and "timeless elegance" over a stock watch.'
  },
  {
    id: 'brutalist', match: /brutal|raw|harsh|anti-?design|system/i,
    axes: { archetypes: ['catalogue', 'folded-sheet'], motions: ['quiet-none', 'type-scramble'], signatures: ['wordmark-clip', 'real-counter'], worlds: ['datasheet', 'rational'] },
    rule: 'Expose the structure: real rules, real numbers, default-ish type at huge size, links that look like links.',
    slop: 'A fake terminal, a glitch font, and "404 — page not found" used as decoration.'
  },
  {
    id: 'editorial', match: /editorial|magazine|news|journal|publish|archive|museum/i,
    axes: { archetypes: ['chapter-book', 'catalogue', 'gallery-wall'], motions: ['quiet-none', 'parallax-layers'], signatures: ['data-orbit', 'real-counter', 'live-map'], worlds: ['folio', 'monument'] },
    rule: 'The page reads like an issue: a masthead, a lead, departments, folios, captions with sources. Text and pictures are edited, not stacked.',
    slop: 'A serif headline, three cards, and "Read our latest insights".'
  },
  {
    id: 'playful', match: /play|fun|toy|kid|game|joy|colourful|colorful/i,
    axes: { archetypes: ['floating-object', 'stacked-words'], motions: ['magnetic-cursor', 'page-turn', 'drag-gallery'], signatures: ['sticker-move', 'flap-board', 'svg-illustration'], worlds: ['bigpop', 'folk'] },
    rule: 'One game-like rule the whole site obeys (gravity, stickers, a deck of cards). Interaction is the joke; the content is real.',
    slop: 'Confetti, emoji, and a wobbling blob mascot.'
  },
  {
    id: 'tech', match: /saas|startup|tech|ai|software|platform|app|launch|developer/i,
    axes: { archetypes: ['ticker-stage', 'split-poster', 'floating-object'], motions: ['scroll-scrub', 'pointer-tubes', 'type-scramble'], signatures: ['webgl-field', 'real-counter', 'flap-board'], worlds: ['datasheet', 'chrome', 'nightreel'] },
    rule: 'Show the product working: a real interface, real numbers, one live element. The product is the picture — never an abstract shape standing in for it.',
    slop: 'Purple gradient, "Supercharge your workflow", three feature cards, logo wall.'
  },
  {
    id: 'cinematic', match: /cinema|film|movie|trailer|dark|night|moody/i,
    axes: { archetypes: ['full-bleed-tunnel', 'vertical-film'], motions: ['scroll-scrub', 'parallax-layers'], signatures: ['scroll-film', 'audio-room'], worlds: ['nightreel'] },
    rule: 'Compose every screen as a frame: one subject, one light, a deliberate horizon. Type sits in the dark third, and the credits are real.',
    slop: 'A dark hero, centred text, two buttons, and a fog overlay.'
  },
  {
    id: 'retro', match: /retro|y2k|80s|90s|arcade|vintage|terminal|pixel/i,
    axes: { archetypes: ['ticker-stage', 'catalogue'], motions: ['type-scramble', 'flip-reveal'], signatures: ['flap-board', 'live-map'], worlds: ['chrome', 'riso'] },
    rule: 'Pick one real era and obey its limits: palette, resolution, type, sound. Do not mix three decades.',
    slop: 'Chrome text, a scanline overlay, and "loading…" jokes with no content.'
  },
  {
    id: 'organic', match: /organic|natural|farm|food|coffee|wine|beer|garden|outdoor|craft/i,
    axes: { archetypes: ['split-poster', 'gallery-wall', 'chapter-book'], motions: ['parallax-layers', 'quiet-none'], signatures: ['real-counter', 'live-map', 'canvas-layer'], worlds: ['folk', 'folio'] },
    rule: 'One season, one place, one process. Use the real dates, the real field, the real hands; colour comes from the material.',
    slop: 'Sage green, a leaf icon, "farm to table", and a stock wheat field.'
  },
  {
    id: 'fashion', match: /fashion|streetwear|drop|lookbook|collection|apparel|sneaker/i,
    axes: { archetypes: ['edge-bleed', 'gallery-wall', 'horizontal-act'], motions: ['drag-gallery', 'parallax-layers'], signatures: ['side-gallery', 'cursor-list'], worlds: ['atelier', 'bigpop'] },
    rule: 'The garment is the composition: one crop, one attitude, real product data. Let the grid break exactly once.',
    slop: 'A model in a grey studio, "New collection", and a cookie-cutter product grid.'
  }
];

// ───────────────────────────────────────────── studio presets

export const STUDIOS = [
  {
    id: 'activetheory', name: 'Active Theory', url: 'https://activetheory.net',
    world: 'nightreel', archetype: 'full-bleed-tunnel', type: 'instrument-plex', colour: 'blackout-neon', motion: 'pointer-tubes', material: 'shader-grain', grid: 'twelve', signature: 'webgl-field',
    look: 'Near-black room. A live WebGL field of ribbons or tubes answers the pointer and links visitors. Huge tight wordmark, tiny pill nav, one line of studio copy, then work as full scenes. Everything moves but the type stays still.',
    palette: '#0a0a0b ground · #f2f2f0 ink · one saturated neon from the scene',
    typeNote: 'One wide grotesk, 90–180px, tracking −0.03em, line-height 0.85; 12–14px UI in the same family. No serif, no second voice.',
    motionNote: 'Pointer-driven scene, scroll-scrubbed scenes, snap between work. Sound off by default.',
    copyNote: 'Three nouns, a founding year, one plain sentence. Never a mission statement.',
    refs: 'Google I/O Racer, Adult Swim Singles, The Harmonic State, Spotify Wrapped'
  },
  {
    id: 'ndstudio', name: 'National Design Studio', url: 'https://ndstudio.gov',
    world: 'monument', archetype: 'folded-sheet', type: 'instrument-plex', colour: 'monochrome-photo', motion: 'quiet-none', material: 'grain', grid: 'baseline-rule', signature: 'wordmark-clip',
    look: 'Paper grey or black, hairline rules, whole empty columns, one giant sourced fact, grainy monochrome photography, bare arrow links, giant stacked-bar footer lettermark. Almost no motion.',
    palette: '#f2f2f2 paper · #010101 ink · #d9d9d9 hairline · #6b6b6b caption',
    typeNote: 'One neo-grotesk at every size. 16px UI beside 130px statements. Tight display leading 0.98.',
    motionNote: 'One quiet rise on hero lines; underline on links; 2px arrow nudge.',
    copyNote: 'Manifesto fragments with real numbers and a source. Civic dignity, no marketing.',
    refs: 'America.gov, GOV.UK, CIA.gov'
  },
  {
    id: 'lusion', name: 'Lusion', url: 'https://lusion.co',
    world: 'nightreel', archetype: 'floating-object', type: 'space-grotesk', colour: 'ink-paper-glow', motion: 'scroll-scrub', material: 'specular', grid: 'modular', signature: 'morph-object',
    look: 'Black studio space with one beautifully lit 3D object that assembles or morphs. Type is small and technical against the object; work is shown as real-time scenes.',
    palette: '#08090a · #f0f0ee · one material colour from the render',
    typeNote: 'Neutral grotesk, sentence case, 14px labels, 64–110px statements, wide tracking on numerals only.',
    motionNote: 'Object responds to scroll and pointer; eased, weighty, never bouncy.',
    copyNote: 'Technical and short: what it is, how it was made, one credit line.',
    refs: 'Lusion v3, DeSo, Equinox'
  },
  {
    id: 'noomo', name: 'Noomo', url: 'https://noomoagency.com',
    world: 'chrome', archetype: 'full-bleed-tunnel', type: 'unbounded-manrope', colour: 'chrome-silver', motion: 'snap-scenes', material: 'glass', grid: 'modular', signature: 'webgl-field',
    look: 'Futuristic chrome and glass, iridescent 3D, big centred statements, work as full-screen scenes. Polished, cold, expensive.',
    palette: 'graphite · silver · one iridescent accent',
    typeNote: 'Wide rounded display caps, 80–150px; small mono labels.',
    motionNote: 'Snap scenes, smooth camera moves, cursor-reactive light.',
    copyNote: 'Short future-facing lines, real client names.',
    refs: 'Noomo Labs, Noomo Beat'
  },
  {
    id: 'locomotive', name: 'Locomotive', url: 'https://locomotive.ca',
    world: 'rational', archetype: 'sticky-index', type: 'familjen-fragment', colour: 'paper-ink-signal', motion: 'parallax-layers', material: 'clean', grid: 'twelve', signature: 'cursor-list',
    look: 'Editorial Swiss with attitude: huge tight grotesk, horizontal project rails, cursor-following previews, smooth scrolling, monochrome plus one hot accent.',
    palette: '#f4f3ef · #111 · one red or blue',
    typeNote: 'Grotesk 72–160px, tracking −0.03em, lowercase nav, mono indices.',
    motionNote: 'Smooth scroll, cursor previews, image parallax inside frames.',
    copyNote: 'Declarative studio lines, project facts, no adjectives.',
    refs: 'Locomotive, studio portfolios 2019–2024'
  },
  {
    id: 'resn', name: 'Resn', url: 'https://resn.co.nz',
    world: 'bigpop', archetype: 'floating-object', type: 'syne-inter', colour: 'acid-pop', motion: 'magnetic-cursor', material: 'clean', grid: 'free-collage', signature: 'sticker-move',
    look: 'Playful 3D characters in flat colour worlds, chunky type, things that react to the cursor. Joyful, not childish.',
    palette: 'one loud field + black + one pop',
    typeNote: 'Wide art-school display, mixed case, very tight leading; clean sans body.',
    motionNote: 'Springy hover, characters that follow the pointer, sound optional.',
    copyNote: 'Funny, short, human.',
    refs: 'KPR, twenty one pilots, Resn'
  },
  {
    id: 'immersivegarden', name: 'Immersive Garden', url: 'https://immersive-g.com',
    world: 'atelier', archetype: 'framed-window', type: 'cormorant-jost', colour: 'bone-earth', motion: 'parallax-layers', material: 'grain', grid: 'asymmetric-7-5', signature: 'pin-turn',
    look: 'Luxury digital craft: engraved maps, gold-on-ink detail, slow cinematic transitions, product photography treated like still life.',
    palette: 'bone or ink, one metal tone, photography carries colour',
    typeNote: 'Thin serif display 90–170px; 11px wide-tracked caps for one label role only.',
    motionNote: 'Slow fades, dot transitions, pinned product turns.',
    copyNote: 'Restrained, factual, sensual without adjectives.',
    refs: 'Chartogne-Taillet, Midwam, Orano'
  },
  {
    id: 'makemepulse', name: 'makemepulse', url: 'https://makemepulse.com',
    world: 'nightreel', archetype: 'horizontal-act', type: 'bricolage-instrument', colour: 'ink-paper-glow', motion: 'page-turn', material: 'glass', grid: 'free-collage', signature: 'scroll-film',
    look: 'Storybook 3D worlds with one strong metaphor per project, rich lighting, playful narration, scenes that connect.',
    palette: 'dark scene colour + warm light + one pop',
    typeNote: 'Characterful grotesk, large, mixed case; small technical labels.',
    motionNote: 'Scenes that transition like pages; WebGL set pieces tied to story beats.',
    copyNote: 'Second person, present tense, one idea per line.',
    refs: 'Nomadic Tribe, Kerrygold, Spotify Astrology Club'
  },
  {
    id: 'offbrand', name: 'OFF+BRAND.', url: 'https://www.itsoffbrand.com',
    world: 'nightreel', archetype: 'full-bleed-tunnel', type: 'space-grotesk', colour: 'blackout-neon', motion: 'scroll-scrub', material: 'shader-grain', grid: 'twelve', signature: 'scroll-film',
    look: 'Cinematic product films scrubbed by scroll, snap points, cursor light, one huge light grotesk wordmark, real numbers as proof.',
    palette: '#0d0d0d · #fcfcfc · one warm highlight',
    typeNote: 'Light grotesk, very large, tight; tiny uppercase-free labels.',
    motionNote: 'Pinned film, scene snaps, shader effects over baked footage.',
    copyNote: 'Short imperatives and real metrics with a caveat.',
    refs: 'Autopilot, Lando Norris'
  },
  {
    id: 'basicdept', name: 'BASIC/DEPT®', url: 'https://basicagency.com',
    world: 'rational', archetype: 'gallery-wall', type: 'archivo-black', colour: 'monochrome-photo', motion: 'quiet-none', material: 'clean', grid: 'twelve', signature: 'cursor-list',
    look: 'Confident black-and-white portfolio: giant grotesk statements, work in a precise grid, case studies as editorial spreads.',
    palette: '#fff · #000 · photography',
    typeNote: 'Heavy grotesk caps at 90–180px; 16px body; mono meta.',
    motionNote: 'Restrained: hover previews, quick wipes.',
    copyNote: 'Direct, credential-led, no fluff.',
    refs: 'B/D® JAMS, agency portfolios'
  },
  {
    id: 'studiofreight', name: 'Studio Freight', url: 'https://studiofreight.com',
    world: 'datasheet', archetype: 'folded-sheet', type: 'instrument-plex', colour: 'paper-ink-signal', motion: 'text-mask', material: 'clean', grid: 'baseline-rule', signature: 'wordmark-swap',
    look: 'Engineering-precise editorial: modular blocks, mono meta, oversized headlines, technical diagrams, dark and light sections that meet on a rule.',
    palette: 'off-white · black · one signal',
    typeNote: 'Grotesk + mono. Big headlines, tiny meta, exact alignment.',
    motionNote: 'Masked text reveals, sticky sections, no bounce.',
    copyNote: 'Plain, technical, specific.',
    refs: 'DeSo, Studio Freight'
  },
  {
    id: 'unseen', name: 'Unseen Studio', url: 'https://unseen.co',
    world: 'atelier', archetype: 'edge-bleed', type: 'caslon-karla', colour: 'bone-earth', motion: 'parallax-layers', material: 'grain', grid: 'asymmetric-7-5', signature: 'pin-turn',
    look: 'Quiet, tactile, art-directed: big serif, one material photograph, restrained motion, work shown large with wide margins.',
    palette: 'bone · ink · earth',
    typeNote: 'Serif display 100–160px, sentence case, tight leading; small sans body.',
    motionNote: 'Slow, physical, weighty.',
    copyNote: 'Spare, first person plural, concrete.',
    refs: 'Nightingale, The Symphony of Vines'
  },
  {
    id: 'hellomonday', name: 'Hello Monday', url: 'https://hellomonday.com',
    world: 'bigpop', archetype: 'chapter-book', type: 'dm-serif-dm', colour: 'clay-cream', motion: 'magnetic-cursor', material: 'clean', grid: 'modular', signature: 'svg-illustration',
    look: 'Friendly illustrated worlds, warm colour, big serif or rounded display, stories told in chapters with playful transitions.',
    palette: 'cream · ink · two warm accents',
    typeNote: 'Friendly serif or rounded display, 80–140px; humanist body.',
    motionNote: 'Illustrations that animate in, cursor play, cheerful easing.',
    copyNote: 'Warm, clear, story-first.',
    refs: 'MoMA Century of the Child, Into the Arctic'
  },
  {
    id: 'monks', name: 'Monks', url: 'https://monks.com',
    world: 'datasheet', archetype: 'ticker-stage', type: 'familjen-fragment', colour: 'civic-grey', motion: 'flip-reveal', material: 'scanlines', grid: 'twelve', signature: 'data-orbit',
    look: 'Data-led, systematic, slightly cold: live counters, technical labels, monochrome with one signal, work presented as evidence.',
    palette: 'paper · ink · one signal',
    typeNote: 'Neutral grotesk + mono. 12px meta, 80px statements.',
    motionNote: 'Counters, flips, precise wipes.',
    copyNote: 'Numbers first, then one plain sentence.',
    refs: 'Persepolis Reimagined, Solarin'
  }
];

// ───────────────────────────────────────────── structures — how the page works
// The tenth axis. The other nine decide how a page looks; this one decides what the
// page DOES that a rival's page does not. It is dealt, so it cannot be skipped, and
// it is checked (F29) so it cannot be a claim written only in the brief.
// Every entry names a real winner as the bar. Those three sites are the evidence that
// this kind of idea wins: they are structural, not decorative.

// Every structure now also fixes its **control** (4.3.0): the physical thing the visitor
// works to move through the page — scrub, drag, turn, type, hold or step. A structure
// reached by a row that opens is a disclosure, and F30 fails it. A jury can call an
// accordion an accordion; it cannot call a dial a dial by accident.
export const STRUCTURES = [
  {
    id: 'time-spine', name: 'Time spine',
    text: 'The spine of the page is real dates. The thing the visitor came for (the next nights, the next sailings, the next trains) is the structure, and every other section hangs off a date instead of off a section number.',
    build: 'A vertical spine of real dates with entries pinned to it; a hairline runs through the dates; each entry opens in place. Not a row of cards, and not a timeline drawn as decoration beside normal sections.',
    bad: 'A "timeline" graphic that only illustrates a section that would work without it.',
    manip: 'scrub',
    control: 'The date rail is scrubbed or stepped, and the spine answers with the date the visitor set. A row that opens is not a control.',
    evidence: { site: 'AI Milestones', award: 'Site of the Day, 15 Dec 2024', studio: 'Hook', url: 'https://www.awwwards.com/sites/ai-milestones' }
  },
  {
    id: 'one-path', name: 'One path',
    text: 'One thing travels through the page — a drop of water, a parcel, a photon, a coin. Each section is the next place it reaches, so the page is a route with stations, not a stack of blocks.',
    build: 'The travelling thing is a real element that moves with the reader (position, colour or label changes at each station). The stations are the site\'s content: price, place, condition. The route is stated once, plainly, so a visitor who does not scroll still understands it.',
    bad: 'A dotted line drawn down the margin while the sections stay a stack.',
    manip: 'scrub',
    control: 'The traveller is dragged along the route (or stepped with keys) and the station under it becomes the content.',
    evidence: { site: 'Into The Amazon', award: 'Site of the Day, 21 Apr 2025', studio: 'Gladeye', url: 'https://www.awwwards.com/sites/into-the-amazon' }
  },
  {
    id: 'manipulable-index', name: 'Manipulable index',
    text: 'The index is a physical control — a dial, a wheel, a draggable rail, a stack of cards. Content changes because the control moved, and the control is the navigation.',
    build: 'One real control (buttons plus drag or a native select behind it) reorders or swaps the content. Keyboard works, the current position is always written in words, and the page still reads top to bottom with scripts off.',
    bad: 'A carousel with arrows called an index, while the real page is sections underneath.',
    manip: 'drag',
    control: 'The index is dragged, turned or cranked with the pointer, and the position is always written out in words beside it.',
    evidence: { site: 'De Maldè — Canvas Chronicles', award: 'Site of the Day, 13 Apr 2025', studio: 'empi / studio zerotredici', url: 'https://www.awwwards.com/sites/de-malde-canvas-chronicles' }
  },
  {
    id: 'live-status', name: 'Live status',
    text: 'The page opens on a live state that the real world sets — open or closed, clear or clouded, next departure, today\'s date, how full a room is. Every other section is written as the answer to that state.',
    build: 'A real clock and real rules compute the state in the browser, not a hard-coded word. The state changes the headline, the colour of one band and the first action. It is honest: it says what it does not know, and it names the time it was computed.',
    bad: 'A hard-coded "Open now" badge. A countdown that always starts at the same number.',
    manip: 'type',
    control: 'The visitor sets the date or hour the answer is for (a date field, a time field, or a stepper), and the page recomputes in front of them.',
    evidence: { site: 'AI Milestones', award: 'Site of the Day, 15 Dec 2024', studio: 'Hook', url: 'https://www.awwwards.com/sites/ai-milestones' }
  },
  {
    id: 'elimination', name: 'Elimination',
    text: 'The page asks one question and removes options as the visitor answers. What is left is the answer, so the reader shapes the page instead of scrolling past it.',
    build: 'Three or four plain questions in a row, each one narrowing a real list. The remaining list is the visible result, with the reason written out. No scores, no personality quiz, and a way to undo every answer.',
    bad: 'A quiz that ends in the same paragraph for everyone.',
    manip: 'step',
    control: 'Each answer is a step that removes rows, with one visible control that steps back and restores them.',
    evidence: { site: 'AI Milestones', award: 'Site of the Day, 15 Dec 2024', studio: 'Hook', url: 'https://www.awwwards.com/sites/ai-milestones' }
  },
  {
    id: 'parallel-record', name: 'Parallel record',
    text: 'Two columns run the whole page: the record on one side (figures, dates, codes, times) and the plain explanation on the other, paired at every height. The reader picks a side and both stay true.',
    build: 'A real two-column pairing that holds at every section, with one shared vertical rule and a pairing that survives at 390px as a stacked pair (record first, plain words second). The record column carries mono figures that line up down the page.',
    bad: 'A sidebar that repeats headings, or a two-column layout that collapses into one column above 900px.',
    manip: 'drag',
    control: 'A divider between the record and the plain words is dragged, so the reader sets how much of each they read at every height.',
    evidence: { site: 'De Maldè — Canvas Chronicles', award: 'Site of the Day, 13 Apr 2025', studio: 'empi / studio zerotredici', url: 'https://www.awwwards.com/sites/de-malde-canvas-chronicles' }
  },
  {
    id: 'constant-scale', name: 'Constant scale',
    text: 'One scale runs the whole page — a ruler of hours, a scale of brightness, a thermometer of cloud. Every item sits at its true position on that scale, so distance on the page means something.',
    build: 'One drawn scale, fixed beside or under the content, with every item placed at its measured position and a tick that marks where the reader is. The scale is real data, labelled with units.',
    bad: 'A decorative ruler or grid that nothing is actually placed against.',
    manip: 'scrub',
    control: 'A cursor is dragged along the drawn scale (arrow keys step it, day ticks jump it), and the cursor is the real control: it sets the date the page answers for.',
    evidence: { site: 'Into The Amazon', award: 'Site of the Day, 21 Apr 2025', studio: 'Gladeye', url: 'https://www.awwwards.com/sites/into-the-amazon' }
  },
  {
    id: 'fold-out', name: 'Fold out',
    text: 'The page is one sheet that unfolds. Each fold is pulled open, and the opened state is the content — not a hover effect.',
    build: 'Real folds, opened by pulling a flap or dragging a tab along its hinge (pointer drag, plus step buttons and arrow keys). The first fold starts open, the reader can open any fold in any order, and printing or reading with scripts off still shows every word.',
    bad: 'Accordions: a stack of rows that open on a click. That is a disclosure, not a structure.',
    manip: 'drag',
    control: 'The flap is pulled open with the pointer or stepped with its buttons. A label you click in a list is exactly what F30 refuses.',
    evidence: { site: 'De Maldè — Canvas Chronicles', award: 'Site of the Day, 13 Apr 2025', studio: 'empi / studio zerotredici', url: 'https://www.awwwards.com/sites/de-malde-canvas-chronicles' }
  },
  {
    id: 'thread-scrub', name: 'One thread',
    text: 'One continuous thing runs behind the whole page and the visitor moves along it. Each position on the thread is a chapter, so the page is one line with stations, not a stack of sections. The thread is the index, the progress bar and the signature in one.',
    build: 'A fixed real-time canvas (WebGL or 2D) behind the type, one scroll value from 0 to 1 drives both the thread and the chapters, and the page keeps a readable copy of every chapter in the DOM for a reader without scripts. The thread answers the pointer, bends at each station, and freezes on one composed frame under reduced motion.',
    bad: 'A decorative squiggle in the margin with normal stacked sections beside it, or a particle field that ignores the scroll and the words.',
    manip: 'scrub',
    control: 'The whole scroll is the scrub: its position is the thread’s position, written as a chapter number and a rail, and the rail is clicked or keyed to jump. The canvas is not a background decoration; it is the thing that says where you are.',
    evidence: { site: 'Yogi Suria — One Thread', award: 'Site of the Day, 14 Dec 2026', studio: 'Yogi Suria', url: 'https://ysuriadesign.co/' }
  }
];

// ───────────────────────────────────────────── brief fit: cards the deck refuses
// A brief has properties the deck can read: a long read, a quiet room, a menu, a
// quick visit, a night room, a ban on heavy 3D. Some card combinations fight those
// properties even though every axis is legal on its own. The deal refuses those
// cards and prints the reason, so no agent has to catch it by eye.
// Traits are read from --subject and --brief (words or trait ids).

export const BRIEF_TRAITS = [
  { id: 'long-read', match: /\blong[- ]read\b|\blong[- ]form\b|editorial|essay|article|journal|magazine|exhibition|museum|history|archive|guide|report|story|\bbooks?\b|catalogue|catalog/i },
  { id: 'quiet', match: /quiet|calm|slow|gentle|reflective|memorial|sleep|whisper|luxury|premium|\bstill\b/i },
  { id: 'night', match: /\blate\b|night|\b1 ?am\b|midnight|after hours|24 hour|bar\b|ramen|izakaya|club/i },
  { id: 'menu', match: /menu|prices?|price list|options|toppings|sizes|tiers|order|takeaway|food|ramen|cafe|café|bar\b/i },
  { id: 'quick', match: /quick|fast|grab|takeaway|hungry|\b1 ?am\b|stand ?up|kiosk|no fuss/i },
  { id: 'no-3d', match: /\bno 3d\b|\bno webgl\b|keep it flat|\bflat\b|type and layout|no effects|\b2d only\b/i },
  { id: 'type-only', match: /\bpure type\b|\btype[- ]only\b|\btype and layout\b|\bno photos?\b|\bno pictures?\b|typographic|\bwords only\b|\btext[- ]only\b/i }
];

export const BRIEF_RULES = [
  { trait: 'long-read', axis: 'constraint', ids: ['one-typeface'], reason: 'one face for everything sets a long read in a display face; the brief needs a body face' },
  { trait: 'long-read', axis: 'archetype', ids: ['horizontal-act'], reason: 'a long read is read top to bottom; a sideways page fights the scroll' },
  { trait: 'long-read', axis: 'archetype', ids: ['monolith'], reason: 'a monolith leaves room for one block; a long read needs sections to land in' },
  { trait: 'long-read', axis: 'signature', ids: ['webgl-field', 'morph-object'], reason: 'a long read does not want a scene competing with the words' },
  { trait: 'quiet', axis: 'motion', ids: ['page-turn', 'scroll-scrub', 'pointer-tubes', 'drag-gallery'], reason: 'a heavy effect fights a quiet brief' },
  { trait: 'long-read', axis: 'signature', ids: ['shader-haze'], reason: 'a canvas effect over the hero competes with 1,000 words of reading' },
  { trait: 'quiet', axis: 'signature', ids: ['webgl-field', 'scroll-film', 'audio-room', 'morph-object', 'shader-haze'], reason: 'the quiet brief wants stillness, not a scene that performs' },
  { trait: 'quiet', axis: 'colour', ids: ['acid-pop', 'blackout-neon'], reason: 'loud colour undercuts a calm room' },
  { trait: 'quick', axis: 'signature', ids: ['scroll-film', 'webgl-field', 'morph-object', 'audio-room', 'scrub-sequence'], reason: 'a hungry visitor at 1am will not scrub a sequence or wait for a scene' },
  { trait: 'quick', axis: 'archetype', ids: ['horizontal-act'], reason: 'a sideways page hides the menu; a quick visitor reads down' },
  { trait: 'quick', axis: 'motion', ids: ['scroll-scrub', 'drag-gallery', 'pointer-tubes'], reason: 'a scrub or a drag is a stop; a hungry visitor wants the menu now' },
  { trait: 'quick', axis: 'signature', ids: ['page-turn', 'pin-turn'], reason: 'a section that turns on a hinge is a stop between you and the menu' },
  { trait: 'quiet', axis: 'signature', ids: ['page-turn', 'pin-turn'], reason: 'a hinge or a scroll-turn is motion the quiet brief did not ask for' },
  { trait: 'menu', axis: 'constraint', ids: ['photo-once'], reason: 'one photograph cannot carry a priced menu' },
  { trait: 'menu', axis: 'archetype', ids: ['monolith'], reason: 'a monolith has room for one line; a menu is a list' },
  { trait: 'night', axis: 'colour', ids: ['acid-pop'], reason: 'a 1am room is not a midday poster' },
  { trait: 'no-3d', axis: 'signature', ids: ['webgl-field', 'data-orbit', 'morph-object', 'thread-gl', 'canvas-layer', 'shader-haze', 'scroll-film', 'page-turn', 'pin-turn'], reason: 'the brief rules out a heavy 3D scene; type, layout and interaction carry it' },
  { trait: 'no-3d', axis: 'motion', ids: ['pointer-tubes', 'cursor-trail', 'shader-grain', 'parallax-layers', 'page-turn'], reason: 'the brief keeps the page flat: no pointer field, canvas weather or layers of depth' },
  { trait: 'no-3d', axis: 'archetype', ids: ['full-bleed-tunnel', 'floating-object'], reason: 'the brief is flat: no scene filling the viewport and no rendered object floating in it' },
  { trait: 'type-only', axis: 'signature', ids: ['cursor-list', 'side-gallery', 'svg-illustration', 'drawn-line', 'live-map'], reason: 'the brief is pure type: no picture, gallery, map or drawn illustration carries the page' },
  { trait: 'type-only', axis: 'constraint', ids: ['photo-once', 'bleed-only'], reason: 'the page carries no pictures, so a rule about photographs cannot be kept' },
  { trait: 'type-only', axis: 'colour', ids: ['monochrome-photo', 'bone-earth', 'warm-archive', 'blackout-neon'], reason: 'photographs carry the tone there; a type-only page has none' },
  { trait: 'type-only', axis: 'constraint', ids: ['two-inks'], reason: 'that rule gives the rest of the colour to pictures; a type-only page has none' },
  { trait: 'type-only', axis: 'world', ids: ['atelier', 'nightreel', 'cuttape'], reason: 'that world is built around a photograph; a type-only page carries none' },
  { trait: 'type-only', axis: 'material', ids: ['halftone', 'glass', 'specular'], reason: 'the surface must not depend on a picture or an object' },
  { trait: 'type-only', axis: 'archetype', ids: ['gallery-wall', 'split-poster', 'full-bleed-tunnel', 'floating-object', 'map-room'], reason: 'the page carries no pictures; type and layout are the whole composition' },
  { trait: 'type-only', axis: 'motion', ids: ['text-mask'], reason: 'clipping a word out of a picture needs a picture; a type-only page has none' },
  { trait: 'long-read', axis: 'motion', ids: ['snap-scenes'], reason: 'a long read scrolls freely; snapping it into full screens fights the reader' },
  { trait: 'quick', axis: 'structure', ids: ['time-spine', 'elimination', 'fold-out'], reason: 'a quick visitor at 1am will not read a spine, answer questions or open folds before the menu' },
  { trait: 'quick', axis: 'structure', ids: ['manipulable-index', 'one-path'], reason: 'a control to turn or a route to follow is a stop between the visitor and the price' },
  { trait: 'quiet', axis: 'structure', ids: ['manipulable-index', 'elimination'], reason: 'a quiet brief wants the content already open, not a control to work' },
  { trait: 'quiet', axis: 'structure', ids: ['thread-scrub'], reason: 'a thread that keeps moving behind the words is motion a quiet brief did not ask for' },
  { trait: 'quick', axis: 'structure', ids: ['thread-scrub'], reason: 'a visitor in a hurry will not scrub 25 screens to reach the price or the menu' }
];

// ───────────────────────────────────────────── cards that fight themselves
// Some pairs of axes contradict each other whatever the brief says. The deal
// refuses them too and prints the reason, so no agent has to spot the clash by eye.
// Each rule pairs [axis, id] with [axis, id].

export const CARD_CLASHES = [
  { a: ['constraint', 'one-screen'], b: ['structure', 'time-spine'], reason: 'a spine of dates needs a page that scrolls; one screen says the whole site fits the viewport' },
  { a: ['constraint', 'one-screen'], b: ['structure', 'one-path'], reason: 'a route through stations needs a page that scrolls; one screen has no page to travel' },
  { a: ['constraint', 'one-screen'], b: ['structure', 'parallel-record'], reason: 'two columns running the whole page need scroll; one screen has no page to run down' },
  { a: ['constraint', 'one-screen'], b: ['structure', 'constant-scale'], reason: 'a scale beside content that runs past it needs scroll; one screen has no run' },
  { a: ['constraint', 'one-screen'], b: ['structure', 'thread-scrub'], reason: 'the thread is scrubbed by the page scroll; one screen has no scroll' },
  { a: ['constraint', 'one-screen'], b: ['archetype', 'vertical-film'], reason: 'full-height scenes scroll past the viewport; one screen has no scroll' },
  { a: ['constraint', 'one-screen'], b: ['archetype', 'sticky-index'], reason: 'a sticky index exists for content scrolling past it; one screen has no scroll' },
  { a: ['constraint', 'one-screen'], b: ['archetype', 'chapter-book'], reason: 'numbered chapters are read down a page; one screen fits one view' },
  { a: ['constraint', 'one-screen'], b: ['signature', 'scrub-sequence'], reason: 'a scroll-scrubbed sequence needs a scroll; one screen says there is none' },
  { a: ['constraint', 'one-screen'], b: ['signature', 'scroll-film'], reason: 'a scroll-scrubbed film needs a scroll; one screen has none' },
  { a: ['constraint', 'one-screen'], b: ['signature', 'screen-type'], reason: 'a word that changes with each section needs sections to scroll past; one screen has one view' },
  { a: ['constraint', 'one-screen'], b: ['signature', 'pin-turn'], reason: 'a pin-and-reveal turn needs scroll; one screen has none' },
  { a: ['constraint', 'one-screen'], b: ['signature', 'page-turn'], reason: 'sections turning as you scroll need a scroll; one screen has none' },
  { a: ['constraint', 'one-screen'], b: ['signature', 'side-gallery'], reason: 'a gallery scrolling sideways inside a vertical page needs a page' },
  { a: ['constraint', 'one-screen'], b: ['signature', 'drawn-line'], reason: 'a line that draws itself on scroll needs a scroll' },
  { a: ['constraint', 'one-screen'], b: ['signature', 'wordmark-swap'], reason: 'a wordmark that changes as the page moves needs a page that moves' },
  { a: ['constraint', 'one-screen'], b: ['motion', 'scroll-scrub'], reason: 'a scroll-scrubbed timeline needs scroll; one screen has none' },
  { a: ['constraint', 'one-screen'], b: ['motion', 'snap-scenes'], reason: 'snap-scenes snap the scroll to scenes; one screen has no scroll' },
  { a: ['constraint', 'one-screen'], b: ['motion', 'parallax-layers'], reason: 'layers moving at different rates need a scroll; one screen has none' },
  { a: ['constraint', 'one-screen'], b: ['motion', 'page-turn'], reason: 'a hinge that turns on scroll needs a scroll; one screen has none' },
  { a: ['constraint', 'no-photos'], b: ['world', 'nightreel'], reason: 'the nightreel world is one film-still photograph; no-photos says the page carries none' },
  { a: ['constraint', 'no-photos'], b: ['world', 'atelier'], reason: 'the atelier world hangs on one material photograph; no-photos says the page carries none' },
  { a: ['motion', 'kinetic-marquee'], b: ['signature', 'ticker'], reason: 'both are a running marquee band; the motion rule allows one band and the ticker is the second' },
  { a: ['motion', 'drag-gallery'], b: ['signature', 'side-gallery'], reason: 'a horizontal rail you drag and a sideways gallery are the same object twice' },
  { a: ['constraint', 'photo-once'], b: ['world', 'colossal'], reason: 'colossal type allows photographs only as tiny stamps; photo-once asks for the best picture on the page' },
  { a: ['constraint', 'bleed-only'], b: ['world', 'colossal'], reason: 'colossal type has no picture to bleed; the type is the image' }
];
