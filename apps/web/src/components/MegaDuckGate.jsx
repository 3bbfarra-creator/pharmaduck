import React from 'react';
import { useNavigate } from 'react-router-dom';
import { inventoryService } from '@/services/inventoryService';

/* Mega Duck from the menu (2026-11-26). Same two conditions as the giant-duck button in «أن تكون صيدلياً»:
   the «الصيدلي الجامد» certificate and the «عزيزي الطالب» achievement. Met → straight to the game; not met → this
   sheet shows what is missing and the quick steps (including how «used ai in exam» is obtained). */
export const megaDuckStatus = () => {
  const owned = inventoryService.getOwnedTexts();
  return {
    cert: owned.some((t) => t.text === 'الصيدلي الجامد'),
    dear: inventoryService.getUnlockedAchievements().includes('dear_student'),
  };
};
export const megaDuckOpen = () => { const s = megaDuckStatus(); return s.cert && s.dear; };

const Row = ({ ok, label }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '11px 14px', borderRadius: 14, background: ok ? 'rgba(34,197,94,.12)' : 'rgba(255,255,255,.05)', border: `1px solid ${ok ? 'rgba(34,197,94,.45)' : 'rgba(255,255,255,.12)'}` }}>
    <b style={{ fontSize: 14 }}>{label}</b>
    <span aria-label={ok ? 'متحقق' : 'ناقص'} style={{ fontSize: 18 }}>{ok ? '✅' : '⬜'}</span>
  </div>
);

export default function MegaDuckGate({ open, onClose }) {
  const navigate = useNavigate();
  if (!open) return null;
  const s = megaDuckStatus();
  const go = (to) => { onClose(); navigate(to); };
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="mdg-title" onClick={onClose}
      style={{ position: 'fixed', inset: 0, zIndex: 400, background: 'rgba(0,0,0,.72)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div dir="rtl" onClick={(e) => e.stopPropagation()}
        style={{ width: '100%', maxWidth: 440, maxHeight: '88vh', overflowY: 'auto', background: '#0F0F0F', color: '#F5F5F5', border: '1px solid #3F3F46', borderRadius: 22, padding: 18, fontFamily: 'inherit' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <span style={{ fontSize: 34 }} aria-hidden="true">🦆</span>
          <div style={{ flex: 1 }}>
            <h2 id="mdg-title" style={{ margin: 0, fontSize: 20, fontWeight: 900, color: '#FACC15' }}>Mega Duck</h2>
            <div style={{ fontSize: 12.5, color: '#A3A3A3' }}>لازم الشرطين عشان تدخل</div>
          </div>
          <button type="button" onClick={onClose} aria-label="إغلاق" style={{ width: 44, height: 44, borderRadius: 12, border: '1px solid #3F3F46', background: '#1A1A1A', color: '#F5F5F5', fontSize: 18, cursor: 'pointer' }}>✕</button>
        </div>
        <div style={{ display: 'grid', gap: 8, marginBottom: 14 }}>
          <Row ok={s.cert} label="شهادة «الصيدلي الجامد»" />
          <Row ok={s.dear} label="إنجاز «عزيزي الطالب»" />
        </div>
        <h3 style={{ margin: '0 0 8px', fontSize: 15, fontWeight: 900, color: '#FDE68A' }}>كيف تستوفي الشروط بسرعة</h3>
        <ol style={{ margin: 0, paddingInlineStart: 20, display: 'grid', gap: 8, fontSize: 13.5, lineHeight: 1.7, color: '#E5E5E5' }}>
          <li>افتح لعبة «أن تكون صيدلياً».</li>
          <li>افتح صندوق الأكواد: بالجملة «أن تكون صيدلياً هو أن تكون» اضغط الكلمات بالترتيب: <b>صيدلياً، صيدلياً، أن، صيدلياً، صيدلياً</b>. بتطلع سلة 10 ثواني، اسحب الكتكوت لجوّاها وبينفتح الصندوق.</li>
          <li>اكتب الكود <b dir="ltr" style={{ color: '#FACC15' }}>I JUST WANT TO PLAY MAN</b>: بتاخد نص <b>«used ai in exam»</b> (النص السري) ونص «عليك تسديد ( 90 ) دينار».</li>
          <li>افتح «المخزون الشامل» واضغط «ارتداء» على نص «عليك تسديد ( 90 ) دينار»: بينفتح إنجاز «عزيزي الطالب».</li>
          <li>الشهادة: بنفس المخزون لاقي نص «used ai in exam» واضغط «عرض الشهادة»، وبعدين «استلام الشهادة»: بتاخد شهادة «الصيدلي الجامد». (أو اجمع كل النصوص العادية، 208 نص، وبتطلعلك الشهادة لحالها.)</li>
          <li>ارجع للقائمة واضغط Mega Duck.</li>
        </ol>
        <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
          {s.cert && s.dear
            ? <button type="button" onClick={() => go('/mega-duck')} style={{ flex: 1, minHeight: 46, borderRadius: 14, border: 0, background: '#FACC15', color: '#0A0A0A', fontWeight: 900, fontSize: 15, cursor: 'pointer' }}>العب Mega Duck</button>
            : <button type="button" onClick={() => go('/fun')} style={{ flex: 1, minHeight: 46, borderRadius: 14, border: 0, background: '#FACC15', color: '#0A0A0A', fontWeight: 900, fontSize: 15, cursor: 'pointer' }}>افتح «أن تكون صيدلياً»</button>}
        </div>
      </div>
    </div>
  );
}
