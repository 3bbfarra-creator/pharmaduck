import React from 'react';
import { m as motion } from 'framer-motion';   // m = motion without its features; LazyMotion in App.jsx loads them after the page shows
import { TEXT_DATABASE } from '@/services/inventoryService';

const DraggableInventoryNavigation = ({ onSelectCategory }) => {
  return (
    <div className="w-full mb-6" dir="rtl">
      <div className="flex flex-wrap gap-2 sm:gap-3 justify-center">
        {Object.entries(TEXT_DATABASE).map(([key, data]) => (
          <motion.button
            key={key}
            onClick={() => onSelectCategory(key)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`px-3 py-2 sm:px-5 sm:py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-colors border shadow-sm ${data.border} ${data.bg} ${data.color}`}
          >
            {data.label}
          </motion.button>
        ))}
      </div>
    </div>
  );
};

export default DraggableInventoryNavigation;