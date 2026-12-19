import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, RotateCcw, Maximize2, Minimize2, Medal, MessageCircle, X } from 'lucide-react';
import { TwIcon } from '@/lib/tweaks';
import { colorOf, lookOf, addOf } from '@/lib/builder/engines';
import { buildDoc, siteTheme, SANDBOX, autoOf, iconTail, PD_KIT } from '@/lib/builder/extgame';
import { SKIN_CSS, SKIN_JS, HIDE_JS } from '@/lib/builder/xpage';
import { gameScore, gameTop } from '@/lib/devchal';

/* «لعبة من برّا الموقع» (2026-12-14): a developer's own HTML game, played in a sandboxed iframe (lib/builder/extgame.js)
   inside the site's frame: its name and icon, the score it reports with pd.score(), the end card after pd.end() with the
   best score on this device and «لوحة المتصدرين». The game's own saves (localStorage / pd.save) live here, per game, in
   pd_ext_<slug>, because the sandbox has no storage of its own. Messages are taken only from this game's frame. */

// a game's buttons keep their own shape and size (round buttons, small board cells): only the page, the text and the inputs
const GAME_SKIN_CSS = SKIN_CSS.split('\n').filter((l) => !/^button,/.test(l)).join('\n');
/* what «صفحة من برّا» got on 2026-12-19, as fits a game (owner: «طبقها على لعبة من برا بما يتناسب معها»): hidden until the skin has
   dressed it (HIDE_JS, no flash of its own look), and the site's colours swapped in live when the student changes theme (THEME_JS takes
   the kit from this frame's parent only; SKIN_JS redoes its colours on the same message). The gap and height rules stay with pages:
   a game keeps its fixed play area. */
const THEME_JS = "window.addEventListener('message',function(e){if(e.source!==parent)return;var d=e.data;if(!d||d.pdTh!==1||typeof d.kit!=='string')return;var k=document.getElementById('pd-kit');if(k)k.textContent=d.kit;if(d.t&&window.pd&&pd.theme)for(var x in d.t)pd.theme[x]=d.t[x]});";
const BEST = 'pd_ge_best';
const bestOf = (slug) => { try { return (JSON.parse(localStorage.getItem(BEST) || '{}') || {})[slug] || 0; } catch { return 0; } };
const keepBest = (slug, n) => { try { const b = JSON.parse(localStorage.getItem(BEST) || '{}') || {}; if (n > (b[slug] || 0)) { b[slug] = n; localStorage.setItem(BEST, JSON.stringify(b)); } } catch { /* blocked */ } };
const SAVE = (slug) => `pd_ext_${slug || 'preview'}`;
const readSave = (slug, preview) => { if (preview) return {}; try { return JSON.parse(localStorage.getItem(SAVE(slug)) || '{}') || {}; } catch { return {}; } };

function Board({ slug, score }) {
  const [j, setJ] = useState(null);
  useEffect(() => {
    let on = true;
    (score > 0 ? gameScore(slug, score).catch(() => null) : Promise.resolve())
      .then(() => gameTop(slug)).then((x) => { if (on) setJ(x); }).catch(() => { if (on) setJ({ rows: [], err: true }); });
    return () => { on = false; };
  }, [slug, score]);
  if (!j) return <p className="pd-ge-dim">لحظة، عم نجيب المتصدرين…</p>;
  if (j.err) return <p className="pd-ge-dim">ما قدرنا نجيب لوحة المتصدرين هلّق.</p>;
  return (
    <div className="pd-ge-board">
      <b><Medal size={16} /> المتصدرين</b>
      {!j.rows.length ? <p className="pd-ge-dim">لسا ما حدا لعب. كون الأول!</p> : (
        <ol>{j.rows.map((x, k) => <li key={k} className={x.me ? 'me' : ''}><span className="n">{k + 1}</span><span className="who" dir="auto">{x.name}</span><b>{x.score}</b></li>)}</ol>
      )}
      {j.me && j.me.rank > j.rows.length && <p className="pd-ge-dim">ترتيبك {j.me.rank} بـ {j.me.score} نقطة</p>}
    </div>
  );
}

// onBack: played above a challenge («لعبة جوّا تحدي», components/AttachedGames.jsx) — a close button instead of «ارجع للألعاب»
export default function ExtGame({ game, preview, onBack }) {
  const x = game.ext || {}, L = lookOf(game), add = addOf(game);
  const color = L.hex || colorOf(game);
  const [run, setRun] = useState(0);
  const [score, setScore] = useState(null);
  const [end, setEnd] = useState(null);
  const [say, setSay] = useState('');
  const [full, setFull] = useState(false);
  const frame = useRef(null), box = useRef(null);
  const best = preview ? 0 : bestOf(game.slug);
  // a new page for each play («كمان مرة»), with the colours the site has right now and this game's saves
  // «الربط التلقائي»: a game that doesn't call pd gets its score and end linked from x.auto (lib/builder/extgame.js)
  // «لبّسها شكل الموقع» (owner, 2026-12-17: «المفروض الموقع يلبسها ثيماته والايموجيات؟»): on unless the developer switched it
  // off (ext.skin === false): the game's own colours become the site's theme (SKIN_*, as «صفحة من برّا») and its emoji the
  // site's line icons (iconTail); the same in «جرّب» and on the site
  // (owner, 2026-12-19: «لبسها شكل الموقع خليه تلقائي»): always on; an old ext.skin === false is ignored
  const skin = true;
  const doc = useMemo(() => buildDoc(x.html, { theme: siteTheme(color), save: readSave(game.slug, preview), auto: x.auto || autoOf(x.html), extra: HIDE_JS + THEME_JS,
    tail: skin ? `<style id="pd-skin">${GAME_SKIN_CSS}</style><script>${SKIN_JS}</script>${iconTail(x.html)}` : '' }), [x.html, run, color, x.auto, skin]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const on = (ev) => {
      if (!frame.current || ev.source !== frame.current.contentWindow) return;
      const m = ev.data;
      if (!m || m.pd !== 1) return;
      if (m.t === 'score') setScore(Math.max(0, Math.round(+m.x || 0)));
      else if (m.t === 'end') { const s = Math.max(0, Math.min(1e6, Math.round(+m.x || 0))); if (!preview) keepBest(game.slug, s); setScore(s); setEnd({ score: s, at: Date.now() }); }
      else if (m.t === 'save' && !preview && m.x && typeof m.x === 'object') {
        try { const s = JSON.stringify(m.x); if (s.length < 400000) localStorage.setItem(SAVE(game.slug), s); } catch { /* full */ }
      } else if (m.t === 'say') { setSay(String(m.x || '').slice(0, 200)); }
    };
    window.addEventListener('message', on);
    return () => window.removeEventListener('message', on);
  }, [game.slug, preview]);
  // the student changes theme while playing: the game's colours follow without restarting it
  useEffect(() => {
    const send = () => {
      const f = frame.current; if (!f) return;
      f.style.colorScheme = document.documentElement.classList.contains('pd-light') ? 'light' : 'dark';
      const t = siteTheme(color);
      try { f.contentWindow.postMessage({ pdTh: 1, t, kit: PD_KIT(t) }, '*'); } catch { /* gone */ }
    };
    send();
    const mo = new MutationObserver(send);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] });
    return () => mo.disconnect();
  }, [color, run]);
  useEffect(() => { if (!say) return undefined; const id = setTimeout(() => setSay(''), 3500); return () => clearTimeout(id); }, [say]);
  useEffect(() => { const f = () => setFull(!!document.fullscreenElement); document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f); }, []);
  const toggleFull = () => { try { if (document.fullscreenElement) document.exitFullscreen(); else if (box.current && box.current.requestFullscreen) box.current.requestFullscreen(); } catch { /* not allowed */ } };
  const again = () => { setEnd(null); setScore(null); setRun(run + 1); };
  return (
    <div className="pd-ge pd-ext" dir="rtl" style={{ '--ge-c': color }}>
      <div className="pd-ext-head">
        <span className="pd-ge-badge sm"><TwIcon e={game.icon} size={20} /></span>
        <div className="pd-ext-t"><b>{game.title || (/^pgy/.test(game.grp || '') ? 'تحدي' : 'لعبة')}</b>{game.sub && <small>{game.sub}</small>}</div>
        {score != null && <span className="pd-ge-chip"><Trophy size={13} /> {score}</span>}
        <button type="button" className="pd-ge-ghost sm" onClick={toggleFull} aria-label={full ? 'صغّر' : 'ملء الشاشة'}>{full ? <Minimize2 size={16} /> : <Maximize2 size={16} />}</button>
        {onBack && <button type="button" className="pd-ge-ghost sm" onClick={onBack} aria-label="ارجع للتحدي"><X size={16} /></button>}
      </div>
      <div ref={box} className={`pd-ext-box shape-${x.shape || 'tall'} ${full ? 'full' : ''}`}>
        <iframe ref={frame} key={run} title={game.title || 'لعبة'} srcDoc={doc} style={{ colorScheme: document.documentElement.classList.contains('pd-light') ? 'light' : 'dark' }} sandbox={SANDBOX} allow="autoplay; fullscreen" referrerPolicy="no-referrer" />
        {say && <div className="pd-ext-say" role="status"><MessageCircle size={14} /> <span dir="auto">{say}</span></div>}
        {end && (
          <div className="pd-ext-end">
            <div className="pd-ge-intro">
              <span className="pd-ge-badge"><Trophy size={34} /></span>
              <h1>{end.score} نقطة</h1>
              {!preview && best > 0 && end.score > best && <small className="pd-ge-dim">رقم جديد!</small>}
              {!preview && <small className="pd-ge-dim"><Trophy size={13} /> أحسن نتيجة: {Math.max(best, end.score)}</small>}
              <div className="pd-ge-row">
                <button type="button" className="pd-ge-go big" onClick={again}><RotateCcw size={17} /> كمان مرة</button>
                <button type="button" className="pd-ge-ghost" onClick={() => setEnd(null)}>{/^pgy/.test(game.grp || '') ? 'ارجع للتحدي' : 'ارجع للعبة'}</button>
              </div>
              {add.board && (preview ? <p className="pd-ge-dim"><Medal size={13} /> لوحة المتصدرين بتبين هون لما اللعبة تنتشر.</p> : game.slug && <Board key={end.at} slug={game.slug} score={end.score} />)}
            </div>
          </div>
        )}
      </div>
      {onBack ? <button type="button" className="pd-ge-ghost" onClick={onBack}>ارجع للتحدي</button>
        : !preview && (/^pgy/.test(game.grp || '') ? <Link to="/challenges" className="pd-ge-ghost">ارجع للتحديات</Link> : <Link to="/games" className="pd-ge-ghost">ارجع للألعاب</Link>)}
    </div>
  );
}
