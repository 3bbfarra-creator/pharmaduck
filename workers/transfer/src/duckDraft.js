// The answer while it is being written (owner, 2026-12-24: «الجواب يطلع كلمة كلمة»). Only for questions nobody has to review first: a dose,
// a patient, hints, a drawing and the cards still come whole (duck.js `draftFor`). What is shown is a draft: the checked answer replaces it.
import { cutCheck } from './duckMind.js';
import { noTag, tidyText } from './duckTrust.js';

// A provider's reply read as it comes: Google's, OpenAI's and Workers AI's streams are all «data: {json}» lines. `piece(j)` its new words,
// `live(text so far)`. One cut before its end is an error, as a failed request is: half an answer is never taken for the whole
// out of tokens in the middle of a sentence: what is whole of it (a card's JSON is left to its reader)
export const wholeOf = (t) => { const s = String(t); if (/^\s*(?:```\w*\s*)?[[{]/.test(s)) return s; const k = Math.max(s.lastIndexOf('\n'), ...Array.from(s.matchAll(/[.؟?!](?=\s)/g), (m) => m.index + 1)); return k > 40 ? s.slice(0, k).trim() : s; };
export const ranOut = (j) => (j.candidates || j.choices || []).some((c) => /^(?:max_tokens|length)$/i.test(c.finishReason || c.finish_reason || ''));

export async function readStream(body, piece, live) {
  const rd = body.getReader(), dec = new TextDecoder();
  let buf = '', all = '', end = false, out = false;
  const line = (l) => {
    const m = l.match(/^data:\s*(.*)$/); if (!m || !m[1]) return;
    if (m[1] === '[DONE]') { end = true; return; }
    let j; try { j = JSON.parse(m[1]); } catch (e) { return; }
    if (j.error) { const e = new Error(`stream ${String(j.error.message || j.error).slice(0, 80)}`); e.status = +j.error.code || 502; throw e; }
    if ((j.candidates || j.choices || []).some((c) => c.finishReason || c.finish_reason)) end = true;
    if (ranOut(j)) out = true;
    const t = piece(j); if (t) { all += t; live(all); }
  };
  try {
    for (;;) {
      const { done, value } = await rd.read();
      buf += done ? dec.decode() + '\n' : dec.decode(value, { stream: true });
      const ls = buf.split(/\r?\n/); buf = ls.pop();
      ls.forEach(line);
      if (done) break;
    }
  } finally { rd.cancel().catch(() => {}); }
  if (!end) { const e = new Error('stream cut'); e.status = 502; throw e; }
  return out ? wholeOf(all) : all;
}
export const isStream = (r) => /event-stream/.test(r.headers.get('content-type') || '');

// what of an unfinished answer can be shown: no thinking, no tag, no check question, no half «[1» or «**»
export function shown(raw) {
  const t = raw.replace(/<think>[\s\S]*?(<\/think>|$)/g, '').trimStart();
  if (t.length < 16 || /^\W*(?:\[\s*)?سؤال\s*\]/.test(t)) return '';   // too short to know a tag from an answer; «[سؤال]»: the usual way starts over
  const a = noTag(tidyText(cutCheck(t).a)).replace(/\s*\[[^\]\n]*$/, '');
  const last = a.slice(a.lastIndexOf('\n') + 1);
  return (last.match(/\*\*/g) || []).length % 2 ? a.slice(0, a.lastIndexOf('**')) + a.slice(a.lastIndexOf('**') + 2) : a;
}

/* One draft for all the models asked: the first that writes has it, and when it fails the next one starts it over.
   `at`: when its last words came, so a model that is writing is not taken for a silent one (answer()'s hedge) · `first`: when the student saw the first words. */
export function draftOf(send, now = Date.now) {
  let who = '', said = '', sent = 0;
  const d = {
    at: 0, first: 0,
    of: (id) => (raw) => {
      if (who && who !== id) return;
      who = id; d.at = now();
      if (d.at - sent < 120) return;
      const t = shown(raw);
      if (!t || t === said) return;
      send(t.startsWith(said) ? { d: t.slice(said.length) } : { t }); said = t; sent = d.at; d.first = d.first || d.at;
    },
    drop: (id) => { if (who !== id) return; who = ''; d.at = 0; if (said) { said = ''; send({ t: '' }); } },
    end: () => { who = '-'; },
  };
  return d;
}

// the reply to a request with `live`: one JSON a line, { d } more words or { t } the draft anew, and last { s: status, r: what a plain reply holds }
export function streamed(ctx, headers, run, hb) {
  const { readable, writable } = new TransformStream(), w = writable.getWriter(), enc = new TextEncoder();
  const line = (o) => w.write(enc.encode(JSON.stringify(o) + '\n')).catch(() => {});   // the student may have closed the page
  // { hb } every 8 s to a page that asks for it: still at it, so a line that died is told from an answer that takes long (2027-01-01)
  const tick = hb ? setInterval(() => line({ hb: 1 }), 8000) : 0;
  ctx.waitUntil(run(line).catch(() => null).then((r) => { clearInterval(tick); return r; }).then((r) => line(r ? { s: r[0], r: r[1] } : { s: 503, r: { error: 'duck' } })).then(() => w.close()).catch(() => {}));
  return new Response(readable, { headers: { ...headers, 'Content-Type': 'application/x-ndjson', 'Cache-Control': 'no-store, no-transform' } });
}
