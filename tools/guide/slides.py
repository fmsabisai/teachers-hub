"""The PowerPoint slides, and small pictures of the documents. Needs python-pptx, pymupdf and Pillow. Run after build.mjs."""
import json, os, pymupdf
from PIL import Image
from pptx import Presentation
from pptx.util import Emu, Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR
from pptx.oxml import parse_xml
S, O = 'tests/shots/guide', 'public/guide'; J = json.load(open(f'{S}/slides.json', encoding='utf-8')); P = Presentation(); U = 12192000 / 1600; P.slide_width, P.slide_height = Emu(12192000), Emu(6858000); u = lambda *a: [Emu(int(x * U)) for x in a]; WHITE = RGBColor(255, 255, 255); hexc = lambda h: RGBColor.from_string(h[1:]); dark = lambda h: RGBColor(*[int(int(h[i:i + 2], 16) * .42 + 8) for i in (1, 3, 5)])
def text(s, t, x, y, w, h, size, bold=False, font='Segoe UI', anchor=MSO_ANCHOR.TOP):
    f = s.shapes.add_textbox(*u(x, y, w, h)).text_frame; f.word_wrap = True; f.vertical_anchor = anchor
    for i, l in enumerate(t if isinstance(t, list) else [t]):
        p = f.paragraphs[0] if not i else f.add_paragraph(); r = p.add_run(); r.text = l; r.font.size = Pt(size); r.font.bold = bold; r.font.name = font; r.font.color.rgb = WHITE; p.space_after = Pt(12)
def title(s, t, x, y, w, h, size, anchor=MSO_ANCHOR.TOP):
    b = s.shapes.title; b.left, b.top, b.width, b.height = u(x, y, w, h); f = b.text_frame; f.word_wrap = True; f.vertical_anchor = anchor; f.text = t; p = f.paragraphs[0]; p.alignment = 1; r = p.runs[0].font; r.size = Pt(size); r.bold = True; r.name = 'Segoe UI Semibold'; r.color.rgb = WHITE
def pic(s, n, x, y, w, alt):
    f = f'{S}/jpg/{n}.jpg' if os.path.exists(f'{S}/jpg/{n}.jpg') else n; g = s.shapes.add_picture(f, *u(x, y), width=u(w)[0]); g._element.nvPicPr.cNvPr.set('descr', alt); return g
def logo(s, x, y, k):
    for q in ([(4, 15.5), (40, 1), (40, 20.5), (4, 35)], [(20, 39.5), (56, 25), (56, 44.5), (20, 59)]):
        b = s.shapes.build_freeform(*[int((v * k + o) * U) for v, o in zip(q[0], (x, y))]); b.add_line_segments([(int((a * k + x) * U), int((c * k + y) * U)) for a, c in q[1:]]); g = b.convert_to_shape(); g.fill.solid(); g.fill.fore_color.rgb = WHITE; g.line.fill.background()
for d in J['SLIDES']:
    s = P.slides.add_slide(P.slide_layouts[5]); c = J['C'][d['c']]; f = s.background.fill; f.gradient(); f.gradient_angle = 315; f.gradient_stops[0].color.rgb = hexc(c); f.gradient_stops[1].color.rgb = dark(c); k = d['k']
    if k == 'title': logo(s, 130, 200, 2.4); title(s, d['t'], 120, 360, 1300, 190, 80); text(s, d['p'], 125, 560, 1300, 90, 28)
    elif k in ('shot', 'phones'):
        title(s, d['t'], 80, 180, 450, 330, 34, MSO_ANCHOR.BOTTOM); text(s, d['p'], 80, 530, 440, 260, 18)
        if k == 'shot': pic(s, d['i'], 560, 168, 1000, d['p'])
        else: [pic(s, n, 590 + i * 325, 130, 300, 'Teachers Hub on a phone') for i, n in enumerate(d['i'])]
    elif k == 'number': text(s, d['big'], 120, 130, 900, 300, 170, True); title(s, d['t'], 120, 460, 1300, 110, 44); text(s, d['p'], 125, 590, 1200, 160, 20)
    elif k == 'list':
        title(s, d['t'], 120, 130, 1350, 120, 46)
        for i, l in enumerate(d['l']):
            b = s.shapes.add_shape(MSO_SHAPE.OVAL, *u(130, 338 + i * 105, 24, 24)); b.fill.solid(); b.fill.fore_color.rgb = WHITE; b.line.fill.background(); text(s, l, 185, 315 + i * 105, 1250, 80, 26)
    elif k == 'steps':
        title(s, d['t'], 120, 90, 1350, 120, 46)
        for i, l in enumerate(d['l']): x, y = 120 + i % 3 * 460, 260 + i // 3 * 280; b = s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, *u(x, y, 430, 240)); b.adjustments[0] = .07; b.fill.solid(); b.fill.fore_color.rgb = dark(c); b.line.fill.background(); text(s, str(i + 1), x + 25, y + 15, 200, 100, 44, True); text(s, l, x + 25, y + 135, 390, 90, 21)
    else: title(s, d['t'], 120, 320, 800, 130, 54); text(s, d['p'], 125, 470, 800, 100, 26); pic(s, f'{O}/qr/app.png', 960, 200, 500, 'QR code of teachers-hub-na.web.app')
    s.notes_slide.notes_text_frame.text = d.get('n') or d.get('p', '')
    s._element.insert_element_before(parse_xml('<p:transition xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" spd="med"><p:push dir="l"/></p:transition>'), 'p:timing', 'p:extLst')
P.core_properties.title, P.core_properties.author = 'Teachers Hub', 'Teachers Hub'; P.save(f'{O}/Teachers-Hub-presentation.pptx')
def small(im, n): im.convert('RGB').resize((round(im.width * 460 / im.height), 460) if im.height > im.width else (380, round(im.height * 380 / im.width)), Image.LANCZOS).save(f'{O}/img/cover-{n}.webp', quality=84)
for n, *_ in J['DOCS']: x = pymupdf.open(f'{O}/pdf/{n}.pdf')[0].get_pixmap(dpi=90); small(Image.frombytes('RGB', (x.width, x.height), x.samples), n)
small(Image.open(f'{S}/cover-slides.png'), 'slides'); h = open(f'{O}/index.html', encoding='utf-8').read(); mb = lambda f: f'{os.path.getsize(f) / 1048576:.1f} MB'
for n, *_ in J['DOCS']: h = h.replace(f'@@{n}@@', mb(f'{O}/pdf/{n}.pdf'))
h = h.replace('@@pptx@@', mb(f'{O}/Teachers-Hub-presentation.pptx')); assert '@@' not in h; open(f'{O}/index.html', 'w', encoding='utf-8', newline='\n').write(h); print('slides', mb(f'{O}/Teachers-Hub-presentation.pptx'))
