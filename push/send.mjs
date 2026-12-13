// Breaking-news web push sender. Runs in GitHub Actions. Free: standard Web Push (VAPID), no Cloud Functions.
// Rule: a story is "breaking" when 3+ independent origins confirm it (confirm() from conf.ts), it is fresh (< 2h), not junk, and has no number clash.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const webpush = createRequire(import.meta.url)('web-push');
import { confirm, prep, makeIdf, same } from './conf.ts';

const DRY = process.env.DRY === '1';
const CAP = 4;              // pushes per language per Cairo day
const MIN_ORIGINS = 3;
const FRESH_MS = 2 * 3600e3;
const PROJECT = 'sila-ai-b0649';
const REF = 'https://sila-ai.web.app/';
const STATE = new URL('./state.json', import.meta.url);

const snap = JSON.parse(fs.readFileSync('/tmp/snap.json', 'utf8'));
const now = Date.now();
const day = new Date(now + 2 * 3600e3).toISOString().slice(0, 10);
let st = { day, n: { ar: 0, en: 0 }, sent: [] };
try { st = JSON.parse(fs.readFileSync(STATE, 'utf8')); } catch { /* first run */ }
if (st.day !== day) { st.day = day; st.n = { ar: 0, en: 0 }; }
st.sent = (st.sent || []).filter((x) => now - x.at < 48 * 3600e3);

const all = Object.values(snap.live).flat().filter((s) => s.title && (s.lang === 'ar' || s.lang === 'en'));
const out = confirm(all.map((s) => ({ title: s.title, summary: s.summary, source: s.source, lang: s.lang, date: s.date })));
const cand = out.filter((s) => !s.junk && !s.clash && s.conf >= MIN_ORIGINS && now - s.date < FRESH_MS && s.date <= now + 36e5);
console.log('stories', all.length, 'candidates', cand.length, 'caps', JSON.stringify(st.n));

const pick = {};
for (const lg of ['ar', 'en']) {
  if (st.n[lg] >= CAP) continue;
  const list = cand.filter((s) => s.lang === lg).sort((a, b) => b.conf - a.conf || b.date - a.date);
  const sentP = st.sent.filter((x) => x.lang === lg).map((x) => prep({ title: x.title, summary: x.summary, source: '', lang: x.lang, date: x.date }));
  for (const c of list) {
    const P = [prep(c), ...sentP];
    const idf = makeIdf(P);
    if (sentP.some((q) => same(P[0], q, idf))) continue;
    pick[lg] = c; break;
  }
}
console.log('picked', Object.fromEntries(Object.entries(pick).map(([k, v]) => [k, `${v.conf} origins: ${v.title.slice(0, 70)}`])));
if (!Object.keys(pick).length || DRY) { if (DRY) console.log('dry run, nothing sent'); process.exit(0); }

const AK = process.env.FB_API_KEY;
const sign = await (await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${AK}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Referer: REF }, body: JSON.stringify({ email: process.env.SENDER_EMAIL, password: process.env.SENDER_PW, returnSecureToken: true }) })).json();
if (!sign.idToken) { console.log('sender sign-in failed'); process.exit(1); }
const H = { Authorization: `Bearer ${sign.idToken}`, 'Content-Type': 'application/json' };
const q = await (await fetch(`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents:runQuery`, { method: 'POST', headers: H, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'push', allDescendants: true }], limit: 5000 } }) })).json();
const subs = (Array.isArray(q) ? q : []).filter((r) => r.document).map((r) => { const f = r.document.fields; return { name: r.document.name, endpoint: f.endpoint?.stringValue, p256dh: f.p256dh?.stringValue, auth: f.auth?.stringValue, lang: f.lang?.stringValue || 'ar' }; }).filter((x) => x.endpoint && x.p256dh && x.auth);
console.log('subscriptions', subs.length);
webpush.setVapidDetails(REF, process.env.VAPID_PUBLIC, process.env.VAPID_PRIVATE);

for (const [lg, c] of Object.entries(pick)) {
  const targets = subs.filter((s) => (s.lang === 'en' ? 'en' : 'ar') === lg);
  if (!targets.length) { console.log(lg, 'no subscribers, not counted'); continue; }
  const payload = JSON.stringify({ t: lg === 'ar' ? `خبر مؤكد من ${c.conf} مصادر` : `Confirmed by ${c.conf} sources`, b: c.title, u: '/', k: 'b' + Buffer.from(c.title).toString('base64').slice(0, 16), l: lg });
  let ok = 0, dead = 0;
  await Promise.all(targets.map(async (s) => {
    try { await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 3600, urgency: 'high' }); ok++; }
    catch (e) { if (e.statusCode === 404 || e.statusCode === 410) { dead++; await fetch(`https://firestore.googleapis.com/v1/${s.name}`, { method: 'DELETE', headers: H }); } else console.log('send error', e.statusCode || e.message); }
  }));
  console.log(lg, 'sent', ok, 'removed', dead);
  st.n[lg]++; st.sent.push({ title: c.title, summary: c.summary || '', lang: lg, date: c.date, at: now });
}
fs.writeFileSync(STATE, JSON.stringify(st));
