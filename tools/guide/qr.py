"""QR codes with the mark of Teachers Hub. Each one is read back before it counts as made. Needs segno, Pillow and OpenCV."""
import json, os, segno, cv2
from PIL import Image, ImageDraw
T = json.load(open('tools/guide/topics.json', encoding='utf-8')); D = 'public/guide/qr'; os.makedirs(D, exist_ok=True)
L = {'app': T['site'], 'guide': T['guide'], 'presentation': T['guide'] + 'presentation.html', 'user-guide': T['guide'] + 'pdf/user-guide.pdf', 'github': T['repo']} | {f'video-{k}': f"{T['guide']}#{k}" for k in T['color']}
for n, u in L.items():
    q = segno.make(u, error='h', micro=False); k = 1000 // (q.symbol_size(border=3)[0]); f = f'{D}/{n}.png'; q.save(f, scale=k, border=3, dark='#161B22', light='#FFFFFF'); im = Image.open(f).convert('RGB'); s = im.width; d = ImageDraw.Draw(im); r = s * .095; m = s / 2; d.rounded_rectangle([m - r, m - r, m + r, m + r], r * .3, fill='white'); z = r * 1.45 / 60
    for P in ([4, 15.5, 40, 1, 40, 20.5, 4, 35], [20, 39.5, 56, 25, 56, 44.5, 20, 59]): d.polygon([(m - 30 * z + P[i] * z, m - 30 * z + P[i + 1] * z) for i in range(0, 8, 2)], fill=T['color'].get(n.replace('video-', ''), '#2855E8'))
    im.save(f, optimize=True); got = cv2.QRCodeDetector().detectAndDecode(cv2.imread(f))[0]; assert got == u, (n, got, u)
print(len(L), 'QR codes made and read back')
