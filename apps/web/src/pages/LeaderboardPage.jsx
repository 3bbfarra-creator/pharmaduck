import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { fetchBoard, submitScores, leaderboardReady, megaStats, pharmacistStats, photoUrl, lbHidden, setLbHidden } from '@/lib/leaderboard.js';
import { Eye, EyeOff } from 'lucide-react';
import { getCharacter, getStageName } from '@/pages/game/data/gameData.js';
import { DuckSteps } from '@/components/PdUi';
import { play as move } from '@/lib/anim';
import MegaDuckGate, { megaDuckOpen } from '@/components/MegaDuckGate';

/* Leaderboard page (2026-11-26), the design Muhammad approved: Mega Duck (black and gold) and «أن تكون صيدلياً»
   (brown and gold). Names are the names students typed on the start screen (pdx_name). */

// colours are CSS variables (index.css, .pd-lb[data-game] + html.pd-light), so the board follows the site theme
const V = (n) => `var(--lb-${n})`;
const T = { bg: V('bg'), card: V('card'), line: V('line'), gold: V('acc'), btn: V('btn'), text: V('text'), muted: V('muted'), meBg: V('me-bg'), meLine: V('me-line'), ink: V('ink') };
const PH_BOARDS = [['texts', 'النصوص', 'نص'], ['clicks', 'النقرات', 'نقرة'], ['ach', 'الإنجازات', 'إنجاز']];
const fmt = (n) => Number(n || 0).toLocaleString('en-US');
// (2026-11-29) rows of signed-in «حسابي» accounts carry the account's name (✓: the name is really theirs) and picture
const nameOf = (r) => (r.name ? r.name : (r.gender === 'f' ? 'دكتورة بلا اسم' : 'دكتور بلا اسم')) + (r.acct ? ' ✓' : '');
const initial = (r) => (photoUrl(r.avatar) ? <img src={photoUrl(r.avatar)} alt="" loading="lazy" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : (r.avatar ? <span data-fe-keep="">{r.avatar}</span> : (r.name ? [...r.name][0] : '؟')));
// the board sends no ids: a row is known by its name (the same name twice is told apart by its order)
const idsOf = (rows) => { const n = {}; return rows.map((r) => { const k = `${r.name}|${r.gender}|${r.acct ? 1 : 0}`; n[k] = (n[k] || 0) + 1; return `${k}|${n[k]}`; }); };
const charLabel = (id) => { const c = getCharacter(id); return c ? `${c.emoji} ${c.name}` : ''; };

const Crown = ({ color, size = 30 }) => (
  <svg data-crown="" width={size} height={size * 0.73} viewBox="0 0 30 22" aria-hidden="true"><path d="M2 20 L4 5 L10 11 L15 2 L20 11 L26 5 L28 20 Z" fill={color} /></svg>
);

export default function LeaderboardPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const game = params.get('game') === 'pharm' ? 'pharm' : 'mega';
  const [period, setPeriod] = useState('week');
  const [phBoard, setPhBoard] = useState('texts');
  const [state, setState] = useState({ loading: true });
  const [gate, setGate] = useState(false);
  // «إخفاء تقدمي» (2026-12-05): off the board for everybody else; the scores still count, and «إظهار» brings it back
  const [hidden, setHidden] = useState(lbHidden);
  const [reload, setReload] = useState(0);
  const [hiding, setHiding] = useState(false);
  const toggleHidden = async () => {
    if (hiding) return;
    const on = !hidden;
    setLbHidden(on); setHidden(on); setHiding(true);
    try { await submitScores(charLabel, true); } finally { setHiding(false); setReload((n) => n + 1); }
  };
  const board = game === 'mega' ? 'md' : phBoard;
  const unit = game === 'mega' ? 'نقطة' : PH_BOARDS.find((b) => b[0] === phBoard)[2];

  // this device's own numbers (shown even when the board cannot be reached)
  const local = useMemo(() => {
    let save = null; try { save = JSON.parse(localStorage.getItem('mega_duck_save_v1') || 'null'); } catch { /* none */ }
    return { md: megaStats(save), ph: pharmacistStats() };
  }, []);

  // «اعرض أكثر» (2026-12-03): the next 20 players are added under the first 20
  const [extra, setExtra] = useState({ rows: [], loading: false, failed: false });
  useEffect(() => {
    let alive = true;
    // the same board for the other period: the list stays, so each row can walk to its new place
    setState((x) => (x.data && x.board === board ? { ...x, busy: true } : { loading: true }));
    setExtra({ rows: [], loading: false, failed: false });
    (async () => {
      try {
        await submitScores(charLabel);   // make sure this device is on the board first
        const data = await fetchBoard(board, period);
        if (alive) setState({ data, board });
      } catch {
        if (alive) setState({ error: true });
      }
    })();
    return () => { alive = false; };
  }, [board, period, reload]);

  const data = state.data;
  const rows = ((data && data.rows) || []).concat(extra.rows);
  // an older server ignores `offset` and sends no `offset` back: then there is no button (it would repeat the first 20)
  const canMore = !!data && data.offset !== undefined && rows.length < data.total && rows.length < 1000;
  const loadMore = async () => {
    if (extra.loading) return;
    setExtra((x) => ({ ...x, loading: true, failed: false }));
    try {
      const d = await fetchBoard(board, period, rows.length);
      setExtra((x) => ({ rows: x.rows.concat(d.rows || []), loading: false, failed: false }));
    } catch {
      setExtra((x) => ({ ...x, loading: false, failed: true }));
    }
  };
  const ids = idsOf(rows);

  // «منصة المتصدرين بتطلع» و«الأسماء بتتبادل المراكز» (2026-12-24)
  const boardRef = useRef(null), was = useRef({ top: '', at: {} });
  useLayoutEffect(() => {
    const box = boardRef.current;
    if (!data || !box) { was.current = { top: '', at: {} }; return; }
    const top = `${board}|${ids.slice(0, 3).join()}`, old = was.current, at = {};
    if (top !== old.top) {
      box.querySelectorAll('[data-place]').forEach((x) => {
        const wait = (2 - Number(x.dataset.place)) * 260, step = x.querySelector('[data-step]');
        if (!step) { move(x, [{ transform: 'translateY(36px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 560, wait); return; }
        move(step.firstElementChild, [{ transform: 'translateY(100%)' }, { transform: 'none' }], 560, wait, 'cubic-bezier(.2,1.1,.4,1)');
        move(x.querySelector('[data-who]'), [{ transform: `translateY(${step.offsetHeight}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], 560, wait, 'cubic-bezier(.2,1.1,.4,1)');
      });
      move(box.querySelector('[data-crown]'), [{ transform: 'translateY(-70px) rotate(-25deg)', opacity: 0 }, { transform: 'translateY(4px)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], 520, 960);
    }
    box.querySelectorAll('[data-row]').forEach((x) => {
      const k = x.dataset.row, y = x.offsetTop, o = old.at[k];
      at[k] = y;
      if (!Object.keys(old.at).length || o === y) return;
      move(x, o === undefined ? [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }] : [{ transform: `translateY(${o - y}px)` }, { transform: 'none' }], 620);
      if (o !== undefined) move(x.querySelector('[data-glow]'), [{ opacity: 0 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }], 950, 200);
    });
    was.current = { top, at };
  }, [data, rows.length]);   // eslint-disable-line react-hooks/exhaustive-deps
  const daysLeft = data ? Math.max(1, Math.ceil((data.weekEnds - Date.now()) / 86400000)) : null;
  const me = data && data.me;
  const myLocal = game === 'mega' ? (local.md ? local.md.score : 0) : local.ph[phBoard];

  const tabBtn = (on) => ({ flex: 1, minHeight: 42, border: 0, borderRadius: 12, background: on ? T.btn : 'transparent', color: on ? T.ink : T.muted, fontSize: 14, fontWeight: on ? 800 : 600, cursor: 'pointer', fontFamily: 'inherit' });
  const metaOf = (r) => (game === 'mega'
    ? [r.char, r.stage ? getStageName(r.stage) : 'لسا ما خلص مرحلة'].filter(Boolean).join(' · ')
    : (r.rare ? `أندر نص: ${r.rare}` : ''));
  const play = () => {
    if (game === 'pharm') { navigate('/fun'); return; }
    if (megaDuckOpen()) navigate('/mega-duck'); else setGate(true);
  };

  return (
    <div dir="rtl" className="pd-lb" data-game={game} style={{ minHeight: '100dvh', background: `linear-gradient(to bottom, transparent 30px, ${T.bg} 82px)`, color: T.text, padding: '86px 0 28px' }}>
      <Helmet><title>المتصدرين | PharmaDuck</title></Helmet>
      <div style={{ maxWidth: 460, margin: '0 auto', padding: '0 16px', display: 'flex', flexDirection: 'column', gap: 14 }}>

        {/* which game */}
        <div role="tablist" aria-label="اللعبة" style={{ display: 'flex', gap: 6, padding: 4, borderRadius: 999, background: T.card, border: `1px solid ${T.line}` }}>
          {[['mega', '🦆 Mega Duck'], ['pharm', '💊 أن تكون صيدلياً']].map(([k, l]) => (
            <button key={k} type="button" role="tab" aria-selected={game === k} onClick={() => setParams({ game: k }, { replace: true })}
              style={{ ...tabBtn(game === k), borderRadius: 999, minHeight: 40 }}>{l}</button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 900, color: T.gold, lineHeight: 1.25 }}>{game === 'mega' ? 'لوحة المتصدرين' : 'أشطر الصيادلة'}</h1>
            <div style={{ fontSize: 13, color: T.muted }}>{game === 'mega' ? 'Mega Duck · أبطال الأسبوع' : 'أن تكون صيدلياً · ترتيب الدفعة'}</div>
          </div>
          {period === 'week' && daysLeft && <div style={{ padding: '6px 10px', borderRadius: 999, background: T.card, border: `1px solid ${T.line}`, fontSize: 12, color: T.muted }}>ينتهي بعد {daysLeft} {daysLeft === 1 ? 'يوم' : 'أيام'}</div>}
        </div>

        {/* tabs: the period for Mega Duck; for the pharmacist game the measure, with the period under it */}
        {game === 'mega' ? (
          <div role="tablist" style={{ display: 'flex', gap: 4, padding: 4, borderRadius: 16, background: T.card, border: `1px solid ${T.line}` }}>
            {[['week', 'هذا الأسبوع'], ['all', 'كل الأوقات']].map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={period === k} onClick={() => setPeriod(k)} style={tabBtn(period === k)}>{l}</button>)}
          </div>
        ) : (
          <>
            <div role="tablist" style={{ display: 'flex', gap: 4, padding: 4, borderRadius: 16, background: T.card, border: `1px solid ${T.line}` }}>
              {PH_BOARDS.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={phBoard === k} onClick={() => setPhBoard(k)} style={tabBtn(phBoard === k)}>{l}</button>)}
            </div>
            <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
              {[['week', 'هذا الأسبوع'], ['all', 'كل الأوقات']].map(([k, l]) => (
                <button key={k} type="button" aria-pressed={period === k} onClick={() => setPeriod(k)}
                  style={{ minHeight: 34, padding: '0 14px', borderRadius: 999, border: `1px solid ${period === k ? T.gold : T.line}`, background: period === k ? V('pill') : 'transparent', color: period === k ? T.gold : T.muted, fontSize: 12.5, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>{l}</button>
              ))}
            </div>
          </>
        )}

        {/* the board */}
        {state.loading && <div style={{ textAlign: 'center', padding: '40px 0' }}><DuckSteps label="جاري التحميل" /></div>}
        {state.error && (
          <div style={{ textAlign: 'center', padding: '28px 16px', borderRadius: 18, background: T.card, border: `1px solid ${T.line}`, color: T.muted, fontSize: 14, lineHeight: 1.8 }}>
            {leaderboardReady && navigator.onLine ? 'اللوحة مش متاحة هلأ، جرّب كمان شوي.' : 'بدك إنترنت عشان تشوف اللوحة. نتيجتك بتنبعت لحالها لما يرجع النت.'}
          </div>
        )}
        <div ref={boardRef} aria-busy={!!state.busy} style={{ display: 'flex', flexDirection: 'column', gap: 14, opacity: state.busy ? 0.55 : 1, transition: 'opacity .2s' }}>
        {data && !rows.length && (
          <div style={{ textAlign: 'center', padding: '28px 16px', borderRadius: 18, background: T.card, border: `1px solid ${T.line}`, color: T.muted, fontSize: 14 }}>
            {period === 'week' ? 'لسا ما حدا تقدّم هالأسبوع. العب وكن أول واحد!' : 'لسا ما في نتائج.'}
          </div>
        )}

        {data && rows.length > 0 && game === 'mega' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8, alignItems: 'end' }}>
            {[1, 0, 2].map((i) => {
              const r = rows[i];
              const c = [V('first'), V('second'), V('third')][i];
              const h = [112, 86, 70][i];
              if (!r) return (   // nobody there yet: an empty step that invites the student
                <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, opacity: 0.55 }}>
                  <div style={{ width: 56, height: 56, borderRadius: '50%', border: `2px dashed ${c}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 900, color: c }}>؟</div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: T.muted }}>مكانك هون</div>
                  <div style={{ width: '100%', height: h, borderRadius: '14px 14px 6px 6px', border: `1.5px dashed ${c}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 21, fontWeight: 900, color: c }}>{i + 1}</div>
                </div>
              );
              return (
                <div key={i} data-place={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, minWidth: 0 }}>
                  <div data-who="" style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, minWidth: 0 }}>
                  {i === 0 && <Crown color={V('first')} />}
                  <div style={{ width: i === 0 ? 66 : 56, height: i === 0 ? 66 : 56, borderRadius: '50%', background: V('avatar'), border: `3px solid ${c}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: i === 0 ? 26 : 22, fontWeight: 900, color: c }}>{initial(r)}</div>
                  <div style={{ fontSize: 13, fontWeight: 800, maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{nameOf(r)}{r.me ? ' (إنت)' : ''}</div>
                  <div style={{ fontSize: 11, color: T.muted, maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.char || '—'}</div>
                  </div>
                  <div data-step="" style={{ width: '100%', overflow: 'hidden', borderRadius: '14px 14px 6px 6px' }}>
                  <div style={{ width: '100%', height: h, borderRadius: '14px 14px 6px 6px', background: i === 0 ? V('hero') : V('card'), border: `1.5px solid ${c}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ fontSize: i === 0 ? 26 : 21, fontWeight: 900, color: c }}>{i + 1}</div>
                    <div style={{ fontSize: 13.5, fontWeight: 800 }}>{fmt(r.v)}</div>
                    {i === 0 && r.stage > 0 && <div style={{ fontSize: 11, color: V('val'), textAlign: 'center', padding: '0 4px' }}>{getStageName(r.stage)}</div>}
                  </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {data && rows.length > 0 && game === 'pharm' && (
          <>
            <div data-place={0} style={{ padding: 16, borderRadius: 20, background: V('hero'), border: `1px solid ${V('hero-line')}`, display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ position: 'relative', width: 70, height: 70, flex: 'none' }}>
                <div style={{ width: 70, height: 70, borderRadius: '50%', background: V('avatar'), border: `3px solid ${V('first')}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 900, color: V('first') }}>{initial(rows[0])}</div>
                <div style={{ position: 'absolute', top: -14, right: 21 }}><Crown color={V('first')} size={28} /></div>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, color: T.muted }}>{period === 'week' ? 'الصيدلي الجامد لهالأسبوع' : 'الصيدلي الجامد'}</div>
                <div style={{ fontSize: 18, fontWeight: 900 }}>{nameOf(rows[0])}{rows[0].me ? ' (إنت)' : ''}</div>
                {phBoard === 'texts' && period === 'all' && (
                  <div style={{ marginTop: 6, height: 8, borderRadius: 999, background: V('line'), overflow: 'hidden' }}><div style={{ width: `${Math.min(100, rows[0].v / 209 * 100)}%`, height: '100%', background: V('btn') }} /></div>
                )}
                <div style={{ marginTop: 4, fontSize: 12, color: T.muted }}>{fmt(rows[0].v)} {unit}{rows[0].rare ? ` · أندر نص: ${rows[0].rare}` : ''}</div>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
              {[1, 2].map((i) => rows[i] && (
                <div key={i} data-place={i} style={{ padding: 12, borderRadius: 16, background: T.card, border: `1px solid ${T.line}`, minWidth: 0 }}>
                  <div style={{ fontSize: 18, fontWeight: 900, color: i === 1 ? V('second') : V('third'), overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{i + 1} · {nameOf(rows[i])}</div>
                  <div style={{ fontSize: 12, color: T.muted }}>{fmt(rows[i].v)} {unit}</div>
                </div>
              ))}
            </div>
          </>
        )}

        {data && rows.length > 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {rows.slice(3).map((r, k) => (
              <div key={ids[k + 3]} data-row={ids[k + 3]} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', borderRadius: 14, background: r.me ? T.meBg : T.card, border: `1px solid ${r.me ? T.meLine : T.line}` }}>
                <div style={{ width: 26, fontSize: 15, fontWeight: 900, color: T.muted, textAlign: 'center' }}>{k + 4}</div>
                {r.me && <i data-glow="" aria-hidden="true" style={{ position: 'absolute', inset: 0, borderRadius: 14, opacity: 0, pointerEvents: 'none', boxShadow: `0 0 0 2px ${T.gold}, 0 0 22px ${T.gold}` }} />}
                {game === 'mega' && <div style={{ width: 36, height: 36, borderRadius: '50%', background: V('avatar'), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 700 }}>{initial(r)}</div>}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{nameOf(r)}{r.me ? ' (إنت)' : ''}</div>
                  <div style={{ fontSize: 11, color: T.muted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{metaOf(r)}</div>
                </div>
                <div style={{ padding: game === 'pharm' ? '3px 10px' : 0, borderRadius: 999, background: game === 'pharm' ? V('pill') : 'transparent', fontSize: 13.5, fontWeight: 800, color: V('val') }}>{fmt(r.v)}{game === 'pharm' ? ` ${unit}` : ''}</div>
              </div>
            ))}
            {canMore && (
              <button type="button" onClick={loadMore} disabled={extra.loading}
                style={{ marginTop: 4, height: 44, borderRadius: 14, border: `1px solid ${T.line}`, background: T.card, color: T.text, fontSize: 14, fontWeight: 800, cursor: 'pointer', opacity: extra.loading ? 0.6 : 1 }}>
                {extra.loading ? 'لحظة…' : extra.failed ? 'ما زبط، جرّب كمان مرة' : `اعرض أكثر (${fmt(Math.min(20, data.total - rows.length))})`}
              </button>
            )}
          </div>
        )}

        </div>

        {/* this device */}
        <div className="pd-lb-me" style={{ position: 'sticky', marginTop: 4, padding: '12px 14px', borderRadius: 18, background: T.meBg, border: `1px solid ${T.meLine}`, display: 'flex', alignItems: 'center', gap: 10, boxShadow: V('shadow') }}>
          <div style={{ minWidth: 34, fontSize: 16, fontWeight: 900, color: T.gold, textAlign: 'center' }}>{hidden ? <EyeOff size={20} aria-label="مخفي" style={{ verticalAlign: 'middle' }} /> : (me && me.rank ? me.rank : '—')}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 900 }}>{hidden ? 'تقدمك مخفي' : 'ترتيبك'} · {fmt(me ? me.v : (period === 'all' ? myLocal : 0))} {unit}</div>
            <div style={{ fontSize: 11.5, color: T.muted }}>
              {hidden ? 'ما حدا بيشوفك، وتقدمك بينحسب عادي'
                : me && me.rank === 1 ? 'إنت الأول!'
                : me && me.rank ? `باقي ${fmt(me.gap)} ${unit} وبتسبق المركز ${me.rank - 1}`
                  : (game === 'mega' ? 'العب وخلّص مراحل عشان تدخل اللوحة' : 'اجمع نصوص عشان تدخل اللوحة')}
            </div>
          </div>
          <button type="button" onClick={play} style={{ minHeight: 44, padding: '0 16px', borderRadius: 12, border: 0, background: T.btn, color: T.ink, fontSize: 14, fontWeight: 900, cursor: 'pointer', fontFamily: 'inherit' }}>{game === 'mega' ? 'العب' : 'انقر'}</button>
        </div>
        {leaderboardReady && (
          <button type="button" onClick={toggleHidden} disabled={hiding} aria-pressed={hidden}
            style={{ alignSelf: 'center', display: 'inline-flex', alignItems: 'center', gap: 7, minHeight: 40, padding: '0 16px', borderRadius: 999, border: `1px solid ${T.line}`, background: 'transparent', color: T.muted, fontSize: 13, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', opacity: hiding ? 0.6 : 1 }}>
            {hidden ? <Eye size={16} aria-hidden="true" /> : <EyeOff size={16} aria-hidden="true" />}
            {hiding ? 'لحظة…' : hidden ? 'إظهار تقدمي باللوحة' : 'إخفاء تقدمي'}
          </button>
        )}
        <div style={{ textAlign: 'center', fontSize: 11.5, color: T.muted, lineHeight: 1.7, opacity: 0.85 }}>
          {game === 'mega' ? 'النقاط = الوحوش اللي هزمتها + 1000 عن كل مرحلة خلّصتها' : 'الترتيب حسب عدد النصوص المختلفة والنقرات والإنجازات'}
          <br />بدون نت؟ نتيجتك بتنبعت لحالها لما يرجع. الأسبوع بيبدأ السبت.
        </div>
      </div>
      <MegaDuckGate open={gate} onClose={() => setGate(false)} />
    </div>
  );
}
