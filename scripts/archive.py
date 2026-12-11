"""Append every published story to a sharded archive so a shared story link keeps working
long after the story has left the live feed.

Layout: archive/<first two chars of the story hash>.json -> {"at": ms, "m": {hash: entry}}
The hash is the same FNV-1a/base36 hash the app and the page builder use, so a cold link
can fetch one small shard and find its own story.
"""
import json, os, time, glob

KEEP_DAYS = int(os.environ.get('ARCHIVE_DAYS', '120'))
B36 = '0123456789abcdefghijklmnopqrstuvwxyz'


def story_hash(link: str) -> str:
    h = 0x811c9dc5
    for ch in link:
        # UTF-16 code units, same as JS charCodeAt
        for unit in ([ord(ch)] if ord(ch) <= 0xFFFF else
                     [0xD800 + ((ord(ch) - 0x10000) >> 10), 0xDC00 + ((ord(ch) - 0x10000) & 0x3FF)]):
            h ^= unit
            h = (h * 0x01000193) & 0xFFFFFFFF
    out = ''
    while h:
        out = B36[h % 36] + out
        h //= 36
    return out.rjust(6, '0')[-6:]


def entry(s):
    e = {'t': s.get('title', '')[:300], 'l': s.get('link', ''), 'src': s.get('source', ''),
         'lg': s.get('lang', 'ar'), 'd': int(s.get('date') or 0)}
    if s.get('summary'):
        e['s'] = s['summary'][:400]
    if s.get('cat'):
        e['c'] = s['cat']
    if s.get('sid'):
        e['sid'] = s['sid']
    if s.get('img'):
        e['i'] = s['img']
    return e


def main():
    snap = json.load(open('/tmp/snap.json'))
    stories = [x for v in (snap.get('live') or {}).values() for x in v if x.get('link') and x.get('title')]
    now = int(time.time() * 1000)
    cutoff = now - KEEP_DAYS * 864e5
    shards = {}
    for s in stories:
        h = story_hash(s['link'])
        shards.setdefault(h[:2], {})[h] = entry(s)
    os.makedirs('archive', exist_ok=True)
    added = total = 0
    for sh, items in shards.items():
        path = f'archive/{sh}.json'
        cur = {}
        if os.path.exists(path):
            try:
                cur = json.load(open(path)).get('m') or {}
            except Exception:
                cur = {}
        before = len(cur)
        for h, e in items.items():
            old = cur.get(h)
            if not old or (e.get('d') or 0) >= (old.get('d') or 0):
                cur[h] = e
        cur = {h: e for h, e in cur.items() if (e.get('d') or 0) >= cutoff}
        added += max(0, len(cur) - before)
        total += len(cur)
        json.dump({'at': now, 'm': cur}, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))
    files = len(glob.glob('archive/*.json'))
    print(f'archive: {total} stories across {files} shards (+{added} new), keep {KEEP_DAYS} days')


if __name__ == '__main__':
    main()
