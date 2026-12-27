import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/hooks/useLanguage';
import { ArrowFwd } from '@/components/PdUi';
import { useTw, twText, editProps, TwIcon } from '@/lib/tweaks';
import { useDailyIndex, useToday, drugOf, readDaily } from '@/lib/dailyDrug';

/* «دواء اليوم» on the home page (2026-12-27), in the place of the files counter. It loads the small index only; the two lines keep
   their height while the name is on its way, so nothing on the page moves. */
export default function DailyPill() {
  const navigate = useNavigate();
  const en = useLanguage().language === 'en';
  const { tw, editing } = useTw();
  const { x, failed } = useDailyIndex();
  const today = useToday();
  const name = x ? drugOf(x, today)[1] : '';
  const waiting = !readDaily().d[today];
  const title = en ? 'Drug of the day' : twText(tw, 'daily.pill', 'دواء اليوم');
  const label = title + (name ? ': ' + name : '') + (waiting ? (en ? ', today’s question is waiting' : '، لسا ما جاوبت سؤال اليوم') : '');
  return (
    <button type="button" className="pd-daily fd" style={{ animationDelay: '.1s' }} aria-label={label} onClick={() => navigate('/daily-drug')}
      {...editProps(editing, { kind: 'text', target: 'txt:daily.pill', label: 'زر «دواء اليوم» بالرئيسية', orig: { title: 'دواء اليوم' } })}>
      <span className="pd-daily-ic" aria-hidden="true"><TwIcon e="💊" size={19} />{waiting && <i />}</span>
      <span className="pd-daily-tx"><small>{title}</small><b dir="ltr">{name || (failed ? (en ? 'Open it' : 'افتحه') : '\u00a0')}</b></span>
      <ArrowFwd size={16} />
    </button>
  );
}
