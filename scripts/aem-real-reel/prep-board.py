"""The real canvas for the password-only reel's ending: every page of the AEM
Components export (Figma's "Export Frames to PDF", rendered by pdftoppm into
assets-raw/aem-real-reel/board-src/), with staff photos painted over, written to
assets-raw/aem-real-reel/session/board/ (gitignored). Run from the repo root
with the system python (numpy, scipy, Pillow):

  for i in $(seq 1 10); do pdftoppm -f $i -l $i -r 18 -png pdf/aem-templates.pdf board-src/tpl$i; done
  for i in $(seq 1 6);  do pdftoppm -f $i -l $i -r 18 -png pdf/aem-teaser.pdf    board-src/tsr$i; done
  pdftoppm -f 3 -l 3 -r 84 -png pdf/aem-templates.pdf board-src/hi-widthmap
  (the pages nearest the reel's Code Connect frame render sharper: tsr1, tsr5 and
  tsr6 at -r 72, tsr4 at -r 36, so the start of the pull-back isn't soft)

Two kinds of staff photo are masked: the "Talk to an Expert" avatar in each
frame's dark utility bar, and the "Service With A Smile" cut-out that stands on
each frame's footer. Both are found the same way: skin-tone pixels next to a dark
band. MASKS.jpg is written beside the output for a human check."""
import glob, os, sys, json
import numpy as np
from scipy import ndimage
from PIL import Image, ImageDraw
Image.MAX_IMAGE_PIXELS = None
R = 'assets-raw/aem-real-reel'
SRC, OUT = f'{R}/board-src', f'{R}/session/board'
os.makedirs(OUT, exist_ok=True)

def skin(a):
    r, g, b = (a[..., i].astype(int) for i in range(3))
    mx, mn = a.max(-1).astype(int), a.min(-1).astype(int)
    return (r > 95) & (g > 40) & (b > 20) & (mx - mn > 15) & (abs(r - g) > 15) & (r > g) & (r > b)

def person(d, x0, y0, x1, y1):
    """A plain placeholder where the photo was: grey ground, pale figures."""
    d.rectangle((x0, y0, x1, y1), fill=(206, 211, 217))
    w, h = x1 - x0, y1 - y0
    n = max(1, min(3, round(w / max(h, 1))))
    for i in range(n):
        cx = x0 + w * (i + .5) / n; r = min(w / n, h) * .22
        d.ellipse((cx - r, y0 + h * .18, cx + r, y0 + h * .18 + 2 * r), fill=(232, 235, 238))
        d.pieslice((cx - r * 2.1, y0 + h * .2 + 2.3 * r, cx + r * 2.1, y0 + h * .2 + 6.5 * r), 180, 360, fill=(232, 235, 238))

def mask(path):
    """Skin-tone regions that are people, judged by what surrounds them: a small one
    ringed by the utility bar's grey is the avatar; a large, mostly skin-and-shirt
    cut-out with white above and the dark footer directly below is the staff photo.
    Red buttons pass the skin test at this size, but they have neither surround."""
    im = Image.open(path).convert('RGB'); a = np.asarray(im).astype(int); H, W = a.shape[:2]
    mx, mn, lum = a.max(-1), a.min(-1), a.mean(-1)
    sk = skin(a); bar = (lum >= 30) & (lum <= 100) & (mx - mn < 22)
    fg = (lum < 242) & ~((lum < 95) & (mx - mn < 18))
    lab, n = ndimage.label(fg)
    boxes = []
    for i, sl in enumerate(ndimage.find_objects(lab)):
        ys, xs = sl; comp = lab[sl] == i + 1; area = int(comp.sum()); s = int((sk[sl] & comp).sum())
        if s < 6: continue
        ratio, bw, bh = s / area, xs.stop - xs.start, ys.stop - ys.start
        y0, y1, x0, x1 = max(0, ys.start - 2), min(H, ys.stop + 2), max(0, xs.start - 2), min(W, xs.stop + 2)
        ring = np.ones((y1 - y0, x1 - x0), bool); ring[ys.start - y0:ys.stop - y0, xs.start - x0:xs.stop - x0] = False
        ringbar = bar[y0:y1, x0:x1][ring].mean() if ring.any() else 0
        above = lum[max(0, ys.start - 2):ys.start, xs.start:xs.stop]; below = lum[ys.stop:ys.stop + 2, xs.start:xs.stop]
        wa = (above > 240).mean() if above.size else 0; db = (below < 95).mean() if below.size else 0
        if bw <= 16 and bh <= 16 and ratio > .3 and ringbar > .55:
            cx, cy, rr = (xs.start + xs.stop) / 2, (ys.start + ys.stop) / 2, max(bw, bh) / 2 + 1.5
            boxes.append(('o', cx - rr, cy - rr, cx + rr, cy + rr))
        elif area >= 300 and ratio > .5 and db > .85 and wa > .8:
            # the heads (hair, faces at the top of the cut-out) can fall outside the
            # skin-and-shirt component: take everything non-white above it, up to its own height
            top = max(0, ys.start - bh); cols = fg[top:ys.start, xs.start:xs.stop].any(1)
            hy = top + int(np.argmax(cols)) if cols.any() else ys.start
            boxes.append(('p', xs.start - 2, hy - 2, xs.stop + 2, ys.stop))
    # a cut-out that touches a footer of another grey merges with it, so also look at
    # dense skin clusters standing on a dark band with white above: buttons are shorter
    # than 15px here, and photos (the warehouse, the tires) are too sparse or not on a band
    done = lambda x, y: any(x0 <= x <= x1 and y0 <= y <= y1 for _, x0, y0, x1, y1 in boxes)
    cl, m = ndimage.label(ndimage.binary_dilation(sk, iterations=2))
    for i, sl in enumerate(ndimage.find_objects(cl)):
        ys, xs = sl; bh, bw = ys.stop - ys.start, xs.stop - xs.start
        if bh < 15 or bw < 12 or done((xs.start + xs.stop) / 2, (ys.start + ys.stop) / 2): continue
        dense = (sk[sl] & (cl[sl] == i + 1)).sum() / (bh * bw)
        below = lum[ys.stop:ys.stop + 3, xs.start:xs.stop]; above = lum[max(0, ys.start - 3):ys.start, xs.start:xs.stop]
        if dense >= .3 and below.size and (below < 100).mean() >= .6 and above.size and (above > 238).mean() >= .6:
            boxes.append(('p', xs.start - int(bw * .08), max(0, ys.start - int(bh * .35)), xs.stop + int(bw * .08), ys.stop))
    d = ImageDraw.Draw(im)
    for k, x0, y0, x1, y1 in boxes:
        if k == 'o': d.ellipse((x0, y0, x1, y1), fill=(122, 122, 122))
        else: person(d, x0, y0, x1, y1)
    return im, boxes

# text that names a person, a branch, a part number or a commit: painted out word by
# word, from the PDF's own word boxes (pdftotext -bbox), at each page's render dpi
import re, subprocess, html
DPI = {'tpl': 18, 'tsr1': 72, 'tsr2': 18, 'tsr3': 18, 'tsr4': 36, 'tsr5': 72, 'tsr6': 72, 'widthmap-hi': 84}
SECRET = re.compile(r'PN\d|rdeboer|deboer|tirerack/|^u/|^[0-9a-f]{7,40}$|^@$|https?:|www\.|figma\.com', re.I)
def words(base):
    pdf, page = ('aem-teaser.pdf', int(base[3:])) if base.startswith('tsr') else ('aem-templates.pdf', 3 if base == 'widthmap-hi' else int(base[3:]))
    x = subprocess.run(['/opt/homebrew/bin/pdftotext', '-bbox', '-f', str(page), '-l', str(page), f'{R}/pdf/{pdf}', '-'], capture_output=True, text=True).stdout
    return [(float(a), float(b), float(c), float(d), html.unescape(w)) for a, b, c, d, w in re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)</word>', x)]
def redact(im, base):
    k = DPI.get(base, DPI.get(base[:3], 18)) / 72; d = ImageDraw.Draw(im); n = 0
    ws, hit, prev = words(base), False, None
    for x0, y0, x1, y1, w in ws:
        # a part number can come out as separate glyph runs ("PN", "1963", "800."): carry the
        # match across runs that touch the one before on the same line
        touching = prev is not None and abs(x0 - prev[2]) < 1.5 and abs(y1 - prev[3]) < 4
        hit = bool(SECRET.search(w) or re.fullmatch(r'PN', w)) or (hit and touching)
        if hit: d.rectangle((x0 * k - 1, y0 * k - 1, x1 * k + 1, y1 * k + 1), fill=(214, 220, 228)); n += 1
        prev = (x0, y0, x1, y1)
    return n

names = {}
for f in sorted(glob.glob(f'{SRC}/*.png')):
    base = 'widthmap-hi' if os.path.basename(f).startswith('hi-widthmap') else os.path.basename(f).split('-')[0]
    im, boxes = mask(f)
    red = redact(im, base)
    out = f'{OUT}/{base}.jpg'
    im.save(out, quality=84, optimize=True, progressive=True)
    names[base] = {'w': im.width, 'h': im.height, 'masks': len(boxes), 'redacted': red}
    print(base, im.size, len(boxes), 'masks', red, 'words')
json.dump(names, open(f'{OUT}/index.json', 'w'), indent=1)
