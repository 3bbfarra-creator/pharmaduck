import React, { useMemo, useState } from 'react';
import { X, Gamepad2, Atom, RotateCcw, Eye } from 'lucide-react';
import { allGames, MOL3D, mol3dOn } from '@/lib/builder/games';
import { molsFor, molName } from '@/lib/builder/mols';

/* The developer's choice of games (owner, 2026-12-13): every recipe of lib/builder/games.js with its items, a switch per
   game and «شيله / رجّعه» per item, saved in ch.games {off, drop}. Used by «ابني تحدي» (pages/BuilderPage.jsx, with the
   «الجزيئات 3D» row) and by «أضف شي جديد» (pages/NewPage.jsx, for the games a page's own notes make). */
const itemText = (id, x) => ({
  match: () => `${x.a}: ${x.b}`, class: () => `${x.a} ← ${x.b}`, tf: () => x.q, chain: () => `${x.t}: ${x.i.join(' ← ')}${x.decoy ? ` (الدخيل: ${x.decoy})` : ''}`,
  twin: () => `${x.t}: ${x.a} / ${x.b} (${x.items.length} خانة)`, arrow: () => `${x.t} (${x.a === 1 ? '↑' : '↓'} ${x.w})`,
  clinic: () => `${x.o[x.a]}: ${x.clues.join('، ')}`, why: () => `${x.q} → ${x.o[x.a]}`, body: () => `${x.t}: ${x.yes.join('، ')}`,
}[id] || (() => ''))();
export default function GamesPicker({ ch, setCh, onTry, mol = true, intro }) {
  const [open, setOpen] = useState(null);
  const [busy, setBusy] = useState('');
  const pick = ch.games || {}, off = pick.off || {}, drop = pick.drop || {};
  const games = useMemo(() => allGames(ch), [ch]);
  const set = (p) => setCh((c) => { const g = c.games || {}; return { ...c, games: { off: { ...(g.off || {}), ...(p.off || {}) }, drop: { ...(g.drop || {}), ...(p.drop || {}) }, on: { ...(g.on || {}), ...(p.on || {}) } } }; });
  const toggle = (id) => set({ off: { [id]: !off[id] } });
  const flip = (id, key) => { const d = drop[id] || []; set({ drop: { [id]: d.includes(key) ? d.filter((k) => k !== key) : [...d, key] } }); };
  const fetchMols = async () => { setBusy('…'); const m = await molsFor(ch, (t) => setBusy(t)).catch(() => []); setCh((c) => ({ ...c, mols: m })); setBusy(m.length ? `✓ ${m.length} جزيء` : 'ما لقيت جزيئات (لازم أسئلة أصناف أدوية من RxClass أول، أو النت مقطوع)'); };
  const mols = ch.mols || [];
  const molOn = mol3dOn(ch);
  // turning the 3D tab on fetches its molecules the first time
  const toggleMol = () => { set({ on: { mol3d: !molOn } }); if (!molOn && !mols.length) fetchMols(); };
  return (
    <div className="pd-bd-card">
      <h3><Gamepad2 size={17} /> الألعاب</h3>
      <p className="pd-bd-dim">{intro || 'كل لعبة إلها وصفة من الشرائح. اللي إلها بيانات كفاية بتشتغل لحالها، وإنت بتطفي أي وحدة أو بتشيل منها أي عنصر. التحدي المنشور بيبيّن اللي خليته بس.'}</p>
      <ul className="pd-bd-games">
        {games.map((g) => {
          const kept = g.items.filter((x) => !(drop[g.id] || []).includes(x.key)).length, enough = kept >= g.min, on = enough && !off[g.id];
          return (
            <li key={g.id} className={on ? 'on' : ''}>
              <div className="pd-bd-grow">
                <b>{g.name}</b> <small className="pd-bd-dim">{kept} {g.sub}{!enough ? ` · بدها ${g.min} على الأقل` : ''}</small>
                <p className="pd-bd-dim">{g.from}</p>
              </div>
              {g.items.length > 0 && <button type="button" className="pd-bd-link" onClick={() => setOpen(open === g.id ? null : g.id)}>{open === g.id ? 'سكّر' : 'شوف'}</button>}
              <button type="button" className={`pd-bd-switch ${on ? 'on' : ''}`} disabled={!enough} aria-pressed={on} onClick={() => toggle(g.id)}>{!enough ? 'ما في كفاية' : off[g.id] ? 'مطفية' : 'شغّالة'}</button>
              {open === g.id && (
                <ul className="pd-bd-gitems">
                  {g.items.map((x) => { const gone = (drop[g.id] || []).includes(x.key); return (
                    <li key={x.key} className={gone ? 'gone' : ''}><span dir="auto">{itemText(g.id, x)}</span><button type="button" className="pd-bd-link" onClick={() => flip(g.id, x.key)}>{gone ? <><RotateCcw size={13} /> رجّعه</> : <><X size={13} /> شيله</>}</button></li>
                  ); })}
                </ul>
              )}
            </li>
          );
        })}
        {mol && <li className={molOn && mols.length ? 'on' : ''}>
          <div className="pd-bd-grow">
            <b><Atom size={15} /> {MOL3D.name}</b> <small className="pd-bd-dim">{mols.length} جزيء</small>
            <p className="pd-bd-dim">{MOL3D.from}</p>
            <button type="button" className="pd-bd-ghost" disabled={!!busy && busy !== '' && !/^✓|^ما/.test(busy)} onClick={fetchMols}>{mols.length ? 'جيبهم من جديد' : 'جيب الجزيئات من PubChem'}</button> {busy && <small className="pd-bd-dim">{busy}</small>}
          </div>
          {mols.length > 0 && <button type="button" className="pd-bd-link" onClick={() => setOpen(open === 'mol3d' ? null : 'mol3d')}>{open === 'mol3d' ? 'سكّر' : 'شوف'}</button>}
          <button type="button" className={`pd-bd-switch ${molOn ? 'on' : ''}`} aria-pressed={molOn} onClick={toggleMol}>{molOn ? 'شغّالة' : 'مطفية'}</button>
          {open === 'mol3d' && (
            <ul className="pd-bd-gitems">
              {mols.map((m) => { const gone = (drop.mol3d || []).includes(m.d); return (
                <li key={m.d} className={gone ? 'gone' : ''}><span dir="ltr">{molName(m)}: {m.p.map((x) => x[1]).join(', ') || '—'}</span><button type="button" className="pd-bd-link" onClick={() => flip('mol3d', m.d)}>{gone ? 'رجّعه' : 'شيله'}</button></li>
              ); })}
            </ul>
          )}
        </li>}
      </ul>
      {onTry && <button type="button" className="pd-bd-go" onClick={onTry}><Eye size={16} /> جرّبهم بالمعاينة</button>}
    </div>
  );
}
