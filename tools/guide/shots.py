"""The pictures of the guides: each step with its place marked, and the single pictures. Needs Pillow."""
import json, os
from PIL import Image, ImageDraw
S, D = 'tests/shots/guide', 'public/guide/img'; os.makedirs(D, exist_ok=True); os.makedirs(f'{S}/jpg', exist_ok=True); T = json.load(open('tools/guide/topics.json', encoding='utf-8')); n = 0
def web(im, name, w=1440):
    im = im.convert('RGB'); j = min(w, 1200); im.resize((j, round(im.height * j / im.width)), Image.LANCZOS).save(f'{S}/jpg/{name}.jpg', quality=80, optimize=True);  # small pictures for the PDFs
    im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(f'{D}/{name}.webp', quality=82, method=6)
for g in json.load(open(f'{S}/steps.json', encoding='utf-8')):
    for i, s in enumerate(g['steps']):
        im = Image.open(f"{S}/{s['after'] if s['kind'] == 'type' and s.get('after') else s['img']}").convert('RGB')
        if s['box']:
            x, y, w, h = [v * 2 for v in s['box']]; ImageDraw.Draw(im).rounded_rectangle([max(4, x - 12), max(4, y - 12), min(2555, x + w + 12), min(1435, y + h + 12)], 18, outline=T['color'][g['id']], width=9)
        web(im, f"{g['id']}-{i + 1}"); n += 1
web(Image.open(f'{S}/home.png'), 'home'); [web(Image.open(f'{S}/phone-{p}.png'), f'phone-{p}', 480) for p in ('home', 'marks', 'class')]; print(n, 'steps')
