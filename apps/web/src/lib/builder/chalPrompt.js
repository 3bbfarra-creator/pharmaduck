// eslint-disable-next-line import/no-unresolved -- a Vite «?raw» import: the .md file as text
import PROMPT from './chalPrompt.md?raw';

/* «برومبت التحدي» (owner, 2026-12-14: «ليه ما تستبدل قالب التحدي الجاهز، وتسوي برومبت كامل لكيف ينبني التحدي بكل
   التفاصيل وخد التحديات الموجودة كمرجع»): the whole recipe of a challenge — chapters and sections in the shared notes
   format, the writing rules of the site's challenges, scenes (every site scene with its tabs, and the four templates),
   the three stages, past exams checked against the slides, and the file the upload page reads (pd-challenge block, read
   by chalImport.js). A developer gives it to an AI with the slides and uploads what comes back at /dev/upload/challenge.
   Keep it in step with chalImport.js, and add every new scene of public/challenge/scenes to its table. */
export const CHAL_PROMPT = PROMPT;

export function downloadChalPrompt() {
  const b = new Blob([PROMPT], { type: 'text/markdown;charset=utf-8' }), u = URL.createObjectURL(b), a = document.createElement('a');
  a.href = u; a.download = 'pharmaduck-challenge-prompt.md'; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 2000);
}

export async function copyChalPrompt() {
  try { await navigator.clipboard.writeText(PROMPT); return true; } catch { /* no clipboard: fall back */ }
  try {
    const t = document.createElement('textarea'); t.value = PROMPT; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok;
  } catch { return false; }
}
