// Cross-source confirmation, junk filtering and conflicting-number detection. Pure on-device, no network.
export type CS = { title: string; summary?: string; source: string; lang: string; date: number };
const DICT = 'ايران|iran;اسرائيل|israel;اسرائيلي|israel;فلسطين|palestine;فلسطيني|palestine;غزه|gaza;حماس|hamas;لبنان|lebanon;لبناني|lebanon;حزب الله|hezbollah;سوريا|syria;سوري|syria;العراق|iraq;عراقي|iraq;اليمن|yemen;يمني|yemen;الحوثي|houthi;الحوثيون|houthi;الحوثيين|houthi;السعوديه|saudi;سعودي|saudi;الرياض|riyadh;الامارات|uae;اماراتي|uae;ابوظبي|abu dhabi;دبي|dubai;قطر|qatar;قطري|qatar;الكويت|kuwait;البحرين|bahrain;عمان|oman;الاردن|jordan;اردني|jordan;مصر|egypt;مصري|egypt;القاهره|cairo;الاسكندريه|alexandria;السودان|sudan;سوداني|sudan;ليبيا|libya;تونس|tunisia;تونسي|tunisia;الجزائر|algeria;جزائري|algeria;المغرب|morocco;مغربي|morocco;تركيا|turkey;تركي|turkey;روسيا|russia;روسي|russia;اوكرانيا|ukraine;اوكراني|ukraine;بوتين|putin;زيلينسكي|zelensky;امريكا|us;امريكي|us;اميركي|us;اميركيه|us;الولايات المتحده|us;واشنطن|washington;ترامب|trump;بايدن|biden;فانس|vance;روبيو|rubio;بريطانيا|uk;بريطاني|uk;لندن|london;فرنسا|france;فرنسي|france;باريس|paris;ماكرون|macron;المانيا|germany;الماني|germany;اسبانيا|spain;اسباني|spain;سانشيز|sanchez;ايطاليا|italy;الصين|china;صيني|china;بكين|beijing;تايوان|taiwan;اليابان|japan;ياباني|japan;كوريا|korea;الهند|india;هندي|india;باكستان|pakistan;افغانستان|afghanistan;افغاني|afghanistan;نتنياهو|netanyahu;نتانياهو|netanyahu;ايزنكوت|eisenkot;آيزنكوت|eisenkot;ليبرمان|lieberman;اردوغان|erdogan;البرهان|burhan;الدعم السريع|rsf;هرمز|hormuz;مضيق|strait;الاطلسي|atlantic;كوستاريكا|costa rica;البانيزي|albanese;المكسيك|mexico;البرازيل|brazil;الارجنتين|argentina;ميانمار|myanmar;ألبانيا|albania;البانيا|albania;بيرو|peru;نيجيريا|nigeria;اطباء بلا حدود|msf;الامم المتحده|un;الاتحاد الاوروبي|eu;اوروبا|europe;اوروبي|europe;الناتو|nato;الفيفا|fifa;انفيديا|nvidia;نفيديا|nvidia;جنسن هوانغ|huang;هوانغ|huang;ابل|apple;اوبن|openai;مايكروسوفت|microsoft;جوجل|google;ميتا|meta;تسلا|tesla;ماسك|musk;سبيس|spacex;امازون|amazon;بيتكوين|bitcoin;ايثيريوم|ethereum;بنك|bank;البنك المركزي|central bank;الفائده|rate;التضخم|inflation;الذهب|gold;النفط|oil;نفط|oil;خام|crude;برنت|brent;الدولار|dollar;دولار|dollar;اليورو|euro;الجنيه|pound;الاسهم|stock;اسهم|stock;وول ستريت|wall street;البورصه|stock;الاقتصاد|economy;اقتصادي|economy;الناتج|gdp;النمو|growth;انتخابات|election;انتخاب|election;تنتخب|election;اقتراع|vote;الاقتراع|vote;تصويت|vote;رئيس الوزراء|pm;رئيس|president;الرئيس|president;وزير|minister;وزاره|ministry;حكومه|government;برلمان|parliament;الجيش|army;جيش|army;البحريه|navy;عسكري|military;هجوم|attack;هجمات|attack;غاره|strike;غارات|strike;قصف|strike;ضربه|strike;ضربات|strike;صاروخ|missile;صواريخ|missile;مسيره|drone;مسيرات|drone;مسيرة|drone;طائره|plane;انفجار|explosion;انفجارين|explosion;انفجارات|explosion;تفجير|explosion;ناقله|tanker;ناقلتي|tanker;ناقلات|tanker;سفينه|ship;سفن|ship;قارب|boat;غرق|sink;حريق|fire;حرائق|fire;زلزال|earthquake;فيضانات|flood;عاصفه|storm;مقتل|kill;قتل|kill;قتيل|kill;قتلى|kill;قتلا|kill;قتلت|kill;استشهاد|kill;شهيد|kill;وفاه|die;وفاة|die;توفي|die;يموت|die;مصرع|die;ضحايا|victim;ضحيه|victim;اصابه|injure;اصابة|injure;جرح|injure;جريح|injure;جرحى|injure;مصاب|injure;اصيب|injure;اعتقال|arrest;اعتقل|arrest;القبض|arrest;اغتيال|assassin;اغتال|assassin;محاوله|attempt;حرب|war;هدنه|ceasefire;وقف اطلاق النار|ceasefire;سلام|peace;اتفاق|deal;مفاوضات|talk;محادثات|talk;قمه|summit;عقوبات|sanction;حصار|blockade;سيطره|control;سيطرتها|control;اعتراض|intercept;تدمير|destroy;تدمر|destroy;اسقاط|down;شرق|east;شرقي|east;غرب|west;شمال|north;جنوب|south;جنوبي|south;اجتماع|meeting;زياره|visit;مدرسه|school;مدرسة|school;طلاب|student;طالب|student;مستشفي|hospital;عياده|clinic;مهاجر|migrant;مهاجرين|migrant;لاجئ|refugee;متظاهر|protest;احتجاج|protest;مظاهرات|protest;تظاهرات|protest;اضراب|strike;عنف|violence;نساء|women;المراه|women;اطفال|child;طفل|child;محكمه|court;قاضي|judge;تحقيق|probe;دعوي|lawsuit;مقاضاه|lawsuit;سري|secret;اسرار|secret;تجاريه|trade;تجاري|trade;تجاره|trade;رسوم|tariff;جمركيه|tariff;شركه|company;اكتتاب|ipo;استحواذ|acquisition;اندماج|merger;ارباح|profit;خسائر|loss;ارتفاع|rise;ارتفع|rise;يرتفع|rise;يصعد|rise;صعود|rise;هبوط|fall;تراجع|fall;انخفاض|fall;ينخفض|fall;تغلق|close;يغلق|close;اغلاق|close;مباراه|match;مباراة|match;دوري|league;ابطال|champions;افريقيا|africa;افريقي|africa;كاس|cup;فوز|win;فاز|win;يفوز|win;يهزم|beat;هزيمه|defeat;خساره|defeat;تعادل|draw;هدف|goal;اهداف|goal;مدرب|coach;لاعب|player;ريال مدريد|real madrid;برشلونه|barcelona;مانشستر يونايتد|manchester united;يونايتد|manchester united;مانشستر سيتي|manchester city;ليفربول|liverpool;تشلسي|chelsea;ارسنال|arsenal;توتنهام|tottenham;برينتفورد|brentford;صلاح|salah;ميسي|messi;رونالدو|ronaldo;الهلال|hilal;النصر|nassr;الاهلي|ahly;الزمالك|zamalek;بيراميدز|pyramids;الترجي|esperance;الاتفاق|ettifaq;الحزم|hazm;طرابزون|trabzonspor;ذكاء|ai;الاصطناعي|ai;الاصطناعى|ai;رقائق|chip;خوادم|server;قمر|satellite;الاقمار|satellite;فضاء|space;الفضاء|space;قاعده|base;قواعد|base;ثقب|hole;الاوزون|ozone;حصبه|measles;الحصبه|measles;سرطان|cancer;البنكرياس|pancreas;سكري|diabetes;دراسه|study;دراسة|study;مصارع|wrestler;المصارعه|wrestling;مهرجان|festival;فيلم|film;مسلسل|series;اغنيه|song;موسيقي|music;كيت|kate;اميره|princess;ويلز|wales;حادث|accident;حادثه|accident;الوراق|warraq;النقل|transport;طرق|road;عاجل|breaking;نووي|nuclear;نوويه|nuclear;تهديد|threat;امني|security;امنيا|security;تحذير|warning;يحذر|warn;اعلان|announce;تعلن|announce;اعلنت|announce;يعلن|announce;تدعو|call;يدعو|call;تطالب|demand;يطالب|demand;تدين|condemn;تندد|condemn;تستنكر|condemn;يستنكر|condemn;ادانه|condemn;رفض|reject;يرفض|reject;رفضت|reject;يوافق|agree;موافقه|agree;تناوب|rotation;حكومه الوحده|unity;وحده|unity;مرشح|candidate;حزب|party;الحزب|party;الحاكم|ruling;الحاكمه|ruling;عمده|mayor;مدينه|city;مدن|city;ثلاثيه|three;ثنائيه|two;اثنين|two;اثنان|two;ثلاثه|three;اربعه|four;خمسه|five;ستة|six;سته|six;سبعه|seven;ثمانيه|eight;تسعه|nine;عشره|ten;مليار|billion;مليون|million;الف|thousand';
const AMAP = (s: string): string => s.replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776));
const SINGLE = new Map<string, string>(); const MULTI: [string, string][] = [];
const NW: Record<string, string> = { two: '#2', three: '#3', four: '#4', five: '#5', six: '#6', seven: '#7', eight: '#8', nine: '#9', ten: '#10', vote: 'election' };
DICT.split(';').forEach((r) => { const [a, b0] = r.split('|'); const b = NW[b0] || b0; const k = AMAP(a); if (k.includes(' ')) MULTI.push([k, b]); else { SINGLE.set(k, b); if (k.startsWith('ال')) SINGLE.set(k.slice(2), b); else SINGLE.set('ال' + k, b); } });
const VOCAB = new Set<string>([...SINGLE.values(), ...MULTI.map((m) => m[1])]);
const ASTOP = new Set('في من على الى عن مع هذا هذه ذلك التي الذي بعد قبل خلال حول ضد كما ان انه انها كان كانت يكون قد لا لم لن ما هو هي هم بين اي كل او ثم حتي عند لدي منذ فيه فيها منها عليه عليها اكثر وقال قال قالت وفق حسب'.split(' '));
const ESTOP = new Set('january february march april may june july august september october november december monday tuesday wednesday thursday friday saturday sunday against turn turns picture the and for with from that this after over into about will says say said new how why what are was were has have had its his her their they them you your our not but can could would should may might more most than then also just out off one two who whom when where which while been being under amid per via vs live latest update updates news report reports year years day days week time first last back up down now today still here there some all any get gets got make makes made take takes took like want wants need needs set sets'.split(' '));
const EMAP: Record<string, string> = { manchester_united: 'manchester united', wall_street: 'wall street', real_madrid: 'real madrid', msf: 'msf', vote: 'election', votes: 'election', voting: 'election', voters: 'election', election: 'election', elections: 'election', poll: 'election', polls: 'election', israeli: 'israel', iranian: 'iran', palestinian: 'palestine', palestinians: 'palestine', lebanese: 'lebanon', syrian: 'syria', iraqi: 'iraq', yemeni: 'yemen', houthis: 'houthi', saudis: 'saudi', emirati: 'uae', qatari: 'qatar', kuwaiti: 'kuwait', jordanian: 'jordan', egyptian: 'egypt', sudanese: 'sudan', libyan: 'libya', tunisian: 'tunisia', algerian: 'algeria', moroccan: 'morocco', turkish: 'turkey', russian: 'russia', ukrainian: 'ukraine', american: 'us', americans: 'us', usa: 'us', america: 'us', british: 'uk', britain: 'uk', france: 'france', french: 'france', german: 'germany', spanish: 'spain', italian: 'italy', chinese: 'china', japanese: 'japan', korean: 'korea', indian: 'india', pakistani: 'pakistan', afghan: 'afghanistan', nigerian: 'nigeria', brazilian: 'brazil', mexican: 'mexico', european: 'europe', killed: 'kill', kills: 'kill', killing: 'kill', dead: 'kill', deaths: 'kill', death: 'die', dies: 'die', died: 'die', dying: 'die', injured: 'injure', injuries: 'injure', wounded: 'injure', hurt: 'injure', injuring: 'injure', attacks: 'attack', attacked: 'attack', strikes: 'strike', struck: 'strike', airstrike: 'strike', airstrikes: 'strike', missiles: 'missile', drones: 'drone', explosions: 'explosion', blast: 'explosion', blasts: 'explosion', tankers: 'tanker', ships: 'ship', arrested: 'arrest', arrests: 'arrest', detained: 'arrest', assassination: 'assassin', assassinate: 'assassin', assassinated: 'assassin', protests: 'protest', protesters: 'protest', talks: 'talk', negotiations: 'talk', sanctions: 'sanction', tariffs: 'tariff', students: 'student', migrants: 'migrant', refugees: 'refugee', announces: 'announce', announced: 'announce', rejects: 'reject', rejected: 'reject', condemns: 'condemn', condemned: 'condemn', warns: 'warn', warned: 'warn', warning: 'warn', threats: 'threat', threatens: 'threat', shares: 'stock', stocks: 'stock', equities: 'stock', rises: 'rise', rose: 'rise', gains: 'rise', climbs: 'rise', jumps: 'rise', falls: 'fall', fell: 'fall', drops: 'fall', slips: 'fall', slides: 'fall', tumbles: 'fall', closes: 'close', closed: 'close', wins: 'win', won: 'win', beats: 'beat', beat: 'beat', defeat: 'defeat', defeats: 'defeat', lose: 'defeat', loses: 'defeat', lost: 'defeat', draws: 'draw', goals: 'goal', players: 'player', coaches: 'coach', oil: 'oil', crude: 'oil', gold: 'gold', dollar: 'dollar', bitcoin: 'bitcoin', btc: 'bitcoin', eth: 'ethereum', chips: 'chip', semiconductor: 'chip', servers: 'server', satellites: 'satellite', cancer: 'cancer', diabetes: 'diabetes', measles: 'measles', ozone: 'ozone', nuclear: 'nuclear', court: 'court', lawsuit: 'lawsuit', sues: 'lawsuit', sued: 'lawsuit', trial: 'court', probe: 'probe', investigation: 'probe', merger: 'merger', acquisition: 'acquisition', acquires: 'acquisition', acquire: 'acquisition', ipo: 'ipo', profit: 'profit', profits: 'profit', earnings: 'profit', losses: 'loss', billion: 'billion', million: 'million', ahly: 'ahly', zamalek: 'zamalek', ceasefire: 'ceasefire', truce: 'ceasefire', peace: 'peace', summit: 'summit', unity: 'unity', rotation: 'rotation', rotate: 'rotation', premiership: 'pm', prime: 'pm', minister: 'minister', ministry: 'ministry', president: 'president', government: 'government', parliament: 'parliament', army: 'army', military: 'military', navy: 'navy', strait: 'strait', hormuz: 'hormuz', tehran: 'iran', jerusalem: 'israel', gaza: 'gaza', hamas: 'hamas', hezbollah: 'hezbollah', un: 'un', eu: 'europe', nato: 'nato', ai: 'ai', nvidia: 'nvidia', openai: 'openai', apple: 'apple', google: 'google', microsoft: 'microsoft', meta: 'meta', tesla: 'tesla', amazon: 'amazon', musk: 'musk', trump: 'trump', putin: 'putin', zelensky: 'zelensky', zelenskyy: 'zelensky', netanyahu: 'netanyahu', eisenkot: 'eisenkot', eisenkott: 'eisenkot', erdogan: 'erdogan', macron: 'macron', huang: 'huang', jensen: 'huang', salah: 'salah', messi: 'messi', ronaldo: 'ronaldo', liverpool: 'liverpool', chelsea: 'chelsea', arsenal: 'arsenal', tottenham: 'tottenham', brentford: 'brentford', barcelona: 'barcelona', madrid: 'real madrid', rsf: 'rsf', burhan: 'burhan', albanese: 'albanese', wall: 'wall street', fire: 'fire', fires: 'fire', wildfire: 'fire', earthquake: 'earthquake', quake: 'earthquake', flood: 'flood', floods: 'flood', storm: 'storm' };
function stemE(w: string): string { if (EMAP[w]) return EMAP[w]; if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y'; if (w.length > 4 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1); return w; }
function stemA(w: string): string {
  if (w.length > 3 && w.startsWith('و')) w = w.slice(1);
  if (SINGLE.has(w)) return w;
  for (const p of ['بال', 'لل', 'كال', 'فال']) if (w.startsWith(p) && w.length > p.length + 2) { const r = w.slice(p.length); if (SINGLE.has(r)) return r; w = r; break; }
  if (w.startsWith('ال') && w.length > 4) w = w.slice(2);
  else if (/^[بلفك]/.test(w) && w.length > 4 && SINGLE.has(w.slice(1))) w = w.slice(1);
  for (const s of ['ات', 'ان', 'ين', 'ون', 'ها', 'هم', 'ه', 'ي']) if (w.length > s.length + 3 && w.endsWith(s)) { w = w.slice(0, -s.length); break; }
  return w;
}
const NUMW: Record<string, string> = { one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10', eleven: '11', twelve: '12' };
const ANUMW: Record<string, string> = { واحد: '1', اثنين: '2', اثنان: '2', ثلاثه: '3', اربعه: '4', خمسه: '5', سته: '6', ستة: '6', سبعه: '7', ثمانيه: '8', تسعه: '9', عشره: '10' };
const AK: Record<string, string> = { ب: 'b', ت: 't', ث: 's', ج: 'g', ح: 'h', خ: 'k', د: 'd', ذ: 's', ر: 'r', ز: 's', س: 's', ش: 's', ص: 's', ض: 'd', ط: 't', ظ: 's', غ: 'g', ف: 'f', ق: 'k', ك: 'k', ل: 'l', م: 'm', ن: 'n', ه: 'h' };
function skelA(w: string): string { let o = ''; for (const c of w) { const x = AK[c]; if (x && o[o.length - 1] !== x) o += x; } return o; }
function skelE(w: string): string { const t = w.replace(/ph/g, 'f').replace(/ch|kh|sh/g, (m) => (m === 'ch' ? 'k' : m === 'kh' ? 'k' : 's')).replace(/c(?=[eiy])/g, 's').replace(/[cqx]/g, 'k').replace(/[zj]/g, (m) => (m === 'z' ? 's' : 'g')).replace(/[aeiouywh]/g, ''); let o = ''; for (const c of t) if (o[o.length - 1] !== c) o += c; return o; }
export type Toks = { all: Set<string>; voc: Set<string>; sk: Set<string> };
export function tokens(text: string, lang: string): Toks {
  const all = new Set<string>(); const voc = new Set<string>(); const sk = new Set<string>();
  const add = (w: string, v: boolean) => { all.add(w); if (v) voc.add(w); };
  if (lang === 'ar') {
    let t = AMAP(text).toLowerCase();
    for (const [k, v] of MULTI) if (t.includes(k)) { add(v, true); t = t.split(k).join(' '); }
    t.replace(/[^\p{L}\p{N}.,% ]/gu, ' ').split(/\s+/).forEach((raw) => {
      const w = raw.replace(/^[.,]+|[.,]+$/g, ''); if (!w) return;
      if (/^\d/.test(w)) { const n = w.replace(/,/g, ''); if (!/^(19|20)\d\d$/.test(n)) add('#' + n, true); return; }
      if (/^[a-z]+$/.test(w)) { if (ESTOP.has(w) || w.length < 3) return; const e = stemE(w); add(e, VOCAB.has(e) || e.length > 3); return; }
      if (w.length < 3 || ASTOP.has(w)) return;
      const s = stemA(w); const c = SINGLE.get(s); if (c) { add(c, true); return; }
      if (ANUMW[s]) { add('#' + ANUMW[s], true); return; }
      if (s.length > 2 && !ASTOP.has(s)) { all.add(s); const k = skelA(s); if (k.length >= 4) sk.add('~' + k); }
    });
  } else {
    (/[^\x00-\x7f]/.test(text) ? text.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : text).toLowerCase().replace(/\b(manchester united|man united|man utd)\b/g, 'manchester_united').replace(/\b(doctors without borders|medecins sans frontieres)\b/g, 'msf').replace(/\bwall street\b/g, 'wall_street').replace(/\breal madrid\b/g, 'real_madrid').replace(/\bprime minister\b/g, 'pm').replace(/(\d(?:\.\d)?)\s?k\b/g, (_m, d) => String(Math.round(parseFloat(d) * 1000))).replace(/[’']s\b/g, '').replace(/[^\p{L}\p{N}.,% ]/gu, ' ').split(/\s+/).forEach((raw) => {
      const w = raw.replace(/^[.,]+|[.,]+$/g, ''); if (!w) return;
      if (/^\d/.test(w)) { const n = w.replace(/,/g, '').replace(/%$/, ''); if (!/^(19|20)\d\d$/.test(n)) add('#' + n, true); return; }
      if (NUMW[w]) { add('#' + NUMW[w], true); return; }
      if (w.length < 3 || ESTOP.has(w)) return;
      const e = stemE(w); add(e, VOCAB.has(e)); if (w.length > 4 && !VOCAB.has(e)) { const k = skelE(w); if (k.length >= 4) sk.add('~' + k); }
    });
  }
  return { all, voc, sk };
}
const PUB: [RegExp, string][] = [[/\b(reuters|رويترز)\b/i, 'reuters'], [/\b(ap|associated press)\b|أسوشيتد/i, 'ap'], [/\b(afp)\b|فرانس برس/i, 'afp']];
export function pubKey(s: string): string { return (s || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').slice(0, 2).join(' '); }
const AGENCY = /\b(reuters|associated press|afp|bloomberg)\b|رويترز|أسوشيتد برس|فرانس برس|وكالة الأنباء/i;
// ---- junk: roundups, promos, schedules, horoscopes, price/coupon posts ----
const JUNK_RE: RegExp[] = [
  /(black friday|cyber monday|prime day|holiday).*(\bdeals\b|\bsale\b|discount|bundle|gifts|freebies)|\bdeals\b|% off|lowest price|biggest discount|discount|coupon|promo code|bonus bets|on sale|gift guide|best gifts|christmas gifts|giveaway|updating live|real-time updates|price updated/i,
  /horoscope|your stars|zodiac|\bwordle\b|connections.*hints|hints (and|&) answers|crossword|quiz\b|\bwordage\b/i,
  /^(what time|tv channel)|how to watch\b|where to watch|watch live|stream .* online/i,
  /برج\s|أبراج|الأبراج|حظك اليوم|توقعات الأبراج|مشاهدة بث مباشر|بث مباشر.*(مباراة|الآن)|القنوات الناقلة|الموعد والقنوات|موعد مباراة|رابط مشاهدة|سعر (الذهب|الدولار|الفضة|عيار)|أسعار (الذهب|الدولار|العملات|الحديد|السيارات)|آخر تحديث لسعر|وصفة \S+ (سهلة|بطعم|في الفرن)|طريقة عمل|عروض|خصم|كوبون|اشتري|تخفيضات|الجمعة البيضاء|بلاك فرايداي/,
  /\b(best|top) \d+\b|\b\d+\+? (best|tips|hacks)\b|^\d+ (best|great)|\b\w+ review:|\bhands-on\b|unboxing|\breview: /i,
];
export function isJunk(title: string, summary?: string): boolean { const t = (title || '').replace(/[\u064B-\u0652]/g, ''); return JUNK_RE.some((r) => r.test(t)); }
// ---- conflicting numbers ----
type Facts = Record<string, Set<string>>;
const CAT: [string, RegExp][] = [['kill', /kill|die|dead|death|toll|قتل|مقتل|وفا|مصرع|شهيد|ضحايا|استشهاد/], ['injure', /injur|wound|hurt|اصاب|إصاب|جرح|جريح|مصاب/], ['pct', /%|percent|بالمئه|بالمائه|في المئه|في المائه|٪/], ['arrest', /arrest|detain|اعتقل|القبض|اعتقال/], ['money', /\$|usd|billion|million|مليار|مليون|دولار/]];
export function facts(text: string): Facts {
  const f: Facts = {}; const t = text.toLowerCase().replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632)).replace(/,/g, '');
  const re = /(\d+(?:\.\d+)?)\s*(%|percent)?/g; let m: RegExpExecArray | null;
  while ((m = re.exec(t))) {
    const v = m[1]; const n = parseFloat(v); if (/^(19|20)\d\d$/.test(v)) continue;
    const ctx = t.slice(Math.max(0, m.index - 28), m.index + m[0].length + 28);
    for (const [c, r] of CAT) if (r.test(ctx) || (c === 'pct' && m[2])) (f[c] = f[c] || new Set()).add(String(n));
  }
  return f;
}
export function conflict(a: string, b: string): boolean {
  const fa = facts(a), fb = facts(b);
  for (const c of Object.keys(fa)) { if (!fb[c] || c === 'money') continue; if (fa[c].size > 2 || fb[c].size > 2) continue; let hit = false; fa[c].forEach((x) => { if (fb[c].has(x)) hit = true; }); if (!hit) return true; }
  return false;
}
// ---- matching ----
export type Prep = { tt: Toks; t: Toks; p: string; ag: string; lang: string; date: number; txt: string };
const PC = new Map<string, Prep>();
export function prep(s: CS): Prep { const ck = s.lang + '|' + s.title + '|' + (s.summary || '').length; const hit = PC.get(ck); if (hit) { hit.date = s.date; hit.p = pubKey(s.source); return hit; } const r = prep0(s); if (PC.size > 6000) PC.clear(); PC.set(ck, r); return r; }
function prep0(s: CS): Prep { let sm = (s.summary || '').replace(/see more headlines and perspectives.*$/i, ''); if (sm.startsWith(s.title.slice(0, 24))) sm = ''; const txt = s.title + ' ' + sm.slice(0, 400); const m = txt.match(AGENCY); return { tt: tokens(s.title, s.lang), t: tokens(txt, s.lang), p: pubKey(s.source), ag: m ? m[0].toLowerCase() : '', lang: s.lang, date: s.date, txt: s.title + ' ' + (s.summary || '') }; }
function tshared(a: Prep, b: Prep, cross: boolean): number { const A = cross ? a.tt.voc : a.tt.all, B = cross ? b.tt.voc : b.tt.all; let n = 0; A.forEach((x) => { if (B.has(x)) n++; }); return n; }
export function makeIdf(P: Prep[]): (w: string) => number { const df = new Map<string, number>(); P.forEach((p) => new Set([...p.t.all, ...p.t.voc, ...p.t.sk]).forEach((w) => df.set(w, (df.get(w) || 0) + 1))); const N = P.length + 1; return (w) => Math.log(N / (1 + (df.get(w) || 0))) + 0.3; }
export const TH = { ss: 0.35, sw: 12, sn: 4, cs: 0.15, cw: 16, cn: 2, ct: 0, st: 2, sm: 0, cm: 0 };
export function score(a: Prep, b: Prep, idf: (w: string) => number): { s: number; w: number; n: number; cross: boolean; mx: number } {
  const cross = a.lang !== b.lang; const A = cross ? a.t.voc : a.t.all, B = cross ? b.t.voc : b.t.all;
  let w = 0, n = 0, da = 0, db = 0, mx = 0; A.forEach((x) => { const i = idf(x); da += i; if (B.has(x)) { w += i; n++; if (x[0] !== '#' && i > mx) mx = i; } }); B.forEach((x) => { db += idf(x); });
  a.t.sk.forEach((x) => { if (b.t.sk.has(x)) { w += idf(x); n++; } });
  const den = Math.min(da, db) || 1; return { s: w / den, w, n, cross, mx };
}
export function same(a: Prep, b: Prep, idf: (w: string) => number): boolean {
  if (a.p === b.p || Math.abs(a.date - b.date) > 2 * 864e5) return false;
  const r = score(a, b, idf); const nums = [...a.t.voc].filter((x) => x[0] === '#' && b.t.voc.has(x)).length;
  const ts = tshared(a, b, r.cross); if (r.mx < (r.cross ? TH.cm : TH.sm)) return false;
  if (r.cross) return ts >= TH.ct && r.n >= TH.cn && r.w >= TH.cw && r.s >= TH.cs;
  return ts >= TH.st && r.n >= TH.sn && r.w >= TH.sw && r.s >= TH.ss;
}
export type Out = { conf: number; rep: number; junk: boolean; clash: boolean };
export function confirm<T extends CS>(list: T[]): (T & Out)[] {
  const P = list.map(prep); const idf = makeIdf(P); const n = list.length;
  const junk = list.map((s) => isJunk(s.title, s.summary));
  const post = new Map<string, number[]>();
  P.forEach((p, i) => { if (junk[i]) return; const seen = new Set([...p.t.all, ...p.t.voc]); seen.forEach((w) => { const a = post.get(w); if (a) a.push(i); else post.set(w, [i]); }); });
  const adj: number[][] = list.map(() => []); const clash: boolean[] = list.map(() => false);
  const cnt = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    if (junk[i]) continue;
    const touched: number[] = [];
    new Set([...P[i].t.all, ...P[i].t.voc]).forEach((w) => { const a = post.get(w); if (a && a.length < 60) for (let k = 0; k < a.length; k++) { const j = a[k]; if (j > i && cnt[j]++ === 0) touched.push(j); } });
    for (const j of touched) { const c = cnt[j]; cnt[j] = 0; if (c < 2) continue; if (same(P[i], P[j], idf)) { adj[i].push(j); adj[j].push(i); if (conflict(P[i].txt, P[j].txt)) { clash[i] = true; clash[j] = true; } } }
  }
  return list.map((s, i) => {
    if (junk[i]) return { ...s, conf: 1, rep: 1, junk: true, clash: false };
    const group = [i, ...adj[i]];
    const par = group.map((_, k) => k); const find = (k: number): number => (par[k] === k ? k : (par[k] = find(par[k])));
    for (let x = 0; x < group.length; x++) for (let y = x + 1; y < group.length; y++) {
      const a = P[group[x]], b = P[group[y]]; if (a.lang !== b.lang) continue;
      let inter = 0; a.t.all.forEach((w) => { if (b.t.all.has(w)) inter++; }); const jc = inter / (a.t.all.size + b.t.all.size - inter || 1);
      if (jc >= 0.7 || (!!a.ag && a.ag === b.ag)) par[find(x)] = find(y);
    }
    const origins = new Set(group.map((_, k) => find(k))).size; const pubs = new Set(group.map((k) => P[k].p)).size;
    return { ...s, conf: origins, rep: pubs, junk: false, clash: clash[i] };
  });
}
