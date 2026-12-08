/**
 * Streaming guard for assistant replies.
 *
 * Weak models sometimes echo the hidden style note or system prompt at the end of a reply
 * (e.g. "TONE READ: playful and breezy…"). This filter sits between the model stream and the
 * visitor: it holds back a short tail so a marker split across chunks is still caught, and the
 * moment an instruction-like marker appears it drops everything from that point on.
 */

/** Text that must never reach a visitor. Matched case-insensitively. */
const LEAK_MARKERS: RegExp[] = [
  /tone\s*read/i,
  /style\s+(note|for\s+(your|this)\s+(next\s+)?reply)/i,
  /private\s+(style\s+)?note/i,
  /private\s+guidance/i,
  /how\s+to\s+answer\s+this\s+particular\s+message/i,
  /\bcues?\s*:/i,
  /verified\s+portfolio\s+data/i,
  /how\s+to\s+talk\s*[:(]/i,
  /who\s+you\s+are\s*:/i,
  /you\s+are\s+the\s+assistant\s+on\b/i,
  /examples\s*\(style\s+only/i,
  /strict\s+factuality/i,
];
// Deliberately NOT markers: words a genuine answer may use ("heuristic", "system prompt" in a
// polite refusal). Only phrases that come from our own hidden instructions.

/** Longest marker we need to see whole before releasing text. */
const HOLDBACK = 40;

/** Earliest index of any leak marker in `text`, or -1. */
export function findLeak(text: string): number {
  let first = -1;
  for (const re of LEAK_MARKERS) {
    const m = re.exec(text);
    if (m && (first === -1 || m.index < first)) first = m.index;
  }
  return first;
}

/** Trim decoration left dangling right before a cut (e.g. "though 😄 **"). */
function trimTail(text: string): string {
  return text.replace(/[\s*_`#>\-—–:|(\[]+$/u, "");
}

export class ReplyGuard {
  private buffer = "";
  private stopped = false;
  /** True once a leak was found and the rest of the reply was dropped. */
  leaked = false;

  /** Feed a chunk from the model; returns the text that is safe to show now. */
  push(chunk: string): string {
    if (this.stopped) return "";
    this.buffer += chunk;

    const leakAt = findLeak(this.buffer);
    if (leakAt !== -1) {
      this.stopped = true;
      this.leaked = true;
      const safe = trimTail(this.buffer.slice(0, leakAt));
      this.buffer = "";
      return safe;
    }

    if (this.buffer.length <= HOLDBACK) return "";
    const release = this.buffer.slice(0, this.buffer.length - HOLDBACK);
    this.buffer = this.buffer.slice(this.buffer.length - HOLDBACK);
    return release;
  }

  /** Call at the end of the stream; returns whatever is left and safe. */
  flush(): string {
    if (this.stopped) return "";
    const leakAt = findLeak(this.buffer);
    const rest = leakAt === -1 ? this.buffer : trimTail(this.buffer.slice(0, leakAt));
    if (leakAt !== -1) this.leaked = true;
    this.buffer = "";
    this.stopped = true;
    return rest;
  }
}

/** Convenience for whole strings (tests, non-streaming use). */
export function guardReply(text: string): string {
  const g = new ReplyGuard();
  return g.push(text) + g.flush();
}
