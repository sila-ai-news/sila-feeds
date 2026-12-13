#!/usr/bin/env python3
# Builds public/official.json: official/regulatory items per country, fetched server-side (no CORS, no rate-limited converter).
import subprocess,re,json,time,html,datetime,email.utils,urllib.parse,collections,sys,os
import concurrent.futures as cf
here=os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(here,'official_cand.py')).read())
FEEDLY='Mozilla/5.0 (compatible; Feedly/1.0; +http://www.feedly.com/fetcher.html)'
CHROME='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36'
H=['-H','Accept: application/rss+xml,application/atom+xml,application/xml,text/xml,*/*;q=0.8','-H','Accept-Language: en-US,en;q=0.9']
def gnurl(u):
    dom,hl=u.split('|'); gl={'ar':'EG','ko':'KR','ja':'JP','tr':'TR','pt':'BR','ru':'RU','zh':'CN','de':'DE','fr':'FR','hi':'IN'}.get(hl,'US')
    return f"https://news.google.com/rss/search?q=site:{dom}%20when:30d&hl={hl}&gl={gl}&ceid={gl}:{hl}"
MON={m:i+1 for i,m in enumerate('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split())}
AMON={'يناير':1,'فبراير':2,'مارس':3,'أبريل':4,'ابريل':4,'مايو':5,'يونيو':6,'يوليو':7,'أغسطس':8,'اغسطس':8,'سبتمبر':9,'أكتوبر':10,'اكتوبر':10,'نوفمبر':11,'ديسمبر':12}
def pdate_ar(s):
    # Egyptian outlets (e.g. Youm7): 'الثلاثاء، 01 ديسمبر 2026 12:00 ص' (Cairo time, UTC+2)
    s=s.translate(str.maketrans('٠١٢٣٤٥٦٧٨٩','0123456789'))
    m=re.search(r'(\d{1,2})\s+(\S+)\s+(\d{4})(?:\s+(\d{1,2}):(\d{2})\s*([صم])?)?',s)
    if not m or m.group(2) not in AMON: return None
    h=int(m.group(4) or 0)
    if m.group(6)=='م' and h<12: h+=12
    if m.group(6)=='ص' and h==12: h=0
    try: return datetime.datetime(int(m.group(3)),AMON[m.group(2)],int(m.group(1)),h,int(m.group(5) or 0),tzinfo=datetime.timezone(datetime.timedelta(hours=2))).timestamp()
    except Exception: return None
def pdate(s):
    s=html.unescape(re.sub(r'<!\[CDATA\[|\]\]>','',s)).strip()
    if re.search(r'[\u0600-\u06ff]',s):
        r=pdate_ar(s)
        if r: return r
    try: return email.utils.parsedate_to_datetime(s).timestamp()
    except Exception: pass
    try:
        t=datetime.datetime.fromisoformat(s.replace('Z','+00:00'))
        if t.tzinfo is None: t=t.replace(tzinfo=datetime.timezone.utc)
        return t.timestamp()
    except Exception: pass
    m2=re.search(r'([A-Za-z]{3})[a-z]*\.? (\d{1,2}), (\d{4})(?: - (\d{1,2}):(\d{2}))?',s)
    if m2 and m2.group(1).title() in MON: return datetime.datetime(int(m2.group(3)),MON[m2.group(1).title()],int(m2.group(2)),int(m2.group(4) or 0),int(m2.group(5) or 0),tzinfo=datetime.timezone.utc).timestamp()
    m=re.match(r'(\d{1,2})\s+([A-Za-z]{3})[a-z]*,?\s+(\d{4})(?:\s+(\d{1,2}):(\d{2}))?',s)
    if m and m.group(2).title() in MON:
        return datetime.datetime(int(m.group(3)),MON[m.group(2).title()],int(m.group(1)),int(m.group(4) or 0),int(m.group(5) or 0),tzinfo=datetime.timezone.utc).timestamp()
    return None
def fetch(u,ua):
    r=subprocess.run(['curl','-sL','--compressed','-m','15','-A',ua,*H,'-w','\n%{http_code}',u],capture_output=True,timeout=25)
    o=r.stdout.decode('utf8','ignore'); return o.rsplit('\n',1)[-1],o.rsplit('\n',1)[0]
def parse(body,base=''):
    items=[]
    for it in re.findall(r'<(?:item|entry)[ >].*?</(?:item|entry)>',body,re.S):
        t=re.search(r'<title[^>]*>(.*?)</title>',it,re.S)
        if not t: continue
        title=re.sub(r'\s+',' ',re.sub(r'<[^>]+>','',html.unescape(re.sub(r'<!\[CDATA\[|\]\]>','',t.group(1))))).strip()
        l=re.search(r'<link[^>]*href="([^"]+)"',it) or re.search(r'<link[^>]*>\s*(?:<!\[CDATA\[)?\s*(https?://[^<\]\s]+)',it)
        link=html.unescape(l.group(1)) if l else ''
        if not link:
            l2=re.search(r'<link[^>]*>\s*(?:<!\[CDATA\[)?\s*(/[^<\]\s]+)',it)
            if l2 and base: link=urllib.parse.urljoin(base,html.unescape(l2.group(1)))
        d=None
        for pat in (r'<(?:pubDate|published|updated|dc:date|a10:updated)[^>]*>(.*?)</',r'datetime="([^"]+)"'):
            m=re.search(pat,it,re.S)
            if m: d=pdate(m.group(1))
            if d: break
        if title and link and d: items.append((title,link,d))
    return items
def work(c):
    cc,kind,en,ar,t,u=c
    url=u if t=='direct' else gnurl(u)
    tries=[FEEDLY,CHROME] if t=='direct' else [CHROME]
    for ua in tries:
        for k in range(4 if t=='gn' else 1):
            try: code,body=fetch(url,ua)
            except Exception: code,body='0',''
            if code=='429' and t=='gn': time.sleep(5+k*5); continue
            its=parse(body,url)
            if its: return c,url,its,code
            break
    return c,url,[],code
t0=time.time()
# one entry per (cc,en): first working URL wins; gn entries for the same body only if no direct worked
groups=collections.OrderedDict()
for c in C: groups.setdefault((c[0],c[2],c[3]),[]).append(c)
CP='/tmp/off/gcache.json'
try: GC=json.load(open(CP))
except Exception: GC={}
import threading
LK=threading.Lock()
def save():
    with LK: json.dump(dict(GC),open(CP,'w'),ensure_ascii=False)
def run_group(g):
    key,cs=g; last=None
    k='|'.join(key)
    if k in GC and time.time()-GC[k][0]<1500: c,url,its,code=GC[k][1]; return key,(tuple(c),url,[tuple(x) for x in its],code)
    for c in sorted(cs,key=lambda x:x[4]!='direct'):
        r=work(c); last=r
        if r[2]:
            GC[k]=[time.time(),[list(r[0]),r[1],r[2],r[3]]]; save(); return key,r
    GC[k]=[time.time(),[list(last[0]),last[1],[],last[3]]]; save()
    return key,last
feeds=[];items=[];failed=[]
with cf.ThreadPoolExecutor(5) as ex:
    for key,(c,url,its,code) in ex.map(run_group,list(groups.items())):
        cc,kind,en,ar,t,u=c
        its=[(re.sub(r' - [^-]{2,60}$','',a) if t=='gn' else a,b,d) for a,b,d in its]
        now=time.time()
        its=[x for x in its if x[2]<=now+600 and now-x[2]<75*86400 and not x[0].lstrip().startswith('-') and (len(x[0])>=14 or (re.search(r'[\u3040-\u9fff\uac00-\ud7af]',x[0]) and len(x[0])>=8))]
        its=sorted({x[1]:x for x in its}.values(),key=lambda x:-x[2])[:8]
        fid=f"of-{cc.lower()}-{len(feeds)}"
        if not its: failed.append({'cc':cc,'en':en,'code':code,'via':t}); continue
        feeds.append({'id':fid,'cc':cc,'kind':kind,'en':en,'ar':ar,'via':'rss' if t=='direct' else 'search'})
        for i,(a,b,d) in enumerate(its): items.append({'id':f'{fid}-{i}','fid':fid,'cc':cc,'kind':kind,'en':en,'ar':ar,'title':a[:220],'link':b,'date':int(d*1000),'via':feeds[-1]['via']})
seen=set();_it=[]
for x in items:
    k=(x['title'][:60].lower())
    if x['link'] in seen or k in seen: continue
    seen.add(x['link']);seen.add(k);_it.append(x)
items=_it
live={x['fid'] for x in items}
feeds=[f for f in feeds if f['id'] in live]
out={'at':int(time.time()*1000),'feeds':feeds,'items':items,'failed':failed}
json.dump(out,open(os.path.join(here,'..','official.json'),'w'),ensure_ascii=False,separators=(',',':'))
cnt=collections.Counter(f['cc'] for f in feeds)
print(len(feeds),'feeds',len(items),'items',len(failed),'failed',int(time.time()-t0),'s'); print(dict(cnt))
