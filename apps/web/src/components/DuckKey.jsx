import React, { useState } from 'react';
import { KeyRound, ExternalLink, LoaderCircle } from 'lucide-react';
import { myKey, setKey, tryKey } from '@/lib/duck';

/* «اربط مفتاحك» (owner, 2026-12-22: «لما الطالب يخلص حده تطلعله رسالة اربط مفتاحك ويقله بالزبط شو يسوي»): shown under a used-up
   day in the chat and in Quack's cards, and in «المحادثات» once a key is linked, to take it off. Google's terms ask for 18+. */
export default function DuckKey({ t, onDone, manage = false, bad = false }) {
  const [k, setK] = useState('');
  const [age, setAge] = useState(false);
  const [st, setSt] = useState(bad ? 'bad' : '');   // '' | 'wait' | 'ok' | 'off' | tryKey's refusals; bad: the key he had stopped working
  const T = (x) => t('duck.key.' + x);
  if (manage) {
    if (!myKey() || st === 'off') return null;
    return (
      <p className="pd-dkk-on"><KeyRound size={15} aria-hidden="true" /><span>{T('on')}</span>
        <button type="button" onClick={() => { setKey(''); setSt('off'); }}>{T('off')}</button>
      </p>
    );
  }
  if (st === 'ok') return <p className="pd-dkk-ok" role="status">{T('ok')}</p>;
  const go = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const v = k.trim();
    if (!/^[\w.-]{20,200}$/.test(v)) { setSt('bad'); return; }
    setSt('wait');
    const s = await tryKey(v);
    setSt(s);
    if (s === 'ok' && onDone) onDone();
  };
  return (
    <form className="pd-dkk" onSubmit={go}>
      <b><KeyRound size={16} aria-hidden="true" />{T('title')}</b>
      <p>{T('why')}</p>
      <ol>
        <li><a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">{T('s1')}<ExternalLink size={13} aria-hidden="true" /></a></li>
        {['s2', 's3', 's4'].map((x) => <li key={x}>{T(x)}</li>)}
      </ol>
      <input type="password" dir="ltr" value={k} onChange={(e) => { setK(e.target.value); setSt(''); }} placeholder={T('ph')} aria-label={T('ph')} autoComplete="off" spellCheck="false" />
      <label><input type="checkbox" checked={age} onChange={(e) => setAge(e.target.checked)} />{T('age')}</label>
      <button type="submit" disabled={!age || !k.trim() || st === 'wait'}>{st === 'wait' && <LoaderCircle size={14} className="pd-dk-spin" aria-hidden="true" />}{T(st === 'wait' ? 'wait' : 'go')}</button>
      {st && st !== 'wait' && <p className="pd-dkk-no" role="alert">{T('e_' + st)}</p>}
      <small>{T('note')}</small>
    </form>
  );
}
