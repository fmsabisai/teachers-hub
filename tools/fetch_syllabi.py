import json,re,urllib.request,urllib.parse,os,time,sys
sys.stdout.reconfigure(encoding='utf-8')
P='https://www.nied.edu.na/assets/documents/02Syllabuses/'
fs=[u for u in json.load(open('nied/files.json')) if u.startswith(P) and u.lower().endswith('.pdf')]
bad=re.compile(r'old|specimen|guide|manual|EGRA|CA_|CA-|checklist|record|memo|mark_?scheme|directive|workbook|catalogue|overview|resource|Reading-Gr7|Learn-Gr7|displays|_P\d|_LT|_TT|1163|NSSCH|ICT-lit|Vergenoeg|booklet|rationalis',re.I)
c={}
for u in fs:
    r=urllib.parse.unquote(u[len(P):]); 
    if bad.search(r): continue
    ph=r[:2]
    if ph=='02' and not re.search(r'02English/|FirstLanguage|1L2025|SecondLanguage',r): continue
    if ph not in('01','02','03','04','05','06'): continue
    ys=[int(y) for y in re.findall(r'20[012]\d',r)]; y=max(ys) if ys else 0
    if ph in('03','04') and y and y<2024: continue
    sub=r.split('/')[-2]
    lvl='AS' if re.search(r'NSSCAS|Gr12|Grade12|8168|English_First_Language_NSSCAS',r) else ''
    key=(ph,sub,lvl) if ph in('03','04','05') else (ph,r)
    if ph=='04' and sub=='DesignandTechnology': key=(ph,re.sub(r'20\d\d','',r.split('/')[-1]).lower())
    c.setdefault(key,[]).append((y,r,u))
out=[]
for k,v in sorted(c.items(),key=str):
    v.sort(key=lambda x:x[0]); out.append((k,v))
json.dump([[list(map(str,k)),v] for k,v in out],open('cands.json','w'),indent=0)
n=0
for k,v in out:
    for y,r,u in v[-3:]:
        fn='pdfs/'+re.sub(r'[^A-Za-z0-9._-]+','_',r)
        if not os.path.exists(fn):
            try:
                b=urllib.request.urlopen(urllib.request.Request(urllib.parse.quote(urllib.parse.unquote(u),safe=':/()'),headers={'User-Agent':'Mozilla/5.0'}),timeout=90).read()
                if b[:4]!=b'%PDF': print('NOTPDF',r); continue
                open(fn,'wb').write(b); n+=1
            except Exception as e: print('ERR',r,e)
            time.sleep(.3)
    print(k,'|',' ;; '.join(x[1].split('/')[-1] for x in v[-3:]))
print('downloaded',n)
