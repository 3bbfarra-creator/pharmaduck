import React from 'react';
import { useTw, twText, editProps } from '@/lib/tweaks';

// Renders a site text. The name stays so the 40+ call sites don't change. (2026-12-13) «وضع التعديل»: a developer can
// rewrite it from the site (txt:<contentKey>, lib/tweaks.js); in «وضع التعديل» a tap opens its editor.
const EditableText = ({ contentKey, defaultText, as: Component = 'span', className = '', children, ...props }) => {
  const { tw, editing } = useTw();
  const text = contentKey ? twText(tw, contentKey, defaultText) : defaultText;
  const contentNode = typeof children === 'function' ? children(text) : (children || text);
  const ed = contentKey && typeof defaultText === 'string' ? editProps(editing, { kind: 'text', target: 'txt:' + contentKey, label: String(defaultText).slice(0, 40), orig: { title: defaultText } }) : {};
  return <Component className={className} {...props} {...ed}>{contentNode}</Component>;
};

export default EditableText;
