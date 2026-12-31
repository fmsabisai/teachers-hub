import sys,re,urllib.request,urllib.parse,html,json,collections,time
sys.stdout.reconfigure(encoding='utf-8')
base='https://www.nied.edu.na/documents/'
q=[base+'syllabuses/index.html',base+'basiceducation/index.html',base+'rationalised/index.html']
seen=set();files={}
while q and len(seen)<150:
    u=q.pop(0)
    if u in seen: continue
    seen.add(u)
    try:
        t=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=40).read().decode('utf-8','replace')
    except Exception as e: print('ERR',u,e); continue
    n=0
    for h,txt in re.findall(r'<a[^>]+href=["\']([^"\']+)["\'][^>]*>(.*?)</a>',t,re.S|re.I):
        v=urllib.parse.urljoin(u,html.unescape(h)).split('#')[0]
        if not v.startswith('https://www.nied.edu.na/'): continue
        if re.search(r'\.(pdf|docx?|zip)$',v,re.I):
            files.setdefault(v,re.sub(r'<[^>]+>|\s+',' ',html.unescape(txt)).strip()); n+=1
        elif re.search(r'(/|\.html?)$',v) and any(s in v for s in('syllabus','basiceducation','rationalised')): q.append(v)
    print(n,u); time.sleep(.3)
json.dump(files,open('files.json','w'),indent=0)
print(len(files))
for v,t in files.items(): print(urllib.parse.unquote(v[len('https://www.nied.edu.na/'):]),'|',t[:60])
