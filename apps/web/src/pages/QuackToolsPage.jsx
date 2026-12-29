import React from 'react';
import { Helmet } from 'react-helmet';
import { Link, Navigate } from 'react-router-dom';
import { Bot, ChevronRight } from 'lucide-react';
import { useTw, seesDuckTools } from '@/lib/tweaks';
import DuckUse from '@/components/DuckUse';
import DuckCheck from '@/components/DuckCheck';
import DuckEval from '@/components/DuckEval';
import DuckReports from '@/components/DuckReports';
import DuckLocal from '@/components/DuckLocal';
import { DuckUnderstand, DuckMissed } from '@/components/DuckMind';

/* «أدوات Quack» at /dev/quack (owner, 2026-12-23: «جمعها كلها بأيقونة وحدة»): every tool of Quack's behind one line of /dev. */
export default function QuackToolsPage() {
  const st = useTw();
  if (!seesDuckTools(st)) return <Navigate to={st.dev ? '/dev' : '/'} replace />;
  return (
    <div className="pd-dv" dir="rtl">
      <Helmet><title>أدوات Quack | PharmaDuck</title></Helmet>
      <Link className="pd-bd-ghost sm" to="/dev"><ChevronRight size={15} /> لوحة المطورين</Link>
      <header className="pd-dv-top">
        <span className="pd-dv-logo"><Bot size={24} /></span>
        <div><h1>أدوات Quack</h1><p>{st.admin ? 'على الموقع الأساسي ما بيشوفها غيرك.' : 'للمطورين على موقع التجربة بس.'}</p></div>
      </header>
      <DuckUse />
      <DuckCheck />
      <DuckReports />
      <DuckMissed />
      <DuckUnderstand />
      <DuckEval />
      <DuckLocal />
    </div>
  );
}
