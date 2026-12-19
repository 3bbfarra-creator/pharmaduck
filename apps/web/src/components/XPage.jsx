import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Trophy, X, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import { TwIcon } from '@/lib/tweaks';
import { buildDoc, siteTheme, SANDBOX, iconTail } from '@/lib/builder/extgame';
import { xpDoc, SUBJECTS, ytOf, ytEmbed } from '@/lib/builder/xpage';
import { useAccount } from '@/lib/account';
import { useLiveChallenges, getChallenge, gameScore, gameTop } from '@/lib/devchal';
import { useLanguage } from '@/hooks/useLanguage';
import { questionsFor, myProgress, drugOfDay, pharmacist, myFavs, rewardOf, rewardLeft, giveReward, myReminders, addReminder, dropReminder } from '@/lib/xpDoors';
import { readStudy, startStudy, stopStudy, publicStudy, useStudy, tickStudy } from '@/lib/studyTimer';

/* «صفحة من برّا» as a student sees it at /c/<slug> (lib/builder/xpage.js): the page in its sandbox, as tall as it is, with
   the doors the site opens for it. Its saves go in pd_xp_<slug> and its achievements in pd_xp_ach, both with the student's
   account; videos play above it; the study timer (lib/studyTimer.js) runs only here, in Study Tracker pages. Messages are taken only from its
   own frame. preview: the upload page's «جرّب», which keeps nothing (the timer and the video still work, to try them). */

const SAVE = (slug) => `pd_xp_${slug}`;
const ACH = 'pd_xp_ach';
const readJ = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch { return d; } };

export default function XPage({ ch, preview }) {
  const slug = ch.slug || 'preview';
  const me = useAccount();
  const live = useLiveChallenges();
  const study = useStudy();
  const { language } = useLanguage();
  const nav = useNavigate();
  const loc = useLocation();
  const frame = useRef(null);
  const [h, setH] = useState(640);
  const [video, setVideo] = useState(null);
  const [say, setSay] = useState('');
  const [earned, setEarned] = useState(() => (preview ? {} : (readJ(ACH, {})[slug] || {})));
  const [sheet, setSheet] = useState(false);
  const ach = useMemo(() => ch.ach || [], [ch.ach]);
  const rw = useMemo(() => rewardOf(ch), [ch]);
  // the site's subjects and the built challenges published on it
  const subjects = useMemo(() => {
    const built = (live || []).filter((m) => /^pgy/.test(m.grp || '') || /^u-/.test(m.slug || '')).map((m) => ({ k: m.slug, name: m.title, en: m.en || '' }));
    const seen = new Set();
    return [...SUBJECTS, ...built].filter((x) => (seen.has(x.k) ? false : seen.add(x.k)));
  }, [live]);
  const subjRef = useRef(subjects);
  subjRef.current = subjects;
  // built once per page: what the page saved, who the student is, the timer as it stands
  const doc = useMemo(() => xpDoc(buildDoc, ch.html, {
    theme: siteTheme(), save: preview ? {} : readJ(SAVE(slug), {}), user: me ? { name: me.name } : null, subjects,
    ach, earned, timer: publicStudy(readStudy()), skin: true, icons: iconTail(ch.html), test: !!preview, lang: language,
    reward: rw ? { ...rw, left: preview ? rw.times : rewardLeft(slug, rw) } : null,
  }), [ch.html, slug, preview, me && me.name, subjects.length]); // eslint-disable-line react-hooks/exhaustive-deps
  // the study timer runs only while a tracker page is open: it ends a session that reached its length and gives the hour
  // achievements (also for the time since the student left, since the start time is kept)
  useEffect(() => {
    const hour = (e) => toast(`إنجاز جديد: ${e.detail.hours} ${e.detail.hours === 1 ? 'ساعة' : e.detail.hours === 2 ? 'ساعتين' : 'ساعات'} دراسة`, { duration: 5000 });
    window.addEventListener('pd:study-hour', hour);
    return () => window.removeEventListener('pd:study-hour', hour);
  }, []);
  useEffect(() => {
    if (!study.run) return undefined;
    const t = () => { const r = tickStudy(); if (r.done) toast(`خلصت جلسة ${r.done.name}: ${r.done.mins} دقيقة`, { duration: 6000 }); };
    t();
    const id = setInterval(t, 1000);
    return () => clearInterval(id);
  }, [study.run]);
  // the timer as it changes (started or stopped here, or on another device)
  useEffect(() => {
    const w = frame.current && frame.current.contentWindow;
    if (w) { try { w.postMessage({ pdT: 1, s: publicStudy(study) }, '*'); } catch { /* gone */ } }
  }, [study]);
  // dark mode and language as the student changes them: the page's colours follow without reloading it
  useEffect(() => {
    const send = () => { const w = frame.current && frame.current.contentWindow; if (frame.current) frame.current.style.colorScheme = document.documentElement.classList.contains('pd-light') ? 'light' : 'dark'; if (w) { try { w.postMessage({ pdTh: 1, t: siteTheme(), lang: language }, '*'); } catch { /* gone */ } } };
    send();
    const mo = new MutationObserver(send);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] });
    return () => mo.disconnect();
  }, [language]);
  useEffect(() => {
    let last = 0;
    let asks = [];
    const lim = {};   // asks per kind, so a page that loops can't flood the site or the boards
    const slow = (k, ms) => { const n = Date.now(); if (lim[k] && n - lim[k] < ms) return true; lim[k] = n; return false; };
    const answer = async (src, id, t, x) => {
      const reply = (ok, data, err) => { try { src.postMessage({ pdR: 1, id, ok, data, err }, '*'); } catch { /* gone */ } };
      try {
        if (t === 'questions') { if (slow('q' + x, 300)) return reply(false, null, 'بسرعة كثير'); return reply(true, await questionsFor(x, getChallenge)); }
        if (t === 'progress') return reply(true, myProgress());
        // (owner, 2026-12-19: two outside pages merged into one): the student's own saves of their other outside pages, so the merged page
        // can bring over what was kept under the old page's address (own data only, nothing from other students)
        if (t === 'saves') {
          if (preview) return reply(true, {});
          const out = {};
          for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (!k || !/^pd_xp_x-/.test(k) || k === SAVE(slug)) continue;
            // what that page's pd.load() gives: pd.save lives in its storage under __pd
            try { const v = JSON.parse(localStorage.getItem(k)); const d = v && typeof v.__pd === 'string' ? JSON.parse(v.__pd) : null; if (d && typeof d === 'object') out[k.slice(6)] = d; } catch { /* broken */ }
          }
          return reply(true, out);
        }
        if (t === 'dod') return reply(true, await drugOfDay());
        if (t === 'fun') return reply(true, pharmacist());
        if (t === 'favs') return reply(true, myFavs());
        if (t === 'top') { if (preview) return reply(true, { top: [], test: true }); if (slow('top', 2000)) return reply(false, null, 'بسرعة كثير'); return reply(true, await gameTop(slug)); }
        if (t === 'score') {
          const n = Math.round(+x || 0);
          if (n <= 0 || n > 1e6) return reply(false, null, 'النتيجة لازم تكون رقم من 1 لمليون');
          if (preview) return reply(true, { ok: true, test: true });
          if (slow('score', 3000)) return reply(false, null, 'بسرعة كثير');
          if (!me) return reply(false, null, 'الطالب مش داخل بحسابه');
          return reply(true, await gameScore(slug, n));
        }
        if (t === 'reminders') return reply(true, preview ? [] : myReminders(slug));
        if (t === 'unremind') { if (!preview) dropReminder(slug, x); return reply(true, true); }
        if (t === 'remind') {
          if (slow('remind', 2000)) return reply(false, null, 'بسرعة كثير');
          const o = x && typeof x === 'object' ? x : {};
          if (preview) return reply(true, { id: 'test', text: String(o.text || ''), at: +o.at || 0, test: true });
          const r = addReminder(slug, ch.title || 'PharmaDuck', o.text, o.at);
          if (!r) return reply(false, null, 'ما انحفظ: لازم نص ووقت لقدّام خلال أسبوع، وأكثر إشي 5 تذكيرات للصفحة');
          if (typeof Notification !== 'undefined' && Notification.permission === 'default') { try { Notification.requestPermission().catch(() => {}); } catch { /* old browsers */ } }
          return reply(true, r);
        }
        if (t === 'reward') {
          if (!rw) return reply(false, null, 'ما في جائزة لهالصفحة (صاحب الموقع بيحددها)');
          if (preview) return reply(true, { coins: rw.coins, clicks: rw.clicks, left: rw.times, test: true });
          if (slow('reward', 5000)) return reply(false, null, 'بسرعة كثير');
          const g = giveReward(slug, rw);
          if (!g) return reply(false, null, 'خلصت جوائز اليوم لهالصفحة');
          toast(`جائزة: ${[g.coins ? `${g.coins} عملة MegaDuck` : '', g.clicks ? `${g.clicks} نقرة بأن تكون صيدلياً` : ''].filter(Boolean).join(' و')}`, { duration: 5000 });
          return reply(true, g);
        }
        return reply(false, null, 'باب مش معروف');
      } catch (e) { return reply(false, null, (e && e.message) || 'ما زبط'); }
    };
    const on = (ev) => {
      if (!frame.current || ev.source !== frame.current.contentWindow) return;
      const m = ev.data;
      if (!m || m.pd !== 1) return;
      if (m.t === 'height') {
        const nh = Math.max(320, Math.min(20000, Math.round(+m.x || 0)));
        // the page got much shorter (a screen opened over it, «عرض المادة»): back to its top, or the site stays scrolled past it
        const f = frame.current;
        if (f) { const r = f.getBoundingClientRect(); if (r.top < 0 && r.top + nh < window.innerHeight * 0.5) window.scrollTo({ top: Math.max(0, window.scrollY + r.top - 70), behavior: 'smooth' }); }
        setH(nh);
      }
      else if (m.t === 'load') { try { ev.source.postMessage({ pdT: 1, s: publicStudy(readStudy()) }, '*'); } catch { /* gone */ } }
      else if (m.t === 'save' && !preview && m.x && typeof m.x === 'object') {
        try { const s = JSON.stringify(m.x); if (s.length < 400000) localStorage.setItem(SAVE(slug), s); } catch { /* full */ }
      } else if (m.t === 'achieve') {
        const id = String(m.x || ''), a = ach.find((x) => x.id === id), now = Date.now();
        if (!a || now - last < 1500) return;
        last = now;
        setEarned((e) => {
          if (e[id]) return e;
          const n = { ...e, [id]: now };
          if (!preview) { const all = readJ(ACH, {}); all[slug] = n; try { localStorage.setItem(ACH, JSON.stringify(all)); } catch { /* full */ } }
          toast(`إنجاز جديد: ${a.name}`, { description: a.d || undefined, duration: 5000 });
          return n;
        });
      } else if (m.t === 'video') {
        const y = ytOf(m.x);
        if (y) setVideo(ytEmbed(y)); else setSay('الرابط مش من يوتيوب.');
      } else if (m.t === 'go') {
        const p = String(m.x || '');
        if (/^\/(?!\/)[\w\-/.%?=&#]*$/.test(p) && !preview) nav(p);
      } else if (m.t === 'timer' && m.x && typeof m.x === 'object') {
        if (m.x.do === 'stop') stopStudy();
        else if (m.x.do === 'start') {
          const k = String(m.x.sub || ''), s = subjRef.current.find((x) => x.k === k);
          startStudy({ sub: k, name: s ? s.name : (k || ch.title || 'دراسة'), mins: m.x.mins, from: preview ? '' : loc.pathname });
        }
      } else if (m.t === 'ask' && m.x && typeof m.x === 'object') {
        const n = Date.now(); asks = asks.filter((a) => n - a < 10000); if (asks.length >= 40) return; asks.push(n);
        answer(ev.source, m.x.id, String(m.x.t || ''), m.x.x);
      } else if (m.t === 'favs') { if (!preview) window.dispatchEvent(new Event('pd:favs')); }
      else if (m.t === 'say') setSay(String(m.x || '').slice(0, 200));
    };
    window.addEventListener('message', on);
    return () => window.removeEventListener('message', on);
  }, [slug, preview, ach, nav, loc.pathname, ch.title, rw, me]);
  useEffect(() => { if (!say) return undefined; const id = setTimeout(() => setSay(''), 3500); return () => clearTimeout(id); }, [say]);
  const got = ach.filter((a) => earned[a.id]).length;
  const ownTitle = useMemo(() => /<h1[\s>]/i.test(ch.html || ''), [ch.html]);
  const dark = !document.documentElement.classList.contains('pd-light');
  return (
    <div className={`pd-xp${ownTitle ? ' bare' : ''}`} dir="rtl">
      {/* a page with its own title shows only that (owner, 2026-12-19: «مش مبينة كإنها صفحة أساسية بالموقع»): no second title bar above it */}
      {/* (owner, 2026-12-19: «شو علامة الجوائز اللي تظهر قبل العنوان، شيلها»): nothing above a page with its own title, not even the achievements count */}
      {ownTitle ? null : (
        <div className="pd-ext-head">
          <span className="pd-ge-badge sm"><TwIcon e={ch.icon} size={20} /></span>
          <div className="pd-ext-t"><b>{ch.title || 'صفحة'}</b>{ch.sub && <small>{ch.sub}</small>}</div>
          {ach.length > 0 && <button type="button" className="pd-ge-chip" onClick={() => setSheet(!sheet)}><Trophy size={13} /> {got}/{ach.length}</button>}
        </div>
      )}
      {sheet && (
        <ul className="pd-xp-ach">
          {ach.map((a) => <li key={a.id} className={earned[a.id] ? 'on' : ''}><span className="ic">{a.ic}</span><div><b>{a.name}</b>{a.d && <small>{a.d}</small>}</div>{earned[a.id] && <Trophy size={15} />}</li>)}
        </ul>
      )}
      <div className={"pd-xp-box flat"}>
        <iframe ref={frame} title={ch.title || 'صفحة'} srcDoc={doc} sandbox={SANDBOX} style={{ height: h, colorScheme: dark ? 'dark' : 'light' }} referrerPolicy="no-referrer" />
        {say && <div className="pd-ext-say" role="status"><MessageCircle size={14} /> <span dir="auto">{say}</span></div>}
      </div>
      {video && (
        <div className="pd-xp-video" role="dialog" aria-label="فيديو" onClick={() => setVideo(null)}>
          <div onClick={(e) => e.stopPropagation()}>
            <button type="button" className="pd-ge-ghost sm" onClick={() => setVideo(null)} aria-label="سكّر"><X size={16} /></button>
            <iframe title="يوتيوب" src={video} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
          </div>
        </div>
      )}
    </div>
  );
}
