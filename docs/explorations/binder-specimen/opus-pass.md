# Opus pass: access control and the integration route

19 October 2026. Opus's half of the binder sequence (Astra → Fable → Opus), on branch `claude/binder-opus-access-3f9914`, with Fable's twelve-card specimen (`cf910e2`) merged in. The brief is `binder-fidelity-exploration.md`, experiments 1-parallel and 4.

What is here:

- this plan;
- `access-trace.mjs`, the access acceptance test, runnable against a local build or the live host;
- `integration-check.mjs`, experiment 4's sequence run against the real prerendered site;
- a spike behind `REACT_APP_BINDER=on`: `src/components/binder/`, `src/styles/components/_binder.scss`, and a small switch in `CaseStudyPlayground.tsx`. The flag is `off` in `.env`, so a default build contains none of it.

## In short

1. **The site cannot withhold anything it ships, and today it ships everything.** Production isn't GitHub Pages. It's an nginx host behind Varnish that CI rsyncs `build/` to. But the GitHub repository is public, so every "protected" file and every line of study copy is published there whatever the host does. On the built site, all 68 protected media paths answer a direct request. A fresh profile receives 11 of them on the homepage. The JS carries the unlocked-only copy of all seven professional studies, and the source maps carry the source itself. One hand-set storage key unlocks every surface. The courtesy gate does what its own comment says.
2. **Recommendation: build the binder on a public-cover-only model.** A card, front or back, carries only what the locked study already publishes. Its front is a file cleared for public delivery or the study's own drawn plate. That adds nothing to withhold, needs no server, and leaves the existing unlock exactly as it is. Real withholding of confidential backs is possible, but it's a separate decision with a real cost (below), and it starts by taking the material out of the public repo.
3. **The integration route works in the real app.** The spike puts Fable's materials into the Cards view at six, four and three per page. The prerendered page hydrates at every width and for unlocked visitors. Following your direction, a card never comes forward: hover or keyboard focus raises it 15% out of its sleeve, a click on that raised strip turns it over, and a click anywhere else opens the study in the reading panel. Each card takes a type colour, the way a trading card does, and prints its year of design where your reference prints HP. List and Grid belong to Author mode. Evidence is under "Test state".
4. **Ryan's calls:** whether the binder becomes the public work section at all, which professional heroes (if any) may go on a public front, what professional backs carry, how the collection is navigated, and whether confidential evidence belongs on the site.

## 1. Access control

### What the environment is

The brief assumed a static site on gh-pages. That's not where the site lives.

- `www.rdeboerdesigns.com` resolves through `rdeboerdesigns.com` to `3.233.250.195`, the host behind this repo's `production` remote.
- `.github/workflows/deploy.yml` builds on every push to `main`, verifies the prerender, rsyncs `build/` over SSH with `--delete`, and purges Varnish. The `gh-pages` branch (last updated 26 September) and the `deploy` npm script are leftovers.
- Live headers: `server: nginx`. HTML carries `x-cache` HIT or MISS, so a cache sits in front. Static files come straight from nginx with `cache-control: public, max-age=31536000`. Unknown paths get nginx's own 404, so there's no SPA fallback.
- The deploy user has no administrator access and can't read the virtual-host config (the `Inspect portfolio hosting` run of 11 October). Whether the plan runs server code, or lets a path skip the cache, is a question for the hosting panel. This branch can't answer it.

One fact outranks all of those: **the GitHub repository is public.** The 191 tracked files under `public/images/work/` and 31 under `public/assets/portfolio-safe/`, `src/data/projects.ts` with every study's full copy, and the deploy workflow are all published there. One consequence is worth fixing on its own: the comment above `REACT_APP_PROJECT_PASSWORD_HASH` in `deploy.yml` spells out the private password in plain text. This document doesn’t repeat it. PR #6 (not yet merged) retires it: the shareable password becomes the only one, with its hash in a repo secret.

### The trace

`access-trace.mjs` serves a production build and classifies media the way the app does. A professional study's media is protected unless the field is an explicit public one (`publicSrc`, `publicPreview`, a `featuredVideoPublic` loop and its poster). The script then:

- loads the site in fresh profiles, scrolling and paging like a reader;
- inspects the shipped files;
- requests every protected path directly;
- tries the three gate cases the track names.

`--origin https://… --direct-only` runs only the request half against a live host, with no browser and nothing typed anywhere. `--expect-withheld` turns it into the acceptance test.

| Check | Local build of `main` | Live host |
|---|---|---|
| Protected media paths, by the app's own rules | 68 (59 public) | 68 |
| Fresh profile, `/`, read to the end | 11 protected files received | not run against production |
| Fresh profile, a professional study | 10 | not run |
| Fresh profile, `/dive/` | 11 | not run |
| Protected paths named in the shipped HTML | 6 | 6 |
| Protected paths named in the shipped JS | 30; the rest derive at runtime from names that are in it (posters, overview crops) | 30 |
| Unlocked-only study copy in the shipped JS | 7 of 7 professional studies | 7 of 7 |
| Source maps served | 12 of 12, original TypeScript with comments | 12 of 12 |
| Direct request, no cookies, no storage | 68 of 68 answer 200 | 68 of 68 answer 200 |
| Cancel at the prompt | lock lines stay; 10 protected files were already received | not run |
| Wrong password | rejected; nothing had been held back | not run |
| `localStorage['rd-unlocked'] = 'true'`, no password | every lock line and the study's locked panel gone; 11 protected files | not run |

`--expect-withheld` fails on every condition it checks. That's the expected answer for a courtesy gate, and `src/utils/unlock.ts:9` says so in as many words.

The binder spike changes the browser rows and nothing else. Built in, a fresh profile receives none of the 68 protected files on any of the three routes, and the shipped HTML names none, because a front never mounts media behind a plate. The bundle, the source maps and the direct requests stay as they are. Only option B or C below can change those. One correction to the brief: unlock is remembered per device in `localStorage`, and the prompt itself says "this device stays unlocked". `PRODUCT.md`'s "for the browser session" is out of date.

### What real withholding would need

All three of these, or it isn't withholding.

1. **A private source.** The confidential material never enters this repo, the bundle, the prerendered HTML or a source map. Anything already pushed stays exposed to whoever has a copy: history can be rewritten, but not un-cloned.
2. **A server-side check on every protected request.** That covers the back's copy, each original file and every derived size. The credential is something the browser can't forge (an HttpOnly signed session, or short-lived signed URLs), and password attempts are rate-limited.
3. **Caches that can't leak it.** Protected responses are `private, no-store`, excluded from Varnish, and never on the long-lived public static path.

| Option | Withholds | Cost | Unknowns |
|---|---|---|---|
| **A. Public cover only** (recommended for the binder) | Nothing new needs withholding: cards carry only locked-public fields, and fronts are cleared files or plates | Low. The spike is this | The binder can never show confidential backs |
| B. Same host, server gate. Files outside the web root, a small endpoint checks a session, Varnish skips the path | Yes, if all three hold | Moderate: server code, a secret, rate limiting, cache config, a second deploy target for private files | Whether the plan runs server code or allows cache exclusions. The deploy user can't see or change either |
| C. A separate authenticated origin. Private object storage behind a function that checks the password and issues signed URLs | Yes, if all three hold | Moderate to high: a new dependency, CORS, URL expiry, and the back fetched at inspect time | Which vendor. Ryan already runs Supabase for PlayDraft |
| D. Courtesy gate on the binder (today's model, extended) | No | None | The locked UI would promise protection the files don't have |

**Recommendation: A, now.** B or C should follow only a separate decision that confidential evidence belongs on the site at all, and that work begins with point 1. C is portable across hosts; B is cheaper if the host turns out to allow it. Either one passes or fails on the same test: `access-trace.mjs --expect-withheld` plus the trace's three gate cases.

The spike already shapes the card for that future. The back is built on demand when a card is turned, never in the first render. A server model would fetch it at that moment with the session cookie, and nothing else on the card would change.

### Which heroes may go on a public front (Ryan's decision)

All twelve chosen previews are AI-generated, and their own manifest marks each one "Private review draft. Generated output is not approved for public use". On a static host a file has no "after unlock": if it ships, it's public. So for each professional study the question is what the public front shows.

| Study | What the chosen hero shows (`web/`) | Manifest alt names the employer | Public front today |
|---|---|---|---|
| WheelRack | System sheets, red cars, a "WheelRack brand" type sample. No Tire Rack mark | No | Drawn plate |
| AEM Component System | A Suspension banner and an "Our beginning" teaser whose copy names Tire Rack and its South Bend headquarters. The `artwork/` PNG is a different composition, rewritten at 18:18 after the export (Fable's README calls it the older stress-test one) | Yes | Drawn plate |
| Tire Category Redesign | The Tire Rack logo on the phone header | No | Drawn plate |
| Tools that scale design | "Tire Rack Hero Crop Simulator" as its title | Yes | Drawn plate |
| Figma template & governance | "From Tire Rack", "Published to Tire Rack", and plugin names that carry it | Yes | Its explicitly public cover-loop poster |
| AEM landing pages | The Tire Rack logo twice; BFGoodrich, Pirelli and Michelin product names | No | Drawn plate |
| Seasonal content | The Tire Rack logo on both phones; the AEM authoring UI | No | Drawn plate |

Six of the seven identify the employer, and the locked state otherwise withholds that name. For each study the options are:

- clear the file as it is, which puts the employer on a locked front against the anonymization rule;
- commission an anonymized variant and clear that;
- keep the plate for every visitor and ship no hero;
- ship it behind the courtesy gate. That's the same exposure as clearing it while the UI implies otherwise, so it isn't recommended.

The five self-built heroes need clearing too, and the package's own fidelity note asks for a check against the original screens first.

The `artwork/` files you pointed to on 19 October tell the same story: AEM's newest (`v2`, 20:52) is another composition, with the Tire Rack logo and tagline on the page it shows.

**Reviewing them in place.** `REACT_APP_BINDER=on REACT_APP_BINDER_HEROES=review npm start`, or the `binder-review` launch entry on port 3002, puts each study's newest `artwork/<slug>-preview-v<n>.png` on its card. `src/setupProxy.js` serves them straight from the design folder: this checkout's, the main checkout's when this is a worktree, or `BINDER_HERO_DIR`. Create React App runs that file in the dev server only. Nothing is copied into `public/`, `.env` pins the flag to `off` so no build names a review file, and the alt text names the card, never the employer. It is a way to judge the heroes on the card, not a way to ship them: a cleared hero still goes through `CARD_HEROES`.

### The content model

```ts
interface CardHero {
  src: string;                          // under public/; public from the moment it is there
  alt: string;                          // written to the locked-state rule: no employer name
  cleared: { by: string; on: string };  // the publication decision, recorded
}
// On Project, once a hero is cleared: cardHero?: CardHero
```

`cardArtFor()` in `src/components/binder/binderCards.ts` resolves a front in this order:

1. a cleared hero;
2. for a professional study, its explicitly public cover footage, else its drawn plate (all seven have one);
3. for a self-built study, its existing homepage still.

The spike keeps the field as an empty `CARD_HEROES` map beside the card model, so `projects.ts` is unchanged. An entry there is Ryan's decision, recorded. A test guards its shape: an alt free of the employer's name, and a dated clearance. Moving the field onto `Project` takes one line once a hero is cleared.

Every other field on a card follows the same rule, set out at the top of `binderCards.ts`. A professional card shows only what the locked study renders: title, role, tools, timeline, year, metrics, takeaways and the card hook, all through the client-name redaction the study page uses. That redaction moved into `src/utils/disclosure.ts` so the two can't drift, with no change in behaviour. Tests check that no professional card names the employer, and that none carries overview or decision copy.

## 2. The integration route

### Where it sits

`CaseStudyPlayground.tsx` keeps its intro, its filters and its List and Grid. With `REACT_APP_BINDER=on`:

- the Cards view renders `BinderCollection` instead of the carousel;
- the view becomes `BinderCollection && !authoring ? 'cards' : nav.view`. It's derived, not stored, so a List an author left selected never survives the switch to Publisher, and is still there when they switch back to Author;
- the view toggle renders only in Author mode;
- the carousel's arrows give way to the binder's own pager under the spread.

Without the flag the section is today's. `.env` pins the flag to `off`, which makes the condition a build-time constant: webpack never follows the `require`, and neither the module nor its stylesheet is in the bundle. Without that line it would be, because CRA reads an undefined `REACT_APP_` value at runtime.

CI needs no change. Each binder card is its study's link in the carousel's form, `a[href="/work/<slug>"]`, the element `verify-dive.cjs` already clicks. `ProjectLink` adds the `/dive` basename, and the panel interceptor adds the trailing slash, exactly as they do for the carousel.

### Paging: one list, three windows

Every visible study is a pocket in one ordered list, followed by enough empty sleeves to top up the last page at any size. A page is a window onto that list: six pockets on desktop (1024px and up, the 3 × 2 spread), four on a tablet, three stacked on a phone. Those are Fable's sizes and breakpoints. The only paging state is the first pocket on screen, and it's settled rather than recomputed: clamp it to the cards, then snap it to the page that holds it.

- **A resize keeps the reader on the same cards.** From the phone's last page (cards 10 to 12), widening lands on the spread with cards 7 to 12, and a tablet lands on 9 to 12.
- **A filter starts at page one** and never strands a page. AEM's four studies sit in a whole spread with two empty sleeves.
- **Every card is reachable** in every layout at every collection size from 0 to 14 (`binderPages.test.ts`).

The card number is the WORK_ORDER position, as in Fable's specimen, so PlayDraft is 02 under every filter. Whether a filtered binder should renumber belongs to the navigation decision.

### A first render nobody can change

The prerender serializes a live, reduced-motion browser 1280 pixels wide. Any first client render that differs from it gets thrown away (#418). So:

- **The markup is the same at every width.** CSS decides how many pockets a page shows. Before the layout is measured, and in the static file, the page is the spread's first six. A CSS guard shows a tablet the first four of those and a phone the first three, so nothing moves when the measured page arrives. The pager's count is the only text that depends on the viewport, and it changes after mount, the rule the carousel already follows.
- **Stored unlock never reaches the first render.** Cards carry the locked-public form for every visitor. The professional lock badge follows the carousel's `!mounted || lockedReady` gate.
- **Motion preference lives in CSS only.** Reduced motion removes every transition, so a card rises and turns at once.
- **The prerender mounts but never measures** (`__PORTFOLIO_PRERENDER__`), so the static file keeps the spread's first page. Each card is the same real link to its study before and after mount: crawlable, and usable with no script.
- **Both faces are in the markup, the back face down.** Crawlers read it, and screen readers meet it once the card is turned, as everyone else does (`aria-hidden` until then). It holds only locked-public copy. Its capture image, where a self-built study has one, loads on the first hover or focus, not with the page. Which cards are turned is client state, so the static file never holds one.
- **Type scales by container query** instead of the specimen's measured `--cw`. On the card, `(100cqw + 20px)` is the specimen's pocket width, so the numbers are Fable's and nothing waits on a ResizeObserver.

### Up on hover, over on the strip, the study on click

Your direction, 19 October, second pass: a card rises a little out of its slot on hover, a click on the part that sticks out turns it over, and its back carries the stats with a link to see the work. Asked to settle two readings, you chose: every back shows its stats, but only once a click has turned the card; and a click anywhere else on the card still opens the study.

- **Hover, or keyboard focus on either of the card's controls,** raises it 15% of its height out of its own sleeve, about 63px on desktop. That's one variable, `--binder-lift`. It never travels sideways or grows: the sleeve stays put, the rest stays under the plastic, the neighbours stay seated. An 80ms hover intent stops a pointer crossing the page from setting every card moving. The pocket is the hover target, so a card rising from under the pointer doesn't fall straight back.
- **The raised strip turns the card.** It's a button over the top 15% of the card, "Turn over: <title>", with `aria-pressed`. On it the card leans 9° (`--binder-peek`), the hint that it turns; a click, Enter or Space turns it in place. A turned card stays turned: it drops back into its sleeve face down, showing its back through the plastic, and paging away and back keeps it so. The strip turns it face up again.
- **The rest of the card, either face, is the study link,** the same element as the carousel's card, now named "See the work: <title>". It opens the reading panel through `usePanelNavigation`, raises the existing password prompt for a locked study, and goes to a full page under `/dive`. The back's "See the work" pill is that link showing through, so there is no second link (nested links are invalid). The panel's focus return, the prompt's, and Back and Forward all behave as they do today.
- **Keyboard:** Tab reaches a card's link, then its strip. Focus on either raises the card, and focus on the strip leans it. A card focused by script after a mouse click (the panel handing focus back) doesn't rise.
- **Touch:** a phone can't hover, so nothing raises a card. A tap on its top 15% turns it where it sits; a tap anywhere else opens the study. Nothing yet tells a phone reader that the top turns (Decisions, 7).

Two models came before this one in this pass, and both are gone: the specimen's pull forward into a top-layer `<dialog>`, and a hover that brought the card 38% out and turned it. What the first taught still holds if a card in hand ever returns:
- a 3D layer magnified with `scale()` keeps slot-size text, soft on desktop and jagged on a phone, so the card should be laid out at its resting size;
- the password prompt is a plain div and can't open above a modal dialog.

### Type colour and the year of design

Also your direction, 19 October: cards in various colours like Pokémon cards, the reference image as the end goal, and HP replaced by the year of design.

- **Each study has a type** (`CARD_TYPES` in `binderCards.ts`). The six cards your reference shows keep its colours: WheelRack and AEM Component System steel, PlayDraft water, Tire Category Redesign fire, LoopStack psychic, Bolus Binder grass. The other six take a type each, where possible one their work suggests: Tools that scale design electric, Figma template & governance fairy, AEM landing pages fighting, Seasonal content ice, Overscroll Tactics dark, Heatherwood ground. Fable and Astra tune the values.
- **How it colours a card.** `--type` on each card washes the face (mixed in oklab, so every hue lands at a like lightness), fills the badge, which carries the type's glyph, and tints the stat glyphs and the card's edge. On the back it lights the labels and the See the work pill, with a faint glow behind the title. Steel keeps Fable's silver, as in the reference. A browser without `color-mix` keeps Fable's silver card and gold back.
- **Dark reads dark**, the way a darkness card does: light ink on charcoal, with the stat rows as darker wells. A dark face needs more than lighter ink, because the sleeve's plastic, the row frost and the sheen all lift it toward grey.
- **Contrast was measured, not assumed.** Every front and back was sampled from rendered pixels. The specimen's secondary ink (`#62676f`) fell to 3.4:1 on the washed faces (4.3:1 even on plain silver), so it is now `#474b52`; the back's muted inks are lighter for the same reason. The lowest front reading is 4.75:1, the dark card's small type under the sheen's light streak.
- **The year of design** sits where the reference prints HP, beside the badge: the first year the study names, with "Designed in" for screen readers. The badge is decoration, so the discipline it used to carry is now text in the footer, which is a dark band as in the reference: discipline on the left, the locked study's own eyebrow on the right.
- **Titles make room.** Long titles are a step smaller than the specimen's, and a long title alone on two lines has a size of its own (`wn`). The integration check holds every title whole, with no ellipsis and no third line, at every width.

### What the spike changed from the specimen, and why

| Specimen | Spike | Why | Owner if it should change |
|---|---|---|---|
| Click or Enter pulls the card out, forward and over; a toolbar turns and returns it | Hover or focus raises it 15%; a click on the raised strip turns it, and it stays turned; a click elsewhere opens the study | Your direction, 19 October | Ryan |
| A pale silver card, gold accents on the back | A type colour per card; the back's accents follow it | Your direction and reference, 19 October | Ryan; Fable and Astra tune |
| A discipline badge in the corner; year and kind in the footer | Year of design and a type badge in the corner; discipline and kind on a dark footer band | The reference's HP corner and footer | Ryan |
| Secondary ink `#62676f`; muted back inks | `#474b52`; lighter back inks | Measured contrast under the washes, sleeve and sheen | Fable |
| `--cw` set by a ResizeObserver | `cqw` on the card | Nothing measured before mount | none: identical numbers |
| Study link inside the `role=button` card | The whole card is the study link; the back has no link of its own | Nested interactive content; a button's children aren't announced | none |
| Idle light drift, a perpetual rAF loop | Light follows the pointer only | DESIGN.md: motion "does not loop for attention". It also repaints six foil and sleeve stacks every frame on the homepage | Astra and Ryan |
| Locked cards: no back, a password stand-in | A public back from locked-public fields; a click raises the real prompt | Option A gives the turn something to show on 7 of 12 cards without exposing anything | Ryan |
| Back captures (`BACK_SHOTS`) | Four of Fable's five; PlayDraft's back is text-only | Its chosen capture is untracked in the main checkout, so no build could ship it. It joins once that file is committed | Ryan, to commit it |
| Hero art | Plates and existing public stills; the `artwork/` heroes in local review only | No hero is cleared | Ryan |

### Decisions that are Ryan's

1. **Whether the binder becomes the public work section.** `DESIGN.md` and `PRODUCT.md` make "don't replace this visual world" binding, and the binder is a second material world scoped to the section. That's an exception to grant or refuse, not a styling detail.
2. **Public covers** for each professional study (the table above), and clearance of the five self-built heroes.
3. **What a professional back carries:** the public summary (the spike), nothing (the specimen), or more behind real access control (option B or C).
4. **Collection navigation.** Today: a pager under the spread, card numbers fixed across filters, no swipe, filters as chips above. Each is a placeholder a decision can replace.
5. **Author-only List and Grid**, as built behind the flag.
6. **Whether confidential evidence belongs on the site**, and if it does, which access option.
7. **A cue for the strip.** On a pointer, only the lean says the top turns the card; on a phone nothing does. A small turn mark on the strip, or cards resting a few pixels proud on touch, are the obvious candidates.
8. **The type colours.** They bend the site's single-accent rule inside the binder. The six beyond your reference are my picks, and PlayDraft's badge is a water drop where the reference draws a lightning bolt, so that each type keeps one glyph.

### Risks, with owners

| # | Risk | Evidence | Owner | Next step |
|---|---|---|---|---|
| 1 | The private password is written in plain text in a public workflow file | `deploy.yml`, the comment above the hash | Ryan | Done in PR #6, not yet merged: the old password is retired, and the shareable one is now the only password, its hash in the `PROJECT_PASSWORD_HASH` secret and nowhere in the source |
| 2 | Source maps ship the original source, comments included | 12 of 12 served live | Opus | Done in PR #6 (`GENERATE_SOURCEMAP=false`), not yet merged |
| 3 | Protected media are public URLs with a one-year public cache | Live headers, the trace | Ryan | Matters only if B or C is chosen; then remove the files, don't cover them |
| 4 | This branch's history holds `reference.jpg` and the first pass's PlayDraft stills | Fable's first commit, `069e974` | Ryan | Squash or drop that commit before any push |
| 5 | A 3 × 2 spread is taller than a 1440 × 900 window | Pockets measure 323 × 440px; the spread is 952px tall in a 900px window | Fable and Astra | Cap the pocket width, or accept scrolling within a page |
| 6 | Card type is small at slot size, the back's most of all | `cw(.025)` to `cw(.028)` is 8 to 9px on a 323px pocket | Fable and Astra | Legibility check at actual size and zoom (the track's criterion 7) |
| 7 | A first-row card rises over the filter row above the binder | 15% of its height, about 63px | Fable and Astra | Room above the spread, or accept it |
| 8 | Manifest alt text names the employer on four heroes | `manifest.json` | Astra and Ryan | Rewrite to the locked-state rule before any hero is cleared |
| 9 | `artwork/` and `web/` disagree for AEM and Seasonal | Fable's README; the AEM PNG changed again at 20:52 | Ryan | You named `artwork/` on 19 October, and review mode reads it. Clear from the exact file reviewed |
| 10 | A committed `.env` is new to the repo | `.env` | Ryan | Accept it, or move the default into the build script |
| 11 | `content.test.ts` already fails on `main`: one note's dek is 191 characters against a 160 limit | `simplifying-playdraft-without-losing-the-game` | Ryan | Shorten the dek |
| 12 | The strip is hard to find | Only the lean marks it on a pointer; nothing on touch | Fable, Astra and Ryan | Decisions, 7 |
| 13 | Review mode reaching a deployed build | `REACT_APP_BINDER_HEROES=review` names `/__review/` files that exist only in the dev server | Opus | `.env` pins it `off` and `deploy.yml` never sets it; a review build would show broken images, not private ones |

### Not done here

No hero is cleared, so no build ships one; the review mode shows them in the dev server only. No swipe, no deep link to a single card, and none of the specimen's bench controls or paused poses. With the flag off, nothing changes in the unlock, the carousel or the study pages. The one shared edit is the client-name redaction moving into a module of its own, with no change in behaviour. Production integration and publication remain later gates.

## Running it

```bash
REACT_APP_BINDER=on npm start                  # the spike in dev
REACT_APP_BINDER=on REACT_APP_BINDER_HEROES=review npm start   # with the artwork/ heroes, dev only (or the binder-review launch entry)
REACT_APP_BINDER=on npm run build              # prerendered, as production would be
node scripts/verify-hydration.cjs && node scripts/verify-dive.cjs
python3 -m http.server 3200 --bind 127.0.0.1 --directory build   # or the build-static launch entry
node docs/explorations/binder-specimen/integration-check.mjs
node docs/explorations/binder-specimen/access-trace.mjs --expect-withheld
```

## Test state

From the final runs on this branch, 19 October, on the committed code.

- **`npm test`: 221 of 222 pass, in 25 suites.** The one failure is already on `main`: `src/data/content.test.ts` finds a note dek of 191 characters against its 160 limit (risk 11). Nothing under `src/data` changed here. The binder adds 31 tests in 4 suites:
  - every card reachable at every size;
  - the first render byte-identical for locked, unlocked, phone and reduced-motion visitors, every back face down;
  - the strip turning a card over and back without navigating, its back reaching screen readers only once turned, and a turned card surviving a page turn;
  - the rest of the card as the study link, raising the existing prompt for a locked study;
  - a type colour for every card, the reference's six as it draws them, and the year of design;
  - review heroes only with the review flag, their alt free of the employer's name;
  - Publisher and Author views.
- **Flag-on build** (`REACT_APP_BINDER=on npm run build`): 85 routes prerendered.
  - `verify-hydration.cjs` passes for all four visitor kinds (desktop, desktop with reduced motion, phone, returning and unlocked) on all 85 routes, with no page errors and no mismatched markup. The script's note about 83 lazy routes redrawing through their Suspense fallback is its documented, pre-existing exemption.
  - `verify-dive.cjs`, unchanged from `main`, passes at 1440 and 390px, plus the 44 static review files.
- **`integration-check.mjs`: 55 of 55.** It covers:
  - hover raising a card 15% with its neighbours seated; the lean on the strip; a click turning it in place; leaving with it turned; turning it back;
  - a click elsewhere opening the study in the reading panel, from either face, then Back with focus on the card it came from, on the page it was on, the card still turned;
  - a locked study's prompt, cancelled, with focus on that card;
  - keyboard (link, then strip; Enter and Space turn; Enter opens), touch (a tap on the strip turns, a tap elsewhere opens), reduced motion (rises and turns at once);
  - phone, tablet and desktop resizes with every card reachable and every title whole; 320px reflow;
  - a self-built back's capture loading on hover, a professional back with none;
  - `/dive` links staying under `/dive`; Author List and Grid, and Publisher without them.

  Stills go to `opus-captures/`. Pockets measure 323 × 440px at 1440 × 900.
- **Contrast, from rendered pixels** on all 12 fronts and backs with the review heroes: every front sample 4.75:1 or better; every back sample 4.5:1 or better at the tenth percentile but one, a ring that touches the stat value beside it (its median is 7.3:1).
- **`access-trace.mjs` on the flag-on build.**
  - A fresh profile receives 0 protected media on `/`, on a professional study and on `/dive/` (the carousel's numbers were 11, 10 and 11). The shipped HTML names none (it named 6). The homepage loads 6 files instead of 43.
  - What only a private source can change hasn't changed: the JS names 30 protected paths and carries unlocked-only copy for all seven professional studies, all 12 source maps are served (PR #6 stops that), and all 68 protected paths answer a direct request. `--expect-withheld` still fails on exactly those.
- **Default build:** no binder or review code in `build/static`: no binder module in the JS, the CSS or the source maps, whose only mention is `CaseStudyPlayground.tsx`'s own guarded `require`, as source text. The carousel is on `/`, `verify-hydration.cjs` passes 4 × 85, and `verify-dive.cjs` passes. Merging this branch with the flags off leaves today's site as it is.

What the browser run caught that jsdom can't: at 1440 × 900 the spread is taller than the window, so a first-row card's strip can sit under the site's sticky header until the reader scrolls (the check points at a second-row card); and the contrast, which only rendered pixels show.
