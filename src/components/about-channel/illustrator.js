/* Illustrator CS2 on Mac OS X 10.4, drawn from a screenshot of the real thing: the
   menu bar, the Control palette, the document window, the Toolbox with its 26
   tools in their shipped order, and the Color, Swatches and Layers palettes. */
const d = (path, extra = '') => `<path d="${path}" ${extra}/>`;
const line = 'fill="none" stroke="#222" stroke-width="1.1"';
const grey = 'fill="#a9a9a9" stroke="#222"';
const T = {
  select: d('M7 2v13l3.3-3 2.2 5 2-.9-2.2-4.8H17Z', 'fill="#111"'),
  direct: d('M7 2v13l3.3-3 2.2 5 2-.9-2.2-4.8H17Z', 'fill="#fff" stroke="#111"'),
  wand: d('M9 9l8 8', 'stroke="#222" stroke-width="2.4"') + d('M7 1v4M7 9v4M1 7h4M9 7h4M3 3l2 2M11 3 9 5M3 11l2-2', line),
  lasso: d('M5 12C1 8 5 3 11 3s7 5 3 7M5 12c3 1 1 5-1 5', line) + d('M10 7v9l2.3-2 1.5 3 1.5-.7-1.4-3H17Z', 'fill="#fff" stroke="#111"'),
  pen: d('M10 1 6 9l2 5h4l2-5Z', 'fill="#eee" stroke="#111"') + d('M10 2v7M7.5 16h5v3h-5Z', 'stroke="#111" fill="#444"'),
  type: d('M4 3h12v4h-1l-1-2h-3v11l2 1v1H7v-1l2-1V5H6L5 7H4Z', 'fill="#111"'),
  segment: d('M4 3l12 13', 'stroke="#222" stroke-width="1.6"'),
  rect: d('M3 5h14v10H3Z', 'fill="url(#ai-g)" stroke="#222"'),
  brush: d('M17 2 9 10l2 2 7-9Z', grey) + d('M9 10c-4 0-3 5-7 6 4 2 9 1 9-4Z', 'fill="#333"'),
  pencil: d('M15 2 5 12l-2 5 5-2L18 5Z', 'fill="#eee" stroke="#222"') + d('M3 17l1-3 2 2Z', 'fill="#111"'),
  rotate: d('M6 5a7 7 0 1 1-2 8', 'fill="none" stroke="#222" stroke-width="1.5" stroke-dasharray="1.5 1.7"') + d('M9 1 4 5l5 3Z', 'fill="#111"'),
  scale: d('M3 4h11v9H3Z', 'fill="url(#ai-g)" stroke="#222"') + d('M11 11h6v6h-6Z', 'fill="none" stroke="#555"') + d('M5 6l5 4M5 9V6h3', line),
  warp: d('M4 17C1 12 4 10 5 6l3-3 5-1c4 1 4 6 1 9l-5 1-2 5Z', 'fill="url(#ai-g)" stroke="#222"') + d('M8 4l-1 6M11 3l-2 6', line),
  free: d('M7 4h10v11H7Z', 'fill="none" stroke="#222" stroke-dasharray="2 1.5"') + d('M6 3h2v2H6ZM16 3h2v2h-2ZM16 14h2v2h-2ZM6 14h2v2H6ZM11 3h2v2h-2Z', 'fill="#111"') + d('M2 5v9l5-4Z', 'fill="#333"'),
  spray: d('M8 7h7v11H8ZM10 4h3v3h-3Z', 'fill="url(#ai-g)" stroke="#222"') + d('M11.5 10a2.5 2.5 0 1 0 .1 0', line) + d('M2 2h1M5 3h1M2 5h1M5 6h1M7 4h1', 'stroke="#222" stroke-width="1.3"'),
  graph: d('M2 2v15h16', line) + d('M4 10h3v6H4ZM8.5 8h3v8h-3ZM13 4h3v12h-3Z', grey),
  mesh: d('M3 4h14v12H3Z', 'fill="#ddd" stroke="#222"') + d('M3 11c5-6 9 3 14-3M8 4c3 4-3 7 1 12M13 4c2 4-2 8 1 12', line),
  gradient: d('M3 4h14v12H3Z', 'fill="url(#ai-k)" stroke="#222"'),
  dropper: d('M12 7 4 15l-1 3 3-1 8-8Z', 'fill="#fff" stroke="#222"') + d('M10 5l5 5 1-2 2-3-3-3-3 2Z', 'fill="#222"'),
  blend: d('M2 2h6v6H2Z', grey) + '<circle cx="14.5" cy="14.5" r="3.2" fill="#a9a9a9" stroke="#222"/>' + d('M9 6h1M11 8h1M8 9h1M10 11h1M13 9h1M7 12h1', 'stroke="#222"'),
  bucket: d('M9 5l8 6-6 7-7-6Z', 'fill="url(#ai-g)" stroke="#222"') + d('M9 5l1-3 3 5M17 11c2 3 1 5 0 6', line) + d('M3 1v5M.5 3.5h5', line),
  paintSel: d('M8 7v11l3-3 1.5 3.5L14 18l-1.5-3.5H17Z', 'fill="#fff" stroke="#111"') + d('M4 1v6M1 4h6M2 2l4 4M6 2 2 6', line),
  slice: d('M17 2 7 11l3 2 8-9Z', grey) + d('M7 11l-5 7 8-5Z', 'fill="#eee" stroke="#222"'),
  scissors: d('M2 8l15 6M2 12 17 6', line) + '<circle cx="4" cy="6" r="2.3" fill="none" stroke="#222"/><circle cx="4" cy="14" r="2.3" fill="none" stroke="#222"/>',
  hand: d('M5 18c0-3-3-5-3-7l2-.5 2 2L5 5l2-1 1 5 1-7h2l0 7 2-6 2 .5-1 7 2-3 1.5 1c-1 4-2 5-2 9Z', 'fill="#fff" stroke="#222"'),
  zoom: '<circle cx="8" cy="8" r="5" fill="#e8f0f6" stroke="#222" stroke-width="1.4"/>' + d('M12 12l6 6', 'stroke="#222" stroke-width="2.6"'),
};
const GROUPS = ['select direct> wand lasso', 'pen> type> segment> rect> brush pencil>', 'rotate> scale> warp> free', 'spray> graph>', 'mesh gradient dropper> blend bucket paintSel', 'slice> scissors> hand> zoom'];
const cell = (key) => { const k = key.replace('>', ''); return `<i data-tool="${k}"${k === 'select' ? ' class="is-on"' : ''}><svg viewBox="0 0 20 20">${T[k]}</svg>${key.endsWith('>') ? '<s></s>' : ''}</i>`; };

// Every swatch works: it fills the selected name. The site's own three lead the row.
export const INKS = [
  ['Black', 'var(--rd-ink)'], ['Signal orange', 'var(--rd-deep)'], ['Steel', 'var(--rd-steel-dark)'], ['Crimson', '#a0202a'], ['Red', '#d9302c'], ['Tangerine', '#e8883a'],
  ['Mustard', '#b98a12'], ['Olive', '#6b8f37'], ['Green', '#3b7f3a'], ['Forest', '#255c33'], ['Teal', '#2a6260'], ['Sea blue', '#357b98'],
  ['Azure', '#2f86d6'], ['Blue', '#2659a8'], ['Navy', '#1b3f8f'], ['Indigo', '#28207a'], ['Violet', '#4d1a78'], ['Magenta', '#a8237c'],
];

const lights = '<span class="aiLights"><i></i><i></i><i></i></span>';
const tab = (names) => `<div class="aiTabs">${names.map((n, i) => `<span${i ? '' : ' class="is-on"'}>${n}</span>`).join('')}</div>`;

export const illustrator = (title, list) => `<svg width="0" height="0" class="aiDefs" aria-hidden="true"><defs><linearGradient id="ai-g" x2="1" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#8d8d8d"/></linearGradient><linearGradient id="ai-k"><stop stop-color="#fff"/><stop offset="1"/></linearGradient></defs></svg>
<div class="aiMenu" aria-hidden="true"><svg viewBox="0 0 20 22"><path d="M10 6c2-2 6-1 7 1-4 2-3 7 1 9-1 3-3 6-5 5-2-1-3-1-5 0C4 22-1 13 2 8c2-3 5-3 8-2ZM10 5c0-3 2-4 4-5 0 3-1 5-4 5Z"/></svg><b>Illustrator</b><span>File</span><span>Edit</span><span>Object</span><span>Type</span><span>Select</span><span>Filter</span><span>Effect</span><span>View</span><span>Window</span><span>Help</span><time>Mon 3:56 PM</time><em></em></div>
<div class="aiControl" aria-hidden="true"><span>Type</span><span>Fill:</span><u class="aiWell aiFill"></u><span class="aiLink">Stroke:</span><u class="aiWell aiNone"></u><span class="aiLink">Character:</span><u class="aiField">Hubot Sans</u><span class="aiLink">Opacity:</span><u class="aiField aiField--s">100</u><span>%</span></div>
<div class="aiTitle" aria-hidden="true">${lights}<span>influences.ai @ 100% (CMYK/Preview)</span></div>
<article><h3>${title}</h3>${list}</article>
<div class="aiTools" aria-hidden="true"><div class="aiFlower"></div>${GROUPS.map((g) => `<div class="aiGroup">${g.split(' ').map(cell).join('')}</div>`).join('')}<div class="aiPaint"><i class="aiStrokeBox"></i><i class="aiFill"></i><svg viewBox="0 0 20 20"><path d="M4 5c7-1 11 3 11 10M1 5l5-4v8ZM15 19l-4-5h8Z" fill="none" stroke="#222" stroke-width="1.8"/></svg></div><div class="aiTrio"><i class="is-on"></i><i></i><i></i></div><div class="aiTrio aiTrio--view"><i class="is-on"></i><i></i><i></i></div></div>
<div class="aiPalettes"><div aria-hidden="true">${lights}${tab(['Color'])}<div class="aiRamp"></div></div>${tab(['Swatches', 'Brushes'])}<div class="swatch8" role="group" aria-label="Fill colour">${INKS.map(([n, c], i) => `<button type="button" aria-pressed="${!i}" aria-label="${n}" style="background:${c}"></button>`).join('')}</div><div class="aiLayers" aria-hidden="true">${tab(['Layers'])}<p><i></i><b></b>Influences</p><p><i></i><b></b>Paper</p></div></div>
<div class="aiStatus" aria-hidden="true"><u>100%</u><span>Selection</span><i></i></div>
<div class="boot8" aria-hidden="true"><div class="splash8"><i></i><div><strong>Illustrator CS2</strong><span>Loading influences</span><u><em></em></u></div></div></div>`;
