"""Cut the password-only reel's stills from Figma's own PDF exports.
Input: assets-raw/aem-real-reel/hi/*.png (pdftoppm renders of the AEM Components
file: Templates page at 108 dpi, Teaser page at 144/72 dpi). Output:
assets-raw/aem-real-reel/reel/. Both folders are gitignored: the repo is public,
these are the real components. Coordinates are in each render's pixels."""
import sys, shutil
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
R = 'assets-raw/aem-real-reel'
out = f'{R}/reel'
import os; os.makedirs(out, exist_ok=True)

def save(im, name, w=None, q=90):
    if w and im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im = im.convert('RGB')
    im.save(f'{out}/{name}', quality=q, optimize=True)
    print(name, im.size)

tpl = Image.open(f'{R}/hi/tplframes-02.png')          # 1.5 px per design px
X = {'wide': (2490, 5370), 'desktop': (90, 2250), 'tablet': (5610, 6762), 'mobile': (7002, 7565)}
TOP = 420
# the resize beat: each breakpoint frame, top 1120 design px, at 1 px per design px
for k, (a, b) in X.items():
    save(tpl.crop((a, TOP, b, TOP + 1680)), f'bp-{k}.jpg', w=round((b - a) / 1.5))
# the place beat: the Desktop frame's sections (the staff-photo band is left out)
a, b = X['desktop']
for name, (y0, y1) in {'header': (TOP, 628), 'hero': (628, 1436), 'featured': (1436, 1920),
                       'cards': (1920, 2640), 'tdg': (2650, 3480), 'footer': (3980, 5000)}.items():
    save(tpl.crop((a, y0, b, y1)), f'sec-{name}.jpg', w=1440)
ana = Image.open(f'{R}/hi/anatomy-6.png')             # 2 px per design px
save(ana.crop((1080, 488, 3830, 1237)), 'anatomy.jpg', w=2300)
cta = Image.open(f'{R}/hi/cta-1.png')
save(cta.crop((110, 805, 1640, 1035)), 'cta-slot.jpg', w=1530)
mx = Image.open(f'{R}/hi/matrix-2.png')
save(mx, 'matrix.jpg', w=2600, q=86)
shutil.copy('scripts/aem-mcp-reel/hero.jpg', f'{out}/hero.jpg')
