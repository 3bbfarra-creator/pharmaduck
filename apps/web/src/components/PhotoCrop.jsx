import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/* «عدّل الصورة» (2026-11-30, owner's request): after choosing a photo for «حسابي», the student frames it before it is
   saved: drag to move, the slider / pinch / mouse wheel to zoom. The circle is what shows by the name. The chosen
   square is drawn at 160×160 and handed back as a data URL (WebP, or JPEG where the browser can't make WebP). */

const V = 260;          // the frame on screen (px)
const OUT = 160;        // the saved picture (px)
const MAX_ZOOM = 4;

export default function PhotoCrop({ file, t, dir, onDone, onCancel }) {
  const [img, setImg] = useState(null);
  const [failed, setFailed] = useState(false);
  const [z, setZ] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const pointers = useRef(new Map());
  const pinch = useRef(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    const i = new Image();
    i.onload = () => {
      if (!i.naturalWidth || !i.naturalHeight) { setFailed(true); return; }
      setImg(i);
      const s = V / Math.min(i.naturalWidth, i.naturalHeight);
      setPos({ x: (V - i.naturalWidth * s) / 2, y: (V - i.naturalHeight * s) / 2 });   // centred
    };
    i.onerror = () => setFailed(true);
    i.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onCancel]);

  const base = img ? V / Math.min(img.naturalWidth, img.naturalHeight) : 1;
  const scale = base * z;
  // the photo always covers the whole frame
  const clamp = (p, sc = scale) => {
    if (!img) return p;
    const w = img.naturalWidth * sc, h = img.naturalHeight * sc;
    return { x: Math.min(0, Math.max(V - w, p.x)), y: Math.min(0, Math.max(V - h, p.y)) };
  };
  // zoom around a point of the frame (its centre by default)
  const zoomTo = (nz, cx = V / 2, cy = V / 2) => {
    nz = Math.min(MAX_ZOOM, Math.max(1, nz));
    const ns = base * nz;
    setPos((p) => clamp({ x: cx - ((cx - p.x) / scale) * ns, y: cy - ((cy - p.y) / scale) * ns }, ns));
    setZ(nz);
  };

  const local = (e) => { const r = e.currentTarget.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const down = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, local(e));
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { d: Math.hypot(a.x - b.x, a.y - b.y), z };
    }
  };
  const move = (e) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    const now = local(e);
    pointers.current.set(e.pointerId, now);
    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()];
      zoomTo(pinch.current.z * (Math.hypot(a.x - b.x, a.y - b.y) / pinch.current.d), (a.x + b.x) / 2, (a.y + b.y) / 2);
      return;
    }
    setPos((p) => clamp({ x: p.x + now.x - prev.x, y: p.y + now.y - prev.y }));
  };
  const up = (e) => { pointers.current.delete(e.pointerId); if (pointers.current.size < 2) pinch.current = null; };
  const wheel = (e) => { const p = local(e); zoomTo(z * (e.deltaY < 0 ? 1.1 : 1 / 1.1), p.x, p.y); };

  const save = () => {
    const c = document.createElement('canvas'); c.width = OUT; c.height = OUT;
    c.getContext('2d').drawImage(img, -pos.x / scale, -pos.y / scale, V / scale, V / scale, 0, 0, OUT, OUT);
    let d = c.toDataURL('image/webp', 0.82);
    if (!d.startsWith('data:image/webp')) d = c.toDataURL('image/jpeg', 0.85);
    onDone(d);
  };

  return createPortal(
    <div className="pd pc-ov" dir={dir} role="dialog" aria-modal="true" aria-label={t.cropTitle}>
      <style>{CSS}</style>
      <div className="pc-box">
        <b className="pc-title">{t.cropTitle}</b>
        <p className="pc-help">{t.cropHelp}</p>
        <div className="pc-frame" style={{ width: V, height: V }} onPointerDown={img ? down : undefined} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onWheel={img ? wheel : undefined}>
          {img && <img src={img.src} alt="" draggable={false} style={{ width: img.naturalWidth * scale, height: img.naturalHeight * scale, transform: `translate(${pos.x}px, ${pos.y}px)` }} />}
          {!img && <span className="pc-wait">{failed ? t.e.photo : t.wait}</span>}
          <i className="pc-ring" aria-hidden="true" />
        </div>
        <label className="pc-zoom">
          <span aria-hidden="true">−</span>
          <input type="range" min="1" max={MAX_ZOOM} step="0.01" value={z} disabled={!img} onChange={(e) => zoomTo(Number(e.target.value))} aria-label={t.cropZoom} />
          <span aria-hidden="true">+</span>
        </label>
        <div className="pc-acts">
          <button type="button" className="pt-go" disabled={!img} onClick={save}>{t.cropSave}</button>
          <button type="button" className="pt-gh" onClick={onCancel}>{t.cropCancel}</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

const CSS = `
.pc-ov{position:fixed;inset:0;z-index:140;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(2,6,4,.78);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
.pc-box{width:100%;max-width:340px;display:flex;flex-direction:column;align-items:center;gap:12px;padding:20px 18px;border-radius:24px;color:#E8F5EE;background:#0c1912;border:1px solid rgba(255,255,255,.12)}
html.pd-light .pc-box{color:#0B2A1C;background:#fff;border-color:rgba(11,42,28,.1)}
.pc-title{font-size:18px;font-weight:800}
.pc-help{margin:0;font-size:13px;line-height:1.6;opacity:.75;text-align:center}
.pc-frame{position:relative;overflow:hidden;border-radius:18px;background:#000;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}
.pc-frame:active{cursor:grabbing}
.pc-frame img{position:absolute;left:0;top:0;max-width:none;transform-origin:0 0;pointer-events:none}
.pc-ring{position:absolute;inset:0;border-radius:50%;box-shadow:0 0 0 999px rgba(0,0,0,.55);border:2px solid rgba(255,255,255,.85);pointer-events:none}
.pc-wait{position:absolute;inset:0;display:grid;place-items:center;font-size:13px;color:#fff;opacity:.8;padding:20px;text-align:center}
.pc-zoom{width:100%;display:flex;align-items:center;gap:10px;font-size:18px;font-weight:700;opacity:.9}
.pc-zoom input{flex:1;accent-color:#34d399}
.pc-acts{width:100%;display:flex;gap:8px}.pc-acts .pt-go{flex:1}
`;
