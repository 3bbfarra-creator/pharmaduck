/* One-time codes shared by everybody (2026-11-27), for «أن تكون صيدلياً».
   A code the game does not know is asked about at the Cloudflare Worker (workers/transfer, route /code/redeem, table
   secret_codes). The first device that sends it gets the prize; after that the worker answers "used" to everybody.
   The code words stay on the server, so they are not in the site's JavaScript. */
import { deviceId } from '@/lib/leaderboard.js';

const URL_BASE = (import.meta.env.VITE_TRANSFER_URL || '').trim().replace(/\/+$/, '');

// → { clicks } on success, or { error: 'none' | 'used' | 'mine' | 'net' }
export async function redeemSharedCode(code) {
  if (!URL_BASE) return { error: 'net' };
  let name = '';
  try { name = localStorage.getItem('pdx_name') || ''; } catch { /* storage blocked */ }
  try {
    const r = await fetch(`${URL_BASE}/code/redeem`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, id: deviceId(), name }),
    });
    const out = await r.json().catch(() => ({}));
    if (r.ok && Number(out.clicks) > 0) return { clicks: Number(out.clicks) };
    if (out.error === 'none' || out.error === 'used' || out.error === 'mine') return { error: out.error };
    return { error: 'net' };
  } catch { return { error: 'net' }; }
}
