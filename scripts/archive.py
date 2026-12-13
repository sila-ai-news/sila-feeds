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
    e = {'t': s.get('title', '')[:300], 'a': int(time.time() * 1000), 'l': s.get('link', ''), 'src': s.get('source', ''),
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
    # Rasd official items get their own pages too, so they must survive leaving official.json.
    try:
        off = json.load(open('official.json'))
        for it in (off.get('items') or []):
            if not it.get('link') or not it.get('title'):
                continue
            stories.append({'title': it['title'], 'link': it['link'], 'summary': '',
                             'source': it.get('ar') or it.get('en') or 'Official', 'lang': 'ar',
                             'date': int(it.get('date') or 0) or int(time.time() * 1000), 'sid': 'rasad', 'cat': 'world'})
    except Exception as e:
        print('archive: official.json skipped', e)
    now = int(time.time() * 1000)
    cutoff = now - KEEP_DAYS * 864e5
    shards = {}
    for s in stories:
        h = story_hash(s['link'])
        shards.setdefault(h[:2], {})[h] = entry(s)
    os.makedirs('archive', exist_ok=True)
    added = total = 0
    # A shard that cannot be read stops the run instead of being rewritten as empty. Writing an empty shard is
    # how stories vanished silently: the file still existed, so nothing looked broken, but the entries were gone.
    planned = {}
    for sh, items in shards.items():
        path = f'archive/{sh}.json'
        cur = {}
        if os.path.exists(path):
            try:
                cur = json.load(open(path)).get('m') or {}
            except Exception as e:
                print(f'archive: refusing to run, archive/{sh}.json is unreadable ({e})')
                raise SystemExit(1)
        before = len(cur)
        for h, e in items.items():
            old = cur.get(h)
            if not old or (e.get('d') or 0) >= (old.get('d') or 0):
                cur[h] = e
        # Keep anything we cannot date, and prune only a story we can date that is past the window. The old
        # line dropped every entry whose date was missing, so a feed that shipped a bad date deleted the story
        # for good on the next five-minute run.
        # Prune on when we stored the entry, never on the date the outlet put on the story: a feed that ships an
        # old or wrong date must not cost us the story. Entries with no stored time are kept.
        cur = {h: e for h, e in cur.items() if not (e.get('a') or 0) or (e.get('a') or 0) >= cutoff}
        for h in items:
            if h in cur and not cur[h].get('a'):
                cur[h] = {**cur[h], 'a': now}
        added += max(0, len(cur) - before)
        total += len(cur)
        planned[path] = cur
    # Safety net: a run that would lose a tenth of the archive stops and says so instead of writing.
    before_total = 0
    for path in planned:
        try:
            before_total += len(json.load(open(path)).get('m') or {})
        except Exception:
            pass
    if before_total and total < before_total * 0.9:
        print(f'archive: refusing to write, this run would drop from {before_total} to {total} entries')
        raise SystemExit(1)
    for path, cur in planned.items():
        json.dump({'at': now, 'm': cur}, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))
    # A manifest of the shards that actually exist, so the page builder fetches 900 files it knows are there
    # instead of guessing 1,296 names and mistaking GitHub's throttling for missing stories.
    names = sorted(os.path.basename(f)[:-5] for f in glob.glob('archive/*.json') if os.path.basename(f) != 'manifest.json')
    json.dump({'at': now, 'shards': names}, open('archive/manifest.json', 'w'), separators=(',', ':'))
    files = len(names)
    print(f'archive: {total} stories across {files} shards (+{added} new), keep {KEEP_DAYS} days')


if __name__ == '__main__':
    main()
