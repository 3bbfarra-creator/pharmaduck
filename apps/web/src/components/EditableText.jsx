import React from 'react';

// Renders a site text. The name stays so the 40+ call sites don't change;
// to edit a text, change its defaultText in the code.
const EditableText = ({ contentKey: _contentKey, defaultText, as: Component = 'span', className = '', children, ...props }) => {
  const contentNode = typeof children === 'function' ? children(defaultText) : (children || defaultText);
  return <Component className={className} {...props}>{contentNode}</Component>;
};

export default EditableText;
