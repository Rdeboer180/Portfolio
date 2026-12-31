---
name: Ryan DeBoer Portfolio
description: A working designer's bench — flat, precise, and honest about the making, with Signal Orange as the one voice.
colors:
  signal-orange: "#f03d01"
  orange-deep: "#c23001"
  orange-muted: "#f07654"
  orange-soft: "#f9c4b0"
  orange-tint: "#fdede9"
  ink: "#1b1b1b"
  slate: "#4a4a4a"
  graphite: "#707070"
  hairline: "#e5e5e5"
  paper: "#ffffff"
  cool-paper: "#f4f6f7"
  steel: "#8f9daf"
  steel-dark: "#5e6c7c"
  steel-light: "#d6dce4"
  border-hairline: "rgba(27, 27, 27, 0.1)"
typography:
  fullWidthDisplay:
    fontFamily: "Hubot Display, Hubot Sans, Inter, sans-serif"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "-0.06em"
  display:
    fontFamily: "Hubot Sans, Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "38px"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Hubot Sans, Inter, sans-serif"
    fontSize: "34px"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Hubot Sans, Inter, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "normal"
  body:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "normal"
  label:
    fontFamily: "Hubot Sans, Inter, sans-serif"
    fontSize: "14px"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "0.08em"
  mono:
    fontFamily: "Menlo, Monaco, Consolas, 'Courier New', monospace"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
  annotation:
    fontFamily: "Caveat, 'Segoe Script', cursive"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "normal"
rounded:
  sm: "6px"
  md: "8px"
  lg: "10px"
  xl: "12px"
  2xl: "16px"
  full: "9999px"
spacing:
  xs: "6px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  2xl: "32px"
  3xl: "48px"
  4xl: "64px"
  5xl: "80px"
  6xl: "96px"
components:
  # The flat foil sticker (see Buttons). Hover is the corner peel, not a colour swap.
  # Sizes: lg 48 / md 40 / sm 32 (padding 0 32 / 0 24 / 0 16). Label: Hubot Sans 800, 14px,
  # sentence case, no tracking (not typography.label, which is uppercase and tracked).
  button-primary:
    backgroundColor: "{colors.orange-deep}"
    textColor: "{colors.paper}"
    rounded: "{rounded.lg}"
    padding: "0 32px"
    height: "48px"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "0 32px"
    height: "48px"
  card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "32px"
  card-alt:
    backgroundColor: "{colors.cool-paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "32px"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  badge-eyebrow:
    backgroundColor: "{colors.orange-tint}"
    textColor: "{colors.signal-orange}"
    rounded: "{rounded.full}"
    padding: "8px 24px"
    typography: "{typography.label}"
---

# Design System: Ryan DeBoer Portfolio

## Overview

**Creative North Star: "The Craft Workbench"**

The site looks like the surface of someone who builds, and it leaves the construction visible on purpose. Hand-drawn Caveat annotations sit in the margins, numbered section rules read like guides on a canvas, small selection handles bookend dividers, and cards wear Figma-style selection frames. Nothing pretends to be effortless. The seams are part of the argument, because the person the site is selling is a designer who also builds and is not afraid to show the working.

Underneath the marks, the system is disciplined and flat. Surfaces are paper-white or a cool off-white separated by hairline borders rather than shadows. Type carries the hierarchy: a tight, confident Hubot Sans for headings against a calm Inter for reading. Signal Orange is the one voice that carries emphasis and state. Depth is earned, not ambient. A card lifts, a border lights, a comet traces once, only when the reader touches it or scrolls it into view.

Density is editorial. Generous vertical rhythm (96px between sections), a 900px reading column, and an 1186px max width keep long pages calm and scannable. The result should feel like a working designer's bench: precise, legible, evidence-first, with just enough hand in it to prove a person made the calls.

**Key Characteristics:**
- Visible construction: Caveat annotations, numbered rules, selection handles, and tool-vernacular marks
- Flat by default; hairline borders carry structure, and shadow or motion appears only on state
- Hubot Sans headings over Inter body, with Signal Orange as the single accent
- Editorial rhythm: 96px section spacing, a 900px reading column, 1186px max width
- Evidence-first, calm, and honest about the making

## Colors

A near-monochrome bench (ink on paper, cool off-whites for depth) with a single warm-red-orange accent doing all the signaling. A blue-gray steel family plays the quiet supporting role for rules, handles, and muted UI.

### Primary
- **Signal Orange** (#f03d01): The one accent. Carries emphasis, calls-to-action, links, active/selected state, the marquee accent, and the highlight-sweep. Warm red-orange, not amber.
- **Orange Deep** (#c23001): Pressed and hover state for primary buttons; the deeper end of the accent.
- **Orange Muted** (#f07654): Softer accent for secondary emphasis and mid-tint marks.
- **Orange Soft** (#f9c4b0): Tint for gradient stops and gentle accent fills.
- **Orange Tint** (#fdede9): The lightest accent wash. Fills eyebrow badges and hover chips where orange should whisper.

### Secondary
- **Steel** (#8f9daf): Blue-gray for selection handles, muted supporting marks, and quiet UI furniture.
- **Steel Dark** (#5e6c7c): Deeper steel for secondary text on tinted grounds.
- **Steel Light** (#d6dce4): Faint steel for subtle dividers on cool grounds.
- **Cool Paper** (#f4f6f7): The alternate section background. Alternates with paper-white to band long pages without borders.

### Neutral
- **Ink** (#1b1b1b): Primary text and the strongest UI ink. Doubles as the "inverse" surface (dark buttons, dark bands).
- **Slate** (#4a4a4a): Secondary body text and standard prose.
- **Graphite** (#707070): Tertiary/muted text. AA-compliant on white (4.95:1) and on Cool Paper (4.57:1); do not use it smaller or lighter.
- **Hairline** (#e5e5e5): Divider and rule lines.
- **Paper** (#ffffff): The default surface.
- **Border Hairline** (rgba(27,27,27,0.1)): The default card/element border. A 10%-ink line, not a solid gray, so it reads as structure without weight.

### Named Rules
**The Signal Orange Rule.** Orange is the only chromatic voice on the page. It may carry both emphasis and state, but it is the sole accent: never introduce a second hue to compete with it, and never let a screen turn orange-heavy. When orange appears, it should mean something (a link, an action, an active section, a selection).
On the skill tree, Signal Orange connects earned skills. A solid center marks mastery. The number and the accessible skill name also carry the rank. The version history reserves orange for the points that each stop added.

**The No-Categorical-Palette Rule.** When a diagram or module needs its parts told apart, distinguish them with icon, label, border weight, and the selection frame — not with a palette of category tints. A pastel surface per category is the most common way this system gets diluted, and it was explicitly considered and rejected for the How I work ecosystem board (homepage section 03): the two working surfaces there use the existing Orange Tint and Cool Paper families, the hub earns its weight from the selection frame, and the remaining five nodes are deliberately identical paper cards. Identical is the point — it is what makes them read as equally legitimate rather than decorative.

**The Ink-on-Paper Rule.** Depth and grouping come from paper vs. cool-paper grounds and hairline borders, not from gray boxes or tinted panels. Reach for a background change or a hairline before a fill.

## Typography

**Display Font:** Hubot Sans (with Inter, then system-ui fallback)
**Body Font:** Inter (with system-ui fallback)
**Label/Mono Font:** Menlo (monospace, for system markers and code)
**Annotation Font:** Caveat (handwriting, for craft marks only)

**Character:** Hubot Sans is geometric, tight, and confident, set with negative tracking and Title Case so headings feel engineered rather than decorative. Inter keeps reading calm and neutral underneath it. The Caveat hand and the Menlo mono are the two "workbench" voices: one proves a person annotated the work, the other shows the system underneath it.

### Full-width display type

Use LevelType for a single short statement that doubles as artwork. The skill tree fits SVG text to the space below the controls. Stack the words on tall tablets. The About preview counts through the same levels in live type. Hubot Display exposes the 200–900 weight and 75–125% width axes of the existing Hubot Sans file. Regular headings keep their existing scale.

- Set the line in Hubot Sans 900 at −0.06em. Use Ink for the words and Signal Orange for one large number. Give the artwork its own space.
- Fit the line to the container using a 1350 by 256 viewBox, a 290-unit em and a 1338-unit text measure. Check counters, edges and punctuation at phone width.
- Give the artwork a text equivalent. Keep navigation, instructions and body copy in live text. When letters move, provide a motion-free reading path with the same stops.

### Hierarchy
- **Display** (Hubot Sans, 800, 38px, line-height 1.25, tracking -0.02em): Page and hero headlines. The hero scales larger via clamp; 38px is the token ceiling for standard H1s.
- **Headline** (Hubot Sans, 700, 34px, line-height 1.25, tracking -0.02em): Section titles (H2).
- **Title** (Hubot Sans, 700, 22px-30px): Sub-section and card titles. Card titles often drop to 16px-17px semibold in dense grids.
- **Body** (Inter, 400, 16px, line-height 1.6): Reading text. Hold the reading column near 900px (the shared `--copy-max-width` ceiling; narrower columns still constrain it). Notes read larger.
- **Label** (Hubot Sans, 700, 14px, tracking 0.08em, UPPERCASE): Eyebrows, badges, and micro-labels. Buttons use the same face at weight 800.
- **Mono** (Menlo, 400, 14px): System markers (e.g. `CONTEXT LAYER`), status chips like `[ Essay ]`, and code blocks in notes.
- **Annotation** (Caveat, 600, ~20px): Handwritten margin marks only.

### Named Rules
**The Annotation Rule.** Caveat is reserved exclusively for hand-drawn craft marks (margin notes, the circled FAQ "?", underline flourishes). It never sets UI, labels, or body copy. Its rarity is what makes it read as a human mark rather than a font choice.

**The Full-Column Rule.** Body copy takes the width of its column, the same as the copy above and below it. Don't cap a block at 66ch (or another `ch` measure) inside a full-width section: one narrow block between full-width ones looks like a mistake, not a reading measure. `--copy-max-width` is the ceiling for prose. Removed from the case-study decisions in October 2026.

**The Authored-Casing Rule.** Headings render exactly as they are written. There is no global `text-transform` on `h1`–`h6`: a `capitalize` rule used to live there and was removed because it overrode authored copy (note titles lost their intended casing, and browsers treat an apostrophe as a word break, so "What I've designed recently" rendered as "What I'Ve Designed Recently"). Casing is applied per role instead, where `uppercase` is set deliberately on eyebrows, badges, and micro-labels. Write the heading in the casing you want to see, and keep sibling headings in one hierarchy consistent with each other.

## Layout

A single centered column system. `max-width: 1186px` for full sections, a `900px` text column for reading (About narrative, FAQ answers), and a `960px` wide column for case-study shells and proof blocks. Horizontal padding is 32px. Vertical rhythm between homepage sections is a uniform 96px (`$section-pad-y`), which is the primary device that keeps long pages calm.

**One reading layout** (27 December 2026). A case study and a note share it: the `reading-layout` mixin, up to `--width-reading` (1480px), a 210 to 280px rail beside one column, 64px between them. `reading-rail` holds the rail still while the column scrolls. Under 1024px the rail goes and the column takes the width. Change the tokens, never one of the two pages.

**The One Column Rule** (27 December 2026). Everything in a note fills that column: the headline, the deck, the byline, text, pictures, code, prototypes. Two edges, all the way down. The Sunday nameplate and its date line run across the rail and the column.

- **Text:** 20px on 32px; 18px on 29px on a phone. The title is 50px.
- **The rail:** `NotesRail` lists the notes by month, each month an issue. The month you are in opens, and an orange square marks the note.
- **Space:** 24px between paragraphs, 48px around anything that isn't prose, 64px over a heading. `.notes__body` sets it once; a figure brings no width or outer margin of its own.
- **Pictures:** `NoteFigure`. 12px corners, a 14px caption under it, full size on a click. A phone opens the file itself, which zooms.
- **Narrower than the column** (a phone screen, a receipt): centred on Cool Paper, so the edges still match.
- **The line to remember:** one per note, 26px Hubot Sans Bold behind an orange square. It replaced the pink box.
- **Use this, not that:** don't let a picture break out wider than the text, and don't put the index's art at the top of a note.

Grids are a 12-column model with 24px-32px gutters. Card grids step down responsively: 3 columns to 2 (`≤1024px`) to 1 (`≤640px`). Breakpoints: 480 / 640 / 768 / 1024 / 1280 / 1536px. Mobile is treated as a real product state (stacked, static positioning replaces sticky, padding tightens), not a scaled crop.

## Elevation & Depth

Flat by default. Surfaces rest with no shadow; structure comes from hairline borders and from alternating paper / cool-paper grounds. Shadows exist but are a response to state, never ambient. The shadow scale climbs in opacity and offset for genuinely lifted moments (hover, modals, image lightbox), and most cards only ever use the smallest step on hover.

### Shadow Vocabulary
- **Shadow SM** (`box-shadow: 0 2px 4px 0 rgba(0,0,0,0.15)`): The default hover lift for cards and buttons.
- **Shadow MD** (`0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.2)`): Raised UI, popovers.
- **Shadow LG** (`0 6px 8px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.25)`): Modals, floating panels.
- **Shadow XL** (`0 8px 10px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.3)`): The image lightbox and topmost layers.

### Named Rules
**The Flat-By-Default Rule.** Surfaces are flat at rest. (The one exception, on trial: buttons and sticker icons are holo stickers and carry a sticker's small shadow at rest; see Buttons.) A shadow, a border-color shift, a lift (`translateY(-1px)`), or the marquee accent appears only in response to state (hover, focus, active, or scroll-into-view), and then settles back. Ambient shadows and floating cards are out of language.

## Shapes

A soft-but-tight radius language. Buttons and interactive pills round to 10px; cards to 12px (dense) or 16px (feature); inputs to 8px; eyebrow badges and status pills to full. Borders are the workhorse: a single 10%-ink hairline (`rgba(27,27,27,0.1)`) defines most cards and inputs.

The signature silhouette is the **selection frame**: square handles quoting a Figma bounding box, at two sizes. 5px handles bookend section rules; the `selection-frame` mixin draws 7px handles on card corners (Steel at rest, Signal Orange on hover). It is the geometric motif that ties the "workbench" world together and should recur wherever the interface wants to say "this is an object you can act on" — including where an element needs to read as the most important object on a board without reaching for a colour to say so.

## Components

### Buttons

Use `data-button-row` on a flex container for related actions. At 640px and below, grouped actions stack in reading order and fill the row. Icon buttons and pagers stay compact. Stacked actions have a minimum 44px touch target.
Flat foil stickers (a trial for review, 11 November 2026; simplified the same day). Each button is a flat sticker: the button's own border is a thin brand orange foil line (`--sticker-foil`, metal: deep runs of Orange Deep and Signal Orange broken by short near-white glints), and a white die-cut edge and one flat shadow (`0 1px 2px`, 16% ink) sit outside it as box-shadows, so no button changes size or markup. No gloss, enamel, lift or turn. Hover (and keyboard focus) peels the sticker's bottom-right corner back off the page: the corner is cut away, foil and die-cut with it, so the page shows through; the face darkens where the corner lifts, with a sheen from the upper left; and the flap shows the sticker's warm release-paper backing (bright tip, hard brown crease) with two shadows back onto the face. The peel is half the button's height so it never covers the label: 20px (`--md`), 24px (`--lg`), 14px (`--sm`), a few px further while pressed, over 220ms on the house curve (`$ease-out`; the registered `--peel` length). Tokens: `--sticker-foil`, `--sticker-die-cut`, `--sticker-kiss-cut`, `--sticker-hairline`, `--sticker-rest-shadow`, `--sticker-backing`, `--sticker-flap-shadow`, `--sticker-flap-shadow-light`; `_button.scss` holds no colour of its own.

**The system, 16 December 2026 (V2 of three compared on /lab/button-specimen/: Derek Briggs's surface rules, Brad Frost's system, both; Ryan picked V2).** The sticker stays exactly as it looks; what changed is that it is one component everywhere. One source: `src/styles/components/_button.scss` (with `_text-link.scss`, `_pager.scss`, `_segmented.scss`). The app imports it; `scripts/system-catalog.mjs` compiles the same files to `/system/button.css` on every start and build, with the `--sticker-*` tokens, and the pages outside the app load that: the playground (`public/lab/playground/`) links it, and the binder's shadow root (`CaseStudyBinder.tsx`) fetches it. The binder's and the lab's own `.btn` copies are gone from both. The steel curtain enforces it (below).
- **Shape:** 10px radius (`$button-radius`), inline-flex, Hubot Sans 800 / 14px label.
- **Primary:** flat Orange Deep (`#c23001`; white label at 5.65:1) inside a 1.5px foil edge and a 3px white die-cut.
- **Secondary:** white with an ink label and a 1px foil kiss-cut line 4px inside its white edge. It stays white on hover; only the corner peels.
- **Square:** `.btn--square`, an icon-only secondary at the md height (40px), for controls pressed in runs: the Pager's arrows, a player's previous and next. It never peels; hover inks the foil line Orange Deep and a press scales it to 96%. Label it with `aria-label`.
- **Icon:** `.btn--icon`, a 48px target holding a `HoloSticker` glyph; the glyph's own die-cut is the edge, so it does not peel. Hover moves the light (the foil crossfades); pressed scales to 96%.
- **States:** focus-visible peels the corner and draws a 2px Signal Orange ring 6px out, clear of the die-cut; disabled is 50% and greyed and never peels. Reduced motion turns the corner without the motion.
- **Sizes:** `--lg` 48px, `--md` 40px, `--sm` 32px. lg is the hero's pair only; md is every other CTA (a section's link-out, a dialog's actions, the playground's controls); sm is a tag or a control inside a dense figure. A page never resizes a sticker (the About compact nav's 36px and the skill tree's 12px padding were removed, 16 December 2026).
- **Primary or secondary:** one primary per section, for the action the section exists for (See the work, Read the overview, Brake again). Everything else is secondary. The playground's preview buttons are secondary, so the page has no orange until something runs.
- **Pager:** `.pager`, the count (mono) then two square stickers. The notebook and the binder both page with it; the binder's squares carry its sketched arrows (Ryan, 22 October).
- **Binder stickers:** two die-cut stickers on one sheet, slid under the binder's top right corner beside the handwritten note (desktop, 1180px and wider), one to the skill tree and one to the playground. The note's arrow points left, at the cards. On hover a sticker lifts off the sheet and moves like itself: foil sweeps the skill tree, the tire rolls. The inside cover stays clear, so nothing competes with the work (Ryan, 26 December 2026).
- **Segmented control:** `.segmented`, for a choice shown in place (Reuse / Add style, a door placard, a reader): a cool-paper track, the chosen option filled Ink, Hubot Sans 700 / 13px at 26px inside a 32px track, `aria-pressed` on each. A sticker is an action; a segment is a state, so a row of toggles is never a row of `.btn`. More than three (the five games and seven levels in a note, `SkillTreeGames`) wrap inside the one track, and on a phone they fill it at 44px.
- **CTA language (16 December 2026):** one contact label, "Email me". Verbs: Open (something you use), Read (writing), Watch (video, with its length from data), See (this page, with ↓). Arrows: → for another page on this site, ↗ only for a new tab or another site, none inside a sentence or on mailto. Two to four words on a sticker. One link per destination per section.
- **Text link:** `.text-link` (proposed, 16 December 2026) is the one standalone link that is not a button: Inter 600, Ink, a 1px underline 3px under, Orange Deep on hover, the arrow nudging 2px over 200ms on the house curve. A link inside a sentence keeps the page's inline style.
- **Use this, not that:** a CTA is `.btn` or `.text-link`. Never a section's own pill, outline box or 999px radius (the #66 homepage's `.buttonline`, hero pills and nav pill were replaced by stickers on 16 December 2026). A page may place a sticker (width, gap, margin, alignment) but never restyle it; a new variant or size goes in `_button.scss` so every page gets it. A reset that would flatten a sticker skips it with `:where(:not(.btn, .text-link, .segmented > button))`, which keeps the reset's own weight.
- **The curtain's button rules:** BTN001 blocks a rule outside `_button.scss` (and `_holo-sticker.scss`) that changes how a `.btn` looks: its height, padding, fill, edge, label, shadow or peel. BTN002 blocks a `.btn` with no variant. BTN003 reports ↗ on a link that stays on the site. Not yet checked: the pages under `public/`, which the curtain doesn't read; the lab's product demos (fitment, deck system, readiness console and the rest) keep their own `.btn` as part of the product they show.

### Sticker icons
`HoloSticker` draws a talent glyph as a die-cut foil sticker: a steel kiss-cut edge, the white die-cut following the shape (interiors filled), the brand orange foil, a gloss from the upper left and the 1.8 ink line on top, with a drop shadow down and right. Decorative by default; pass `label` where it stands alone. A wrapper with `.holo-sticker-host` makes it answer hover.

### About page

See [Components → About](/design-system/?component=AboutChannelPage) for the live examples.

- **AboutChannelPage** starts on photos and a notebook. Number only the eight lists. Keep Back to photos available on every list. Stack the hero at 900px and hide only the notebook at 640px. Reduced motion goes straight to usable controls.
- **CareerGrid** opens with an unnumbered Adobe toolbar. Keep equal heights within a row and vary widths by content. End the numbered grid at On the clock. Close with "Learn more about me": the skill tree and the film inside one Signal Orange selection as wide as the grid, on dotted Cool Paper, with eight 14px handles and a "2 selected" chip. It is the only selection that stays on at rest, because it is the page's last ask; every other frame turns orange on hover or focus. Level 16 stands out over the top of its card. Below 840px the cards stack inside the same box, and the cursor and the bar between them go. Keep the career stories and direct case study links on phones.
- **[EarlyWork](/design-system/?component=EarlyWork)** pairs seven worn cards with a dated Notre Dame entry. Play moves the titles under the cards. Keep the row targets still and open the selected project in the gallery. With reduced motion, hide Play and keep every row available. The Home hero and case studies keep the foil and sparkles. Every card that opens something shows the pointer (Ryan, 23 December 2026); the sealed hero pack too, going to the grabbing hand only while it is dragged.
- **careerLive** supplies the Adobe toolbar, layout comparison, code slider, checklist, wheel selector, draft clock and design taste comparison. Carry the selected layout into the dialog. Keep controls inside the example separate from the button that opens the story.
- **FlyOut** opens a named dialog from a card. Early work is a shelf to browse, so it flies out from the right with its own arrows. Every other pick is a modal, and Previous and next move between the modals in place. Escape closes it and restores focus. The shape follows the Overlays rules.
- Keep the CRT, Illustrator, computer and demo colours in the artwork section of _variables.scss. Use the site palette for navigation and copy.

### Hero portrait intro: the fidelity pass
On load the portrait goes through a design file's stages in about two seconds (trial, 11 November 2026; F1 on the Hero motion canvas). Pencil sketch, 0–700ms: a grid, the crosshair and the circle each drawn in two passes, a head-and-shoulders figure, crop marks snapping in one after another. Wireframe, 700ms: the pencil fades and an image placeholder takes its place (Cool Paper disc, Steel hairline and diagonals, the word "image" in Menlo). Greyscale, 1100ms: the photo wipes down over it in greyscale. Final, 1500ms: colour arrives as the Signal Orange ring draws from the top, then the dotted orbit and handles simply appear. The Roles panel comes in as the ring draws (1500ms), dragged in by a drawn hand in the familiar cursor style (white, black outline, cursor-sized; never the real cursor): the pointing finger lands on its title bar, turns to a gripping hand and throws the panel in from the upper right with a 2.5° tilt on the house curve, then turns back to the pointer as it lets go and fades, settled at about 2.2s. Every move is 200–500ms on the house curve; the end state has no animation of its own. On a phone the same stages run shorter, without the panel. Reduced motion shows the finished portrait at once.

### The way back from a case study
Beside an open case study or note, the page left of the panel is the exit. Over it the pointer becomes the exit arrow as a die-cut sticker (`HoloSticker` drawing the plain 24-grid arrow at 42px, its weights fattened to read small: kiss-cut 9.6, die-cut 8.6, foil 3.6, ink 2.5), its centre the hotspot, with the exit's name ("Back to all work" / "All notes") on a label sticker hanging below, from the arrow's left edge: white with a 1px orange foil kiss-cut line, a 3px white die-cut and steel edge, turned −3°. Both arrive over 180ms; touch and hoverless devices keep the native pointer, and the panel's top-left corner peels back like a page: the corner is cut out of the panel (clip-path), so the homepage behind shows through, and the folded-over paper carries a plain black arrow (the standard 24-grid arrow, 2.2 stroke, Ink). It grows from the corner to 96px over 400ms on the house curve (`--ease-out`) and lays flat again as the pointer leaves; keyboard focus on the exit peels it too, and reduced motion turns the corner without the motion. The flap's shadow is nothing at the fold and deepest past its tip; the panel drops its own edge shadow while peeled, so no box shows round the gap; and the backdrop keeps the one overlay dim throughout (it no longer lightens on hover). This retired Ryan's notched return chevron, as cursor and mark, from the case-study exit (11 November 2026: hard to read). Early work and the About desk fly-outs share the sticker cursor and the dim. Their label reads “Back to the desk” and the arrow points toward the exposed desk. The desk’s close button retains its notched chevron.

### Overlays
Anything that opens over the page (26 December 2026). Two shapes; what is inside picks the shape.

**The Fly Out or Modal Rule.** If you read it or browse it, it flies out from the right. If it is one thing to look at or one question to answer, it opens in the middle.

| | Fly out | Modal |
|---|---|---|
| For | Case studies, notes, Early work | A career pick, the film, a photo, a skill card, a password |
| Place | Right edge, full height, square | Centered, 16px corners, 1px hairline |
| Edge | `$shadow-drawer` | Shadow LG |
| Arrives | Slides in | Rises, or grows out of what opened it |
| Leaves | Slides out. A note rolls back up | Goes at once; a locked card flies back to its sleeve |
| Also closes on | The page strip beside it | |

- **Shared by both:** one dim, `$color-overlay-dim` (Ink at 55%, no blur). It arrives over `$overlay-in` (400ms) on the house curve; a fly out leaves over `$overlay-out` (200ms). The page behind holds still.
- **Three ways out, always:** the close button at the top right, Escape, and a click outside. Each closes the top layer only. Focus starts on the title or the first control and returns to what opened it.
- **One round control:** `OverlayButton` (44px, Paper, hairline) is every close, previous and next. A study or a note opened by its own address has no page behind it, so the button says "All work" or "All notes" instead.
- **The site header comes too.** `SiteNav panel` is the first row of the reading panel, with the close button at its end. There is no second header.
- **A note opens like the morning paper.** The sheet unrolls from the right over 720ms and the print stays where it is; only the roll travels, and it thins as it goes. It rolls back up in 260ms. Another note is laid over the last one in 400ms. No bounce, no folds, no perspective. Reduced motion shows the note at once.
- **An arrow never changes the shape.** One set of arrows per overlay, and it moves between things of the same kind.
- **On a phone** a fly out and a career pick fill the screen. A photo, a skill card and a password keep their margins.
- **Exceptions:** the image viewer (`Lightbox`, in case studies and notes) dims to 92%, because the picture is all there is to see. The skill card keeps its pressed paper and 20px corners, because it is a card. The hero notebook opens where it lies on the page, so it is not an overlay.
- **Use this, not that:** a new overlay takes the tokens and `OverlayButton`; it never picks its own dim, blur or close. OVL001 in the steel curtain blocks a backdrop with its own colour or a blur.

### Cards / Containers
- **Corner Style:** 12px (standard) or 16px (feature) radius.
- **Background:** Paper (#ffffff) or Cool Paper (#f4f6f7), usually matching or contrasting the section ground.
- **Border:** 1px Border Hairline (`rgba(27,27,27,0.1)`).
- **Shadow Strategy:** none at rest; Shadow SM on hover (see Elevation).
- **Internal Padding:** 24px-32px (`$spacing-xl` to `$spacing-2xl`).
- **Selection-frame variant:** on scroll-into-view, the four corner handles fade in once (staggered across a grid) and then stay put. The perimeter itself does not animate — the craft signal is the vernacular, not motion (see _selection-frame.scss, which says the same thing); on hover the border warms to a 45%-orange tint. This is the card expression of the selection-frame vernacular.

### Study results and study ending (28 December 2026)
- **Every study opens on three results**, drawn by `StudyResults`: value in Hubot Sans, label in Inter, hairline above, below and between. They sit right under the title and its one-line thesis, before who the client is. The first three `metrics` in `src/data/projects.ts` are the ones shown, so order them by what a hiring reader checks first: the change, then the scale, then the time or team.
- **A number on a homepage card is stated in the study it opens.** Card rows live in `CARD_ROWS` (`docs/explorations/binder-specimen/build-cards.mjs`), three per card and one on a small card. A figure is three characters at most, plus signs and percent signs included: its unit goes in the label, and `build-cards.mjs` stops the build on a longer one. The card's name is its only heavy type: a figure is Inter 600, never larger than the name, on the right edge of a hairline row with its words on the left, like an attack on a Pokemon card, over one soft pane, with no boxes or icons. Card type is a share of the card's width with no 12px floor (Ryan, 28 December 2026); the small card keeps its floor.
- **A binder case has two layers, and the card slides between them** (Ryan, 28 December 2026). The back wall and its lip are always behind the card, so the card's top edge pokes out over the lip. The front starts lower, at its shadow, and is always over the card: seated, sliding out, opening and coming home. The front carries a 5% veil, so whatever stands out of the case reads that much stronger. A hovered card rises an eighth of its height (a fifth on the small four-to-a-page card), which puts the front's edge between its subtitle and its art.
- **Keep the qualifier with the number:** its window ("first month"), its source ("WebPageTest") or "estimated" goes in the label, not in a footnote.
- **Bars only for a before and after in the same unit.** Pass `span`; both bars are drawn to one scale and a range is hatched to its high end. The bars go under the label. No bar for a count, a percentage, an "up to" or a mix of units. In a study, write "Zero", not a lone 0; on a card, "0" fits the three characters.
- **Every study ends the same way,** with `StudyAsk`: one line and an Email me sticker. Nothing else asks for a click there.
- **Email address:** `CopyEmail` shows it as text with a Copy button, for people whose browser opens no mail app.

### Flat objects that go into something (28 December 2026)
The About page's CD (`imacScene.js`, `.g3Feed`) is the pattern for any plate, card or tape that a machine takes:
- **One plane, one cut.** The object lies flat at the height of the opening and its box is cut off at that line, so the part that is in is hidden and the part that is out stays in front.
- **Two hands.** A push to about halfway, a beat, then the machine pulls the rest. The machine gives a hair, once.
- **Light stays, print turns.** The label spins to line up; the sheen does not. A shadow gathers under the object and leaves with it.
- **Put `perspective()` in the transform,** not on a parent that hides its overflow: Safari ignores it there.

### Ecosystem Node
The card used on the homepage's How I work board (section 03) (and documented live under Molecules → Ecosystem Node). One shape, three tiers, and the tier is carried by structure rather than by a category colour:
- **Hub** (Shared Product Context): paper, 1px Ink border, and the `selection-frame` corner handles. It reads as the primary object on the board without taking a hue.
- **Pair** (Figma / Canvas, Codebase): the two existing tint families — Orange Tint with a 35% Signal Orange border, and a half-strength Steel Light surface with a 55% Steel border. They are the section's thesis, so they carry more weight than the surfaces but never more than the hub.
- **Surface** (Documentation, Agent workflows, QA, Team, Governance): paper on Border Hairline, identical to one another on purpose.

Anatomy is fixed across all three: icon, title (Hubot Sans Bold, 17px; hub 19px), a Menlo meta line in Steel Dark (a phrase on the hub, three verbs on the working pair, one role word on each surface, so the surfaces read as working notes rather than a taxonomy), and a body line. The eight nodes stay identical in anatomy on purpose. Beneath the board, the four beats of the loop are a rail rather than cards: index, heading, body, and the connectors, with no border of their own. The one addition sits off the nodes: the Figma ⇄ Codebase wire carries a label, a Menlo chip reading `Code Connect · Button → <Button variant="primary">` in Orange Deep on white with a Signal Orange hairline at 45%. It rides the pair's top edge centred on the gap the wires cross, because the gap is 56px and the label is not; it lights with the pair when beat 02 claims it and recedes otherwise. It is the only literal code on the board. Steel Dark is the meta colour because it is the only token that clears AA on all three surfaces. Connectors are Steel; Signal Orange is spent on the bidirectional Figma ⇄ Codebase relationship on the board, and on the loop beneath it only in motion, as the surge that rides the thin ink return rail back to 01 once every six seconds (off under reduced motion). Relationships are always stated in text as well as drawn, so meaning never depends on a wire, a colour, or the motion.

The idea the component exists to carry: **the system is not owned by Figma or by code. Both are working surfaces that read from and feed back into shared product knowledge** — which also has to reach documentation, agent workflows, QA, the team, and governance.

### Skill tree

The main view at /talent-tree/ opens at Level 16 with Prototyping, the completed tree and one invitation to watch the story. Seven dated chapters lead from First sketch to Dive Club. “What’s next?” keeps the 91 earned points and shows five areas of design engineering in progress. The halfway mark is an illustration of work in progress. It awards no points.

- **Playback.** Watch my story runs about 20 seconds on desktop and 29 on a phone. Pause, Resume, Play from here and Replay share that control. Visitors can jump to any chapter. Reduced motion steps through one chapter per press.
- **Progress.** Each marker represents a skill. As the rail fills, the markers fall onto their skills. The whole gain lands together. The next chapter’s five markers stay in the rail.
- **Ryan.** One drawing per chapter, with one tool. The portrait and the full outfit use the same drawing and movement. At Dive he holds the pen for two seconds before letting one hand fall. Keep his head in the ring as the scene gains height.
- **Light.** Start at night. The switch on the ring changes the scene while the site header stays white. Seven buildings share a landscape. Only the active chapter lights up.
- **Evidence.** What I learned opens the work and the points from that chapter. Skill and ability cards link to shipped work. The Motion card demonstrates both studies. Compare motion lets the visitor play the first pass and the edit.

The header and tree fill the desktop viewport together up to 1,120px. Extra height beyond that reveals the project below. Phones and portrait tablets use a single column. Chapter navigation stays at the bottom of the viewport until it reaches the end of the tree. Keep the text version available through Read the version history.

- **FeaturedProject** follows the active chapter, including playback. One project, one link, then the usual Next row to Playground. What’s next links to the case study at “I filmed my hand” inside the existing note.
- **PressSkills** pairs the original graph paper sketch with a Level 16 sticker and a pencil on Home. Both the sketch and the link lead to the full tree. Hover or keyboard focus lifts the sticker corner once. The composition reads at rest, including with reduced motion.
- **SkillComparison** shows First sketch and Prototyping on About, cropped alongside the film. The range works with a pointer, touch or arrow keys. Pressing the current endpoint restores the split. Reduced motion skips the slide.

### Pressed paper (the pack)

The finish on the pack’s three cards uses `.pressed` in `_pressed-paper.scss` and the ridges in `utils/pressedPaper.ts`. The skill tree has its own light foil treatment for mastered cards.

- **Three stocks:** Cool, Steel and Peach, light at the top and deeper at the foot, each mixed from the brand tokens. Never a dark face.
- **Ridges:** a blind emboss, white over a groove, one curve per subject: a peak for product design, three steps for systems, a wave for code. A skill always gets the same curve.
- **One lamp,** up and to the left. Under a pointer the light moves to it and only the ridges near it catch. A card turns half as far as foil does, with no flecks or rainbow. With reduced motion nothing moves.
- **Ink:** words are Ink on every stock, 4.5:1 or better over the darkest groove. Orange is for RD, the full stop and nothing else.
- **Keep foil for** the binder. Case study cards do not use this finish.

### Skill tree (version history)

The keyboard link “Read the version history” opens the alternate view (`SkillHistory`, `historyTree.ts`, `historyMotion.ts`). The career as a file's version history: seven saved versions beside the tree they built.

- **The drawing:** three white isometric sheets, one stack per skill, one chip per point. Every position is worked out from the skill data in `historyTree.ts`; nothing is placed by hand. A phone gets its own narrower drawing. Both are in the page and CSS shows one, so the saved HTML is right at every width.
- **Chips:** Steel for points already there, Signal Orange for the ones this version added, Ink with a foil edge for the fifth. An empty skill is a flat outline.
- **Mastered cards:** the home pack's pressed paper, without ridges at this size. They stay on screen under the nav on phones.
- **Motion:** a point leaves its own square in the history and lands on its skill in 720ms on `$ease-out`; a fifth point sends the card to the rack. Nothing fades in, so a point is always in one place. Any press interrupts any other. "Watch it grow" runs all seven in 18 seconds. Reduced motion jumps.
- **Data:** `src/data/talent/history.ts` holds what each version added, and its test keeps the seven equal to `RYAN_ALLOCATION`. How the points split between versions is an estimate; the totals are not.
- **Use this, not that:** to change a level, edit `RYAN_ALLOCATION` and the version that earned it. Never type a count into the page.

### Talent Node (on Ink)
The node of the miniature in homepage section 05. The one dark surface in the system: the tree sits on an Ink (#1b1b1b) panel with a 12px radius, hairlines at 8% white, Cool Paper labels (Inter 12 to 13px), Steel meta (Menlo 10px), and the section rule's 7px Steel selection handles on the panel corners. A node is a circle carrying the skill glyph (24 grid, 1.8 stroke, round caps; glyph and ring always take the same value): 44px with a 22px glyph on the page, 40px / 20px on the mobile sheet, 20px / 11px in the miniature and the hero chip.
- **Unspent (0):** ring 1px white at 14%, glyph Steel at 55%, no fill.
- **Locked crown** (its foundation holds fewer than 3): ring 1px dashed white at 14%, glyph Steel at 30%.
- **Levels 1 to 4:** ring 1.5px (1px at 20px) and glyph in Signal Orange at 40% / 55% / 70% / 85%.
- **Mastered (5):** Signal Orange fill, Ink glyph, a 1.5px Signal Orange ring outside a 2px Ink gap, glow `0 0 12px rgba(240,61,1,0.45)`, and a 7px orange corner mark top right. At 20px the ring is 1px at a 1.5px gap, the glow `0 0 8px`, and there is no mark.
- **Root:** fill white at 6%, ring 1px white at 24%, glyph Cool Paper; it holds no points, and its paths take the foundation's value.
- **Paths:** unlit white at 12%, 1.4px; lit Signal Orange at the upper node's opacity, 1.6px; at 5 / 5 the path also glows `0 0 8px` at 35%.
- **Hover:** a halo `0 0 0 4px` white at 6%, cursor pointer, and a tooltip (#2b2b2b, 6px radius, 1px white at 12%, Shadow `0 6px 16px` black at 40%) with the node name in Inter 12 / 600, the level in Menlo 10, and the meaning in Inter 11 Steel.
- **Layers panel:** the 12px glyph on #2b2b2b reads lit in Signal Orange with a `0 0 4px` glow at 35%, unlit in Cool Paper at 70%.
The hero's inspector chip (`class / Guardrail Architect · Lv 16`) is the same chip chrome as `layer / 01 Portfolio image` with the branch glyph at 10px in Signal Orange; on hover the hairline goes to 45% orange, the chip lifts 1px, the glyph glows, the dashed leader goes solid, and a tooltip names the destination.

### Inputs / Fields
- **Style:** Paper fill, 1px Border Hairline, 8px radius, 8px/12px padding, inherited body type.
- **Focus:** border shifts to Signal Orange (no glow).

### Section Badge (eyebrow)
- Pill with an icon and an uppercase label: Orange Tint fill, 1.5px Signal Orange border, full radius, 8px/24px padding. Icon 24px in Signal Orange; label Hubot Sans 700 / 14px, tracking 0.08em, uppercase, Signal Orange. Anchors the top of most sections.

### Section Rule (signature)
- A numbered badge seated on a full-width 1px hairline, with 5px square selection handles bookending it. Tells the reader where they are on a long page. The accent variant (orange) is reserved for exactly one section at a time (current work); handles and line ride on CSS custom properties so dark bands can re-tone them.

### Prompt display
How Ryan's own prompts appear anywhere the site or a prototype shows the conversation behind the work (prompt timelines, process notes, "what I asked for" moments). Use it every time a prompt is quoted; don't fall back to an indented blockquote.
- **Anatomy:** a 44px Ink circle avatar with "RD" (Hubot Sans 800, white), then a bubble: Cool Paper (#f4f6f7) fill, 16px radius, 14px/18px padding, no border. Inside, a header line with "Ryan" (Inter 600, 16px, Ink) and the time or message id in Menlo 13px Graphite, then the prompt in Inter 400, 17px, line-height 1.55, Ink.
- **What changed:** directly under the bubble, a Menlo 12.5px uppercase label with 0.1em tracking in Graphite ("What changed"), then the outcome as body copy in Slate. The label is the only device; no bold lead-in.
- **Quote rules:** the prompt is copied exactly as typed, typos kept; trims use an ellipsis. The bubble is a `<blockquote>`; the avatar is `aria-hidden`.
- **In a note:** `Prompt` (`components/notes/Prompt.tsx`). Prompts sent in a row stack under one avatar and one name. The next line or picture is the outcome, so the "What changed" label is left off.
- **Compact:** in narrow cards and side panels the avatar drops to 32px and the prompt to 15px. Below 520px wide every prompt uses the compact size.
- **Why:** it reads as a conversation, so the reader can tell Ryan's words from the narration at a glance, and the outcome label keeps the decision separate from the ask.

### Takes and the painted drawing
Two figures for showing how a drawing got made. Both are in the skill tree note.
- **Takes** (`components/notes/Takes.tsx`): passes at one part of a drawing in one row, in the order they were made. Each has a label (Inter 600, 14px, Ink) and what Ryan said about it, quoted as typed. On a phone they pair up, and an odd last one, the keeper, gets the full width. Use it when the difference between versions is the point; use `NoteFigure` for a single picture.
- **HandStudy** pairs the original recording with the Level 16 drawing. Both use the same frame at 30 fps. The reader starts playback, switches to half speed or inspects Hold, Release and Settle with the buttons and range.
- **RyanLevels** (`components/notes/RyanLevels.tsx`): the skill tree's live drawing, painted on one side of a Signal Orange line and bare paths on the other. A native range input covers the stage, so the keyboard works. It loads as the reader gets near and moves only while on screen; reduced motion holds it still.
- **One set of paints:** cartoon Ryan's colors live in `_ryan-paint.scss`. The tree and the note both take them from there.

### Navigation
- **One header** (`SiteNav`, 27 December 2026): the wordmark, four links (About, Work, Notes, Résumé) and "Email me". The phone menu lists all six pages. The page you are on has the 7px orange square beside its name. No page draws its own header.
- **One name per page.** `src/data/pages.ts` holds each page's name and address. Links, labels, tabs and headings read it: "Playground", never "My prototyping playground".
- **One name line.** `RoleLine` prints `ROLE_LINE` from `src/data/site.ts` over every page's title; the résumé and About carry the longer `HEADLINE`.
- **One way on.** `NextRow` is the last row before the footer: Home, About, Skill tree, Playground, Notes, Work, and round again.
- **Results come before the work.** Three under the home intro (`PROOF`), three under a study's summary. A locked card shows the numbers that are already public, and its password prompt points to the résumé.

### Motion
- Purposeful and reduced-motion-safe. The vocabulary: a highlight-sweep that "selects" then bolds key phrases, masked reveal-ins, the one-time card reveal, a hero typing/selection intro, and hand-drawn underline draws. Motion marks state or reveals once; it does not loop for attention.
- **Ease out:** `--ease-out` / `$ease-out` is `cubic-bezier(0.2, 0.8, 0, 1)`, Derek Briggs's soft close. It leaves at once and lands long, so it is the curve for anything entering or moving into place: the project drawer, the about-desk fly-out, the skill tree sheet, reveals, the lightbox. Local curve names (`$fp-ease`, `--case-study-ease-out` and the rest) point at it rather than copying it. Hovers and colour changes stay on the `--transition-*` ease-in-out; springs, line draws, the hero intro and the iOS mock's sheet keep their own curves.
- **The desk (documented exception to "reveals once"):** On my desk replays a short sequence each time an exhibit is chosen, because the switch is a state change. Both pieces stay flat in the overhead view. Each slides into place with a small turn over 400ms using the shared ease-out, without bounce or perspective. A soft cast shadow closes as the paper lands. Tape presses across from one end at 280ms. The pencil writes the question and draws the sketch (strokes 36ms apart, ease-in-out), the orange stroke last. At 1,100ms the live prototype slides onto the corner. After its tape lands, the "Open the full prototype" tag slides out from underneath (220ms), its arrow settling last at 1,860ms. Nothing crosses the exhibit list, beside the desk or under it, or meets the screen's edge; the cut-out waits for its prototype to load (up to 600ms more; slower than that, pencil hatching holds its place until it fades in; if it doesn’t load, the hatching stays while the frame tries again after 1.5, 4 and 10 seconds, and whenever the reader comes back online or to the tab), and a click on the sheet skips to the end, or plays it again at rest. The cut-out is a tease and a link; the full prototype opens on its own page. Beats are the `--desk-*` times on `.deskStage`. Reduced motion shows the resting desk.

## Do's and Don'ts

### Do:
- **Do** set headings in Hubot Sans (Title Case, negative tracking) over Inter body, and hold reading columns near 900px.
- **Do** keep surfaces flat and let hairline borders and paper/cool-paper grounds carry structure. Reach for a shadow only as a state response (Shadow SM on hover).
- **Do** treat Signal Orange as the single accent for both emphasis and state, and make each orange mean something.
- **Do** reserve Caveat for hand-drawn craft marks and Menlo for system markers and code.
- **Do** reuse the selection-frame vernacular (square handles, corner frames, the comet) when an element should read as an actionable object, or as the primary object among peers.
- **Do** respect reduced-motion and keep visible keyboard focus on every interactive element.

### Don't:
- **Don't** introduce a second accent hue, or let a screen become orange-heavy. One voice.
- **Don't** add ambient shadows, floating cards, or glassmorphism. Nothing lifts at rest.
- **Don't** use purple-to-blue SaaS gradients, icons inside decorative circles, pill-shaped everything, or ambient animated blobs (per ryan-design-taste).
- **Don't** add motion that exists only to be noticed; if it does not mark state or reveal once, cut it.
- **Don't** replace this visual world. All work extends the existing system and connects to its tokens/components (ryan-design-taste + design-system-governance are binding). A new surface preserves this language rather than inventing another.

### Talent Atlas v2 — retired (November 8, 2026)

The Atlas's scoped territory exception (muted blue, orange and sage, September 14) is retired with the Atlas. `/talent-tree/` went back to the three-lane skill tree on the v7 tree (with the version history also available), and the `--talent-design-*`, `--talent-technical-*` and `--talent-code-*` families are gone from `_tokens.scss` and `/design-system/`. The no-categorical-palette rule applies to the skill tree again. The build-your-own path went with it (also 8 November): `/talent-tree/build/` and every older share link now land on Ryan's tree, which is read only. `references/core-ui-elements/patterns/talent-atlas.md` is history, not a spec.

### Homepage spacing study — September 2026

`--copy-max-width: 900px` is the standard maximum for copy blocks. The existing Sass `$container-text-width` alias resolves to this CSS token, so About, case-study prose, page introductions, and `.copy-block` share one adjustable ceiling. Notes and case studies use the wider reading layout (Layout, above). Cards, sidebars, and split layouts remain constrained by their parent columns.

The homepage hero is a deliberate narrower composition: 540px copy, a 64px column gap, and a 518px visual at the full desktop container width. Its eyebrow uses 0.08em tracking with a 6px gap to the headline; the headline uses 52px / 58px, weight 800, and −0.04em tracking. The heading scales from 44px to 52px between the tablet breakpoint and the full desktop container. Heading-to-body, body-to-location, and location-to-actions gaps are 12px. Paragraphs are separated by 16px. The existing responsive portrait order, animation, and heading height reservation remain in use.

The hero closes on 96px (`6xl`) before the case-study binder on desktop, so the binder starts as its own band rather than as the hero's last row (October 2026). 5xl (80px) and 6xl (96px) continue the scale's 16px steps above 3xl; they are for gaps between major bands, never for spacing inside components, and 6xl is the token form of the 96px section rhythm (`$section-pad-y`). Phones keep 48px (`3xl`).
