import React from 'react';
import { LoaderCircle, Square } from 'lucide-react';
import { stopAsk } from '@/lib/duck';

// what a tool is doing now, with «وقّف» (owner, 2026-12-27: every tool over ten seconds says its stage and can be stopped)
export default function DuckWait({ say, t }) {
  return (
    <p className="pd-dkd-say" role="status">
      <LoaderCircle size={15} className="pd-dk-spin" aria-hidden="true" /><span>{say}</span>
      <button type="button" className="pd-dkd-stop" onClick={stopAsk}><Square size={11} aria-hidden="true" />{t('duck.stop')}</button>
    </p>
  );
}
