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
3. **The integration route works in the real app.** The spike puts Fable's materials into the Cards view at six, four and three per page. The prerendered page hydrates at every width and for unlocked visitors. A card comes out into a top-layer dialog without ever touching the route interceptor, and List and Grid belong to Author mode. Evidence is under "Test state".
4. **Ryan's calls:** whether the binder becomes the public work section at all, which professional heroes (if any) may go on a public front, what professional backs carry, how the collection is navigated, and whether confidential evidence belongs on the site.

## 1. Access control

### What the environment is

The brief assumed a static site on gh-pages. That's not where the site lives.

- `www.rdeboerdesigns.com` resolves through `rdeboerdesigns.com` to `3.233.250.195`, the host behind this repo's `production` remote.
- `.github/workflows/deploy.yml` builds on every push to `main`, verifies the prerender, rsyncs `build/` over SSH with `--delete`, and purges Varnish. The `gh-pages` branch (last updated 26 September) and the `deploy` npm script are leftovers.
- Live headers: `server: nginx`. HTML carries `x-cache` HIT or MISS, so a cache sits in front. Static files come straight from nginx with `cache-control: public, max-age=31536000`. Unknown paths get nginx's own 404, so there's no SPA fallback.
- The deploy user has no administrator access and can't read the virtual-host config (the `Inspect portfolio hosting` run of 11 October). Whether the plan runs server code, or lets a path skip the cache, is a question for the hosting panel. This branch can't answer it.

One fact outranks all of those: **the GitHub repository is public.** The 191 tracked files under `public/images/work/` and 31 under `public/assets/portfolio-safe/`, `src/data/projects.ts` with every study's full copy, and the deploy workflow are all published there. One consequence is worth fixing on its own: the comment above `REACT_APP_PROJECT_PASSWORD_HASH` in `deploy.yml` spells out the private password in plain text. This document doesn't repeat it. Rotate it and move the hash to a secret.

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

CI needed one change to accept the binder at all. `scripts/verify-dive.cjs` opened PlayDraft by clicking `a[href="/work/playdraft"]`, which assumes each homepage card *is* its study link. In a binder build the card is a button after mount, and the link is on its back. The script now takes the binder's path when `.binder` is on the page: out, turn, Read the full study. It also asserts that link's `href` equals the carousel's, and its carousel path is unchanged. The binder's study link uses the carousel's form (`/work/<slug>`, no trailing slash): `ProjectLink` adds the `/dive` basename and the panel interceptor adds the slash, exactly as they do for the carousel.

### Paging: one list, three windows

Every visible study is a pocket in one ordered list, followed by enough empty sleeves to top up the last page at any size. A page is a window onto that list: six pockets on desktop (1024px and up, the 3 × 2 spread), four on a tablet, three stacked on a phone. Those are Fable's sizes and breakpoints. The only paging state is the first pocket on screen, and it's settled rather than recomputed: clamp it to the cards, then snap it to the page that holds it.

- **A resize keeps the reader on the same cards.** From the phone's last page (cards 10 to 12), widening lands on the spread with cards 7 to 12, and a tablet lands on 9 to 12.
- **A filter starts at page one** and never strands a page. AEM's four studies sit in a whole spread with two empty sleeves.
- **Every card is reachable** in every layout at every collection size from 0 to 14 (`binderPages.test.ts`).
- **A held card's page is always the one on screen**, whatever the window did while the card was out.

The card number is the WORK_ORDER position, as in Fable's specimen, so PlayDraft is 02 under every filter. Whether a filtered binder should renumber belongs to the navigation decision.

### A first render nobody can change

The prerender serializes a live, reduced-motion browser 1280 pixels wide. Any first client render that differs from it gets thrown away (#418). So:

- **The markup is the same at every width.** CSS decides how many pockets a page shows. Before the layout is measured, and in the static file, the page is the spread's first six. A CSS guard shows a tablet the first four of those and a phone the first three, so nothing moves when the measured page arrives. The pager's count is the only text that depends on the viewport, and it changes after mount, the rule the carousel already follows.
- **Stored unlock never reaches the first render.** Cards carry the locked-public form for every visitor. The professional lock badge follows the carousel's `!mounted || lockedReady` gate.
- **Motion preference lives in CSS only.** Reduced motion removes every transition. The JS waits read the preference at the moment of the gesture.
- **The prerender mounts but never measures** (`__PORTFOLIO_PRERENDER__`). So the static file keeps each card as a real link to its study: crawlable, and usable with no script. After mount, that control becomes the button that takes the card out.
- **Type scales by container query** instead of the specimen's measured `--cw`. On the card, `(100cqw + 20px)` is the specimen's pocket width, so the numbers are Fable's and nothing waits on a ResizeObserver.

### Inspect and turn without tripping the route interceptor

`usePanelNavigation` is a capture-phase click listener on `document`. It turns any internal `/work/` anchor into a panel navigation or a password prompt, and it runs before React's handlers, so a `preventDefault` in an `onClick` can't stop it. Two rules follow, and the spike keeps both.

1. **A pull is a `<button>`, never inside an anchor, and never around one.** The specimen's `role=button` card holds its "Read the full study" link inside it. A button's children are presentational to assistive technology, so that link isn't announced as a link at all, and the card's click handler has to step around it. In the spike the link sits outside any button, and no anchor wraps the card, so the interceptor has nothing to catch on a pull.
2. **The full study is one deliberate link, on the back.** Clicking it closes the inspect dialog synchronously and puts focus on the card's own control first. Then the interceptor's panel or prompt opens as it always does. The panel remembers that control and returns focus there on Back. The prompt, a plain div that can't sit above a modal dialog, opens once the dialog is already gone.

The card in hand is a copy in a native `<dialog>` opened with `showModal()`:

- It lifts behind its own plastic inside the pocket first, and the sleeve never moves. Then it hands over to the dialog copy exactly where it cleared the mouth, the point where the specimen measured its FLIP. From there it travels, scales and turns as the specimen does.
- The copy is laid out at its resting size, not scaled up to it. The specimen magnifies the seated card by transform, and Chromium rasterizes that 3D layer at slot size, so an enlarged back reads soft on desktop and jagged on a phone. Here `--binder-k` scales the copy's type and radii, and the inverse transform starts it over the lifted card. At rest it's drawn 1:1, and the phone back is sharp enough to read.
- In the top layer, no ancestor transform or stacking context can trap it. The page behind is inert and doesn't scroll, and focus goes to Turn over.
- Escape is the dialog's own `cancel`. The Author chrome's Escape already defers to `dialog[open]`.
- On the way back, the copy returns above its pocket, and the slot card takes over in the same synchronous commit (`flushSync`), so there's no frame in which the sleeve is empty.
- `T` turns the card only while the dialog has focus, never from the password field.

Under `/dive`, the interceptor is off and `ProjectLink` carries the basename, so the study link lands on `/dive/work/<slug>` as a full page. Assets keep their root paths. As the track says, noindex isn't access control.

### What the spike changed from the specimen, and why

| Specimen | Spike | Why | Owner if it should change |
|---|---|---|---|
| Free card lifted above a fixed scrim; the binder may not create a stacking context | The card lifts in its pocket, then a top-layer `<dialog>` copy travels | The app can't promise no ancestor stacking context | Opus |
| `--cw` set by a ResizeObserver | `cqw` on the card | Nothing measured before mount | none: identical numbers |
| The free card enlarged by `scale()` | The copy laid out at its resting size, the inverse transform for travel | A magnified 3D layer keeps slot-size text: soft at 1.9x, jagged on a phone | Fable, to adopt in the specimen if wanted |
| Study link inside the `role=button` card | Link outside any button; it closes the dialog first | A button's children are presentational, so the link wasn't announced; and the prompt and panel open outside the dialog | none |
| Global `T` and Escape listeners | Scoped to the dialog | The password field | none |
| Idle light drift, a perpetual rAF loop | Light follows the pointer only | DESIGN.md: motion "does not loop for attention". It also repaints six foil and sleeve stacks every frame on the homepage | Astra and Ryan |
| Locked cards: no back, a password stand-in | A public back from locked-public fields; the study link raises the real prompt | Option A gives the pull something to show on 7 of 12 cards without exposing anything | Ryan |
| Back captures (`BACK_SHOTS`) | Text-only backs | Not needed to prove the route | Fable, to port |
| Hero art | Plates and existing public stills | No hero is cleared | Ryan |

### Decisions that are Ryan's

1. **Whether the binder becomes the public work section.** `DESIGN.md` and `PRODUCT.md` make "don't replace this visual world" binding, and the binder is a second material world scoped to the section. That's an exception to grant or refuse, not a styling detail.
2. **Public covers** for each professional study (the table above), and clearance of the five self-built heroes.
3. **What a professional back carries:** the public summary (the spike), nothing (the specimen), or more behind real access control (option B or C).
4. **Collection navigation.** Today: a pager under the spread, card numbers fixed across filters, no swipe, filters as chips above. Each is a placeholder a decision can replace.
5. **Author-only List and Grid**, as built behind the flag.
6. **Whether confidential evidence belongs on the site**, and if it does, which access option.

### Risks, with owners

| # | Risk | Evidence | Owner | Next step |
|---|---|---|---|---|
| 1 | The private password is written in plain text in a public workflow file | `deploy.yml`, the comment above the hash | Ryan | Rotate it; move the hash to a secret |
| 2 | Source maps ship the original source, comments included | 12 of 12 served live | Ryan to decide, Opus to do | `GENERATE_SOURCEMAP=false` in the deploy build |
| 3 | Protected media are public URLs with a one-year public cache | Live headers, the trace | Ryan | Matters only if B or C is chosen; then remove the files, don't cover them |
| 4 | This branch's history holds `reference.jpg` and the first pass's PlayDraft stills | Fable's first commit, `069e974` | Ryan | Squash or drop that commit before any push |
| 5 | A 3 × 2 spread is taller than a 1440 × 900 window | Pockets measure 323 × 440px; the spread is 952px tall in a 900px window | Fable and Astra | Cap the pocket width, or accept scrolling within a page |
| 6 | Secondary card type is small at slot size | `cw(.028)` is 9px on a 323px pocket | Fable and Astra | Legibility check at actual size and zoom (the track's criterion 7) |
| 7 | A first-row card lifts over the filter row above the binder | The lift is 112% of the card's height | Fable | A shorter first-row lift, or accept it |
| 8 | The pager's live region announces the phone count once after load | The count is set after mount | Opus | Make the region live only after the first interaction |
| 9 | The password prompt can't open above a modal dialog | `PasswordModal` is a div | Opus | Keep closing the dialog first, or move the prompt into the top layer before anything prompts from inside a dialog |
| 10 | The edge-on shadow uses `abs()` and `cos()` | Chrome 120+, Safari 15.4+, Firefox 118+ | Fable | A constant fallback, if older browsers matter |
| 11 | Manifest alt text names the employer on four heroes | `manifest.json` | Astra and Ryan | Rewrite to the locked-state rule before any hero is cleared |
| 12 | `artwork/` and `web/` disagree for AEM and Seasonal | Fable's README; the AEM PNG changed after export | Ryan | Integrate from `web/` only |
| 13 | A committed `.env` is new to the repo | `.env` | Ryan | Accept it, or move the default into the build script |
| 14 | `content.test.ts` already fails on `main`: one note's dek is 191 characters against a 160 limit | `simplifying-playdraft-without-losing-the-game` | Ryan | Shorten the dek |

### Not done here

No hero art (none is cleared), no back captures, no swipe, no deep link to a single card, and none of the specimen's bench controls or paused poses. With the flag off, nothing changes in the unlock, the carousel or the study pages. The shared edits are the client-name redaction moving into a module of its own (no change in behaviour) and the binder path in `verify-dive.cjs`. Production integration and publication remain later gates.

## Running it

```bash
REACT_APP_BINDER=on npm start                  # the spike in dev
REACT_APP_BINDER=on npm run build              # prerendered, as production would be
node scripts/verify-hydration.cjs && node scripts/verify-dive.cjs
python3 -m http.server 3200 --bind 127.0.0.1 --directory build   # or the build-static launch entry
node docs/explorations/binder-specimen/integration-check.mjs
node docs/explorations/binder-specimen/access-trace.mjs --expect-withheld
```

## Test state

From the final runs on this branch, 19 October, on the committed code.

- **`npm test`: 214 of 215 pass, in 25 suites.** The one failure is already on `main`: `src/data/content.test.ts` finds a note dek of 191 characters against its 160 limit (risk 14). Nothing under `src/data` changed here. The binder adds 24 tests in 4 suites:
  - every card reachable at every size;
  - the first render byte-identical for locked, unlocked, phone and reduced-motion visitors;
  - pulls that never navigate;
  - the locked study link raising the existing prompt;
  - Publisher and Author views.
- **Flag-on build** (`REACT_APP_BINDER=on npm run build`): 85 routes prerendered.
  - `verify-hydration.cjs` passes for all four visitor kinds (desktop, desktop with reduced motion, phone, returning and unlocked) on all 85 routes, with no page errors and no mismatched markup. The homepage hydrates without a redraw. The script's note about 83 lazy routes redrawing through their Suspense fallback is its documented, pre-existing exemption.
  - `verify-dive.cjs` passes at 1440 and 390px, through the binder's own path to a study, plus the 44 static review files.
- **`integration-check.mjs`: 29 of 29.** It covers:
  - filter, pull, turn, Escape and focus home;
  - next page, then the study in the reading panel, then Back to the same page with focus on the card it came from;
  - a locked study's prompt, cancelled, with focus on that card;
  - phone, tablet and desktop resizes with every card reachable;
  - reduced motion: out at once, `T` to turn, Escape back;
  - `/dive` links staying under `/dive`;
  - Author List and Grid, and Publisher without them.

  Stills go to `opus-captures/`. Pockets measure 323 × 440px at 1440 × 900.
- **`access-trace.mjs` on the flag-on build.**
  - A fresh profile receives 0 protected media on `/`, on a professional study and on `/dive/` (the carousel's numbers were 11, 10 and 11). The shipped HTML names none (it named 6). The homepage loads 6 files instead of 43.
  - What only a private source can change hasn't changed: the JS names 30 protected paths and carries unlocked-only copy for all seven professional studies, all 12 source maps are served, and all 68 protected paths answer a direct request. `--expect-withheld` still fails on exactly those.
- **Default build:** no binder JS or CSS in `build/static`, the carousel on `/`, `verify-hydration.cjs` passing 4 × 85, and `verify-dive.cjs` passing. Merging this branch with the flag off leaves today's site as it is.

Two things the browser run caught that jsdom can't. A slot card hidden with `visibility` can't take focus, so a study followed from a card's back first left focus on the page; now only the faces hide while a card is out. And the enlarged copy's soft text is fixed by laying it out at its resting size.
