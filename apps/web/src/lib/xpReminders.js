/* «صفحة من برّا» reminders (2026-12-14): pd.remind(text, when) sets one for the student themselves. They stay on this
   device (lib/account.js SKIP_DEVICE) and show while the site is open, as a toast and, when the student allowed
   notifications, as one; the server's push goes to everyone at once, so it can't carry one student's reminder. */
const readJ = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch { return d; } };
const writeJ = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const str = (x, n) => String(x == null ? '' : x).slice(0, n);

export const REM_KEY = 'pd_xp_rem';
const REM_MAX = 5, REM_AHEAD = 7 * 864e5;
export const myReminders = (slug) => readJ(REM_KEY, []).filter((r) => r && r.slug === slug).map((r) => ({ id: r.id, text: r.text, at: r.at }));
export function addReminder(slug, title, text, at) {
  const now = Date.now(); at = Math.round(+at || 0);
  text = str(text, 140).trim();
  if (!text || !(at > now) || at - now > REM_AHEAD) return null;
  const list = readJ(REM_KEY, []).filter((r) => r && r.at > now - 864e5);
  if (list.filter((r) => r.slug === slug).length >= REM_MAX) return null;
  const r = { id: `${slug}-${now.toString(36)}`, slug, title: str(title, 80), text, at };
  list.push(r);
  return writeJ(REM_KEY, list) ? { id: r.id, text: r.text, at: r.at } : null;
}
export function dropReminder(slug, id) {
  const list = readJ(REM_KEY, []);
  writeJ(REM_KEY, list.filter((r) => !(r && r.slug === slug && (id == null || r.id === id))));
}
// called every half minute by App (useXpReminders): due ones show as a toast and, if allowed, a notification
export function dueReminders(now = Date.now()) {
  const list = readJ(REM_KEY, []);
  if (!Array.isArray(list) || !list.length) return [];
  const due = list.filter((r) => r && r.at <= now), rest = list.filter((r) => r && r.at > now);
  if (due.length) writeJ(REM_KEY, rest);
  return due.filter((r) => now - r.at < 864e5);
}
// App.jsx starts this once: due reminders show as a toast, and as a notification too when the student allowed them
export function watchReminders(show) {
  const tick = () => {
    const due = dueReminders();
    due.forEach((r) => {
      show(r);
      try {
        if (typeof Notification !== 'undefined' && Notification.permission === 'granted' && navigator.serviceWorker) {
          navigator.serviceWorker.ready.then((reg) => reg.showNotification(r.title || 'PharmaDuck', {
            body: r.text, icon: '/icons/icon-maskable-192.png', badge: '/icons/badge-96.png', dir: 'rtl', lang: 'ar',
            tag: r.id, data: { url: `/c/${r.slug}` },
          })).catch(() => {});
        }
      } catch { /* toast is enough */ }
    });
  };
  tick();
  const id = setInterval(tick, 30000);
  return () => clearInterval(id);
}
