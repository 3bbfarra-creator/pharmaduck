import React from 'react';
import { countNew } from '@/lib/newFiles';
import BrowseRow, { BrowseList, kindOf } from './BrowseRow';
import { getCustomIcon } from '@/utils/iconMatcher';
import { useLocalStats } from '@/hooks/useLocalStats';

const checkMatch = (item) => {
  return item.hasMatch || item.isMatch || (item.matches && item.matches.length > 0) || item.matchCount > 0;
};

const CategoryGrid = ({ year, semester, subject, onSelect, onBack }) => {
  const { incrementBrowsingStats, incrementFoldersOpened } = useLocalStats();

  const sortedCategories = [...subject.categories].sort((a, b) => {
    const aMatch = checkMatch(a) ? 1 : 0;
    const bMatch = checkMatch(b) ? 1 : 0;
    if (aMatch !== bMatch) {
      return bMatch - aMatch; // Items with matches come first
    }
    return 0;
  });

  // compact rows with a different icon per kind of section (2026-11-18); the page breadcrumb above shows where we are
  return (
    <BrowseList>
      {sortedCategories.map((category, index) => {
        const k = kindOf(category.name);
        return (
          <BrowseRow
            key={category.id}
            index={index}
            name={category.name}
            meta={`${category.files?.length || 0} ملفات`}
            newCount={countNew(category)}
            emoji={getCustomIcon(category.name, null)}
            Icon={k.Icon}
            bg={k.bg}
            fg={k.fg}
            onClick={() => {
              incrementBrowsingStats();
              incrementFoldersOpened();
              onSelect(category);
            }}
          />
        );
      })}
    </BrowseList>
  );
};

export default CategoryGrid;