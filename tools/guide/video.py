"""Makes the guide videos (MP4 with a spoken text and captions) and the animated pictures (GIF) from the filmed steps.
python tools/guide/video.py <guide> ...   Needs Pillow, OpenCV, NumPy, imageio-ffmpeg and a Windows voice."""
import json, os, re, subprocess, sys, wave, cv2, numpy as np, imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont, ImageFilter
SRC, OUT, FF = 'tests/shots/guide', 'public/guide', imageio_ffmpeg.get_ffmpeg_exe(); T = json.load(open('tools/guide/topics.json', encoding='utf-8')); W, H, FPS = 1920, 1080, 25
SW, SH, SX, SY = 1504, 846, 208, 48
def font(n, s, w):
    f = ImageFont.truetype(f'public/fonts/{n}-latin-wght-normal.woff2', s); f.set_variation_by_axes([w]); return f
def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def ease(x): x = min(1, max(0, x)); return x * x * (3 - 2 * x)
def wrap(d, t, f, w):
    L, c = [], ''
    for x in t.split():
        n = (c + ' ' + x).strip()
        if d.textlength(n, font=f) > w and c: L.append(c); c = x
        else: c = n
    return L + [c]
def back(c):
    a, b = np.array(rgb(c), float), np.array(rgb(c), float) * .42 + np.array([10, 13, 20]); g = (np.linspace(0, 1, W)[None, :, None] * .6 + np.linspace(0, 1, H)[:, None, None] * .4); return Image.fromarray((a * (1 - g) + b * g).astype('uint8'))
def mark(d, x, y, s, c='#FFFFFF'):
    for P in ([4, 15.5, 40, 1, 40, 20.5, 4, 35], [20, 39.5, 56, 25, 56, 44.5, 20, 59]): d.polygon([(x + P[i] * s, y + P[i + 1] * s) for i in range(0, 8, 2)], fill=c)
def card(c, big, small, last=False):
    im = back(c); d = ImageDraw.Draw(im); mark(d, 160, 150, 1.7); d.text((280, 168), 'Teachers Hub', font=font('jost', 52, 700), fill='white'); f = font('jost', 104, 700); y = 400
    for l in wrap(d, big, f, 1000 if last else 1500): d.text((160, y), l, font=f, fill='white'); y += 118
    for l in wrap(d, small, font('roboto', 42, 400), 1000 if last else 1500): d.text((160, y + 26), l, font=font('roboto', 42, 400), fill='#E8EDF6'); y += 58
    if last: q = Image.open('public/guide/qr/guide.png').convert('RGB').resize((460, 460)); d.rounded_rectangle([1270, 310, 1770, 810], 28, fill='white'); im.paste(q, (1290, 330)); d.text((1520, 850), 'Scan for all guides', font=font('roboto', 36, 500), fill='white', anchor='mm')
    return np.asarray(im)[:, :, ::-1].copy()
def frame(c, n, of, text):
    im = back(c); sh = Image.new('L', (W, H), 0); ImageDraw.Draw(sh).rounded_rectangle([SX, SY + 16, SX + SW, SY + SH + 16], 18, fill=120); im.paste(Image.new('RGB', (W, H), '#05070B'), (0, 0), sh.filter(ImageFilter.GaussianBlur(22))); d = ImageDraw.Draw(im)
    f = font('roboto', 40, 500); L = wrap(d, text, f, 1370)
    if len(L) > 2: f = font('roboto', 35, 500); L = wrap(d, text, f, 1390)
    assert len(L) < 4, text
    cy = 987; d.ellipse([SX, cy - 46, SX + 92, cy + 46], fill='white'); d.text((SX + 46, cy), str(n), font=font('jost', 48, 700), fill=c, anchor='mm'); h = 50 if len(L) < 3 else 43
    for i, l in enumerate(L): d.text((SX + 122, cy + (i - (len(L) - 1) / 2) * h), l, font=f, fill='white', anchor='lm')
    for i in range(of): a = SX + i * (SW + 8) / of; d.rounded_rectangle([a, 1058, a + (SW + 8) / of - 8, 1065], 3, fill='#FFFFFF' if i < n else tuple(int(v * .55 + 40) for v in rgb(c)))
    return np.asarray(im)[:, :, ::-1].copy()
def speak(G):
    """One WAV for each sentence, with the voice of Windows."""
    say = lambda t: re.sub(r'\bNIED\b', 'N I E D', t.replace('teachers-hub-na.web.app', 'teachers hub, N A, dot web dot app').replace('PDF', 'P D F')); d = f'{SRC}/voice'; os.makedirs(d, exist_ok=True); J = [{'f': os.path.abspath(f'{d}/{G["id"]}-{i}.wav'), 't': say(s['say'])} for i, s in enumerate(G['steps'])]; json.dump(J, open(f'{d}/{G["id"]}.json', 'w', encoding='utf-8'))
    subprocess.run(['powershell', '-NoProfile', '-Command', f"Add-Type -AssemblyName System.Speech; $s = New-Object System.Speech.Synthesis.SpeechSynthesizer; $s.SelectVoice('Microsoft Hazel Desktop'); $s.Rate = 0; $o = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(22050, 'Sixteen', 'Mono'); $j = Get-Content -Raw -Encoding UTF8 '{d}/{G['id']}.json' | ConvertFrom-Json; foreach ($x in $j) {{ $s.SetOutputToWaveFile($x.f, $o); $s.Speak($x.t) }}; $s.Dispose()"], check=True)
    r = []
    for j in J:
        with wave.open(j['f']) as w: r.append(np.frombuffer(w.readframes(w.getnframes()), '<i2'))
    return r
MASK = Image.new('L', (SW * 2, SH * 2), 0); ImageDraw.Draw(MASK).rounded_rectangle([0, 0, SW * 2 - 1, SH * 2 - 1], 32, fill=255); MASK = (np.asarray(MASK.resize((SW, SH), Image.LANCZOS)) / 255.)[:, :, None].astype('float32')
def load(n): return cv2.resize(cv2.imread(f'{SRC}/{n}'), (2560, 1440), interpolation=cv2.INTER_AREA)
def pointer(im, x, y, down):
    P = np.array([[0, 0], [0, 34], [8, 27], [14, 41], [20, 38], [14, 25], [25, 25]], float) * (1.05 if down else 1.25) + [x, y]; P = np.round(P * 16).astype('int32'); cv2.fillPoly(im, [P], (22, 18, 16), cv2.LINE_AA, 4); cv2.polylines(im, [P], True, (255, 255, 255), 3, cv2.LINE_AA, 4)
def make(G):
    c = T['color'][G['id']]; bgr = rgb(c)[::-1]; A = speak(G); os.makedirs(f'{OUT}/video', exist_ok=True); os.makedirs(f'{OUT}/gif', exist_ok=True); name = f'{OUT}/video/{G["id"]}'; hold = 2.8; dur = [max(3.4, len(a) / 22050 + 1.3) for a in A]; total = hold + sum(dur) + 3.6
    snd = np.zeros(int(total * 22050) + 22050, 'int16'); t = hold; vtt = ['WEBVTT', '']; ts = lambda x: f'{int(x // 60):02d}:{x % 60:06.3f}'; marks = []
    for a, d, s in zip(A, dur, G['steps']): i = int((t + .45) * 22050); snd[i:i + len(a)] = a; vtt += [f'{ts(t)} --> {ts(t + d)}', s['say'], '']; marks.append(round(t, 2)); t += d
    wav = f'{SRC}/voice/{G["id"]}.wav'
    with wave.open(wav, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(22050); w.writeframes(snd[:int(total * 22050)].tobytes())
    open(name + '.vtt', 'w', encoding='utf-8', newline='\n').write('\n'.join(vtt))
    p = subprocess.Popen([FF, '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', wav, '-c:v', 'libx264', '-preset', 'medium', '-crf', '28', '-tune', 'animation', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '80k', '-movflags', '+faststart', '-shortest', name + '.mp4'], stdin=subprocess.PIPE); put = lambda f: p.stdin.write(f.tobytes())
    prev = card(c, G['title'], G['about']); cv2.imwrite(name + '.jpg', cv2.resize(prev, (1280, 720), interpolation=cv2.INTER_AREA), [1, 84])
    for _ in range(int(hold * FPS)): put(prev)
    last, pos = prev, (640., 640.)
    for n, (s, d) in enumerate(zip(G['steps'], dur)):
        base = frame(c, n + 1, len(G['steps']), s['say']); a, b = load(s['img']), load(s['after']) if s.get('after') else None; B = s['box']; N = round(d * FPS); big = not B or B[2] * B[3] > 260000 or B[2] > 800
        z = 1.0 if big else 1.45; cx, cy = (B[0] + B[2] / 2, B[1] + B[3] / 2) if B else (640, 360); act = 2.1 if s['kind'] != 'look' else 1e9; tx, ty = (min(cx, B[0] + 150) if B and s['kind'] == 'type' else cx + (B[2] * .28 if B else 0), cy + (B[3] * .22 if B else 0))
        for i in range(N):
            t = i / FPS; k = ease((t - .35) / 1.1); zz = 1 + (z - 1) * k + (.03 * k if not B else 0); vw, vh = 1280 / zz, 720 / zz; x0 = min(1280 - vw, max(0, cx - vw / 2)); y0 = min(720 - vh, max(0, cy - vh / 2)); q = SW / vw
            src = a
            if b is not None and t > act + .2: m = ease((t - act - .2) / .3); src = b if m >= 1 else cv2.addWeighted(a, 1 - m, b, m, 0)
            v = cv2.warpAffine(src, np.array([[q / 2, 0, -x0 * q], [0, q / 2, -y0 * q]]), (SW, SH), flags=cv2.INTER_AREA if q < 1.6 else cv2.INTER_LINEAR)
            if B:
                g = ease((t - .9) / .5)
                if g > 0:
                    pad = 6 + 14 * (1 - g); R = [int((B[0] - pad - x0) * q), int((B[1] - pad - y0) * q), int((B[0] + B[2] + pad - x0) * q), int((B[1] + B[3] + pad - y0) * q)]; o = v.copy()
                    dim = np.full((SH, SW), .90 if not big else 1, 'float32'); cv2.rectangle(dim, (R[0], R[1]), (R[2], R[3]), 1., -1); o = (o * (1 - g * (1 - dim[:, :, None]))).astype('uint8'); cv2.rectangle(o, (max(3, R[0]), max(3, R[1])), (min(SW - 4, R[2]), min(SH - 4, R[3])), bgr, 6, cv2.LINE_AA); v = cv2.addWeighted(v, 1 - g, o, g, 0)
                if s['kind'] != 'look':
                    e = ease((t - .7) / 1.1); X, Y = pos[0] + (tx - pos[0]) * e, pos[1] + (ty - pos[1]) * e; u, w = (X - x0) * q, (Y - y0) * q; r = (t - act) / .5
                    if 0 < r < 1: o = v.copy(); cv2.circle(o, (int(u), int(w)), int(14 + 60 * r), bgr, -1, cv2.LINE_AA); v = cv2.addWeighted(v, .5 + .5 * r, o, .5 - .5 * r, 0)
                    pointer(v, u, w, 0 < t - act < .18)
            f = base.copy(); r = f[SY:SY + SH, SX:SX + SW]; f[SY:SY + SH, SX:SX + SW] = (v * MASK + r * (1 - MASK)).astype('uint8')
            if t < .35: m = ease(t / .35); f = cv2.addWeighted(last, 1 - m, f, m, 0)
            put(f)
        last = f
        if B and s['kind'] != 'look': pos = (tx, ty)
    end = card(c, 'Now you try it', 'teachers-hub-na.web.app', True)
    for i in range(int(3.6 * FPS)): put(end if i > 9 else cv2.addWeighted(last, 1 - i / 10, end, i / 10, 0))
    p.stdin.close(); assert p.wait() == 0
    subprocess.run([FF, '-y', '-loglevel', 'error', '-ss', str(hold), '-t', str(sum(dur)), '-i', name + '.mp4', '-filter_complex', 'setpts=0.62*PTS,fps=7,scale=800:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', '-loop', '0', f'{OUT}/gif/{G["id"]}.gif'], check=True)
    json.dump({'seconds': round(total), 'at': marks}, open(f'{SRC}/voice/{G["id"]}-time.json', 'w')); print(G['id'], round(total), 's', os.path.getsize(name + '.mp4') // 1024, 'KB', os.path.getsize(f'{OUT}/gif/{G["id"]}.gif') // 1024, 'KB gif', flush=True)
if __name__ == '__main__':
    L = json.load(open(f'{SRC}/steps.json', encoding='utf-8')); L.insert(0, {'id': 'tour', 'title': 'Teachers Hub in one minute', 'about': 'Planning, teaching and marking for Namibian schools', 'steps': [{'img': a, 'box': b, 'say': t, 'kind': 'look'} for a, b, t in T['tour']]})
    for G in L:
        if G['id'] in sys.argv[1:] or len(sys.argv) < 2: make(G)
