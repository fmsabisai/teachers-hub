"""Pictures of the printed documents and of the Excel template, for the guides. Needs pymupdf and Pillow."""
import json, sys, pymupdf
from PIL import Image, ImageDraw, ImageFont, ImageFilter
OUT = sys.argv[1] if len(sys.argv) > 1 else 'tests/shots/guide'; W, H = 2560, 1440
F = lambda n, s: ImageFont.truetype(f'C:/Windows/Fonts/{n}.ttf', s)
def paper(name, pages):
    im = Image.new('RGB', (W, H), '#E4E9F0'); P = []
    for f, n in pages:
        d = pymupdf.open(f'{OUT}/{f}.pdf')
        if n < len(d): x = d[n].get_pixmap(dpi=200); P.append(Image.frombytes('RGB', (x.width, x.height), x.samples))
    gap, h = 90, H - 120; s = min(h / max(p.height for p in P), (W - 160 - gap * (len(P) - 1)) / sum(p.width for p in P)); P = [p.resize((int(p.width * s), int(p.height * s)), Image.LANCZOS) for p in P]; x = (W - sum(p.width for p in P) - gap * (len(P) - 1)) // 2
    for p in P:
        y = (H - p.height) // 2; sh = Image.new('L', (W, H), 0); ImageDraw.Draw(sh).rectangle([x + 6, y + 14, x + p.width + 6, y + p.height + 14], fill=90); im.paste(Image.new('RGB', (W, H), '#5A6678'), (0, 0), sh.filter(ImageFilter.GaussianBlur(18))); im.paste(p, (x, y)); x += p.width + gap
    im.save(f'{OUT}/made-{name}.png')
paper('scheme', [('scheme', 0)]); paper('plan', [('plan', 0)]); paper('lesson', [('lesson', 0), ('lesson', 1)]); paper('activity', [('learner', 0), ('memo', 0)]); paper('marks', [('marks', 0)])
rows = json.load(open(f'{OUT}/sheet.json', encoding='utf-8')); im = Image.new('RGB', (W, H), '#FFFFFF'); d = ImageDraw.Draw(im); X = [0, 90, 290, 830, 1370, 1720, 2240]; h = 70
d.rectangle([0, 0, W, 64], fill='#E6EAF0')
for i, c in enumerate('ABCDE'): d.text(((X[i + 1] + X[i + 2]) // 2, 32), c, font=F('arial', 30), fill='#4B5666', anchor='mm')
for r, row in enumerate(rows):
    y = 64 + r * h; d.rectangle([0, y, 90, y + h], fill='#E6EAF0'); d.text((45, y + h // 2), str(r + 1), font=F('arial', 28), fill='#4B5666', anchor='mm')
    for i, v in enumerate(row if r > 3 else row[:1]):
        a, b = X[i + 1], X[i + 2]; head = r == 4
        if head: d.rectangle([a, y, b, y + h], fill='#2855E8')
        if r > 3: d.rectangle([a, y, b, y + h], outline='#C9D1DC', width=2)
        d.text((a + 18, y + h // 2), v, font=F('arialbd' if head or r == 0 else 'arial', 34), fill='#FFFFFF' if head else '#161B22', anchor='lm')
im.save(f'{OUT}/made-sheet.png')
