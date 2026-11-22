import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { HelpCircle } from 'lucide-react';
import TutorialModal from './TutorialModal.jsx';
import { useChickState } from '@/hooks/useChickState.js';
import { inventoryService } from '@/services/inventoryService';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const TutorialButton = ({ tutorialCards, tooltipText = "Tutorial", className = "" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const state = useChickState();
  const trackAction = state && typeof state[2] === 'function' ? state[2] : null;
  const [mounted, setMounted] = useState(false);

  // Ensure document is available before rendering portal
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleOpen = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOpen(true);
    inventoryService.trackAction('tutorial_clicks', 1);
  };

  return (
    <>
      <TooltipProvider delayDuration={300}>
        <Tooltip>
          <TooltipTrigger asChild>
            <button 
              type="button"
              onClick={handleOpen}
              className={`p-2 text-muted-foreground hover:text-primary transition-colors flex items-center justify-center rounded-full hover:bg-accent/20 active:scale-95 ${className}`}
              aria-label="Open tutorial"
            >
              <HelpCircle size={20} />
            </button>
          </TooltipTrigger>
          {tooltipText && (
            <TooltipContent side="bottom">
              <p>{tooltipText}</p>
            </TooltipContent>
          )}
        </Tooltip>
      </TooltipProvider>

      {mounted && typeof document !== 'undefined' && createPortal(
        <TutorialModal 
          isOpen={isOpen} 
          onClose={() => setIsOpen(false)} 
          cards={tutorialCards} 
        />,
        document.body
      )}
    </>
  );
};

export default TutorialButton;