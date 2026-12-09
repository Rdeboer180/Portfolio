"""Assets for the password-only reel that replays the locked reel's session
(scripts/aem-mcp-reel/reel.html) on the real AEM Components file.
Input: assets-raw/aem-real-reel/reel/ and hi/ (crop.py, from Figma's PDF export).
Output: assets-raw/aem-real-reel/session/ (gitignored: these are the real
components). The staff photo in the header's "Talk to an Expert" avatar is
painted over in every frame. Run from the repo root."""
import os
from PIL import Image, ImageDraw
Image.MAX_IMAGE_PIXELS = None
R = 'assets-raw/aem-real-reel'
OUT = f'{R}/session'
os.makedirs(f'{OUT}/tiles', exist_ok=True)

def mask_avatar(im):
    """Find the colour photo in the dark utility bar (everything else there is grey or white) and cover it."""
    im = im.convert('RGB'); px = im.load(); W = im.width
    xs, ys = [], []
    for y in range(0, min(48, im.height)):
        for x in range(W // 2, W):
            r, g, b = px[x, y]
            if max(r, g, b) - min(r, g, b) > 40: xs.append(x); ys.append(y)
    if xs:
        x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
        cx, cy, rad = (x0 + x1) / 2, (y0 + y1) / 2, max(x1 - x0, y1 - y0) / 2 + 3
        d = ImageDraw.Draw(im)
        d.ellipse((cx - rad, cy - rad, cx + rad, cy + rad), fill=(122, 122, 122))
        # a plain person glyph where the face was
        d.ellipse((cx - rad * .34, cy - rad * .62, cx + rad * .34, cy + rad * .06), fill=(214, 214, 214))
        d.pieslice((cx - rad * .66, cy + rad * .18, cx + rad * .66, cy + rad * 1.5), 180, 360, fill=(214, 214, 214))
        print('  masked avatar', (round(x0), round(y0), round(x1), round(y1)))
    return im

def save(im, name, q=88):
    im.convert('RGB').save(f'{OUT}/{name}', quality=q, optimize=True); print(name, im.size)

for k in ('mobile', 'tablet', 'wide'):
    save(mask_avatar(Image.open(f'{R}/reel/bp-{k}.jpg')), f'bp-{k}.jpg')
for k in ('header', 'hero', 'featured', 'cards', 'tdg', 'footer'):
    im = Image.open(f'{R}/reel/sec-{k}.jpg')
    save(mask_avatar(im) if k == 'header' else im, f'sec-{k}.jpg')

def bounds(im, axis, lo, hi, thr=235, gap=24):
    """Runs of non-white columns (axis 0) or rows (axis 1) inside the band lo..hi."""
    g = im.convert('L'); px = g.load(); W, H = g.size
    n = W if axis == 0 else H
    hit = [any(px[(i, j) if axis == 0 else (j, i)] < thr for j in range(lo, hi, 2)) for i in range(n)]
    runs, s = [], None
    for i, h in enumerate(hit + [False]):
        if h and s is None: s = i
        if not h and s is not None:
            if runs and s - runs[-1][1] < gap: runs[-1] = (runs[-1][0], i)
            else: runs.append((s, i))
            s = None
    return [r for r in runs if r[1] - r[0] > 20]

# slot instances: a Card, a Featured teaser and the red pill CTA
cards = Image.open(f'{R}/reel/sec-cards.jpg'); cx = bounds(cards, 0, 0, cards.height); print('cards x', cx)
c = cards.crop((cx[0][0], 0, cx[0][1], cards.height)); cy = bounds(c, 1, 0, c.width); print('card y', cy)
save(c.crop((0, cy[0][0], c.width, cy[-1][1])), 'inst-card.jpg')
feat = Image.open(f'{R}/reel/sec-featured.jpg'); fx = bounds(feat, 0, 0, feat.height, gap=200); print('feat x', fx)
save(feat.crop((fx[0][0], 0, fx[-1][1], feat.height)), 'inst-featured.jpg')
cta = Image.open(f'{R}/reel/cta-slot.jpg'); bx = bounds(cta, 0, 20, 210, thr=200); print('cta x', bx)
by = bounds(cta.crop((bx[2][0], 0, bx[2][1], cta.height)), 1, 0, bx[2][1] - bx[2][0], thr=200); print('cta y', by)
save(cta.crop((bx[2][0], by[0][0], bx[2][1], by[-1][1])), 'inst-button.jpg')

# Code Connect tiles: 22 real parts (the 23rd is the template frame itself) at 2x a 96 x 64 tile, contained on white
def tile(im, name):
    t = Image.new('RGB', (192, 128), 'white'); im = im.convert('RGB'); im.thumbnail((176, 112), Image.LANCZOS)
    t.paste(im, ((192 - im.width) // 2, (128 - im.height) // 2)); t.save(f'{OUT}/tiles/{name}.jpg', quality=86)
parts = []
for k in ('header', 'hero', 'featured', 'tdg', 'footer'): parts.append(Image.open(f'{OUT}/sec-{k}.jpg'))
parts.append(Image.open(f'{OUT}/inst-card.jpg'))
for a, b in bx: parts.append(cta.crop((a, 20, b, 210)))
mx = Image.open(f'{R}/hi/matrix-2.png'); k = mx.width / 1400   # boxes measured on a 1400px preview
for (x0, y0, x1, y1) in [(65, 122, 415, 200), (462, 122, 850, 200), (1022, 122, 1235, 210), (65, 318, 180, 440), (65, 525, 178, 658),
                         (1022, 520, 1112, 652), (1266, 525, 1360, 658), (65, 725, 178, 840), (65, 922, 430, 1073), (1022, 922, 1235, 1073), (65, 1138, 178, 1293), (462, 922, 990, 1073)]:
    parts.append(mx.crop((round(x0 * k), round(y0 * k), round(x1 * k), round(y1 * k))))
for i, p in enumerate(parts[:22]): tile(p, f't{i + 1:02d}')
print('tiles', min(22, len(parts)))
