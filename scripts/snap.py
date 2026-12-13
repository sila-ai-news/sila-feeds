import json,re,sys,time,html,subprocess,email.utils,datetime
from concurrent.futures import ThreadPoolExecutor
import xml.etree.ElementTree as ET
l=[x for x in open('src/sources.ts') if x.startswith('export const SOURCES')][0]
SRC=json.loads(l[l.index('= ')+2:].rstrip().rstrip(';'))
UA='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/124 Safari/537.36'
def strip(s):
    s=re.sub(r'<[^>]+>',' ',s or ''); s=html.unescape(s); return re.sub(r'\s+',' ',s).strip()
def pdate(s):
    s=(s or '').strip()
    try: return int(email.utils.parsedate_to_datetime(s).timestamp()*1000)
    except Exception: pass
    try: return int(datetime.datetime.fromisoformat(s.replace('Z','+00:00')).timestamp()*1000)
    except Exception: return 0
def clean(u):
    u=re.sub(r'([?&])(at_medium|at_campaign|utm_[a-z]+|ocid|cmpid)=[^&#]*',r'\1',u)
    u=re.sub(r'[?&]+(?=#|$)','',u); u=u.replace('?&','?'); u=re.sub(r'&&+','&',u)
    return u
def ln(t): return t.split('}')[-1]
def fetch(src):
    try:
        r=subprocess.run(['curl','-sL','-m','14','-A',UA,src['url']],capture_output=True,timeout=20)
        raw=r.stdout
        if len(raw)<200: return src['id'],[]
        root=ET.fromstring(raw)
    except Exception: return src['id'],[]
    out=[]
    for it in root.iter():
        if ln(it.tag) not in ('item','entry'): continue
        d={}
        img=''
        for c in it:
            t=ln(c.tag)
            if t=='title': d['title']=strip(''.join(c.itertext()))
            elif t in('description','summary') and 'description' not in d: d['description']=''.join(c.itertext())
            elif t=='link': d['link']=c.get('href') or (c.text or '').strip() or d.get('link','')
            elif t in('pubDate','published','updated','date') and 'date' not in d: d['date']=c.text
            elif t in('thumbnail','content') and c.get('url') and not img and (c.get('medium') in(None,'image') or 'image' in (c.get('type') or 'image')): img=c.get('url')
            elif t=='enclosure' and (c.get('type') or '').startswith('image') and not img: img=c.get('url')
        if not img:
            m=re.search(r'<img[^>]+src=["\']([^"\']+)',d.get('description','') or '')
            if m: img=html.unescape(m.group(1))
        if d.get('title') and d.get('link'):
            out.append((d,img))
    stories=[]
    for i,(d,img) in enumerate(out[:12]):
        ts=pdate(d.get('date')); nd=0
        if not ts:
            nd=1; ts=int(time.time()*1000)
            mu=re.search(r'/(20\d\d)/(\d{1,2})/(\d{1,2})/',d.get('link',''))
            if mu:
                try: ts=min(ts,int(datetime.datetime(int(mu.group(1)),int(mu.group(2)),int(mu.group(3)),10,0,tzinfo=datetime.timezone.utc).timestamp()*1000))
                except Exception: pass
        if src['id']=='argaam': ts-=3*3600*1000  # feed stamps Saudi local time as GMT
        if ts>int(time.time()*1000)+600000: ts=int(time.time()*1000)
        title=d['title']; name=src['name']
        if src['id'].startswith('gn-'):
            m=re.match(r'^(.*) - ([^-]{2,40})$',title)
            if m: title=m.group(1); name=m.group(2).strip()
        s=dict(id=f"{src['id']}-{i}",title=title,summary=strip(d.get('description'))[:240],link=clean(d['link']),source=name,lang=src['lang'],date=ts,sid=src['id'],cat=src['cat'])
        if nd: s['nd']=1
        if img.startswith('http'): s['img']=img
        stories.append(s)
    return src['id'],stories
with ThreadPoolExecutor(16) as ex: res=list(ex.map(fetch,SRC))
import os
OUT=os.environ.get('SNAP_OUT','public')
os.makedirs(OUT, exist_ok=True)  # the push workflow runs this with the default path, where public/ does not exist
live={k:v for k,v in res if v}
now=int(time.time()*1000)
for k in live: live[k]=[s for s in live[k] if s['date']<=now+36e5]
json.dump({'at':now,'live':live},open(OUT+'/snapshot.json','w'),ensure_ascii=False,separators=(',',':'))
allst=sorted((x for v in live.values() for x in v),key=lambda x:-x['date'])
lite={}
for lg in ('ar','en'):
    for x in [y for y in allst if y['lang']==lg][:60]: lite.setdefault(x['sid'],[]).append(x)
json.dump({'at':now,'live':lite},open(OUT+'/snapshot-lite.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump({'at':now,'live':live},open('/tmp/snap.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(live),'feeds',sum(len(v) for v in live.values()),'stories')
