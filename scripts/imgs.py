#!/usr/bin/env python3
# Finds each story's own og:image / twitter:image server-side (no CORS) and caches it in images.json: {link: imageUrl}. Free, incremental.
import json,re,subprocess,html,os,sys,urllib.parse,time
from concurrent.futures import ThreadPoolExecutor
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
CACHE=os.path.join(ROOT,'images.json'); PER_RUN=int(os.environ.get('PER_RUN','140'))
import subprocess as _sp
def sh(args,inp=None):
    return subprocess.run(args,capture_output=True,timeout=15,input=inp).stdout.decode('utf-8','ignore')
def decode(url):
    m=re.search(r'/(?:rss/)?articles/([^?/]+)',url)
    if not m: return None
    gid=m.group(1)
    pg=sh(['curl','-sL','-m','8','-A','Mozilla/5.0',f'https://news.google.com/rss/articles/{gid}'])
    sg=re.search(r'data-n-a-sg="([^"]+)"',pg); ts=re.search(r'data-n-a-ts="([^"]+)"',pg)
    if not sg or not ts: return None
    inner=json.dumps(["garturlreq",[["X","X",["X","X"],None,None,1,1,"US:en",None,1,None,None,None,None,None,0,1],"X","X",1,[1,1,1],1,1,None,0,0,None,0],gid,int(ts.group(1)),sg.group(1)],separators=(',',':'))
    freq=json.dumps([[["Fbv4je",inner,None,"generic"]]],separators=(',',':'))
    out=sh(['curl','-s','-m','8','-X','POST','https://news.google.com/_/DotsSplashUi/data/batchexecute','-H','Content-Type: application/x-www-form-urlencoded;charset=UTF-8','-A','Mozilla/5.0','--data-urlencode','f.req='+freq])
    m2=re.search(r'garturlres\\",\\"(https?:[^"\\]+)',out)
    return m2.group(1) if m2 else None
UA='Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Mobile Safari/537.36'
try: cache=json.load(open(CACHE))
except Exception: cache={}
snap=json.load(open(sys.argv[1] if len(sys.argv)>1 else '/tmp/snap.json'))
items=[]  # (date, link, has_img)
for v in snap['live'].values():
    for s in v: items.append((s['date'],s['link'],bool(s.get('img'))))
try:
    for x in json.load(open(sys.argv[2] if len(sys.argv)>2 else os.path.join(ROOT,'official.json')))['items']: items.append((x.get('date',0),x['link'],False))
except Exception: pass
items.sort(key=lambda t:-t[0])
live_links={l for _,l,_ in items}
todo=[l for _,l,h in items if not h and l.startswith('http') and l not in cache][:PER_RUN]
todo=[l for l in todo if 'news.google.com' not in l]+[l for l in todo if 'news.google.com' in l][:int(os.environ.get('GN_RUN','60'))]
OG=[re.compile(r'<meta[^>]+(?:property|name)=["\'](?:og:image(?::secure_url)?|twitter:image(?::src)?)["\'][^>]*content=["\']([^"\']+)',re.I),
    re.compile(r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+(?:property|name)=["\'](?:og:image|twitter:image)["\']',re.I)]
def grab(l):
    try:
        l0=l
        if 'news.google.com' in l:
            l=decode(l)
            if not l: return l0,None
        r=subprocess.run(['curl','-sL','--compressed','-m','8','--max-filesize','3000000','-A',UA,l],capture_output=True,timeout=12)
        t=r.stdout[:300000].decode('utf-8','ignore')
        for rx in OG:
            m=rx.search(t)
            if m:
                u=urllib.parse.urljoin(l,html.unescape(m.group(1).strip()))
                if u.startswith('http') and not re.search(r'(logo|favicon|default|placeholder|sprite|1x1)',u,re.I): return l0,u.replace('http://','https://',1)
        return l0,''
    except Exception: return l0,None
t0=time.time()
with ThreadPoolExecutor(16) as ex: res=list(ex.map(grab,todo))
got=0
for l,u in res:
    if u is None: continue
    cache[l]=u; got+=bool(u)
cache={k:v for k,v in cache.items() if k in live_links or v}  # keep real hits; drop stale misses
if len(cache)>8000: cache=dict(list(cache.items())[-8000:])
json.dump(cache,open(CACHE,'w'),ensure_ascii=False,separators=(',',':'))
print('tried',len(todo),'found',got,'cache',len(cache),'with img',sum(1 for v in cache.values() if v),round(time.time()-t0),'s')
