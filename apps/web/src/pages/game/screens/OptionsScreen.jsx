import React, { useState } from 'react';
import { Settings, RotateCcw, KeyRound } from 'lucide-react';
import { ScreenShell, PrimaryButton } from './shared.jsx';
import { toast } from 'sonner';
import { redeemDevCode, ERR_TEXT, RESERVED, codeNorm } from '@/lib/devCodes.js';

export default function OptionsScreen({ applyCheatCode, applyDevActs, resetGame, onBack, coins }) {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);

  const submitCode = async (e) => {
    e.preventDefault();
    if (!code.trim() || busy) return;
    const r = applyCheatCode(code);
    if (r.ok || r.msg !== 'كود غير صحيح' || !applyDevActs || RESERVED.mega.includes(codeNorm(code))) {
      toast[r.ok ? 'success' : 'error'](r.msg);
      if (r.ok) setCode('');
      return;
    }
    // not one of the game's own codes: maybe one a developer made (/dev/codes)
    setBusy(true);
    const d = await redeemDevCode(code, 'mega');
    setBusy(false);
    if (d.acts) {
      applyDevActs(d.acts);
      toast.success((d.msg || 'تم تفعيل الكود!') + (d.dev ? ' (تجربة مطوّر: ما انحسب)' : ''));
      setCode('');
    } else toast.error(ERR_TEXT[d.error] || r.msg);
  };

  return (
    <ScreenShell title="الخيارات" icon={<Settings size={24} />} onBack={onBack} coins={coins}>
      <div className="space-y-6 max-w-md mx-auto">
        {/* Cheat code */}
        <div className="bg-card/80 border border-border rounded-2xl p-5">
          <h3 className="font-bold text-foreground mb-2 flex items-center gap-2"><KeyRound size={18} /> صندوق الأكواد</h3>
          <p className="text-xs text-muted-foreground mb-3">أدخل كوداً للحصول على مكافآت.</p>
          <form onSubmit={submitCode} className="flex gap-2">
            <input value={code} onChange={e => setCode(e.target.value)} placeholder="أدخل الكود..."
              className="flex-1 bg-background border border-border rounded-xl px-3 py-2 text-sm outline-none focus:border-primary" />
            <button type="submit" disabled={busy} className="px-4 py-2 bg-primary text-primary-foreground rounded-xl font-bold text-sm">تنفيذ</button>
          </form>
        </div>

        {/* Reset */}
        <div className="bg-card/80 border border-destructive/30 rounded-2xl p-5">
          <h3 className="font-bold text-destructive mb-2 flex items-center gap-2"><RotateCcw size={18} /> إعادة ضبط اللعبة</h3>
          <p className="text-xs text-muted-foreground mb-3">يحذف كل التقدم: العملات، الشخصيات، الأسلحة، التحسين، فتح المراحل. لا يمكن التراجع.</p>
          <button onClick={() => {
            if (window.confirm('هل أنت متأكد؟ سيتم حذف كل تقدم اللعبة نهائياً.')) {
              resetGame(); toast.success('تمت إعادة ضبط اللعبة');
            }
          }}
            className="w-full py-2.5 bg-destructive text-destructive-foreground rounded-xl font-bold hover:bg-destructive/90 transition-colors">
            إعادة ضبط كاملة
          </button>
        </div>
      </div>
    </ScreenShell>
  );
}
