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
// st: the router's step. When it could not read the message, right after an answer that used the attachment it is still about it
export const takes = (st, msgs) => (st ? st.att === true : !!(msgs.length && msgs[msgs.length - 1].own));
