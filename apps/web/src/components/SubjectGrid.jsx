import React from 'react';
import { countNew } from '@/lib/newFiles';
import { Book } from 'lucide-react';
import BrowseRow, { BrowseList } from './BrowseRow';
import { getCustomIcon } from '@/utils/iconMatcher';
import { useLocalStats } from '@/hooks/useLocalStats';

const checkMatch = (item) => {
  return item.hasMatch || item.isMatch || (item.matches && item.matches.length > 0) || item.matchCount > 0;
};

const SubjectGrid = ({ year, semester, onSelect, onBack }) => {
  const { incrementBrowsingStats, incrementFoldersOpened } = useLocalStats();

  const sortedSubjects = [...semester.subjects].sort((a, b) => {
    const aMatch = checkMatch(a) ? 1 : 0;
    const bMatch = checkMatch(b) ? 1 : 0;
    if (aMatch !== bMatch) {
      return bMatch - aMatch; // Items with matches come first
    }
    return 0;
  });

  // compact rows (2026-11-18); the page breadcrumb above already shows where we are
  const filesIn = (s) => (s.categories || []).reduce((a, c) => a + (c.files?.length || 0), 0);
  return (
    <BrowseList>
      {sortedSubjects.map((subject, index) => (
        <BrowseRow
          key={subject.id}
          index={index}
          name={subject.name}
          meta={`${subject.categories?.length || 0} أقسام · ${filesIn(subject)} ملف`}
          newCount={countNew(subject)}
          emoji={getCustomIcon(subject.name, null)}
          Icon={Book}
          onClick={() => {
            incrementBrowsingStats();
            incrementFoldersOpened();
            onSelect(subject);
          }}
        />
      ))}
    </BrowseList>
  );
};

export default SubjectGrid;