/* «جديد» badges (2026-11-30, owner's rule): a badge shows for 2 days after the day something was added, then goes
   away by itself. Give an item `added: 'YYYY-MM-DD'` (Palestine date) and render the badge only when isFresh(added). */
const DAYS = 2;
export function isFresh(added, now = Date.now()) {
  if (!added) return false;
  const start = Date.parse(`${added}T00:00:00+02:00`);
  return Number.isFinite(start) && now >= start && now < start + DAYS * 864e5;
}
