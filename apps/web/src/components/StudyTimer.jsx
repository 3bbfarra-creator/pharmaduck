import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Timer, Square } from 'lucide-react';
import { toast } from 'sonner';
import { useStudy, tickStudy, stopStudy, elapsed, left, clock } from '@/lib/studyTimer';

/* «مؤقت الدراسة» on every page of the site (lib/studyTimer.js): while a session runs, a small bar at the bottom with the
   subject and the time, a stop button, and a tap back to the page that started it. It also ends a session that reached its
   length and shows the card for each full hour of study, wherever the student is. */
export default function StudyTimer() {
  const s = useStudy();
  const loc = useLocation();
  const [, setNow] = useState(0);
  useEffect(() => {
    const hour = (e) => toast(`إنجاز جديد: ${e.detail.hours} ${e.detail.hours === 1 ? 'ساعة' : e.detail.hours === 2 ? 'ساعتين' : 'ساعات'} دراسة`, { duration: 5000 });
    window.addEventListener('pd:study-hour', hour);
    return () => window.removeEventListener('pd:study-hour', hour);
  }, []);
  useEffect(() => {
    if (!s.run) return undefined;
    const id = setInterval(() => {
      const r = tickStudy();
      if (r.done) toast(`خلصت جلسة ${r.done.name}: ${r.done.mins} دقيقة`, { duration: 6000 });
      setNow(Date.now());
    }, 1000);
    return () => clearInterval(id);
  }, [s.run]);
  if (!s.run) return null;
  const l = left(s), shown = l == null ? elapsed(s) : l;
  const here = s.run.from && loc.pathname === s.run.from;
  return (
    <div className={`pd-study ${here ? 'here' : ''}`} dir="rtl" role="timer" aria-live="off">
      <Link to={s.run.from || '/'} className="pd-study-go" aria-label="ارجع لصفحة الدراسة">
        <Timer size={16} />
        <span className="pd-study-t">{clock(shown)}</span>
        <small dir="auto">{s.run.name}</small>
      </Link>
      <button type="button" className="pd-study-stop" onClick={() => stopStudy()} aria-label="وقّف المؤقت"><Square size={13} /></button>
    </div>
  );
}
