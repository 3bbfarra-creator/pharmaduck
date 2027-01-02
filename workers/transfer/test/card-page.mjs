// The patient's card on the real chat page, with written answers: it asks Quack nothing. One line of exam.run: test/card-page.mjs
import { createRequire } from 'node:module';
import { answered, chipsOf, clean, drop, fill, need, put, sayCard, since } from '../src/duckCard.js';
import { whoAsk } from '../src/duckWho.js';
import { gate } from '../src/duckGate.js';
import { named } from '../src/duckFollow.js';
const b = await createRequire(import.meta.url)('playwright').chromium.launch(), H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
const SAY = [[/amoxicillin/, 'جرعة amoxicillin للأذن 90 mg/kg باليوم على جرعتين [1].'], [/وجع|ضهر/, 'بنعطيها ibuprofen 400 mg كل 8 ساعات [1].\nparacetamol 500 mg كل 6 ساعات خيار كمان [1].'], [/./, 'تمام [1].']];
for (const [w, h, dark, talk] of [[390, 800, 0, ['حامل بالأسبوع 30 وعندها حساسية بنسلين شديدة وبتاخد labetalol للضغط ووجعها ضهرها، شو بنعطيها؟', 'شو البديل؟']], [390, 800, 1, ['طفل عمره 4 سنين معه التهاب أذن', 'شو جرعة amoxicillin؟', '16 كيلو']], [1280, 800, 0, ['شو آلية الـ warfarin؟']],
  [390, 801, 1, ['حامل بالشهر الثامن معها ضغط، شو نعطيها؟', 'رجل عمره 70 بياخد Xarelto ومعه ضغط ووجع ركبة، شو نعطيه؟', 'شو البديل؟', 'اللي معه ضغط بنفع ibuprofen؟', '@0', 'وكم جرعته؟', 'بالنسبة للمريض التاني، شو البديل؟', '@new', 'مريض ربو عمره 20، شو بخاخه؟', 'والحامل شو بنعطيها؟']]]) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, colorScheme: dark ? 'dark' : 'light' })).newPage(), er = [], sent = [];
  p.on('pageerror', (e) => er.push(String(e).slice(0, 160)));
  await p.route(/transfer\.test/, async (r) => {
    const u = new URL(r.request().url()).pathname, x = JSON.parse(r.request().postData() || '{}'); let o = {};
    if (/duck/.test(u)) sent.push(`${u.slice(6)} ${x.card === undefined ? 'none' : h === 801 ? `#${(x.card || {}).id} turns ${[...(x.old || []), ...(x.h || [])].map((y) => y.p).join()}` : JSON.stringify(x.card)}`);
    if (u === '/duck/open') o = { open: true, to: 'all' };
    if (u === '/duck/card') { const c = x.drop ? drop(x.card, x.drop) : put(x.card, x.add); o = { card: c, facts: chipsOf(c) }; }
    if (/^\/duck\/(?:route|ask)$/.test(u) && x.card !== undefined) {
      const c0 = clean(x.card), a = answered(c0, x.q, named); if (c0) delete c0.wait; let c = a ? a.card : fill(c0, named(x.q)); const who = c && c.wait && c.wait.f === 'who' ? whoAsk([...(c.prev || []), c].filter((y) => c.wait.of.includes(y.id))) : null; const q = a ? a.q : x.q, n = u === '/duck/route' && !a ? need(c, q) : null;
      if (n) c = { ...c, wait: { f: n.f, q } };
      if (!who && h === 801) sent.push(`   writer sees ${since(c, [...(x.old || []), ...(x.h || [])], named).h.map((y) => y.q.slice(0, 18)).join(' | ')}`);
      o = who ? (u === '/duck/route' ? { say: who.ask, quick: who.quick } : { a: who.ask, quick: who.quick, by: 'duck', src: [] }) : u === '/duck/route' ? (n ? { say: n.ask, quick: n.quick } : { steps: [{ do: 'answer', topic: '', n: 0, study: 1 }], sure: 2, ...(a ? { wq: q } : {}) }) : { a: SAY.find(([re]) => re.test(q))[1], by: 'kado', src: [{ n: 1, i: 'x', h: 'مصدر' }], chk: { v: 'site', lines: [], nums: [] } };
      if (o.a && c) { const g = gate(named(q), sayCard(c), o.a, o.src, o.chk); if (g) o = { ...o, a: g.a, src: g.src, chk: g.chk }; }
      o.card = c; o.facts = chipsOf(c);
    }
    await r.fulfill({ status: r.request().method() === 'OPTIONS' ? 204 : 200, headers: H, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
  });
  const shot = async (n) => console.log(`SHOT ${n} ${(await p.screenshot({ type: 'jpeg', quality: 40 })).toString('base64')}`), chips = async () => (await p.locator('.pd-dkc-pt li span').allInnerTexts()).join(' · ');
  await p.goto('http://localhost:3111/ask-duck', { waitUntil: 'domcontentloaded' });
  await p.waitForSelector('.pd-dkc-box textarea'); await p.waitForTimeout(1500);
  for (const t of talk) { if (t === '@new') await p.getByText('مريض جديد').last().click(); else if (t === '@0') { await shot('who'); await p.locator('.pd-dkc-chips button').first().click(); } else { await p.fill('.pd-dkc-box textarea', t); await p.click('.pd-dkc-send'); } await p.waitForTimeout(3500); console.log(`CARD ${w} ${t.slice(0, 40)} → [${await chips()}] ${(await p.evaluate(() => { const m = JSON.parse(localStorage.getItem('pd_duck_chats') || '[]')[0]; const l = m ? m.m[m.m.length - 1] : {}; return `${l.a || ''} ${(l.quick || []).join(' | ')}`; })).replace(/\n+/g, ' / ').slice(0, 200)}`); }
  await shot(`${w}-${h}-${dark}`);
  if (w === 390 && !dark && h === 800) {
    await p.locator('.pd-dkc-pt li button').first().click(); await p.waitForTimeout(900); console.log(`CARD off → [${await chips()}]`);
    await p.locator('.pd-dkc-pt .row > button[aria-label]').click(); await p.waitForTimeout(300); await shot('add');
    await p.fill('.pd-dkc-pt input', 'الوزن 70'); await p.press('.pd-dkc-pt input', 'Enter'); await p.waitForTimeout(900); console.log(`CARD on → [${await chips()}]`);
    await p.waitForTimeout(300);   // a reload opens a new chat, so the card is tried within this one
    await p.getByText('مريض جديد').click(); await p.waitForTimeout(500); console.log(`CARD new → ${await p.locator('.pd-dkc-pt').count()} cards`);
  }
  console.log(`CARD errors ${JSON.stringify(er)}\nSENT ${sent.filter((x) => /ask|route/.test(x)).join('\nSENT ').slice(0, 5000)}`);
}
process.exit();
