import React from 'react';
import ReactDOM from 'react-dom/client';
import App from '@/App';
import '@/index.css';
import { initPower } from '@/lib/power.js';

// battery saver: game-only mode and low-power mode (src/lib/power.js), before any game can open
initPower();

// Disable text copying and right-click context menu across the entire site
// (all pages, including the Mega Duck game) per request.
const blockCopy = (e) => e.preventDefault();
document.addEventListener('copy', blockCopy);
document.addEventListener('cut', blockCopy);
document.addEventListener('contextmenu', blockCopy);

ReactDOM.createRoot(document.getElementById('root')).render(
	<App />
);