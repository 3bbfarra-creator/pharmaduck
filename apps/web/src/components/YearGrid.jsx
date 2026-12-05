import React from 'react';
import { m as motion } from 'framer-motion';   // m = motion without its features; LazyMotion in App.jsx loads them after the page shows
import { getCustomIcon } from '@/utils/iconMatcher';
import { useLocalStats } from '@/hooks/useLocalStats';

export const LOCAL_DESC_MAP = {
  'Year 1': 'متفائلة',
  'Year 2': 'بائسة',
  'Year 3': 'يائسة',
  'Year 4': 'كئيبة',
  'Year 5': 'مكبوتة',
  'Requirements': 'عامة'
};

const YEAR_ORDER = ['Year 1', 'Year 2', 'Year 3', 'Year 4', 'Year 5', 'Requirements'];

const YEAR_ICONS = {
  'Year 1': '🪺',
  'Year 2': '🥚',
  'Year 3': '🐣',
  'Year 4': '🦆',
  'Year 5': '🍗',
  'Requirements': '🥲'
};

const formatName = (name) => {
  if (!name) return '';
  return name.split(/(\(.*?\))/g).map((part, i) => {
    if (part.startsWith('(') && part.endsWith(')')) {
      return <span key={i} className="text-xs opacity-60 font-medium block mt-1 w-full text-center">{part}</span>;
    }
    return part;
  });
};

const checkMatch = (item) => {
  return item.hasMatch || item.isMatch || (item.matches && item.matches.length > 0) || item.matchCount > 0;
};

const YearGrid = ({ years, onSelect, selectedYear }) => {
  const { incrementBrowsingStats, incrementFoldersOpened } = useLocalStats();

  const sortedYears = [...years].sort((a, b) => {
    const aMatch = checkMatch(a) ? 1 : 0;
    const bMatch = checkMatch(b) ? 1 : 0;
    
    if (aMatch !== bMatch) {
      return bMatch - aMatch; // Items with matches come first
    }

    const indexA = YEAR_ORDER.indexOf(a.name);
    const indexB = YEAR_ORDER.indexOf(b.name);
    return (indexA !== -1 ? indexA : 99) - (indexB !== -1 ? indexB : 99);
  });

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-6 gap-4 md:gap-6">
      {sortedYears.map((year, index) => {
        const emoji = YEAR_ICONS[year.name] || getCustomIcon(year.name, '📁');
        const isSelected = selectedYear?.id === year.id;
        
        return (
          <motion.button
            key={year.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            onClick={() => {
              incrementBrowsingStats();
              incrementFoldersOpened();
              onSelect(year);
            }}
            className={`group flex flex-col items-center justify-center p-6 md:p-8 bg-card border rounded-2xl card-hover-effect card-hover-gradient text-center min-h-[220px] transition-all duration-300 ${
              isSelected 
                ? 'ring-2 ring-primary border-primary shadow-[0_0_20px_rgba(234,179,8,0.15)] scale-[1.02] bg-primary/5' 
                : 'border-border/50 hover:border-primary/50'
            }`}
          >
            <div className="card-content-relative flex flex-col items-center justify-center w-full h-full">
              <div className="mb-4 flex flex-col items-center justify-center">
                <span className={`text-6xl md:text-7xl transition-transform duration-300 drop-shadow-lg mb-3 ${isSelected ? 'scale-110' : 'group-hover:scale-110'}`}>
                  {emoji}
                </span>
                <span className={`text-sm font-bold transition-colors ${isSelected ? 'text-primary' : 'text-muted-foreground group-hover:text-primary/80'}`}>
                  {LOCAL_DESC_MAP[year.name] || ''}
                </span>
              </div>
              <h3 className={`text-lg md:text-xl font-bold transition-colors mt-2 whitespace-pre-wrap break-words text-center w-full leading-relaxed ${isSelected ? 'text-primary' : 'text-card-foreground group-hover:text-primary'}`}>
                {formatName(year.name)}
              </h3>
              <span className={`text-xs mt-4 px-4 py-1.5 rounded-full transition-colors ${isSelected ? 'bg-primary/20 text-primary font-bold' : 'bg-muted/50 text-muted-foreground'}`}>
                {year.semesters?.length || 0} فصول دراسية
              </span>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
};

export default YearGrid;