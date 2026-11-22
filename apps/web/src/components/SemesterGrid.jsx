import React from 'react';
import { countNew } from '@/lib/newFiles';
import { FolderOpen } from 'lucide-react';
import BrowseRow, { BrowseList } from './BrowseRow';
import { getCustomIcon } from '@/utils/iconMatcher';
import { useLocalStats } from '@/hooks/useLocalStats';

const checkMatch = (item) => {
  return item.hasMatch || item.isMatch || (item.matches && item.matches.length > 0) || item.matchCount > 0;
};

const SemesterGrid = ({ year, onSelect, onBack }) => {
  const { incrementBrowsingStats, incrementFoldersOpened } = useLocalStats();

  const sortedSemesters = [...year.semesters].sort((a, b) => {
    const aMatch = checkMatch(a) ? 1 : 0;
    const bMatch = checkMatch(b) ? 1 : 0;
    if (aMatch !== bMatch) {
      return bMatch - aMatch; // Items with matches come first
    }
    return 0;
  });

  // compact rows (2026-11-18); the page breadcrumb above already shows where we are
  return (
    <BrowseList>
      {sortedSemesters.map((semester, index) => (
        <BrowseRow
          key={semester.id}
          index={index}
          name={semester.name}
          meta={`${semester.subjects?.length || 0} مواد`}
          newCount={countNew(semester)}
          emoji={getCustomIcon(semester.name, null)}
          Icon={FolderOpen}
          onClick={() => {
            incrementBrowsingStats();
            incrementFoldersOpened();
            onSelect(semester);
          }}
        />
      ))}
    </BrowseList>
  );
};

export default SemesterGrid;