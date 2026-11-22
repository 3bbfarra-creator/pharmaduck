import React from 'react';
import { ChevronLeft, FolderOpen, Book, Layers, FileText, ClipboardCheck, Presentation, FlaskConical, BookOpen } from 'lucide-react';

/* Compact browse rows (approved 2026-11-18, mockup «4–6»): semesters, subjects and categories are 72px rows
   with a 46px icon, the name, a count and «جديد», instead of 200px cards. Two columns on wide screens. */

// a different icon and colour per kind of category
const KINDS = [
  [/اختبار|امتحان|exam|quiz|كويز|فاينل|final|ميد|mid|أسئلة|اسئلة|بنك/i, ClipboardCheck, 'rgba(250,204,21,.14)', '#fde047'],
  [/ملخص|تلخيص|summary|summar|notes|نوت/i, FileText, 'rgba(52,211,153,.14)', '#34d399'],
  [/سلايد|محاضر|شرائح|slide|lecture|lec\b|بوربوينت|ppt/i, Presentation, 'rgba(96,165,250,.15)', '#93c5fd'],
  [/مختبر|عملي|lab|practical/i, FlaskConical, 'rgba(192,132,252,.15)', '#d8b4fe'],
  [/كتاب|مرجع|book|reference|مذكر/i, BookOpen, 'rgba(251,146,60,.15)', '#fdba74'],
];
export const kindOf = (name, Fallback = Layers) => {
  const n = String(name || '');
  const k = KINDS.find(([re]) => re.test(n));
  return k ? { Icon: k[1], bg: k[2], fg: k[3] } : { Icon: Fallback, bg: 'rgba(52,211,153,.12)', fg: '#6ee7b7' };
};
export const LEVEL_ICON = { semester: FolderOpen, subject: Book, category: Layers };

export const BrowseList = ({ children }) => (
  <div className="pd-rows">{children}</div>
);

const BrowseRow = ({ name, meta, newCount = 0, emoji, Icon = Layers, bg, fg, index = 0, onClick }) => {
  const text = String(name || '').trim();
  return (
    <button
      type="button"
      style={{ animationDelay: `${(0.5 + Math.min(index, 12) * 0.07).toFixed(2)}s` }}
      onClick={onClick}
      className="pd-row cd group w-full flex items-center gap-3 min-h-[72px] px-3.5 py-2.5 bg-card border border-border/50 rounded-2xl text-start transition-colors hover:border-primary/40 hover:bg-primary/[0.06] active:scale-[.99]"
    >
      <span
        aria-hidden="true"
        className="shrink-0 w-[46px] h-[46px] rounded-[14px] grid place-items-center transition-transform duration-200 group-hover:scale-105"
        style={{ background: bg || 'rgba(52,211,153,.12)', color: fg || '#6ee7b7' }}
      >
        {emoji ? <span className="text-2xl leading-none">{emoji}</span> : <Icon size={22} strokeWidth={2} />}
      </span>
      <span className="flex-1 min-w-0 flex flex-col gap-0.5">
        <span className="font-semibold text-[15px] leading-snug text-card-foreground group-hover:text-primary transition-colors line-clamp-2 break-words">{text}</span>
        <span className="flex items-center gap-2 text-[12.5px] text-muted-foreground">
          {meta}
          {newCount > 0 && <span className="pd-newchip">{newCount} جديد</span>}
        </span>
      </span>
      <ChevronLeft size={18} className="pd-chev shrink-0 text-muted-foreground/70" aria-hidden="true" />
    </button>
  );
};

export default BrowseRow;
