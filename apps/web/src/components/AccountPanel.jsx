import React, { createContext, useContext, useEffect, useState } from 'react';
import { Pencil } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useLanguage } from '@/hooks/useLanguage.jsx';
import {
  useAccount, useSyncState, syncNow, signUp, signIn, signOut, startReset, finishReset, recoverWithCode, setEmail, confirmEmail,
  newRecoveryCode, changePassword, renameAccount, deleteAccount, nameProblem, accountSnapshot, resolveChoice, cancelChoice, AVATARS, setAvatar, uploadPhoto,
} from '@/lib/account';
import { summary } from '@/lib/progressTransfer';
import { photoUrl } from '@/lib/leaderboard';
import PhotoCrop from '@/components/PhotoCrop';
import { TX, CSS } from '@/lib/accountText';
import { CSS as PT_CSS } from '@/lib/progressTransferText';

/* «حسابي» (2026-11-29): sign up / sign in / forgot password, and the signed-in view (sync state, email, recovery code,
   password, sign out, delete). Also the «which progress do you keep?» question (AccountChooser), which the sync in
   src/lib/account.js asks for with the event 'pd:acct-choose'. */

const Field = ({ label, hint, type = 'text', value, onChange, ltr, auto, eye, t }) => {
  const [shown, setShown] = useState(false);
  const isPw = type === 'password';
  return (
    <div className="ac-f">
      <label>{label}</label>
      <div className="ac-in">
        <input type={isPw && shown ? 'text' : type} value={value} onChange={(e) => onChange(e.target.value)} className={ltr ? 'ltr' : ''}
          autoComplete={auto} autoCapitalize="off" autoCorrect="off" spellCheck={false} dir={ltr ? 'ltr' : 'auto'} />
        {isPw && eye && <button type="button" className="ac-eye" onClick={() => setShown(!shown)}>{shown ? t.hide : t.show}</button>}
      </div>
      {hint && <small>{hint}</small>}
    </div>
  );
};

// (2026-11-30) the same content as a page: /account (src/pages/AccountPage.jsx)
const PageMode = createContext(false);

function Sheet(props) {
  const page = useContext(PageMode);
  return page ? <PageShell {...props} /> : <SheetShell {...props} />;
}
function PageShell({ language, icon = '👤', title, sub, children }) {
  return (
    <section className="pd ac-page" dir={language === 'en' ? 'ltr' : 'rtl'} aria-label={title}>
      <style>{PT_CSS + CSS}</style>
      <div className="ac-page-in">
        <div className="pd-sheet-head ac-page-head">
          <span className="pd-sheet-ic" aria-hidden="true">{icon}</span>
          <b>{title}{sub && <small style={{ display: 'block', fontSize: 12.5, fontWeight: 400, opacity: 0.7 }}>{sub}</small>}</b>
        </div>
        {children}
      </div>
    </section>
  );
}
function SheetShell({ t, language, onClose, icon = '👤', title, sub, children }) {
  useEffect(() => {
    document.body.classList.add('pd-sheet-lock');
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.classList.remove('pd-sheet-lock'); window.removeEventListener('keydown', onKey); };
  }, [onClose]);
  return createPortal(
    <div className="pd pd-sheet-root" dir={language === 'en' ? 'ltr' : 'rtl'} role="dialog" aria-modal="true" aria-label={title}>
      <style>{PT_CSS + CSS}</style>
      <div className="pd-sheet-dim" onClick={onClose} />
      <div className="pd-sheet pt-sheet" key={title}>
        <span className="pd-sheet-grip" aria-hidden="true" />
        <div className="pd-sheet-head">
          <span className="pd-sheet-ic" aria-hidden="true">{icon}</span>
          <b>{title}{sub && <small style={{ display: 'block', fontSize: 12.5, fontWeight: 400, opacity: 0.7 }}>{sub}</small>}</b>
          <button type="button" className="pt-gh" onClick={onClose} aria-label={t.close} style={{ height: 38, width: 38, padding: 0 }}>✕</button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

const errText = (t, e, fallback) => t.e[(e && (e.code || e.message)) || ''] || fallback || t.e.net;

export default function AccountPanel({ open, onClose, page = false, extra = null, onIn = null }) {
  return <PageMode.Provider value={page}><AccountBody open={open || page} onClose={onClose} extra={extra} onIn={onIn} /></PageMode.Provider>;
}

function AccountBody({ open, onClose, extra, onIn }) {
  const { language } = useLanguage();
  const t = TX[language === 'en' ? 'en' : 'ar'];
  const acct = useAccount();
  const st = useSyncState();
  const [view, setView] = useState('in');        // in | new | forgot | rec (show recovery) | confirm
  const [f, setF] = useState({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);           // [ok|bad, text]
  const [recShown, setRecShown] = useState('');
  const [fMode, setFMode] = useState('email');     // forgot: email | rec
  const [fSent, setFSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [mailSent, setMailSent] = useState(false);
  const [pick, setPick] = useState(false);          // the picture grid is open
  const [cropFile, setCropFile] = useState(null);   // a chosen photo being framed (PhotoCrop)   // a confirm code went out at sign-up (no code = emails are off)
  const set = (k) => (v) => { setF((o) => ({ ...o, [k]: v })); setMsg(null); };

  useEffect(() => {
    if (!open) return;
    setF({}); setMsg(null); setBusy(false); setFSent(false); setCopied(false);
    // /account?new=1 (the «سجّل» notification, 2026-11-30) opens straight on «حساب جديد»
    // (2026-11-30) a device that was never signed in opens on «حساب جديد»; ?in=1 («عندك حساب؟ سجّل دخول») on «دخول»
    const q = (() => { try { return new URLSearchParams(window.location.search); } catch { return new URLSearchParams(); } })();
    const wasIn = (() => { try { return !!localStorage.getItem('pd_auth_was'); } catch { return false; } })();
    if (!recShown) setView(acct ? 'main' : q.get('new') === '1' ? 'new' : q.get('in') === '1' || wasIn ? 'in' : 'new');
    if (acct) syncNow();
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (open && acct && view === 'main' && onIn) onIn(); }, [open, acct, view]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!open) return null;
  const run = async (fn) => {
    setBusy(true); setMsg(null);
    try { await fn(); } catch (e) { setMsg(['bad', errText(t, e), e && e.code]); }
    setBusy(false);
  };
  const copy = async (s) => { try { await navigator.clipboard.writeText(s); } catch (e) { /* stays selectable */ } setCopied(true); setTimeout(() => setCopied(false), 1800); };
  const afterIn = (r) => {
    if (r.next === 'taken') return;   // the page is loading again with the account's progress
    setMailSent(!!r.mail);
    if (r.recovery) { setRecShown(r.recovery); setView('rec'); return; }
    if (r.email && !r.emailOk && r.mail) { setView('confirm'); return; }
    setView('main');
  };
  const msgEl = msg && <p className={`pt-msg ${msg[0] === 'ok' ? 'pt-ok' : 'pt-bad'}`} role="status">{msg[1]}
    {/* (2026-11-30) typed a new name in «دخول»: one tap to the sign-up form, name and password kept */}
    {msg[2] === 'nouser' && view === 'in' && <><br /><button type="button" className="ac-link" style={{ marginTop: 6 }} onClick={() => { setView('new'); setMsg(null); }}>{t.makeIt}</button></>}
    {msg[2] === 'taken' && view === 'new' && <><br /><button type="button" className="ac-link" style={{ marginTop: 6 }} onClick={() => { setView('in'); setMsg(null); }}>{t.itsMine}</button></>}</p>;

  // a new recovery code: shown once, the student confirms they saved it
  if (view === 'rec' && recShown) {
    return (
      <Sheet t={t} language={language} onClose={() => { setRecShown(''); onClose(); }} icon="🔑" title={t.recTitle}>
        <p className="pt-help">{t.recHelp}</p>
        <div className="pt-big" style={{ fontSize: 26, letterSpacing: '.12em' }}>{recShown}</div>
        <div className="pt-row">
          <button type="button" className="pt-gh" onClick={() => copy(recShown)}>{copied ? t.copied : `📋 ${t.copy}`}</button>
          <button type="button" className="pt-go" onClick={() => { setRecShown(''); setView(mailSent && acct && acct.email && !acct.emailOk ? 'confirm' : 'main'); syncNow(); }}>{t.recDone}</button>
        </div>
      </Sheet>
    );
  }

  // ---------- signed out ----------
  if (!acct) {
    const np = nameProblem(f.name);
    return (
      <Sheet t={t} language={language} onClose={onClose} title={view === 'forgot' ? t.fTitle : t.title} sub={view === 'forgot' ? null : t.sub}>
        {view !== 'forgot' && (
          <div className="pt-tabs" role="tablist">
            <button type="button" role="tab" aria-selected={view === 'in'} className={view === 'in' ? 'on' : ''} onClick={() => { setView('in'); setMsg(null); }}>{t.tabIn}</button>
            <button type="button" role="tab" aria-selected={view === 'new'} className={view === 'new' ? 'on' : ''} onClick={() => { setView('new'); setMsg(null); }}>{t.tabNew}</button>
          </div>
        )}
        {view === 'in' && (
          <form className="ac-f" style={{ gap: 12 }} onSubmit={(e) => { e.preventDefault(); run(async () => afterIn(await signIn({ name: f.name, password: f.pw }))); }}>
            <Field t={t} label={t.nameOrEmail} value={f.name || ''} onChange={set('name')} auto="username" />
            <Field t={t} label={t.password} type="password" eye value={f.pw || ''} onChange={set('pw')} ltr auto="current-password" />
            <button type="submit" className="pt-go" disabled={busy || !f.name || !f.pw}>{busy ? t.wait : t.login}</button>
            <button type="button" className="ac-link" onClick={() => { setView('forgot'); setMsg(null); }}>{t.forgot}</button>
          </form>
        )}
        {view === 'new' && (
          <form className="ac-f" style={{ gap: 12 }} onSubmit={(e) => {
            e.preventDefault();
            if (np) { setMsg(['bad', t.e[np]]); return; }
            if ((f.pw || '').length < 6) { setMsg(['bad', t.e.password]); return; }
            run(async () => afterIn(await signUp({ name: f.name.trim(), password: f.pw, email: (f.email || '').trim() })));
          }}>
            <Field t={t} label={t.name} hint={t.nameHint} value={f.name || ''} onChange={set('name')} auto="username" />
            <Field t={t} label={t.password} hint={t.passHint} type="password" eye value={f.pw || ''} onChange={set('pw')} ltr auto="new-password" />
            <Field t={t} label={t.email} hint={t.emailWhy} type="email" value={f.email || ''} onChange={set('email')} ltr auto="email" />
            <p className="pt-help" style={{ fontSize: 12.5 }}>☁️ {t.syncNote}</p>
            <button type="submit" className="pt-go" disabled={busy || !f.name || !f.pw}>{busy ? t.wait : t.signup}</button>
          </form>
        )}
        {view === 'forgot' && (
          <>
            <div className="pt-tabs" role="tablist">
              <button type="button" role="tab" aria-selected={fMode === 'email'} className={fMode === 'email' ? 'on' : ''} onClick={() => { setFMode('email'); setMsg(null); }}>{t.fEmail}</button>
              <button type="button" role="tab" aria-selected={fMode === 'rec'} className={fMode === 'rec' ? 'on' : ''} onClick={() => { setFMode('rec'); setMsg(null); }}>{t.fRec}</button>
            </div>
            {fMode === 'email' ? (
              <form className="ac-f" style={{ gap: 12 }} onSubmit={(e) => {
                e.preventDefault();
                if (!fSent) run(async () => { await startReset(f.who); setFSent(true); setMsg(['ok', t.fSent]); });
                else run(async () => { await finishReset({ who: f.who, code: f.code, password: f.pw }); setView('main'); syncNow(); });
              }}>
                <Field t={t} label={t.nameOrEmail} value={f.who || ''} onChange={set('who')} auto="username" />
                {fSent && <Field t={t} label={t.code} value={f.code || ''} onChange={set('code')} ltr auto="one-time-code" />}
                {fSent && <Field t={t} label={t.newPassword} hint={t.passHint} type="password" eye value={f.pw || ''} onChange={set('pw')} ltr auto="new-password" />}
                <button type="submit" className="pt-go" disabled={busy || !f.who || (fSent && (!f.code || (f.pw || '').length < 6))}>{busy ? t.wait : fSent ? t.fDo : t.fSend}</button>
              </form>
            ) : (
              <form className="ac-f" style={{ gap: 12 }} onSubmit={(e) => {
                e.preventDefault();
                run(async () => {
                  try { afterIn(await recoverWithCode({ name: f.name, recovery: f.rec, password: f.pw })); } catch (err) { if (err.code === 'wrong') throw Object.assign(new Error('wrongRec'), { code: 'wrongRec' }); throw err; }
                });
              }}>
                <Field t={t} label={t.name} value={f.name || ''} onChange={set('name')} auto="username" />
                <Field t={t} label={t.recovery} value={f.rec || ''} onChange={set('rec')} ltr />
                <Field t={t} label={t.newPassword} hint={t.passHint} type="password" eye value={f.pw || ''} onChange={set('pw')} ltr auto="new-password" />
                <button type="submit" className="pt-go" disabled={busy || !f.name || !f.rec || (f.pw || '').length < 6}>{busy ? t.wait : t.fDo}</button>
              </form>
            )}
            <button type="button" className="ac-link" onClick={() => { setView('in'); setMsg(null); setFSent(false); }}>← {t.back}</button>
          </>
        )}
        {msgEl}
      </Sheet>
    );
  }

  // ---------- confirm the email ----------
  if (view === 'confirm' && acct.email && !acct.emailOk) {
    return (
      <Sheet t={t} language={language} onClose={onClose} icon="✉️" title={t.confirmTitle}>
        <p className="pt-help">{t.confirmHelp(acct.email)}</p>
        <form className="ac-f" style={{ gap: 12 }} onSubmit={(e) => { e.preventDefault(); run(async () => { await confirmEmail(f.code); setView('main'); }); }}>
          <Field t={t} label={t.code} value={f.code || ''} onChange={set('code')} ltr auto="one-time-code" />
          <div className="pt-row">
            <button type="submit" className="pt-go" disabled={busy || !f.code}>{busy ? t.wait : t.confirm}</button>
            <button type="button" className="pt-gh" onClick={() => setView('main')}>{t.later}</button>
          </div>
        </form>
        <button type="button" className="ac-link" disabled={busy} onClick={() => run(async () => { await setEmail(acct.email); setMsg(['ok', t.confirmHelp(acct.email)]); })}>{t.resend}</button>
        {msgEl}
      </Sheet>
    );
  }

  // ---------- signed in ----------
  const lines = summary(accountSnapshot(), t.g);
  return (
    <Sheet t={t} language={language} onClose={onClose} title={t.title} sub={t.sub}>
      <div className="ac-box">
        <div className="ac-me">
          <button type="button" className="ac-av" data-fe-keep={acct.avatar ? '' : undefined} onClick={() => setPick(!pick)} aria-expanded={pick} aria-label={t.avatar}>
            {photoUrl(acct.avatar) ? <img src={photoUrl(acct.avatar)} alt="" /> : (acct.avatar || [...acct.name][0])}<i aria-hidden="true"><Pencil size={13} strokeWidth={2.2} /></i>
          </button>
          <div style={{ minWidth: 0 }}>
            <p className="ac-hi" dir="auto">{t.hello(acct.name)}</p>
            <p className={`ac-st${st.state === 'ok' ? ' ok' : ''}`}>{st.state === 'syncing' ? t.syncing : st.state === 'offline' ? t.offline : t.synced}</p>
          </div>
        </div>
        {pick && (
          <>
            <small style={{ fontSize: 12.5, opacity: 0.75 }}>{t.avatarHint}</small>
            <div className="ac-avs" role="radiogroup" aria-label={t.avatar} data-fe-keep="">
              {AVATARS.map((a) => (
                <button key={a} type="button" role="radio" aria-checked={acct.avatar === a} className={acct.avatar === a ? 'on' : ''} disabled={busy}
                  onClick={() => run(async () => { await setAvatar(a); setPick(false); })}>{a}</button>
              ))}
              <label className="ac-up">
                {busy ? t.wait : t.upload}
                <input type="file" accept="image/*" hidden disabled={busy}
                  onChange={(e) => { const file = e.target.files && e.target.files[0]; e.target.value = ''; if (file) setCropFile(file); }} />
              </label>
              <button type="button" role="radio" aria-checked={!acct.avatar} className={`ac-none${!acct.avatar ? ' on' : ''}`} disabled={busy}
                onClick={() => run(async () => { await setAvatar(''); setPick(false); })}>{t.avatarNone}</button>
            </div>
            <small style={{ fontSize: 12, opacity: 0.65 }}>{t.uploadNote}</small>
            {cropFile && (
              <PhotoCrop file={cropFile} t={t} dir={language === 'en' ? 'ltr' : 'rtl'} onCancel={() => setCropFile(null)}
                onDone={(data) => { setCropFile(null); run(async () => { await uploadPhoto(data); setPick(false); }); }} />
            )}
          </>
        )}
      </div>
      {extra}
      <b style={{ fontSize: 14 }}>{t.onDevice}</b>
      {lines.length ? <ul className="pt-list">{lines.map((x) => <li key={x}>{x}</li>)}</ul> : <p className="pt-help">{t.nothing}</p>}

      <div className="ac-box">
        {!acct.email && (
          <form className="ac-f" onSubmit={(e) => { e.preventDefault(); run(async () => { const r = await setEmail(f.email); if (r.mail) setView('confirm'); }); }}>
            <small style={{ opacity: 0.85, fontSize: 13 }}>{t.emailNone}</small>
            <div className="pt-row">
              <input type="email" dir="ltr" className="ltr" style={{ flex: 1, minWidth: 160 }} value={f.email || ''} onChange={(e) => set('email')(e.target.value)} autoComplete="email" aria-label={t.email} />
              <button type="submit" className="pt-gh" disabled={busy || !f.email}>{t.emailAdd}</button>
            </div>
          </form>
        )}
        {acct.email && acct.emailOk && <span dir="ltr" style={{ textAlign: 'start' }}>{t.emailOk(acct.email)}</span>}
        {acct.email && !acct.emailOk && (
          <div className="pt-row" style={{ alignItems: 'center' }}>
            <span style={{ flex: 1, fontSize: 13.5 }}>{t.emailWait(acct.email)}</span>
            <button type="button" className="pt-gh" onClick={() => setView('confirm')}>{t.confirm}</button>
          </div>
        )}
      </div>

      <details className="ac-sec">
        <summary>{t.newRec}</summary>
        <p className="pt-help">{t.newRecWarn}</p>
        <button type="button" className="pt-gh" disabled={busy} onClick={() => run(async () => { const r = await newRecoveryCode(); setRecShown(r.recovery); setView('rec'); })}>🔑 {t.newRec}</button>
      </details>
      <details className="ac-sec">
        <summary>{t.changeName}</summary>
        <form className="ac-f" style={{ gap: 10 }} onSubmit={(e) => { e.preventDefault(); const p = nameProblem(f.nn); if (p) { setMsg(['bad', t.e[p] || t.e.name]); return; } run(async () => { const n = await renameAccount(f.nn, f.npw); setF({}); setMsg(['ok', t.renamed(n)]); }); }}>
          <small>{t.nameNote}</small>
          <Field t={t} label={t.newName} hint={t.nameHint} value={f.nn || ''} onChange={set('nn')} auto="username" />
          <Field t={t} label={t.oldPassword} type="password" eye value={f.npw || ''} onChange={set('npw')} ltr auto="current-password" />
          <button type="submit" className="pt-gh" disabled={busy || !(f.nn || '').trim() || !f.npw || (f.nn || '').trim() === acct.name}>{t.changeName}</button>
        </form>
      </details>
      <details className="ac-sec">
        <summary>{t.changePw}</summary>
        <form className="ac-f" style={{ gap: 10 }} onSubmit={(e) => { e.preventDefault(); run(async () => { await changePassword(f.old, f.pw); setF({}); setMsg(['ok', t.changed]); }); }}>
          <Field t={t} label={t.oldPassword} type="password" eye value={f.old || ''} onChange={set('old')} ltr auto="current-password" />
          <Field t={t} label={t.newPassword} hint={t.passHint} type="password" eye value={f.pw || ''} onChange={set('pw')} ltr auto="new-password" />
          <button type="submit" className="pt-gh" disabled={busy || !f.old || (f.pw || '').length < 6}>{t.changePw}</button>
        </form>
      </details>
      <div className="pt-row">
        <button type="button" className="pt-gh" style={{ flex: 1 }} disabled={busy} onClick={() => run(async () => { await signOut(); setView('in'); })}>{t.out}</button>
      </div>
      <p className="pt-help" style={{ fontSize: 12.5, marginTop: -4 }}>{t.outNote}</p>
      <details className="ac-sec">
        <summary style={{ color: '#fb7185' }}>{t.del}</summary>
        <p className="pt-help">⚠️ {t.delWarn}</p>
        <form className="ac-f" style={{ gap: 10 }} onSubmit={(e) => { e.preventDefault(); run(async () => { await deleteAccount(f.delpw); setView('in'); }); }}>
          <Field t={t} label={t.password} type="password" eye value={f.delpw || ''} onChange={set('delpw')} ltr auto="current-password" />
          <button type="submit" className="pt-gh ac-danger" disabled={busy || !f.delpw}>{t.delDo}</button>
        </form>
      </details>
      {msgEl}
    </Sheet>
  );
}

// «which progress do you keep?» — opened by src/lib/account.js
export function AccountChooser({ initial = null }) {
  const { language } = useLanguage();
  const t = TX[language === 'en' ? 'en' : 'ar'];
  const [ask, setAsk] = useState(initial);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const on = (e) => { setAsk(e.detail); setBusy(false); };
    window.addEventListener('pd:acct-choose', on);
    return () => window.removeEventListener('pd:acct-choose', on);
  }, []);
  if (!ask) return null;
  const pick = async (which) => {
    setBusy(true);
    try { await resolveChoice(which, ask.ver); setAsk(null); } catch (e) { setBusy(false); }
  };
  const close = () => { cancelChoice(); setAsk(null); };
  const dev = summary(ask.device || {}, t.g), acc = summary(ask.account || {}, t.g);
  return (
    <Sheet t={t} language={language} onClose={close} icon="☁️" title={t.chTitle}>
      <p className="pt-help">{ask.reason === 'both' ? t.chHelpBoth : t.chHelp}</p>
      <div className="ac-two">
        <div className="ac-card">
          <b>📱 {t.chDevice}</b>
          <ul>{(dev.length ? dev : [t.chEmpty]).map((x) => <li key={x}>{x}</li>)}</ul>
          <button type="button" className="pt-go" disabled={busy} onClick={() => pick('device')}>{t.chKeep}</button>
        </div>
        <div className="ac-card">
          <b>☁️ {t.chAccount}</b>
          <ul>{(acc.length ? acc : [t.chEmpty]).map((x) => <li key={x}>{x}</li>)}</ul>
          <button type="button" className="pt-go" disabled={busy} onClick={() => pick('account')}>{t.chKeep}</button>
        </div>
      </div>
      <p className="pt-help" style={{ fontSize: 12.5 }}>{t.chNote}</p>
    </Sheet>
  );
}
