export type TextPart = { text: string; url?: string };

// http(s):// links and bare www. links
const LINK = /\b(?:https?:\/\/|www\.)[^\s<>"']+/gi;

// punctuation that ends a sentence is not part of the link; a ")" is only dropped when it has no "(" before it
function trimEnd(link: string): string {
  let end = link.length;
  while (end > 0) {
    const ch = link[end - 1];
    if (".,;:!?'\"]}".includes(ch)) {
      end--;
    } else if (ch === ")") {
      const body = link.slice(0, end);
      const opens = body.split("(").length - 1;
      const closes = body.split(")").length - 1;
      if (closes > opens) end--;
      else break;
    } else {
      break;
    }
  }
  return link.slice(0, end);
}

// Splits text into plain pieces and links, in order, so nothing is lost: joining every `text` gives the original string.
export function splitLinks(input: string): TextPart[] {
  const parts: TextPart[] = [];
  let last = 0;
  for (const m of input.matchAll(LINK)) {
    const start = m.index ?? 0;
    const link = trimEnd(m[0]);
    // "www." with nothing after it, or "http://" alone, is not a link
    if (!/^(?:https?:\/\/|www\.)[^\s.]/i.test(link)) continue;
    if (start > last) parts.push({ text: input.slice(last, start) });
    parts.push({ text: link, url: /^www\./i.test(link) ? `https://${link}` : link });
    last = start + link.length;
  }
  if (last < input.length) parts.push({ text: input.slice(last) });
  return parts.length ? parts : [{ text: input }];
}
