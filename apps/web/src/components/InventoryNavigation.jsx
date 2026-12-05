import React from 'react';
import { m as motion } from 'framer-motion';   // m = motion without its features; LazyMotion in App.jsx loads them after the page shows
import { TEXT_DATABASE } from '@/services/inventoryService';

const InventoryNavigation = ({ onSelectCategory }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="w-full max-w-2xl mx-auto mb-8 overflow-x-auto hide-scrollbar"
    >
      <div className="flex gap-3 pb-2 px-1">
        {Object.entries(TEXT_DATABASE).map(([key, data]) => (
          <button
            key={key}
            onClick={() => onSelectCategory(key)}
            className={`flex-shrink-0 px-5 py-2.5 rounded-xl font-bold text-sm transition-all hover:scale-105 active:scale-95 border shadow-sm ${data.border} ${data.bg} ${data.color}`}
          >
            {data.label}
          </button>
        ))}
      </div>
    </motion.div>
  );
};

export default InventoryNavigation;