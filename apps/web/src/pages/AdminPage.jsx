import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Navigate } from 'react-router-dom';
import { BarChart3, MessageCircleQuestion, Bell, Users, Search } from 'lucide-react';
import { useAccount, adminPost } from '@/lib/account.js';
import { photoUrl } from '@/lib/leaderboard.js';
import { getStageName } from '@/pages/game/data/gameData.js';

/* «لوحة الأدمن» (2026-12-05, owner's request; layout he approved): the site numbers, the graduation helper's questions,
   sending a notification and managing students, in four tabs. Only the owner's «حسابي» session gets answers from the
   worker (workers/transfer/src/admin.js, ADMIN_EMAILS); for anybody else /admin behaves like a page that doesn't exist. */

const fmt = (n) => (n == null ? '—' : Number(n).toLocaleString('en-US'));
const ago = (t) => {
  if (!t) return '';
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 60) return `قبل ${Math.max(1, m)} د`;
  const h = Math.round(m / 60);
  if (h < 24) return `قبل ${h} س`;
  return new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};
const STEP_NAMES = { start: 'البداية', question: 'بحثك', criteria: 'المعايير', search: 'البحث', screen: 'الفرز', extract: 'الاستخراج', quality: 'الجودة', synth: 'التحليل', write: 'الكتابة', map: 'الخريطة', file: 'ملف البحث', check: 'الفحص' };

const CSS = `
.adm{max-width:460px;margin:0 auto;padding:86px 16px 40px;display:flex;flex-direction:column;gap:14px}
.adm h1{margin:0;font-size:24px;font-weight:900;color:hsl(var(--primary))}
.adm-sub{font-size:13px;color:hsl(var(--muted-foreground))}
.adm-tabs{display:flex;gap:4px;padding:4px;border-radius:16px;background:hsl(var(--card));border:1px solid hsl(var(--border))}
.adm-tab{flex:1;min-height:42px;border:0;border-radius:12px;background:transparent;color:hsl(var(--muted-foreground));font:inherit;font-size:13px;font-weight:700;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer;position:relative}
.adm-tab[aria-selected=true]{background:hsl(var(--primary));color:hsl(var(--primary-foreground));font-weight:900}
.adm-dot{position:absolute;top:3px;inset-inline-end:8px;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:#ef4444;color:#fff;font-size:11px;font-weight:900;line-height:18px}
.adm-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.adm-stat{min-height:96px;padding:12px 14px;border-radius:16px;background:hsl(var(--card));border:1px solid hsl(var(--border));display:flex;flex-direction:column;justify-content:space-between}
.adm-stat small{font-size:12.5px;color:hsl(var(--muted-foreground))}
.adm-stat b{font-size:28px;font-weight:900;line-height:1.1}
.adm-stat span{font-size:12px;color:hsl(var(--primary));font-weight:700}
.adm-card{padding:12px 14px;border-radius:16px;background:hsl(var(--card));border:1px solid hsl(var(--border));display:flex;flex-direction:column;gap:6px}
.adm-q{font-size:15px;font-weight:700;line-height:1.6;overflow-wrap:anywhere}
.adm-meta{font-size:12px;color:hsl(var(--muted-foreground))}
.adm-row{display:flex;align-items:center;gap:10px}
.adm-btn{min-height:40px;padding:0 14px;border-radius:12px;border:1px solid hsl(var(--border));background:transparent;color:inherit;font:inherit;font-size:13.5px;font-weight:800;cursor:pointer;white-space:nowrap}
.adm-btn.pri{background:hsl(var(--primary));border-color:hsl(var(--primary));color:hsl(var(--primary-foreground))}
.adm-btn.red{color:#ef4444;border-color:rgba(239,68,68,.45)}
.adm-btn:disabled{opacity:.55;cursor:default}
.adm-lbl{font-size:13px;font-weight:800;margin-bottom:-2px}
.adm-in{width:100%;min-height:44px;padding:10px 12px;border-radius:12px;border:1px solid hsl(var(--border));background:hsl(var(--background));color:inherit;font:inherit;font-size:15px}
textarea.adm-in{min-height:88px;resize:vertical;line-height:1.6}
.adm-note{font-size:12px;color:hsl(var(--muted-foreground));text-align:end}
.adm-prev{display:flex;gap:10px;padding:12px;border-radius:18px;background:rgba(40,40,44,.92);color:#fff;box-shadow:0 6px 20px rgba(0,0,0,.25)}
.adm-prev img{width:36px;height:36px;border-radius:9px;flex:none}
.adm-prev b{font-size:14px;display:block}
.adm-prev p{margin:2px 0 0;font-size:13px;opacity:.85;line-height:1.5}
.adm-av{width:36px;height:36px;border-radius:50%;flex:none;background:hsl(var(--muted));display:flex;align-items:center;justify-content:center;font-size:16px;overflow:hidden}
.adm-av img{width:100%;height:100%;object-fit:cover}
.adm-name{flex:1;min-width:0;font-size:14.5px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.adm-h{font-size:14px;font-weight:900;margin:6px 0 -4px;color:hsl(var(--muted-foreground))}
.adm-empty{text-align:center;padding:24px 12px;color:hsl(var(--muted-foreground));font-size:14px}
.adm-tag{font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;background:hsl(var(--muted));color:hsl(var(--muted-foreground))}
`;

function useCall() {
  const [busy, setBusy] = useState('');
  const run = async (key, path, body) => {
    setBusy(key);
    try { return await adminPost(path, body); } finally { setBusy(''); }
  };
  return [busy, run];
}

function Stats({ stats }) {
  if (!stats) return <div className="adm-empty">جاري التحميل…</div>;
  const items = [
    // site visits (2026-12-06): a visit = one browser session; visitors = different devices
    ['زيارات اليوم', stats.visitsToday, stats.visitorsToday != null ? `${fmt(stats.visitorsToday)} زائر` : ''],
    ['زيارات 7 أيام', stats.visitsWeek, stats.visitorsWeek != null ? `${fmt(stats.visitorsWeek)} زائر` : ''],
    // (2026-12-12, owner) every visit since counting began; each new visit adds to it
    ['الزيارات الكلي', stats.visitsTotal, [stats.visitorsTotal != null ? `${fmt(stats.visitorsTotal)} زائر` : '', stats.visitsSince ? `من ${stats.visitsSince.split('-').reverse().join('/')}` : 'من أول العدّ'].filter(Boolean).join(' · ')],
    ['الحسابات', stats.accounts, 'كلها'],
    ['حسابات جديدة', stats.accountsWeek, 'آخر 7 أيام'],
    ['لاعبين اللوحة', stats.players, 'Mega Duck + أن تكون صيدلياً'],
    ['لعبوا هالأسبوع', stats.playersWeek, 'آخر 7 أيام'],
    ['مشتركين الإشعارات', stats.subs, ''],
    ['الأكواد السرية', stats.codesUsed, stats.codes != null ? `من ${fmt(stats.codes)} انستخدم` : ''],
  ];
  return (
    <div className="adm-grid">
      {items.map(([l, v, s]) => (
        <div key={l} className="adm-stat"><small>{l}</small><b>{fmt(v)}</b><span>{s}</span></div>
      ))}
    </div>
  );
}

function Asks({ onCount }) {
  const [all, setAll] = useState(false);
  const [items, setItems] = useState(null);
  const [failed, setFailed] = useState(false);
  const [busy, run] = useCall();
  useEffect(() => {
    let live = true;
    setItems(null); setFailed(false);
    adminPost('asks', { all }).then((r) => { if (live) setItems(r.items || []); }).catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [all]);
  const mark = async (it) => {
    try {
      await run('a' + it.id, 'ask-done', { id: it.id, done: !it.done });
      setItems((xs) => (all ? xs.map((x) => (x.id === it.id ? { ...x, done: it.done ? 0 : 1 } : x)) : xs.filter((x) => x.id !== it.id)));
      onCount(it.done ? 1 : -1);
    } catch { /* stays */ }
  };
  return (
    <>
      <div className="adm-row" style={{ justifyContent: 'space-between' }}>
        <div className="adm-sub">أسئلة الطلاب اللي ما لقوا إلها جواب بـ«؟»</div>
        <button type="button" className="adm-btn" onClick={() => setAll(!all)}>{all ? 'الجديدة بس' : 'اعرض الكل'}</button>
      </div>
      {failed && <div className="adm-empty">ما زبط التحميل، جرّب كمان شوي.</div>}
      {!failed && !items && <div className="adm-empty">جاري التحميل…</div>}
      {items && !items.length && <div className="adm-empty">ما في أسئلة جديدة 👌</div>}
      {items && items.map((it) => (
        <div key={it.id} className="adm-card" style={{ opacity: it.done ? 0.6 : 1 }}>
          <div className="adm-q" dir="auto">{it.q}</div>
          <div className="adm-row">
            <div className="adm-meta" style={{ flex: 1 }}>
              {[STEP_NAMES[it.step] || it.step, it.part, it.type, ago(it.at)].filter(Boolean).join(' · ')}
            </div>
            <button type="button" className={`adm-btn${it.done ? '' : ' pri'}`} disabled={busy === 'a' + it.id} onClick={() => mark(it)}>{it.done ? 'رجّعه' : 'تم ✓'}</button>
          </div>
        </div>
      ))}
    </>
  );
}

function Push({ subs }) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [url, setUrl] = useState('/');
  const [sure, setSure] = useState(false);
  const [prog, setProg] = useState(null);   // {sent, gone, failed, total, done, error}
  const okUrl = url === '/' || /^\/[^/\\]/.test(url);
  const send = async () => {
    setSure(false);
    let after = '', id = '', acc = { sent: 0, gone: 0, failed: 0, total: null, done: false };
    setProg({ ...acc });
    try {
      for (let i = 0; i < 200; i++) {
        const r = await adminPost('push', { title: title.trim(), body: body.trim(), url: url.trim() || '/', after, id });
        if (acc.total == null) { acc.total = r.total; id = r.id; }
        acc = { ...acc, sent: acc.sent + r.sent, gone: acc.gone + r.gone, failed: acc.failed + r.failed };
        setProg({ ...acc });
        if (!r.next) break;
        after = r.next;
      }
      setProg({ ...acc, done: true });
      setTitle(''); setBody('');
    } catch (e) {
      setProg({ ...acc, error: e && e.code === 'keys' ? 'مفاتيح الإشعارات مش مركّبة على السيرفر.' : 'وقف الإرسال بالنص. اللي وصلهم وصلهم؛ جرّب كمان مرة لاحقاً.' });
    }
  };
  const sending = prog && !prog.done && !prog.error;
  return (
    <>
      <div className="adm-sub">بيوصل لكل اللي فعّلوا الإشعارات{subs != null ? ` (${fmt(subs)})` : ''}، وبينحفظ بقائمة 🔔 بالموقع.</div>
      <div className="adm-lbl">العنوان</div>
      <input className="adm-in" dir="auto" value={title} maxLength={80} onChange={(e) => setTitle(e.target.value)} placeholder="مثلاً: تحدي جديد نزل 🧪" />
      <div className="adm-note">{title.length}/80</div>
      <div className="adm-lbl">النص</div>
      <textarea className="adm-in" dir="auto" value={body} maxLength={240} onChange={(e) => setBody(e.target.value)} placeholder="سطر أو سطرين بيوضحوا الخبر" />
      <div className="adm-note">{body.length}/240</div>
      <div className="adm-lbl">الصفحة اللي بتفتح لما يضغطه</div>
      <input className="adm-in" dir="ltr" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="/challenges" />
      {!okUrl && <div className="adm-note" style={{ color: '#ef4444' }}>لازم يبدأ بـ / (صفحة من الموقع)</div>}

      <div className="adm-lbl" style={{ marginTop: 6 }}>شكله على الموبايل</div>
      <div className="adm-prev">
        <img src="/icons/icon-maskable-192.png" alt="" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} />
        <div style={{ minWidth: 0 }} dir="auto"><b>{title || 'العنوان'}</b><p>{body || 'النص'}</p></div>
      </div>

      {prog && (
        <div className="adm-card" role="status">
          {prog.error ? <div style={{ color: '#ef4444', fontWeight: 800 }}>{prog.error}</div>
            : <div style={{ fontWeight: 900 }}>{prog.done ? '✓ انبعت' : 'جاري الإرسال…'}</div>}
          <div className="adm-meta">وصل لـ {fmt(prog.sent)}{prog.total != null ? ` من ${fmt(prog.total)}` : ''} · اتشال {fmt(prog.gone)} (سكّروا الإشعارات) · فشل {fmt(prog.failed)}</div>
        </div>
      )}

      {!sure ? (
        <button type="button" className="adm-btn pri" style={{ minHeight: 48, fontSize: 15 }} disabled={!title.trim() || !okUrl || sending} onClick={() => setSure(true)}>
          {sending ? 'جاري الإرسال…' : 'ابعت'}
        </button>
      ) : (
        <div className="adm-card">
          <div style={{ fontWeight: 900 }}>متأكد؟ رح يوصل لكل الطلاب{subs != null ? ` (${fmt(subs)})` : ''}، وما في تراجع.</div>
          <div className="adm-row">
            <button type="button" className="adm-btn pri" style={{ flex: 1 }} onClick={send}>اه، ابعت</button>
            <button type="button" className="adm-btn" style={{ flex: 1 }} onClick={() => setSure(false)}>إلغاء</button>
          </div>
        </div>
      )}
    </>
  );
}

function Students() {
  const [q, setQ] = useState('');
  const [res, setRes] = useState(null);
  const [codes, setCodes] = useState(null);
  // (2026-12-06, owner) with no search: every student, latest first, with their progress, hidden or not
  const [list, setList] = useState(null);   // {players, total} | {failed}
  const [more, setMore] = useState(false);
  const loadList = async (offset) => {
    setMore(true);
    try {
      const r = await adminPost('find', { q: '', offset });
      setList((l) => ({ total: r.total, players: offset && l && l.players ? [...l.players, ...r.players] : r.players }));
    } catch { if (!offset) setList({ failed: true }); } finally { setMore(false); }
  };
  useEffect(() => { loadList(0); }, []);
  const [busy, run] = useCall();
  useEffect(() => { adminPost('codes', {}).then((r) => setCodes(r.items || [])).catch(() => setCodes([])); }, []);
  useEffect(() => {
    const t = q.trim();
    if (!t) { setRes(null); return undefined; }
    let live = true;
    const h = setTimeout(() => { adminPost('find', { q: t }).then((r) => { if (live) setRes(r); }).catch(() => { if (live) setRes({ failed: true }); }); }, 350);
    return () => { live = false; clearTimeout(h); };
  }, [q]);
  const photoOff = async (a) => {
    try { await run('p' + a.id, 'photo-off', { account: a.id }); setRes((r) => ({ ...r, accounts: r.accounts.map((x) => (x.id === a.id ? { ...x, photo: false, avatar: '' } : x)) })); } catch { /* stays */ }
  };
  const ban = async (p) => {
    try {
      await run('b' + p.id, 'lb-ban', { id: p.id, on: !p.banned });
      const flip = (r) => (r && r.players ? { ...r, players: r.players.map((x) => (x.id === p.id ? { ...x, banned: !p.banned } : x)) } : r);
      setRes(flip); setList(flip);
    } catch { /* stays */ }
  };
  const playerCard = (p) => (
    <div key={p.id} className="adm-card" style={{ opacity: p.banned ? 0.65 : 1 }}>
      <div className="adm-row">
        <div className="adm-name" dir="auto">{p.name || 'بلا اسم'}{p.acct ? ' ✓' : ''}</div>
        {p.hidden && <span className="adm-tag">مخفي بإيده</span>}
        {p.banned && <span className="adm-tag">مخفي منك</span>}
        <button type="button" className={`adm-btn${p.banned ? '' : ' red'}`} disabled={busy === 'b' + p.id} onClick={() => ban(p)}>{p.banned ? 'رجّعه' : 'أخفيه'}</button>
      </div>
      <div className="adm-meta">🦆 Mega Duck: {fmt(p.md)} نقطة{p.stage > 0 ? ` · ${getStageName(p.stage)}` : ''}{p.mdAt ? ` · لعب ${ago(p.mdAt)}` : ''}</div>
      <div className="adm-meta">💊 أن تكون صيدلياً: {fmt(p.texts)} نص · {fmt(p.ach)} إنجاز{p.phAt ? ` · لعب ${ago(p.phAt)}` : ''}</div>
      {p.rush && p.rush.name && <div className="adm-meta">🏪 «<bdi>{p.rush.name}</bdi>»</div>}
      {p.rush && <div className="adm-meta">{p.rush.name ? '' : '🏪 '}الصيدلية مزحومة: يوم {fmt(p.rush.day)} · {fmt(p.rush.w)} ₪ · أحسن يوم {fmt(p.rush.best)} ₪ · {fmt(p.rush.notes)} بالدفتر{p.rush.at ? ` · لعب ${ago(p.rush.at)}` : ''}</div>}
      {p.hosp && <div className="adm-meta">🏥 مستشفى البطة: ⭐ {fmt(p.hosp.stars)}/33 · سمعة {fmt(p.hosp.rep)} · شاف {fmt(p.hosp.n)} مريض · حلّ {fmt(p.hosp.dx)} حالة غامضة{p.hosp.er ? ` · أحسن طوارئ ${fmt(p.hosp.er)}` : ''}{p.hosp.at ? ` · لعب ${ago(p.hosp.at)}` : ''}</div>}
      {/* 2026-12-12 (owner: «في تناقض بالوقت»): `updated` is not when the site was opened but the last time this device sent
          its progress (a few seconds after the site opens, and when it goes to the background), and the games' «لعب» times
          can be a little newer than it. So this line is the latest of all of them, and says «آخر نشاط». */}
      <div className="adm-meta">آخر نشاط بالموقع {ago(Math.max(p.updated || 0, p.mdAt || 0, p.phAt || 0, (p.rush && p.rush.at) || 0, (p.hosp && p.hosp.at) || 0))}</div>
    </div>
  );
  const av = (a) => (photoUrl(a.avatar) ? <img src={photoUrl(a.avatar)} alt="" /> : <span data-fe-keep="">{a.avatar || a.name.slice(0, 1)}</span>);
  return (
    <>
      <div style={{ position: 'relative' }}>
        <Search size={18} style={{ position: 'absolute', insetInlineStart: 12, top: 13, opacity: 0.5 }} aria-hidden="true" />
        <input className="adm-in" dir="auto" style={{ paddingInlineStart: 38 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث باسم الطالب" aria-label="ابحث باسم الطالب" />
      </div>
      {res && res.failed && <div className="adm-empty">ما زبط البحث، جرّب كمان مرة.</div>}
      {res && !res.failed && !res.accounts.length && !res.players.length && <div className="adm-empty">ما لقيت حدا بهالاسم.</div>}
      {res && !res.failed && res.accounts.length > 0 && <div className="adm-h">حسابات</div>}
      {res && !res.failed && res.accounts.map((a) => (
        <div key={a.id} className="adm-card">
          <div className="adm-row">
            <div className="adm-av">{av(a)}</div>
            <div className="adm-name" dir="auto">{a.name}</div>
            {a.photo ? <button type="button" className="adm-btn red" disabled={busy === 'p' + a.id} onClick={() => photoOff(a)}>شيل الصورة</button>
              : <span className="adm-tag">بلا صورة</span>}
          </div>
          <div className="adm-meta">حساب من {ago(a.created)}</div>
        </div>
      ))}
      {res && !res.failed && res.players.length > 0 && <div className="adm-h">لاعبين المتصدرين</div>}
      {res && !res.failed && res.players.map(playerCard)}

      <div className="adm-h" style={{ marginTop: 6 }}>الأكواد السرية</div>
      {!codes && <div className="adm-empty">جاري التحميل…</div>}
      {codes && !codes.length && <div className="adm-empty">ما في أكواد.</div>}
      {codes && codes.map((c) => (
        <div key={c.code} className="adm-card">
          <div className="adm-row">
            <div className="adm-name" dir="ltr" style={{ textAlign: 'start' }}>{c.code}</div>
            <span className="adm-tag">{fmt(c.clicks)} نقرة</span>
          </div>
          <div className="adm-meta">{c.used_at ? `استخدمه ${c.used_name || 'واحد بلا اسم'} · ${ago(c.used_at)}` : 'لسا ما حدا استخدمه'}</div>
        </div>
      ))}

      {!q.trim() && (
        <>
          <div className="adm-h" style={{ marginTop: 14 }}>كل الطلاب{list && list.total != null ? ` (${fmt(list.total)})` : ''} · آخر واحد لعب أول</div>
          {!list && <div className="adm-empty">جاري التحميل…</div>}
          {list && list.failed && <div className="adm-empty">ما زبط التحميل، جرّب كمان شوي.</div>}
          {list && list.players && !list.players.length && <div className="adm-empty">لسا ما حدا لعب.</div>}
          {list && list.players && list.players.map(playerCard)}
          {list && list.players && list.total > list.players.length && (
            <button type="button" className="adm-btn" disabled={more} onClick={() => loadList(list.players.length)}>{more ? 'لحظة…' : 'اعرض 30 كمان'}</button>
          )}
        </>
      )}

    </>
  );
}

const TABS = [['stats', 'أرقام', BarChart3], ['asks', 'أسئلة التخرج', MessageCircleQuestion], ['push', 'إشعار', Bell], ['students', 'الطلاب', Users]];

export default function AdminPage() {
  const acct = useAccount();
  const [gate, setGate] = useState('wait');   // wait | in | out
  const [name, setName] = useState('');
  const [tab, setTab] = useState('stats');
  const [stats, setStats] = useState(null);
  useEffect(() => {
    if (!acct || !acct.token) { setGate('out'); return; }
    let live = true;
    adminPost('me', {}).then((r) => { if (live) { setName(r.name || ''); setGate('in'); } }).catch(() => { if (live) setGate('out'); });
    return () => { live = false; };
  }, [acct && acct.token]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (gate !== 'in') return;
    adminPost('stats', {}).then(setStats).catch(() => setStats({}));
  }, [gate, tab]);

  if (gate === 'out') return <Navigate to="/" replace />;
  if (gate === 'wait') return <div style={{ minHeight: '100dvh' }} />;
  return (
    <div dir="rtl" className="adm">
      <Helmet><title>لوحة الأدمن | PharmaDuck</title><meta name="robots" content="noindex" /></Helmet>
      <style>{CSS}</style>
      <div>
        <h1>لوحة الأدمن</h1>
        <div className="adm-sub">أهلاً {name} 👋</div>
      </div>
      <div className="adm-tabs" role="tablist">
        {TABS.map(([k, l, Icon]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className="adm-tab" onClick={() => setTab(k)}>
            <Icon size={17} aria-hidden="true" />{l}
            {k === 'asks' && stats && stats.asks > 0 && <span className="adm-dot">{stats.asks}</span>}
          </button>
        ))}
      </div>
      {tab === 'stats' && <Stats stats={stats} />}
      {tab === 'asks' && <Asks onCount={(d) => setStats((s) => (s ? { ...s, asks: Math.max(0, (s.asks || 0) + d) } : s))} />}
      {tab === 'push' && <Push subs={stats && stats.subs} />}
      {tab === 'students' && <Students />}
    </div>
  );
}
