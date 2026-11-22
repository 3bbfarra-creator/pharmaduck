import React, { useState, useEffect } from 'react';
import { useContent } from '@/hooks/useContent';
import ContentEditModal from './ContentEditModal';
import pb from '@/lib/pocketbaseClient';

const EditableText = ({ contentKey, defaultText, as: Component = 'span', className = '', children, ...props }) => {
  const { text } = useContent(contentKey, defaultText);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(window.__EDIT_MODE__ || false);
  const [isAdmin, setIsAdmin] = useState(pb.authStore.model?.role === 'admin');

  useEffect(() => {
    const handleEditMode = () => setIsEditMode(window.__EDIT_MODE__ || false);
    window.addEventListener('editModeChanged', handleEditMode);
    
    const unsub = pb.authStore.onChange(() => {
      setIsAdmin(pb.authStore.model?.role === 'admin');
    });

    return () => {
      window.removeEventListener('editModeChanged', handleEditMode);
      unsub();
    };
  }, []);

  const displayText = text || defaultText;
  const contentNode = typeof children === 'function' ? children(displayText) : (children || displayText);

  if (isAdmin && isEditMode) {
    return (
      <>
        <Component
          className={`relative outline-dashed outline-2 outline-primary/60 hover:outline-primary hover:bg-primary/10 cursor-pointer transition-all rounded-sm z-50 ${className}`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsModalOpen(true);
          }}
          title={`Edit content: ${contentKey}`}
          {...props}
        >
          {contentNode}
        </Component>
        <ContentEditModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          contentKey={contentKey}
          currentText={displayText}
        />
      </>
    );
  }

  return <Component className={className} {...props}>{contentNode}</Component>;
};

export default EditableText;