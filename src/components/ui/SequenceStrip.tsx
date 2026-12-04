/**
 * A ticker of DNA codons with their amino-acid letters above them.
 * Every letter of the message is a real one-letter amino-acid code, so the
 * strip genuinely encodes it: start codon (ATG) → message → stop codon (TAA).
 */

/** One codon per amino acid (standard genetic code). */
const CODON: Record<string, string> = {
  A: "GCT", C: "TGT", D: "GAT", E: "GAA", F: "TTT", G: "GGT", H: "CAT", I: "ATT", K: "AAA", L: "CTG",
  M: "ATG", N: "AAT", P: "CCT", Q: "CAA", R: "CGT", S: "TCT", T: "ACT", V: "GTT", W: "TGG", Y: "TAT",
};

const BASE_COLOR: Record<string, string> = {
  A: "text-cyan",
  T: "text-emerald",
  G: "text-fg/80",
  C: "text-muted",
};

interface Codon {
  bases: string;
  aa: string;
  kind: "start" | "message" | "stop" | "spacer";
}

function encode(messages: string[]): Codon[] {
  const out: Codon[] = [];
  for (const msg of messages) {
    out.push({ bases: "ATG", aa: "M", kind: "start" });
    for (const ch of msg.toUpperCase()) {
      if (CODON[ch]) out.push({ bases: CODON[ch], aa: ch, kind: "message" });
    }
    out.push({ bases: "TAA", aa: "■", kind: "stop" });
    out.push({ bases: "···", aa: "", kind: "spacer" });
  }
  return out;
}

interface SequenceStripProps {
  /** Words made only of amino-acid letters (no B, J, O, U, X, Z). */
  messages: string[];
  caption?: string;
  className?: string;
}

export function SequenceStrip({ messages, caption, className = "" }: SequenceStripProps) {
  const codons = encode(messages);
  const row = (copy: number) =>
    codons.map((c, i) => (
      <span key={`${copy}-${i}`} className="flex flex-col items-center gap-1 px-2">
        <span
          className={`h-3 text-[10px] font-semibold ${
            c.kind === "message" ? "text-cyan" : c.kind === "start" || c.kind === "stop" ? "text-emerald" : ""
          }`}
        >
          {c.aa}
        </span>
        <span className="flex text-xs tracking-[0.12em]">
          {c.bases.split("").map((b, j) => (
            <span key={j} className={BASE_COLOR[b] ?? "text-subtle"}>
              {b}
            </span>
          ))}
        </span>
      </span>
    ));

  return (
    <div className={`relative border-y border-line bg-card ${className}`}>
      <span className="sr-only">{`${caption ?? ""} ${messages.join(", ")}`}</span>
      <div aria-hidden className="mask-fade-x overflow-hidden py-3 font-mono">
        <div className="flex w-max animate-seq hover:[animation-play-state:paused]">
          {row(0)}
          {row(1)}
        </div>
      </div>
      {caption && (
        <p
          aria-hidden
          className="pointer-events-none absolute right-4 top-0 -translate-y-1/2 rounded-full border border-line bg-bg px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-subtle"
        >
          {caption}
        </p>
      )}
    </div>
  );
}
