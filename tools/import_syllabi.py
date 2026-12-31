"""Turns NIED syllabus PDFs into one structure. Usage: python tools/import_syllabi.py <folder with pdfs and table caches> [id ...]
A table cache <id>.json is made from the PDF when it is not there yet (slow).
Output: public/data/syllabi/<id>.json and index.json.
{id, subject, phase, grades, year, source, quality, count, themes:[{name, grade, topics:[{name, groups:[{g:[general], s:[{t, sub}]}]}]}], assessment}"""
import sys, json, re, os, warnings
warnings.filterwarnings('ignore'); sys.stdout.reconfigure(encoding='utf-8')
import pymupdf
D = sys.argv[1]; only = set(sys.argv[2:]); OUT = 'public/data/syllabi'; os.makedirs(OUT, exist_ok=True)
GEN = re.compile(r'(general|learning)\s+objective|^objectives?\b|learners\s+will\b|^skills? and objectives|algemene|leerdoelwit|allgemeine|grobziele|mbwalan|opamutandako|ombaranga|yitambo (mwan|yan|yopa|yopo)|vitambotamununo|kakaretso|milibo (feela|yazetu|yazeitu)|hoa.?n.{1,3}aixa|khora.uisa', re.I)
SPE = re.compile(r'competenc|specific\s+objective|^specific$|should\s+be\s+able|^objectives$|spesifieke|vaardig|spezifisch|feinziele|sprachkompetenz|okonda(n)?dalunde|ozondjenenisiwa|vyukiliro|yene-?\s?yene|vyene|tseneletseng|kabutungi|swanela ku|.-aisa', re.I)
THE = re.compile(r'theme|topic|discipline|^skills?$|content|sub-?skill|component', re.I)
BUL = '•●▪■◆♦\uf0b7\uf0a7\uf0d8\uf0fc\uf06e\uf076➢➤✓·∙'
MAIN = re.compile(rf'^\s*(?:[{BUL}]|\(?[a-z]\)(?=\s|$)|\d+(?:\.\d+)+\.?(?=\s)|\d{{1,2}}[.)](?=\s))\s*')
SUB = re.compile(r'^\s*(?:[-–—o◦](?=\s|$)|\((?:i|ii|iii|iv|v|vi|vii|viii|ix|x|xi|xii)\)(?=\s|$)|[\uf02d\uf0de\uf0e8*])\s*')
sq = lambda s: re.sub(r'\s+', ' ', re.sub(r'[\uf000-\uf8ff\u200b\u00ad]', ' ', s or '')).strip()
FOOT = re.compile(r'syllabus.{0,60}(NIED|20\d\d)|NIED\s*20\d\d|^\d{1,3}$', re.I)
WORD = r'(?:Grades?|Graad|Xraa?t|Ondon?do|Harade|Ntambondunge|Seema|Sitopa|Ngcara|Klasse)'
GRADE = re.compile(WORD + r'\s*:?\s*(\d{1,2})(?:\s*(?:-|–|to|and|&)\s*(\d{1,2}))?', re.I)
def grade_of(s, allowed):
    m = GRADE.search(s or '')
    if not m: return None
    a = int(m[1]); b = int(m[2] or a); g = [str(x) for x in range(a, b + 1) if str(x) in allowed]
    return g or None
def tidy(s): return re.sub(r'[\s,:–-]*\(?\s*(?:continue[ds]?|cont\b|contd)[.…]*\s*\)?[.…]*\s*$', '', sq(s), flags=re.I).strip()
def items(cell):
    """Bulleted cell -> (continuation of the row before, [{t, sub}])."""
    out, lead, cur = [], [], None; lines = [l for l in (cell or '').split('\n') if l.strip()]
    marked = any(MAIN.match(l) for l in lines)
    for l in lines:
        m, s = MAIN.match(l), SUB.match(l)
        if s and (out or lead) and not (m and l.strip()[0] in BUL): body = l[s.end():]; (out[-1]['sub'].append(body) if out else lead.append(body)); cur = 'sub' if out else 'lead'
        elif m: out.append({'t': l[m.end():], 'sub': []}); cur = 't'
        elif s and not marked: out.append({'t': l[s.end():], 'sub': []}); marked = True; cur = 't'; SUBASMAIN = True
        elif cur == 'sub': out[-1]['sub'][-1] += ' ' + l
        elif cur == 't': out[-1]['t'] += ' ' + l
        else: lead.append(l); cur = 'lead'
    for i in out: i['t'] = sq(i['t']); i['sub'] = [x for x in map(sq, i['sub']) if x]
    return sq(' '.join(lead)), [i for i in out if i['t'] or i['sub']]
class Tree:
    def __init__(self, grades): self.t = []; self.all = grades; self.now = {}
    def theme(self, name, g):
        n = tidy(name)
        if not n: return
        for t in self.t:
            if t['name'].lower() == n.lower() and t['grade'] == g: self.now[g] = [t, None]; return
        t = {'name': n[:160], 'grade': g, 'topics': []}; self.t.append(t); self.now[g] = [t, None]
    def topic(self, name, g):
        n = tidy(name)
        if not n: return
        if g not in self.now: self.theme('Content', g)
        th = self.now[g][0]
        p = next((p for p in th['topics'] if p['name'].lower() == n.lower()), None)
        if not p: p = {'name': n[:160], 'groups': []}; th['topics'].append(p)
        self.now[g][1] = p
    def add(self, gen, spec, g):
        if g not in self.now: self.theme('Content', g)
        th, p = self.now[g]
        if not p: self.topic_blank(g); p = self.now[g][1]
        lead, li = spec; gl, gi = gen; gens = [i['t'] + (': ' + '; '.join(i['sub']) if i['sub'] else '') for i in gi]; gens = [x for x in map(tidy, gens) if x]; last = p['groups'][-1] if p['groups'] else None
        if last and gens and last['g'] and gens[0].lower() == last['g'][-1].lower(): gens = gens[1:]; gl = '' if not gens else gl
        if gl:
            if gens or not p['groups'] or not li or len(gl) > 25 and re.match(r'(know|understand|be able|develop|demonstrate|explore|appreciate|acquire|realise|recogni[sz]e|learn|use|apply|gain|be aware)', gl, re.I): gens = [gl] + gens
            else: p['groups'][-1]['g'] = [x for x in p['groups'][-1]['g'][:-1]] + [sq((p['groups'][-1]['g'] or [''])[-1] + ' ' + gl)]
        if lead:
            prev = p['groups'][-1]['s'] if p['groups'] else []
            if prev and not gens: (prev[-1]['sub'].__setitem__(-1, prev[-1]['sub'][-1] + ' ' + lead) if prev[-1]['sub'] else prev[-1].__setitem__('t', prev[-1]['t'] + ' ' + lead))
            else: li = [{'t': lead, 'sub': []}] + li
        if gens or not p['groups']: p['groups'].append({'g': gens, 's': []})
        p['groups'][-1]['s'] += li
    def topic_blank(self, g):
        th = self.now[g][0]; p = {'name': '', 'groups': []}; th['topics'].append(p); self.now[g][1] = p
def heading(t, name, grades, themecol=True):
    """A heading can hold a theme and its first topic: '4. Technology / 4.1 Structures'."""
    parts, cur = [], ''
    for l in [x.strip() for x in name.split('\n') if x.strip()]:
        if cur and re.match(r'^(\d+(\.\d+)*\.?\s|theme|topic|\([a-z]\)\s)', l, re.I): parts.append(cur); cur = l
        else: cur = (cur + ' ' + l).strip()
    if cur: parts.append(cur)
    for p in parts:
        p = tidy(p)
        if not p or len(p) > 220: continue
        sub = re.match(r'^(\d+\.\d+|\([a-z]\)|sub-?topic)', p, re.I); top = re.match(r'^(theme|topic|unit|skill)\s*:?\s*\d|^\d+\.?\s*[^\d.]', p, re.I) or (p.isupper() and len(p) > 3)
        for g in grades: (t.topic if sub or not top else t.theme)(p, g)
def grade_row(rows, allowed):
    """A heading row with one column for each grade, in any language."""
    for n in range(min(5, len(rows))):
        c = [sq(x) for x in rows[n]]; at = [(i, grade_of(x, allowed)) for i, x in enumerate(c) if len(x) < 160 and re.match(r'^(?:\W*competencies?\W*)?' + WORD, x, re.I) and grade_of(x, allowed)]
        if len({tuple(g) for _, g in at}) < 2 or any(re.search(rf'[{BUL}]', x or '') for x in rows[n]): continue
        first = at[0][0]
        if first == 0: return 'skip'
        up = [sq(x) for x in rows[n - 1]] if n else []; gens = [i for i in range(first) if GEN.search(c[i]) or (i < len(up) and GEN.search(up[i]))]; gen = gens[-1] if gens else 0
        pre = [sq(x) for r in rows[:n] for x in r if sq(x) and sum(bool(sq(y)) for y in r) == 1 and not GEN.search(sq(x))]
        
        if not any(re.search(rf'[{BUL}]', x or '') for r in rows[n + 1:] for x in r): return 'skip'
        return n + 1, (0 if gen else None), gen, at, pre
    return None
def header(rows, allowed):
    """Finds the heading row. Gives (number of heading rows, theme column, general column, [(specific column, grades)])."""
    gr = grade_row(rows, allowed)
    if gr: return gr
    for n in range(min(4, len(rows))):
        c = [sq(x) for x in rows[n]]; gen = next((i for i, x in enumerate(c) if x and GEN.search(x) and not re.search('assessment', x, re.I)), None)
        if gen is None: continue
        spec = [i for i, x in enumerate(c) if i > gen and x and SPE.search(x)]
        if not spec: continue
        two = [sq(x) for x in rows[n + 1]] if n + 1 < len(rows) else []; cols, used = [], n + 1
        if two and sum(bool(GRADE.search(x)) for x in two) >= 1 and not any(re.search(rf'[{BUL}]', x or '') for x in rows[n + 1]):
            cols = [(i, grade_of(x, allowed)) for i, x in enumerate(two) if i > gen and GRADE.search(x)]; used = n + 2
        if not cols: cols = [(i, grade_of(c[i], allowed)) for i in spec]
        if len(cols) == 1 and cols[0][1] is None: cols = [(cols[0][0], grade_of(c[gen], allowed) or grade_of(' '.join(c[:gen]), allowed))]
        pre = [sq(x) for r in rows[:n] for x in r if sq(x)]; pg = next((grade_of(x, allowed) for x in pre if len(x) < 30 and grade_of(x, allowed)), None)
        if pg and all(g is None for _, g in cols): cols = [(i, pg) for i, _ in cols]; pre = [x for x in pre if not grade_of(x, allowed)]
        th = next((i for i in range(gen) if c[i]), None)
        return used, th, gen, cols, pre
    return None
def tables(o):
    f = os.path.join(D, o['id'] + '.json')
    if not os.path.exists(f):
        d = pymupdf.open(os.path.join(D, o['file'])); r = [(p.number + 1, t.extract()) for p in d for t in p.find_tables().tables]; json.dump(r, open(f, 'w', encoding='utf-8'), ensure_ascii=False)
    return json.load(open(f, encoding='utf-8'))
def loose_headings(page, rows, start):
    """Lines on the page between the table before and this one. Gives the lines and where this table starts."""
    lines = [l.strip() for l in page.get_text().split('\n')]; first = next((c for r in rows for c in r if c and c.strip()), ''); k = sq(first.split('\n')[0]); at = next((i for i, l in enumerate(lines) if i >= start and k and sq(l) and (sq(l) == k or (len(sq(l)) >= 6 and k.startswith(sq(l))))), None)
    return ([], start) if at is None else (lines[start:at], at + 1)
KHOE = str.maketrans({'Æ': 'ǁ', 'Å': 'ǀ', '¸': 'ǂ', 'æ': '!', 'ƒ': 'ā', '¡': 'ū', '¶': 'Ā', 'Ÿ': 'Ū', '™': 'Ō', '¢': 'ī', '½': 'ō'})
def run(o, usectx=True):
    d = pymupdf.open(os.path.join(D, o['file'])); allowed = o['grades'] or ['']; T = Tree(allowed); H = None; ctx = None; last = 0; prevpage = 0; start = 0
    for pg, rows in tables(o):
        rows = [r for r in rows if any(sq(x) for x in r)]
        if not rows: continue
        page = d[pg - 1]; start = start if pg == prevpage else 0; above, start = loose_headings(page, rows, start); h = header(rows, allowed); n = len(rows[0])
        if h == 'skip' or (h and re.search('summary of', ' '.join(h[4]), re.I)): prevpage = pg; H = None; continue
        for l in (above if h else []):
            if FOOT.search(l) and not re.match(r'^\s*\d*\.?\d*\s*(learning )?content', l, re.I): continue
            g = grade_of(l, allowed)
            if usectx and g and len(l) < 90 and len(g) == 1: ctx = g
        if h:
            used, th, gen, cols, pre = h; H = (n, th, gen, cols); body = rows[used:]
            if usectx and any(g for _, g in cols) and len(cols) == 1: ctx = cols[0][1]
            gs = sorted({x for _, g in cols for x in (g or ctx or allowed)}, key=lambda x: int(x or 0))
            for l in above:
                if len(l) < 110 and re.match(r'^(theme|topic|skill|unit|component)\s*:?\s*\d|^(theme|topic|skill)\s*:', l, re.I): heading(T, l, gs)
            if th is None:
                for l in above[-14:]:
                    m = re.match(r'^(?:\d+(?:\.\d+)*\.?\s+)?((?:listening|speaking|reading|writing|grammar|literature|language|vocabulary|viewing|phonolog|directed|continuous|summary|usage|drama|poetry|prose)[^.]{0,60})$', l, re.I)
                    if m: [T.theme(m[1], g) for g in gs]
            for l in pre: heading(T, l, gs)
        elif H and n == H[0] and pg - last <= 1: th, gen, cols = H[1:]; body = rows; gs = sorted({x for _, g in cols for x in (g or ctx or allowed)}, key=lambda x: int(x or 0))
        else: prevpage = pg; continue
        last = pg; prevpage = pg
        for r in body:
            full = [i for i, x in enumerate(r) if sq(x)]
            if not full: continue
            joined = sq(r[full[0]])
            if len(full) == 1 and not re.search(rf'[{BUL}]', r[full[0]]) and full[0] <= max(gen, 0) and len(joined) < 170 and not re.match(r'^\s*[-–]', r[full[0]]): heading(T, r[full[0]], gs); continue
            if sum(bool(GEN.search(sq(x)) or SPE.search(sq(x))) and len(sq(x)) < 90 for x in r) >= 2: continue
            if sum(sq(x).endswith(':') and len(sq(x)) < 110 and not re.search(rf'[{BUL}]', x) for x in r if x) >= 2: continue
            if th is not None and sq(r[th]): heading(T, r[th], gs)
            if th is not None:
                for i in range(th + 1, gen):
                    if sq(r[i]): [T.topic(r[i], g) for g in gs]
            ends = [c for c, _ in cols[1:]] + [n]; general = items('\n'.join(x for x in r[gen:cols[0][0]] if x))
            for (c, g), e in zip(cols, ends):
                sp = items('\n'.join(x for x in r[c:e] if x))
                if sp[0] or sp[1] or general[0] or general[1]:
                    for x in (g or ctx or allowed): T.add(general, sp, x)
    themes = []
    for t in T.t:
        for p in t['topics']: p['groups'] = [q for q in p['groups'] if q['g'] or q['s']]
        t['topics'] = [p for p in t['topics'] if p['groups']]
        t['name'] = re.sub(r'^(\d+)\. (\d)\b', r'\1.\2', t['name']); merged = []
        for p in t['topics']:
            if merged and not p['name'] and not merged[-1]['name']: merged[-1]['groups'] += p['groups']
            else: merged.append(p)
        t['topics'] = merged
        if t['topics'] and not re.search(r'summary of (the )?(learning )?content', t['name'], re.I): themes.append(t)
    order = {g: i for i, g in enumerate(allowed)}; themes.sort(key=lambda t: order.get(t['grade'], 0))
    per = {g: sum(len(q['s']) for t in themes if t['grade'] == g for p in t['topics'] for q in p['groups']) for g in allowed}
    if usectx and o['phase'] == 'NSSCO' and min(per.values()) == 0 < max(per.values()): 
        full = max(per, key=per.get); themes = [dict(t, grade=g) for g in allowed for t in themes if t['grade'] == full]; per = {g: per[full] for g in allowed}
    text = [p.get_text() for p in d]; a = next((i for i in range(4, len(text)) if re.search(r'^\s*(\d+\.?\s*)?\n?\s*ASSESSMENT\b', text[i], re.M) and not re.search(r'\.{6}', text[i])), None)
    assess = re.sub(r'[ \t]+', ' ', re.sub(r'\n\s*\n+', '\n', '\n'.join(text[a:a + 14]))) [:24000] if a else ''
    low = min(per.values()); quality = 'good' if low >= {'NSSCO': 25, 'Junior Primary': 8}.get(o['phase'], 12) else 'partial' if sum(per.values()) >= 5 else 'none'
    out = {k: o[k] for k in ('id', 'subject', 'phase', 'grades', 'year')} | {'source': o['url'], 'quality': quality, 'count': per, 'themes': themes, 'assessment': assess}
    if 'Khoekhoegowab' in o['subject']:
        out['themes'] = json.loads(json.dumps(themes, ensure_ascii=False).translate(KHOE)); out['quality'] = 'partial' if quality == 'good' else quality; out['note'] = 'The PDF uses an old font for click letters. They were converted; compare names and words with the original.'
    json.dump(out, open(f'{OUT}/{o["id"]}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); return out
if __name__ == '__main__':
    idx = []
    for o in json.load(open('tools/syllabi.json', encoding='utf-8')):
        if only - {'--cached'} and o['id'] not in only: continue
        if not os.path.exists(os.path.join(D, o['id'] + '.json')) and '--cached' in only: continue
        r = run(o); print(f"{r['quality']:8}{r['id']:62}{r['count']}  themes {len(r['themes'])}  assessment {len(r['assessment'])}")
        idx.append({k: r[k] for k in ('id', 'subject', 'phase', 'grades', 'year', 'source', 'quality', 'count')})
    if not only: json.dump(idx, open(f'{OUT}/index.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
