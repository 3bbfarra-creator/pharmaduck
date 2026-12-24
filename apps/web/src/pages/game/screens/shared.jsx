import React from 'react';
import { Coins, ArrowRight, Lock } from 'lucide-react';
import { RARITY_INFO } from '../data/gameData.js';

export function CoinDisplay({ coins }) {
  return (
    <div data-md-coins className="flex items-center gap-1.5 bg-card/80 backdrop-blur border border-primary/30 rounded-full px-3 py-1.5 text-sm font-bold text-primary">
      <Coins size={16} />
      <span>{(coins || 0).toLocaleString()}</span>
    </div>
  );
}

export function ScreenShell({ title, icon, children, onBack, coins }) {
  return (
    <div className="min-h-[100dvh] pt-[calc(14px+env(safe-area-inset-top))] sm:pt-20 pb-10 sm:pb-12 px-4 max-w-5xl mx-auto" dir="rtl">
      <div className="flex items-center justify-between mb-4 sm:mb-6 gap-2 sm:gap-3">
        <button onClick={onBack} className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 bg-card/80 border border-border rounded-xl text-foreground hover:bg-primary/10 transition-colors font-bold text-sm">
          <ArrowRight size={18} /> رجوع
        </button>
        <h1 className="text-xl sm:text-2xl md:text-3xl font-black gold-gradient-text flex items-center gap-1.5 sm:gap-2 min-w-0 [&>svg]:w-5 [&>svg]:h-5 sm:[&>svg]:w-6 sm:[&>svg]:h-6">
          {icon} {title}
        </h1>
        <CoinDisplay coins={coins} />
      </div>
      {children}
    </div>
  );
}

export function RarityBadge({ rarity }) {
  const info = RARITY_INFO[rarity];
  if (!info) return null;
  return (
    <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ color: info.color, border: `1px solid ${info.color}`, background: `${info.color}22` }}>
      {info.label}
    </span>
  );
}

export function LockedCard({ label = 'مقفل — قريباً' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border bg-card/30 p-6 opacity-60 min-h-[180px]">
      <Lock className="text-muted-foreground" size={28} />
      <span className="text-sm text-muted-foreground font-bold text-center">{label}</span>
    </div>
  );
}

export function PrimaryButton({ children, onClick, disabled, className = '' }) {
  return (
    <button onClick={onClick} disabled={disabled}
      className={`w-full py-2.5 bg-primary text-primary-foreground rounded-xl font-bold hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${className}`}>
      {children}
    </button>
  );
}
