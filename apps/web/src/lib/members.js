/* «أعضاء الموقع» (owner, 2026-12-13): the members page /members (pages/MembersPage.jsx).
   A device without an account sends the name the student typed (pdx_name) once per browser session and whenever it
   changes, so it shows under «باقي الأعضاء». A signed-in device sends an empty name, which removes its guest row:
   it is listed with its account instead. Server: workers/transfer/src/members.js (/mem/hi, /mem/list). */
import { deviceId } from '@/lib/leaderboard.js';

const URL_BASE = (import.meta.env.VITE_TRANSFER_URL || '').trim().replace(/\/+$/, '');
export const membersReady = !!URL_BASE;

const signedIn = () => { try { return !!(JSON.parse(localStorage.getItem('pd_auth_session') || 'null') || {}).token; } catch { return false; } };
const typedName = () => { try { return (localStorage.getItem('pdx_name') || '').trim(); } catch { return ''; } };

let last = null;
export function sendMemberName() {
  if (!URL_BASE || typeof navigator === 'undefined' || !navigator.onLine) return;
  const name = signedIn() ? '' : typedName();
  if (name === last) return;
  let sent = '';
  try { sent = sessionStorage.getItem('pd_mem_sent'); } catch { /* blocked */ }
  if (sent === name + '|') { last = name; return; }   // already sent this session
  const id = deviceId();
  if (!id) return;
  last = name;
  fetch(`${URL_BASE}/mem/hi`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, name }), keepalive: true })
    .then((r) => { if (r.ok) { try { sessionStorage.setItem('pd_mem_sent', name + '|'); } catch { /* blocked */ } } else last = null; })
    .catch(() => { last = null; });
}

export function startMembersSync() {
  if (!URL_BASE || typeof window === 'undefined' || window.__pdMem) return;
  window.__pdMem = true;
  setTimeout(sendMemberName, 3500);
  window.addEventListener('pd:name', () => setTimeout(sendMemberName, 300));      // a new name in the menu
  window.addEventListener('pd:lb-name', () => setTimeout(sendMemberName, 300));   // signed in or out
}

export async function fetchMembers() {
  if (!URL_BASE) throw new Error('off');
  const r = await fetch(`${URL_BASE}/mem/list`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  if (!r.ok) throw new Error('mem ' + r.status);
  return r.json();
}
