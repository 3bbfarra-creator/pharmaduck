import React from 'react';
import { ShoppingBag } from 'lucide-react';
import { PRICES, CONSUMABLES, RARITY_ORDER, RARITY_INFO, CAPSULE_BOON_RATES } from '../data/gameData.js';
import { ScreenShell, PrimaryButton, RarityBadge } from './shared.jsx';
import { toast } from 'sonner';

export default function ShopScreen({ save, buyCapsule, buyConsumable, onBack }) {
  return (
    <ScreenShell title="المتجر" icon={<ShoppingBag size={24} />} onBack={onBack} coins={save.coins}>
      {/* Capsules */}
      <h3 className="font-bold text-foreground mb-2">💊 كبسولات الدواء</h3>
      <p className="text-xs text-muted-foreground mb-3">كل كبسولة تمنح تحسيناً عشوائياً حسب ندرتها. التحسين النادر يعطي مكافآت أقوى. تُفتح الكبسولات من صفحة المعدات فقط.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 mb-8">
        {RARITY_ORDER.map(rarity => {
          const info = RARITY_INFO[rarity];
          const price = PRICES.capsules[rarity];
          const owned = save.capsules.filter(c => c.rarity === rarity).length;
          return (
            <div key={rarity} className="rounded-2xl p-4 relative overflow-hidden"
              style={{ border: `2px solid ${info.color}`, background: `${info.color}14` }}>
              <div className="absolute inset-0 pointer-events-none" style={{ boxShadow: `inset 0 0 20px ${info.glow}` }} />
              <div className="relative">
                <div className="flex items-center justify-between mb-2">
                  <RarityBadge rarity={rarity} />
                  <span className="text-xs text-muted-foreground">لديك: {owned}</span>
                </div>
                <div className="text-3xl mb-2">🔮</div>
                <div className="text-xs text-muted-foreground mb-3 leading-tight">
                  فرص التحسين: {Object.entries(CAPSULE_BOON_RATES[rarity]).filter(([,v]) => v > 0).map(([k,v]) => `${RARITY_INFO[k].label} ${Math.round(v*100)}%`).join(' • ')}
                </div>
                <div className="flex gap-2">
                  <PrimaryButton onClick={() => { const r = buyCapsule(rarity, price); toast[r.ok ? 'success' : 'error'](r.msg); }}>
                    شراء ({price} 🪙)
                  </PrimaryButton>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Consumables */}
      <h3 className="font-bold text-foreground mb-2">🧪 المستهلكات</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {CONSUMABLES.map(c => (
          <div key={c.id} className="bg-card/80 border border-border rounded-2xl p-4 flex items-center gap-3">
            <span className="text-3xl">{c.icon}</span>
            <div className="flex-1">
              <div className="font-bold text-sm text-foreground">{c.name} <span className="text-xs text-muted-foreground">(لديك: {save.consumables[c.id] || 0})</span></div>
              <div className="text-xs text-muted-foreground">{c.desc}</div>
            </div>
            <button onClick={() => { const r = buyConsumable(c.id, c.price); toast[r.ok ? 'success' : 'error'](r.msg); }}
              className="px-3 py-2 bg-primary text-primary-foreground rounded-xl font-bold text-sm hover:bg-primary/90 transition-colors whitespace-nowrap">
              {c.price} 🪙
            </button>
          </div>
        ))}
      </div>
    </ScreenShell>
  );
}
