import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link, Navigate } from 'react-router-dom';
import { ChevronRight, RefreshCw } from 'lucide-react';
import { useTw, twPost } from '@/lib/tweaks';
import { STAGES } from '@/pages/game/data/gameData.js';

/* «صعوبة Mega Duck» (owner, 2026-12-19): per stage, how many runs, how many won, and the wave where the others lost,
   from the counts the game sends after every stage (worker src/megastats.js). Developers only; nothing personal. */

const nameOf = (id) => (STAGES.find((s) => s.id === id) || {}).name || '';

export default function MegaStatsPage() {
  const st = useTw();
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState('');
  const [sort, setSort] = useState('stage');
  const load = () => {
    setErr(''); setRows(null);
    twPost('/md/stats').then((j) => setRows(j.stages || [])).catch((e) => setErr(e.code === 'dev' ? 'هالحساب مش من المطورين.' : 'ما زبط، تأكد من النت.'));
  };
  useEffect(() => { if (st.dev) load(); }, [st.dev]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!st.dev) return <Navigate to="/" replace />;
  const list = (rows || []).map((r) => ({ ...r, rate: r.plays ? r.wins / r.plays : 0 }));
  if (sort === 'hard') list.sort((a, b) => (a.plays < 5) - (b.plays < 5) || a.rate - b.rate);
  const total = list.reduce((n, r) => n + r.plays, 0);
  return (
    <div className="pd-bd" dir="rtl">
      <Helmet><title>صعوبة Mega Duck | PharmaDuck</title></Helmet>
      <Link className="pd-bd-ghost sm" to="/dev"><ChevronRight size={15} /> لوحة المطورين</Link>
      <h1>صعوبة Mega Duck</h1>
      <p className="pd-bd-dim">كل مرحلة: كم مرة انلعبت، كم مرة انتصروا، ووين خسروا (رقم الموجة). مرحلة نسبة فوزها تحت 20% بدها تسهيل، وفوق 85% بدها تصعيب. {total ? `${total.toLocaleString('en-US')} محاولة لحد هلأ.` : ''}</p>
      <div className="pd-bd-seg" role="tablist">
        <button type="button" role="tab" aria-selected={sort === 'stage'} className={sort === 'stage' ? 'on' : ''} onClick={() => setSort('stage')}>بالترتيب</button>
        <button type="button" role="tab" aria-selected={sort === 'hard'} className={sort === 'hard' ? 'on' : ''} onClick={() => setSort('hard')}>الأصعب أول</button>
        <button type="button" onClick={load}><RefreshCw size={14} /> حدّث</button>
      </div>
      {err && <p className="pd-bd-dim" style={{ color: '#ef4444' }}>{err}</p>}
      {!rows && !err && <p className="pd-bd-dim">عم نجيب الأرقام…</p>}
      {rows && !list.length && <p className="pd-bd-dim">لسا ما في ولا محاولة.</p>}
      <div style={{ display: 'grid', gap: 8, marginTop: 12 }}>
        {list.map((r) => {
          const pct = Math.round(r.rate * 100);
          const col = r.plays < 5 ? '#94a3b8' : pct < 20 ? '#ef4444' : pct > 85 ? '#f59e0b' : '#22c55e';
          const lost = Object.entries(r.lost).map(([w, n]) => [Number(w), n]).sort((a, b) => a[0] - b[0]);
          const max = Math.max(1, ...lost.map((x) => x[1]));
          return (
            <div key={r.stage} className="pd-card" style={{ padding: '10px 12px', borderRadius: 12, border: '1px solid var(--pd-line, #334155)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'baseline' }}>
                <b>{r.stage}. {nameOf(r.stage)}</b>
                <span style={{ color: col, fontWeight: 700 }}>{pct}% فوز</span>
              </div>
              <div className="pd-bd-dim" style={{ fontSize: 13 }}>{r.plays} محاولة · {r.wins} فوز{r.plays < 5 ? ' · أرقام قليلة لسا' : ''}</div>
              {lost.length > 0 && (
                <div style={{ display: 'flex', gap: 3, alignItems: 'flex-end', height: 40, marginTop: 6 }} dir="ltr" title="وين خسروا (الموجة)">
                  {lost.map(([w, n]) => (
                    <div key={w} style={{ flex: 1, textAlign: 'center', fontSize: 10 }}>
                      <div style={{ height: Math.max(3, 28 * n / max), background: '#ef4444', borderRadius: 3, opacity: 0.8 }} />
                      <span>{w}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
