/* The picture or file a student sent, for the questions after the first (owner, 2026-12-23: five follow-ups of five were answered without
   it). Its text stays with the open page (DuckChatPage keeps it by the message's id); the router says whether a message is about it. */
// up to DOC_MAX characters of a file go with a question: all of it when it fits, else the pages closest to the question, in their order
export const DOC_MAX = 60000;
// io.left: pages whose pictures are still being read; the note keeps the duck from saying «مش بملفك» too soon
export function docOf(pages, q, io, words) {
  if (io && io.left) {
    const d = docOf(pages, q, null, words);
    return { ...d, doc: `(ملاحظة: الصور اللي جوّا الملف لسا عم تنقرا. إذا الجواب مش بالنص، احكي للطالب إنه ممكن يكون جوّا صورة، وإنه يسألك كمان شوي لما تخلص قراءة الصور.)\n\n${d.doc}` };
  }
  const all = pages.join('\n\n');
  if (all.length <= DOC_MAX) return { doc: all, cut: false };
  const qw = new Set(words(q));
  const score = pages.map((p, i) => {
    const pw = words(p);
    return [qw.size ? pw.filter((w) => qw.has(w)).length / Math.sqrt(pw.length + 1) : 0, i];
  });
  // nothing in the question to go by (a summary): the pages in order, as many as fit
  const order = score.some(([v]) => v > 0) ? score.sort((a, z) => z[0] - a[0]).map(([, i]) => i) : pages.map((_, i) => i);
  const keep = new Set();
  let len = 0;
  for (const i of order) {
    if (len + pages[i].length > DOC_MAX) continue;
    keep.add(i); len += pages[i].length + 2;
  }
  return { doc: pages.filter((_, i) => keep.has(i)).join('\n\n'), cut: true };
}
// the chat's last attachment; `gone` when the page was opened again since and its text is no longer here
export function attOf(msgs, kept) {
  const m = msgs.filter((x) => x.me && x.att).pop();
  return m ? { id: m.att.id, k: m.att.k, n: m.att.n, a: kept[m.att.id] || null, gone: !kept[m.att.id] } : null;
}
// its text, once read, and the words of a message that are in it: the router is told them
export const textOf = (a) => (!a ? '' : a.pages ? a.pages.join('\n') : a.text || '');
export function hitsOf(q, a, words) {
  const have = new Set(words(textOf(a)));
  return Array.from(new Set(words(q))).filter((w) => w.length > 3 && have.has(w)).slice(0, 8);
}
// st: the router's step. When it did not say (or could not read the message): a name of the message that is in the attachment, or
// right after an answer that used it
// a name the attachment does not have, and nothing else of it in the message: another subject («آلية عمل Metformin؟» after a file on another drug)
const other = (q, hits) => !hits.length && /[A-Za-z]{6,}/.test(q);
export const takes = (st, msgs, hits = [], q = '') => (st && typeof st.att === 'boolean' ? st.att : hits.some((w) => /^[a-z0-9-]{6,}$/.test(w)) || !!(msgs.length && msgs[msgs.length - 1].own && !other(q, hits)));
