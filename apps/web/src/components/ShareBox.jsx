import React, { useEffect, useState } from 'react';
import { ImagePlus, Link2, RotateCcw } from 'lucide-react';
import { drawCover, linkFor, ownCover } from '@/lib/builder/cover';

/* «الرابط» and «صورة الغلاف» in the three upload tools (lib/builder/cover.js), with the link as WhatsApp will show it */
export default function ShareBox({ c, up, kind }) {
  const [auto, setAuto] = useState('');
  const [err, setErr] = useState('');
  useEffect(() => {
    if (c.coverOwn) return undefined;
    let on = true;
    const t = setTimeout(() => drawCover({ title: c.title, sub: c.sub, en: c.en }, kind).then((d) => { if (on) setAuto(d); }).catch(() => {}), 350);
    return () => { on = false; clearTimeout(t); };
  }, [c.coverOwn, c.title, c.sub, c.en, kind]);
  const pick = async (f) => { setErr(''); try { up({ cover: await ownCover(f), coverOwn: true }); } catch { setErr('ما قدرنا نقرأ هالصورة. جرّب صورة PNG أو JPG.'); } };
  const img = c.coverOwn ? c.cover : auto || c.cover, link = linkFor(c);
  return (
    <>
      <label className="pd-bd-f"><span><Link2 size={14} /> الرابط</span>
        <input dir="ltr" value={c.link || ''} onChange={(ev) => up({ link: ev.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-').slice(0, 40) })} placeholder={linkFor({ en: c.en }) || 'library'} />
        <small>{link ? <bdi dir="ltr">pharmaduck.com/c/{link}</bdi> : 'اكتبه بالإنجليزي، قصير وواضح. إذا كتبت الاسم بالإنجليزي بنكتبه لحالنا.'}{link && c.slug && link !== c.slug ? <> · الرابط الأول (<bdi dir="ltr">/c/{c.slug}</bdi>) بيضل شغّال</> : null}</small>
      </label>
      <div className="pd-bd-f"><span><ImagePlus size={14} /> صورة الغلاف</span>
        <small>هيك بيبين الرابط لما ينبعت بواتساب أو تيليجرام. الموقع بيرسمها من الاسم والسطر اللي تحته، أو ارفع صورتك (1200×630).</small>
        <div className="pd-share-card">{img && <img src={img} alt="صورة الغلاف" />}<b dir="auto">{(c.title || '').trim() || kind} | الملخصات الجامدة</b><span dir="auto">{c.sub}</span></div>
        <div className="pd-bd-row">
          <label className="pd-bd-ghost sm"><ImagePlus size={14} /> ارفع صورة<input type="file" accept="image/*" hidden onChange={(ev) => { const f = ev.target.files && ev.target.files[0]; ev.target.value = ''; if (f) pick(f); }} /></label>
          {c.coverOwn && <button type="button" className="pd-bd-ghost sm" onClick={() => up({ cover: '', coverOwn: false })}><RotateCcw size={14} /> رجّع التلقائية</button>}
        </div>
        {err && <small className="pd-bd-msg bad">{err}</small>}
      </div>
    </>
  );
}
