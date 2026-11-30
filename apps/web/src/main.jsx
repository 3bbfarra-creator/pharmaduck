import React from 'react';
import ReactDOM from 'react-dom/client';
import App from '@/App';
import '@/index.css';
import { initPower } from '@/lib/power.js';

// battery saver: game-only mode and low-power mode (src/lib/power.js), before any game can open
initPower();

// the test site (.github/workflows/staging.yml): a small tag so it is never mistaken for pharmaduck.com
if (import.meta.env.VITE_TEST_SITE) {
  const tag = document.createElement('div');
  tag.textContent = 'نسخة تجريبية';
  tag.setAttribute('aria-hidden', 'true');
  tag.style.cssText = 'position:fixed;top:env(safe-area-inset-top,0);left:50%;transform:translateX(-50%);z-index:2147483647;'
    + 'background:#e11d48;color:#fff;font:700 11px/1 system-ui,sans-serif;padding:4px 10px;border-radius:0 0 8px 8px;pointer-events:none;opacity:.9';
  document.addEventListener('DOMContentLoaded', () => document.body.appendChild(tag));
  if (document.body) document.body.appendChild(tag);
}

// Disable text copying and right-click context menu across the entire site
// (all pages, including the Mega Duck game) per request.
const blockCopy = (e) => e.preventDefault();
document.addEventListener('copy', blockCopy);
document.addEventListener('cut', blockCopy);
document.addEventListener('contextmenu', blockCopy);

ReactDOM.createRoot(document.getElementById('root')).render(
	<App />
);