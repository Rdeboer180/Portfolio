// Keep the foil and card transforms on a single animation clock. React owns
// the static content, and this controller lives only as long as its hero.
export function mountPocketPack(root, topTen) {
  const q = (selector) => root.querySelector(selector),
    $ = (id) => q('#' + id);
  const events = new AbortController();
  const listen = (element, type, fn) => element.addEventListener(type, fn, { signal: events.signal });
  const host = q('.newPack'),
    phone = q('.phoneProof'),
    main = root,
    cue = q('.cue'),
    panel = q('.story'),
    next = $('turn'),
    reset = $('openBtn'),
    visual = q('.visual');

  const lines = [...panel.querySelectorAll('p')],
    region = panel.querySelector('[aria-live]');
  let flipStart = -1,
    previous = 3,
    flipFrame = 0,
    rewinding = false;
  function story(i, p = 1, from = i, swap = 0.5, span = 0.5) {
    const amount = reduce ? 1 : cl(p),
      busyCopy = amount < 1;
    const index = amount < swap ? from : i;
    const wash = busyCopy ? curve(amount, swap - span, swap) * (1 - curve(amount, swap, swap + span)) : 0;
    if (region.ariaBusy !== String(busyCopy)) region.setAttribute('aria-busy', String(busyCopy));
    if (panel.dataset.line !== String(index)) {
      panel.dataset.line = index;
      lines.forEach((el, k) => el.setAttribute('aria-hidden', String(k !== index)));
    }
    region.style.opacity = 1 - wash;
    region.style.transform = 'translateY(' + (amount < swap ? -3 : 4) * wash + 'px)';
    panel.style.setProperty('--progress', amount);
    panel.style.setProperty('--loading', busyCopy ? 1 : 0);
    panel.style.setProperty('--wash', wash);
    panel.style.setProperty('--sweep', 100 - 100 * cl((amount - swap + span) / (2 * span)) + '%');
  }
  function animateStory(t) {
    if (reduce) {
      story(t >= 2.17 ? active : step ? 4 : 3);
      return;
    }
    if (flipStart >= 0) {
      const p = (performance.now() - flipStart) / 380;
      story(t < 0 ? (step ? 4 : 3) : active, p, previous);
      if (p >= 1) flipStart = -1;
      return;
    }
    if (t === 0) rewinding = false;
    if (rewinding && t > 0) {
      story(3, 1 - t / 2.52, active, 0.35, 0.24);
      return;
    }
    if (t > 0 && t < 2.52) {
      story(active, t / 2.52, 3, 0.8, 0.135);
      return;
    }
    story(t >= 2.17 ? active : step ? 4 : 3);
  }
  function flipStory() {
    animateStory(live.o);
    if (flipStart >= 0) flipFrame = requestAnimationFrame(flipStory);
  }
  function stopFlip() {
    cancelAnimationFrame(flipFrame);
    flipStart = -1;
  }
  let step = 0,
    motion = 0,
    flying = 0;
  function placePhone(x) {
    const narrow = window.innerWidth < 800,
      mid = window.innerWidth <= 1050;
    const r = 1 - x;
    const dx = narrow ? Math.min(78, visual.clientWidth / 2 - 60) : mid ? 83 : 117;
    const dy = narrow ? -21 : mid ? -29 : -41;
    phone.style.transform =
      'translate(' +
      dx * r +
      'px,' +
      dy * r +
      'px) rotate(' +
      7 * r +
      'deg) scale(' +
      (1 - r * (narrow ? 0.4 : mid ? 0.31 : 0.21)) +
      ')';
    phone.style.zIndex = x > 0.055 ? 7 : 1;
    if (phone.clientWidth)
      q('.miniDash').style.transform =
        'scale(' + phone.clientWidth / 260 + ',' + phone.clientHeight / 560 + ')';
    motion = x;
  }
  let lastList = 0;
  function showPhoneView(n, choice = 0, manual = false) {
    const old = step;
    step = n;
    const opened = n > 0;
    if (Boolean(old) !== opened && live.o < 0) {
      stopFlip();
      previous = Number(panel.dataset.line ?? 3);
      if (manual && !reduce) {
        flipStart = performance.now();
        flipFrame = requestAnimationFrame(flipStory);
      } else story(opened ? 4 : 3);
      next.textContent = opened ? 'Back to pack' : 'Open the pack →';
      pack.setAttribute('aria-label', opened ? 'Return to the sealed pack' : openLabel);
    }
    visual.classList.toggle('preview', opened);
    $('tryDraft').hidden = opened;
    $('tryDraft').setAttribute('aria-expanded', String(opened));
    $('favorites').hidden = !opened;
    $('allLists').hidden = n !== 1;
    $('ranking').hidden = $('listsBack').hidden = n !== 2;
    if (n === 2) {
      lastList = choice;
      $('rankTitle').textContent = topTen[choice].label;

      q('#ranking ol').replaceChildren(
        ...topTen[choice].picks.map((title, k) => {
          let row = document.createElement('li'),
            rank = document.createElement('b');
          rank.textContent = String(k + 1).padStart(2, '0');
          row.append(rank, title);
          return row;
        }),
      );
    }
    cancelAnimationFrame(flying);
    const dest = +opened,
      origin = motion,
      start = performance.now();
    if (manual && !reduce && dest !== origin) {
      function advance(now) {
        const p = cl((now - start) / (opened ? 420 : 340));
        placePhone(origin + (dest - origin) * curve(p, 0, 1));
        if (p < 1) flying = requestAnimationFrame(advance);
      }
      flying = requestAnimationFrame(advance);
    } else placePhone(dest);

    if (manual) {
      if (opened) {
        const box = visual.getBoundingClientRect(),
          top = document.querySelector('.hero__nav').getBoundingClientRect().bottom + 8;
        if (box.top < top || box.bottom > window.innerHeight)
          window.scrollBy({ top: box.top - top, behavior: 'instant' });
      }
      if (!reduce && n !== old && n > 0)
        $(n === 1 ? 'allLists' : 'ranking').animate(
          [
            { opacity: 0, transform: 'translateY(5px)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 200, delay: old ? 0 : 110, fill: 'backwards' },
        );
      const focus = n === 2 ? $('listsBack') : n === 1 ? q('[data-list="' + lastList + '"]') : $('tryDraft');
      focus.focus({ preventScroll: true });
    }
  }
  $('tryDraft').onclick = (e) => {
    const tile = e.target.closest('[data-go]');
    showPhoneView(tile ? 2 : 1, Number(tile?.dataset.go ?? 0), true);
  };
  const tiles = [...root.querySelectorAll('.tile')],
    read = q('.pdYellow');
  let previewTimer;
  function selectTile(i) {
    tiles.forEach((el, k) => el.classList.toggle('selected', i === k));
    read.dataset.go = String(i);
    read.textContent = ['View designers', 'View video games', 'View TV shows'][i];
  }
  function previewTiles() {
    if (reduce || step || live.o >= 0 || previewTimer) return;
    let index = 0;
    function advance() {
      if (step || live.o >= 0 || index === 2) {
        selectTile(0);
        previewTimer = null;
        return;
      }
      selectTile(++index);
      previewTimer = setTimeout(advance, 2600);
    }
    previewTimer = setTimeout(advance, 2600);
  }
  selectTile(0);
  listen(visual, 'pointerenter', previewTiles);
  listen($('tryDraft'), 'focus', previewTiles);
  $('listsBack').onclick = () => showPhoneView(1, 0, true);
  $('endDraft').onclick = () => showPhoneView(0, 0, true);
  for (const link of root.querySelectorAll('[data-list]'))
    link.onclick = (e) => {
      e.preventDefault();
      showPhoneView(2, +link.dataset.list, true);
    };
  listen(phone, 'keydown', (e) => {
    if (e.key === 'Escape' && step) showPhoneView(step - 1, 0, true);
  });
  const pack = $('pack'),
    openLabel = pack.getAttribute('aria-label'),
    room = $('room'),
    holo = $('holo'),
    glare = $('glare'),
    leftFold = $('leftFold'),
    rightFold = $('rightFold'),
    spark = $('spark');
  const cards = [...root.querySelectorAll('.dcard')],
    scans = [...root.querySelectorAll('.scan')];
  const motionQuery = matchMedia('(prefers-reduced-motion:reduce)');
  let reduce = motionQuery.matches;
  const cl = (x) => Math.max(0, Math.min(1, x));
  let live = { o: -1, g: 0.14, rx: 0, ry: 0 },
    raf = 0;
  let active = 1;
  const studies = [
    [
      ['Tire Categories', 'tire-categories'],
      ['LoopStack', 'loopstack'],
    ],
    [
      ['Retail Design System', 'aem-component-system'],
      ['Wholesale Design System', 'wheelrack'],
    ],
    [
      ['AEM Retail Redesign', 'aem-retail-redesign'],
      ['PlayDraft', 'playdraft'],
    ],
  ];
  const studyRow = $('cardStudies');
  function showStudies(open, index) {
    if (studyRow.hidden === open) studyRow.hidden = !open;
    if (!open || studyRow.dataset.index === String(index)) return;
    cards[index].querySelector('.studySlot').append(studyRow);
    studyRow.dataset.index = index;
    studyRow.replaceChildren(
      ...studies[index].map(([name, slug]) => {
        const a = document.createElement('a'),
          arrow = document.createElement('span');
        a.href = '/work/' + slug + '/';
        a.textContent = name;
        arrow.textContent = '↗';
        arrow.setAttribute('aria-hidden', 'true');
        a.append(arrow);
        a.setAttribute('aria-label', name + ' case study');
        return a;
      }),
    );
  }
  function focusCard(i) {
    if (live.o < 2.17 || busy) return;
    if (i === active) return;
    $('cards').classList.add('switching');
    stopFlip();
    previous = Number(panel.dataset.line);
    active = i;
    rewinding = false;
    if (!reduce) {
      flipStart = performance.now();
      flipFrame = requestAnimationFrame(flipStory);
    }
    render();
  }
  cards.forEach((el, i) => {
    el.onclick = (e) => {
      if (!e.target.closest('a')) focusCard(i);
    };
    el.onkeydown = (e) => {
      if (e.target.closest('a')) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        focusCard(i);
      }
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const j = (active + (e.key === 'ArrowRight' ? 1 : 2)) % 3;
        focusCard(j);
        cards[j].focus({ preventScroll: true });
      }
    };
  });
  const stage = $('stage'),
    caption = q('.caption'),
    deck = $('cards');
  let peel = false;
  const inkStyle = getComputedStyle(pack);
  const [paper, ink, steel, grey, orange, deep, mist] = [
    'paper',
    'ink',
    'steel',
    'steel-light',
    'signal-orange',
    'orange-deep',
    'mist',
  ].map((n) => inkStyle.getPropertyValue('--rd-' + n).trim());
  const marks = `<svg xmlns="http://www.w3.org/2000/svg" width="442" height="663" viewBox="0 0 442 663">
<defs><linearGradient id="foil" x2=".14" y2="1"><stop stop-color="${mist}"/><stop offset=".54" stop-color="${mist}"/><stop offset="1" stop-color="${mist}"/></linearGradient></defs>
<g transform="translate(75 71) rotate(2)"><rect x="-1" y="-1" width="31" height="10" fill="${mist}"/>${[ink, steel, orange].map((color, i) => '<rect width="7" height="7" x="' + i * 10 + '" fill="' + color + '"/>').join('')}</g>
<g transform="translate(205 176) rotate(2.1)">${[grey, steel, ink, deep, orange].map((color, i) => '<rect width="35.4" height="9.5" x="' + i * 35 + '" fill="' + color + '"/>').join('')}</g>
<g transform="translate(98 223) rotate(2)" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900">
<rect x="-29" y="-38" width="58" height="76" fill="${paper}"/>
<path d="M-28 -25v-12h12m32 0h12v12m0 50v12h-12m-32 0h-12v-12" fill="none" stroke="${ink}" stroke-width="2"/>
<text x="-2" y="6" font-size="47" letter-spacing="-3" stroke="${orange}" stroke-width="2" fill="${orange}">16</text>
<g font-size="10.6" fill="${ink}" stroke="${ink}" stroke-width=".3"><text y="19">YEARS IN</text><text y="31">DESIGN</text></g></g>
<g transform="translate(279 563) rotate(2.25)"><rect width="88" height="18" fill="url(#foil)"/><path d="M6 9H83" stroke="${steel}" stroke-width="1" stroke-dasharray="1 3"/></g></svg>`;
  pack.style.setProperty('--press-marks', 'url("data:image/svg+xml,' + encodeURIComponent(marks) + '")');

  // The tear travels across 24 independently bending segments.
  const ribs = [];
  for (let i = 0; i < 24; i++) {
    const x = 51 + 15.12 * i,
      el = document.createElement('i'),
      y = 52 + (17 * i) / 24;
    el.className = 'rib';
    el.style.left = x + 'px';
    el.style.backgroundPosition = -x + 'px -20px';
    el.style.clipPath =
      'polygon(' +
      (i ? '0 ' + (15 + (20 * i) / 24) + 'px' : '4px 15px') +
      ',100% ' +
      (15 + (20 * (i + 1)) / 24) +
      'px,100% ' +
      (y + 1.6) +
      'px,0 ' +
      (y + 0.8) +
      'px)';
    pack.append(el);
    ribs.push(el);
  }
  const curve = (t, a, b) => {
    let x = cl((t - a) / (b - a));
    return x * x * (3 - 2 * x);
  };
  const ripLight = q('.ripLight');
  const captionText = caption.querySelector('em');
  function setText(node, text) {
    if (node.textContent !== text) node.textContent = text;
  }

  let lastSheen;
  function lightFoil(sheen) {
    if (sheen === lastSheen) return;
    lastSheen = sheen;
    glare.style.backgroundPosition = 120 - sheen * 140 + '% 50%';
    holo.style.backgroundPosition = 20 + sheen * 60 + '% ' + (30 + sheen * 40) + '%';
    spark.style.setProperty('--sx', 18 + sheen * 66 + '%');
    spark.style.setProperty('--sy', 12 + sheen * 56 + '%');
  }

  // The folds follow the same curve under a finger and during playback.
  // Give the browser the rotation ahead of time so a slow foil paint in
  // WebKit doesn't also stop the hinge. Keep the light on the shared clock.
  const wiggleAt = (t) => curve(t, 0.52, 0.62) * (1 - curve(t, 0.62, 0.89));
  const foldAt = (t, left) => left
    ? 'rotate3d(-164,-388,0,' + (curve(t, 0.09, 0.84) * 133 + wiggleAt(t) * 4) + 'deg)'
    : 'rotate3d(196,-368,0,' + (-curve(t, 0.2, 0.97) * 142 - 3 * wiggleAt(t)) + 'deg)';
  let folds = [];
  function stopFolds() {
    folds.forEach((animation) => animation.cancel());
    folds = [];
  }
  function startFolds(back, initial) {
    const end = back ? Math.min(0.97, initial) : 0.97;
    const begin = back ? 0 : initial;
    if (!peel || begin >= end || !leftFold.animate) return;
    const steps = Math.ceil((end - begin) * 120);
    folds = [leftFold, rightFold].map((fold, i) => {
      const frames = Array.from({ length: steps + 1 }, (_, k) => ({
        transform: foldAt(begin + (end - begin) * k / steps, i === 0),
      }));
      return fold.animate(frames, {
        duration: (end - begin) * (back ? 417 : 1000),
        delay: back ? (initial - end) * 417 : 0,
        direction: back ? 'reverse' : 'normal',
        fill: 'both',
      });
    });
  }

  function draw(o, g, rx, ry) {
    // Measure before writing any transforms or changing card visibility.
    const width = visual.clientWidth;
    // Seconds from the start of the tear. Resealing runs the same clock in reverse.
    const t = reduce ? (o < 0 ? 0 : 3) : Math.max(0, o),
      moving = t > 0 && t < 2.17,
      open = t >= 2.17;
    const slip = curve(t, peel ? 0.87 : 0.54, 1.76),
      tension = Math.sin(Math.PI * curve(t, 0, 0.68));
    const wiggle = wiggleAt(t);
    const lift = curve(t, peel ? 0.82 : 0.59, 1.45),
      settle = curve(t, 1.45, 2.12);
    const dip = 12 * tension - 4 * wiggle,
      fall = peel ? slip * slip * 813 : slip * (0.38 + 0.62 * slip) * 800;
    const lean = (peel ? -1 : 1) * (1.9 * tension - 1.45 * wiggle + slip * 6);
    const atRest = t === 0;
    pack.classList.toggle('holographic', peel);
    ripLight.style.opacity = peel
      ? Math.sin(Math.PI * curve(t, 0.24, 1.18)) * 0.96
      : 0;
    stage.classList.toggle('moving', moving);
    stage.classList.toggle('unwrapped', open);
    pack.classList.toggle('peeling', peel && t > 0);
    pack.classList.toggle('tearing', !peel && t > 0);
    pack.style.transform =
      'translate3d(' +
      (peel ? -1 : 1) * (fall * 0.045 + 5 * tension) +
      'px,' +
      (dip + fall) +
      'px,0) rotateX(' +
      (reduce ? 0 : rx * (1 - curve(t, 0, 0.2))) +
      'deg) rotateY(' +
      (reduce ? 0 : ry * (1 - curve(t, 0, 0.2))) +
      'deg) rotate(' +
      lean +
      'deg)';
    pack.style.visibility = t >= 1.76 ? 'hidden' : 'visible';
    pack.style.display = t >= 1.76 ? 'none' : 'block';
    pack.style.pointerEvents = atRest || drag ? 'auto' : 'none';
    if (pack.tabIndex !== (atRest ? 0 : -1)) pack.tabIndex = atRest ? 0 : -1;
    if (peel) {
      if (!folds.length) {
        leftFold.style.transform = foldAt(t, true);
        rightFold.style.transform = foldAt(t, false);
      }
      const brightness = String(0.82 * curve(t, 0.09, 0.84));
      leftFold.style.setProperty('--bend', brightness);
      rightFold.style.setProperty('--bend', brightness);
    } else {
      const tear = curve(t, 0.09, 0.64),
        away = cl((t - 0.63) / 0.48);
      let x = 0,
        y = 0;
      for (let i = 23; i >= 0; i--) {
        if (away === 1) {
          ribs[i].style.display = 'none';
          continue;
        }
        const bend = cl((tear - i / 24) * 3.6),
          angle = (0.15 + 0.17 * Math.sin((i / 23) * Math.PI + tear * 1.9)) * bend - away * 0.42;
        x += 15.12 * (1 - Math.cos(angle));
        y -= 15.12 * Math.sin(angle);
        ribs[i].style.display = '';
        ribs[i].style.transform =
          'translate(' +
          (x + away * 56) +
          'px,' +
          (y - away * 184 - fall * away) +
          'px) rotate(' +
          angle +
          'rad)';
        ribs[i].style.setProperty('--sheen', String(0.7 * bend * (1 - away)));
      }
      $('lip').style.transform = 'scaleX(' + tear + ')';
      $('lip').style.transformOrigin = 'left';
    }
    if (t < 1.76) lightFoil(reduce ? 0.14 : g + (0.94 - g) * curve(t, 0.05, 0.82));
    room.style.opacity = 0.12 * settle;
    caption.style.opacity = 1 - curve(t, 0, 0.18) + curve(t, 2.17, 2.42);
    deck.classList.toggle('ready', open);
    if (deck.inert === open) deck.inert = !open;
    cards.forEach((c, i) => {
      const k = ((i - active + 4) % 3) - 1,
        spread = curve(t, 1.45 + (k === 1 ? 0.075 : 0), 2.1 + (k === 1 ? 0.07 : 0));
      const shift = curve(t, 1.45, 2.12),
        scan = cl((t - 1.66 - i * 0.075) / 0.72);
      const x =
        3 * (1 - lift) +
        12 * settle +
        k * 16 * Math.sin(Math.PI * lift) +
        (k === -1 ? -133 : k === 1 ? 119 : -6) * spread;
      const y =
        32 +
        dip -
        103 * lift +
        70 * settle -
        10 * Math.sin(Math.PI * lift) * i +
        (k === -1 ? 14 : k === 1 ? 43 : 32) * spread;
      if (c.tabIndex !== (open ? 0 : -1)) c.tabIndex = open ? 0 : -1;
      if (c.dataset.side !== String(k)) {
        c.dataset.side = k;
        c.setAttribute('role', k ? 'button' : 'group');
        c.style.zIndex = k === 0 ? 3 : 2;
        c.setAttribute(
          'aria-label',
          c.querySelector('strong').textContent +
            ' · ' +
            c.querySelector('p').textContent +
            (k === 0 ? ' · Related case studies' : ' · Bring to front'),
        );
        c.style.opacity = 1;
      }
      c.style.transform =
        'translate(' +
        x +
        'px,' +
        y +
        'px) rotate(' +
        (2.9 * (1 - lift) -
          1.85 * (lift - shift) +
          (k === -1 ? -9 : k === 1 ? 11.5 : [-2.4, 1.6, -1.3][i]) * spread) +
        'deg)';
      scans[i].style.opacity = reduce ? 0 : Math.sin(scan * Math.PI) * 0.68;
      scans[i].style.backgroundPosition = '0 ' + (100 - scan * 100) + '%';
    });
    syncHero(t, open, moving, width);
    showStudies(open, active);
    setText(captionText, open ? 'Bring a card forward' : 'Three sides of my work');
  }
  function render() {
    draw(live.o, live.g, live.rx, live.ry);
  }
  let busy = false, closing = false;
  function play(back = false, resume = false) {
    stopFlip();
    rewinding = back && live.o >= 2.17;
    cancelAnimationFrame(raf);
    busy = true;
    closing = back;
    const initial = resume ? Math.max(0, live.o) : back ? 2.52 : 0;
    startFolds(back, initial);
    const start = document.timeline?.currentTime ?? performance.now();
    folds.forEach((animation) => { animation.startTime = start; });
    function step(now) {
      const elapsed = Math.max(0, now - start);
      live.o = back ? initial - elapsed / 417 : initial + elapsed / 1000;
      if (back ? live.o <= 0 : live.o >= 2.52) {
        stopFolds();
        if (back && initial > 2) peel = !peel;
        live.o = back ? -1 : 3;
        live.rx = live.ry = 0;
        busy = false;
        render();
        return;
      }
      render();
      raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
  }
  function toggle() {
    if (busy || drag) return;
    if (step) {
      showPhoneView(0, 0, true);
      return;
    }
    if (motion > 0) return;
    deck.classList.remove('switching');
    const back = live.o >= 2.17;
    if (!back) {
      active = 1;
    }
    if (document.activeElement === pack) next.focus({ preventScroll: true });
    if (reduce) {
      if (back) peel = !peel;
      live.o = back ? -1 : 3;
      render();
    } else play(back);
  }
  let drag = null,
    suppress = false,
    clickTimer;
  listen(pack, 'pointerdown', (e) => {
    if (drag || !e.isPrimary || step || motion > 0 || reduce || busy || e.button !== 0 || live.o >= 0) return;
    pack.setPointerCapture(e.pointerId);
    // Keep the drag distance independent of the pack's animated scale.
    drag = { id: e.pointerId, y: e.clientY, scale: 720 / stage.getBoundingClientRect().height, start: performance.now(), active: false };
  });
  listen(pack, 'pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dy = (e.clientY - drag.y) * drag.scale;
    if (!drag.active && dy < 6) return;
    if (!drag.active) {
      rewinding = false;
      active = 1;
      deck.classList.remove('switching');
    }
    drag.active = true;
    live.o = cl(dy / 290) * 1.68;
    render();
  });
  function release(e) {
    if (!drag || drag.id !== e.pointerId) return;
    const used = drag.active,
      elapsed = performance.now() - drag.start;
    drag = null;
    if (!used) return;
    suppress = true;
    clickTimer = setTimeout(() => (suppress = false), 280);
    play(e.type === 'pointercancel' || (live.o < 0.32 && elapsed > 220), true);
  }
  listen(pack, 'pointerup', release);
  listen(pack, 'pointercancel', release);
  listen(pack, 'lostpointercapture', release);
  listen($('openBtn'), 'click', toggle);
  listen(pack, 'click', (e) => {
    if (!suppress) toggle();
  });
  listen(pack, 'keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggle();
    }
  });
  listen($('stage'), 'pointermove', (e) => {
    if (drag || reduce || busy) return;
    if (live.o >= 0) {
      const bounds = stage.getBoundingClientRect();
      deck.style.setProperty('--shine', 100 * (1 - (e.clientX - bounds.left) / bounds.width) + '%');
      return;
    }
    const r = pack.getBoundingClientRect();
    const x = cl((e.clientX - r.left) / r.width),
      y = cl((e.clientY - r.top) / r.height);
    live.g = x * 0.7 + y * 0.3;
    lightFoil(live.g);
  });
  listen($('stage'), 'pointerleave', () => {
    if (live.o >= 0) return;
    live.g = 0.14;
    live.rx = live.ry = 0;
    render();
  });

  function syncHero(t, open, moving, width) {
    const progress = curve(t, 0.36, 1.95),
      w = width,
      small = window.innerWidth < 800,
      medium = window.innerWidth <= 1050;
    main.classList.toggle('busy', moving);
    const sealedScale = small ? Math.min(0.46, w / 720) : medium ? 0.54 : 0.745;
    const endScale = Math.min(small ? 0.57 : medium ? 0.68 : 0.91, w / (small ? 632 : 663));
    const offset = small ? -44 : medium ? -52 : -77;
    const r = 1 - progress,
      dy = -progress * (small ? 26 : medium ? 37 : 17);
    host.style.transform =
      'translate(-50%,-50%) translate(' +
      r * offset +
      'px,' +
      (dy + (small ? 6 : 17) * r + (small ? 2 : 18) * progress) +
      'px) rotate(' +
      -11 * r +
      'deg) scale(' +
      (r * sealedScale + progress * endScale) +
      ')';
    if (t > 0 && visual.classList.contains('preview')) showPhoneView(0);
    phone.style.opacity = 1 - curve(t, 0.03, 0.68);
    if (phone.inert !== (t > 0)) phone.inert = t > 0;
    host.style.pointerEvents = 'none';
    deck.style.pointerEvents = 'none';
    cue.style.opacity = 1 - curve(t, 0, 0.22) + curve(t, 2.16, 2.45);
    setText(cue, open ? 'Bring a card forward ↑' : 'Tap the pack to open ↑');
    const was = main.classList.contains('open'),
      hadFocus = document.activeElement === reset;
    main.classList.toggle('open', open);
    if (reset.hidden === open) reset.hidden = !open;
    const enter = curve(t, 2.17, 2.41),
      settle = curve(t, 2.41, 2.52);
    reset.style.transform = 'translateY(' + (-19 + 21 * enter - 2 * settle) + 'px)';
    reset.style.opacity = curve(t, 2.17, 2.32);
    reset.style.pointerEvents = busy ? 'none' : '';
    if (was && !open) placePhone(motion);
    animateStory(t);
    setText(next, step
      ? 'Back to pack'
      : open
        ? ['Next · Systems', 'Next · Code', 'Next · Product'][active]
        : 'Open the pack →');
    const blocked = busy || moving;
    if (next.ariaDisabled !== String(blocked)) next.setAttribute('aria-disabled', String(blocked));
    if (next.ariaExpanded !== String(open)) {
      next.setAttribute('aria-expanded', String(open));
      reset.setAttribute('aria-expanded', String(open));
    }
    if (was && !open && hadFocus) next.focus({ preventScroll: true });
  }
  next.onclick = () => {
    if (busy) return;
    if (live.o >= 2.17) focusCard((active + 1) % 3);
    else toggle();
  };

  listen(motionQuery, 'change', () => {
    reduce = motionQuery.matches;
    if (reduce) {
      stopFlip();
      stopFolds();
      cancelAnimationFrame(flying);
      placePhone(Number(step > 0));
      if (drag) {
        drag = null;
        live.o = -1;
      }
      if (busy) {
        cancelAnimationFrame(raf);
        busy = false;
        if (rewinding) peel = !peel;
        live.o = closing ? -1 : 3;
      }
    }
    render();
  });
  listen(window, 'resize', () => {
    placePhone(motion);
    render();
  });
  showPhoneView(0);
  render();
  return () => {
    events.abort();
    stopFolds();
    clearTimeout(previewTimer);
    clearTimeout(clickTimer);
    stopFlip();
    cancelAnimationFrame(flying);
    cancelAnimationFrame(raf);
    ribs.forEach((el) => el.remove());
    for (const el of root.querySelectorAll('button,[data-list],.dcard')) {
      el.onclick = null;
      el.onkeydown = null;
    }
  };
}
