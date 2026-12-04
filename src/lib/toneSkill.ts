/**
 * Tone skill for the portfolio assistant.
 *
 * Reads the visitor's message (plus a little conversation momentum) and turns it
 * into a per-turn style directive, so the model matches the speaker: banter gets
 * banter, a real question gets a sharp answer, a pasted job description gets a
 * structured fit check. Pure functions, no network: cheap, testable, predictable.
 *
 * The read is a hint, not a verdict — the directive tells the model to trust the
 * actual message if the heuristics got it wrong.
 */

export type Tone =
  | "playful" // jokes, teasing, absurd questions, "lol", "can he fight a bear"
  | "playful-curious" // banter wrapped around a real question
  | "greeting" // "hi", "yo", "salam"
  | "grateful" // "thanks", "appreciate it"
  | "frustrated" // "that's wrong", "useless", "???"
  | "job-description" // a pasted role / requirements list
  | "professional" // formal, recruiter-style
  | "curious"; // neutral, straightforward question

export interface ToneRead {
  tone: Tone;
  /** 0–1: how loud the message is (caps, !!, emoji). Used to match energy. */
  energy: number;
  /** Visitor used emoji, so one back is allowed. */
  usesEmoji: boolean;
  /** Script of the message, so the reply can mirror the language. */
  script: "latin" | "bengali" | "arabic" | "devanagari" | "other";
  /** Which cues fired — for debugging and tests. */
  signals: string[];
}

export interface TurnStyle {
  read: ToneRead;
  /** Sampling temperature that suits this tone. */
  temperature: number;
  /** Instruction appended to the system prompt for this reply only. */
  directive: string;
}

interface Turn {
  role: "user" | "assistant";
  content: string;
}

/* ───────────── Cue lists ───────────── */

const LAUGH = /\b(l+o+l+|lmao+|lmfao|rofl|ha(ha)+|he(he)+|hihi|xd+|kek|haha\w*|😂|🤣|😆|😹|💀)/iu;
const SLANG = /\b(bro|bruh|dude|boi|fam|yo+|ngl|tbh|fr|lowkey|highkey|sus|bestie|homie|dawg|mate)\b/i;
const TEASE =
  /\b(boyfriend|girlfriend|single|married|crush|date|dating|rizz|handsome|cute|fight|bear|zombie|superpower|roast|rate him|smash|marry|pizza|cook|dance|sing|joke|funny|meme|vibe|aura|sigma|alpha|chad|gym|beard)\b/i;
const ABSURD = /\b(can|could|would|will) (he|asif) (beat|fight|survive|win|eat|outrun|lift|carry|date|marry|rap|dance)\b/i;
const JOKE_REQUEST = /\b(tell (me )?a joke|make me laugh|say something funny|roast (him|asif|me))\b/i;
const RATE_HIM = /\b(rate (his|him|asif)\b|out of 10\b|on a scale of)|\/10\b/i;
const PRAISE = /\b(amazing|awesome|cool|nice|great|love (it|this|that)|fire|impressive|wow|goated|clean|slick)\b/i;
const GREETING_ONLY =
  /^(hi+|hey+|hello+|hiya|yo+|sup|wassup|what'?s up|hola|salam|salaam|assalamu ?alaikum|as-?salamu ?alaykum|good (morning|afternoon|evening)|namaste|nomoshkar|selamat (pagi|petang|malam))[\s!.?,👋🙂😊]*$/iu;
const THANKS = /\b(thanks|thank you|thx|ty|tysm|appreciate( it)?|cheers|jazakallah|terima kasih|dhonnobad|shukriya)\b/i;
const FRUSTRATION =
  /\b(wrong|incorrect|useless|not helpful|doesn'?t make sense|you (didn'?t|did not) answer|that'?s not what i asked|annoying|wtf|bs|nonsense|hallucinat\w*|made (that|it) up)\b/i;
const FORMAL =
  /\b(could you|would you|kindly|please|regarding|i would like|we are|our (team|company|lab)|position|candidate|candidacy|internship opportunity|interview|availability|hiring|recruit\w*|dear)\b/i;
// Wh-words count anywhere; auxiliaries ("is", "can") only when they open a sentence,
// so "this bot is amazing" isn't mistaken for a question.
const QUESTION_WORD =
  /\b(what|how|why|which|when|where|who|tell me|explain|describe|walk me through)\b|(^|[.!?]\s+)(does|do|did|is|are|was|can|could|would|will|has|have|should)\b/i;
const TECH =
  /\b(stack|python|pytorch|scikit|shap|ensemble|model|uncertainty|triage|paper|research|abstract|dataset|accuracy|auroc|api|claude|github|worker|esp32|lora|raspberry|sql|mysql|supabase|react|node|typescript|cgpa|gpa|project|experience|skills?|internship|availability|resume|cv)\b/i;
const JD_HEADINGS =
  /\b(responsibilities|requirements|qualifications|what you'?ll do|what we'?re looking for|about the role|job description|you will|nice to have|preferred|must have|benefits|we offer|years of experience|degree in)\b/gi;
const EMOJI = /\p{Extended_Pictographic}/u;

/* ───────────── Analysis ───────────── */

function scriptOf(text: string): ToneRead["script"] {
  if (/[ঀ-৿]/.test(text)) return "bengali";
  if (/[؀-ۿ]/.test(text)) return "arabic";
  if (/[ऀ-ॿ]/.test(text)) return "devanagari";
  if (/[a-z]/i.test(text)) return "latin";
  return "other";
}

function energyOf(text: string): number {
  const letters = text.replace(/[^a-z]/gi, "");
  const caps = letters.length >= 6 ? (letters.replace(/[^A-Z]/g, "").length / letters.length) : 0;
  const bangs = (text.match(/!/g) ?? []).length;
  const emoji = (text.match(/\p{Extended_Pictographic}/gu) ?? []).length;
  const stretched = /(\w)\1{3,}/.test(text) ? 1 : 0; // "sooooo", "heyyyy"
  const raw = caps * 1.2 + Math.min(bangs, 4) * 0.12 + Math.min(emoji, 4) * 0.12 + stretched * 0.2;
  return Math.max(0, Math.min(1, Number(raw.toFixed(2))));
}

/** Tone of one message on its own. */
function readMessage(message: string): ToneRead {
  const text = message.trim();
  const signals: string[] = [];
  const hit = (name: string, re: RegExp) => {
    re.lastIndex = 0;
    const ok = re.test(text);
    if (ok) signals.push(name);
    return ok;
  };

  const usesEmoji = EMOJI.test(text);
  const script = scriptOf(text);
  const energy = energyOf(text);

  // A pasted job description: long and full of section headings.
  const jdHeadings = (text.match(JD_HEADINGS) ?? []).length;
  const bulletLines = (text.match(/^\s*([-*•]|\d+[.)])\s+/gm) ?? []).length;
  if ((text.length > 350 && jdHeadings >= 2) || (text.length > 600 && (jdHeadings >= 1 || bulletLines >= 4))) {
    signals.push(`jd-headings:${jdHeadings}`, `bullets:${bulletLines}`);
    return { tone: "job-description", energy, usesEmoji, script, signals };
  }

  if (hit("greeting-only", GREETING_ONLY)) return { tone: "greeting", energy, usesEmoji, script, signals };

  const laugh = hit("laugh", LAUGH);
  const slang = hit("slang", SLANG);
  const tease = hit("tease", TEASE);
  const absurd = hit("absurd", ABSURD);
  const jokeAsk = hit("joke-request", JOKE_REQUEST);
  const rateHim = hit("rate-him", RATE_HIM);
  const thanks = hit("thanks", THANKS);
  const praise = hit("praise", PRAISE);
  const frustrated = hit("frustration", FRUSTRATION) || /\?{3,}/.test(text);
  if (/\?{3,}/.test(text)) signals.push("???");
  const formal = hit("formal", FORMAL);
  const question = hit("question", QUESTION_WORD) || text.includes("?");
  const tech = hit("tech", TECH);

  const playScore =
    (laugh ? 2 : 0) +
    (slang ? 1 : 0) +
    (tease ? 1.5 : 0) +
    (absurd ? 2.5 : 0) +
    (jokeAsk ? 3 : 0) +
    (rateHim ? 2 : 0) +
    (usesEmoji ? 0.5 : 0) +
    energy;
  // Pure bits (fight a bear, rate his beard, tell a joke) want a joke back, not facts.
  const pureBit = absurd || jokeAsk || rateHim || tease;

  if (frustrated && !laugh) return { tone: "frustrated", energy, usesEmoji, script, signals };
  if ((thanks || (praise && !question && !laugh && !slang)) && text.length < 120 && !tech) {
    return { tone: "grateful", energy, usesEmoji, script, signals };
  }

  if (playScore >= 2 || slang || laugh) {
    // Banter around a real question ("yo what does he do", "lol what's his stack") gets facts, delivered lightly.
    const tone: Tone = question && !pureBit ? "playful-curious" : "playful";
    return { tone, energy, usesEmoji, script, signals };
  }

  if (formal && !slang) return { tone: "professional", energy, usesEmoji, script, signals };
  if (usesEmoji) return { tone: question ? "playful-curious" : "playful", energy, usesEmoji, script, signals };
  return { tone: "curious", energy, usesEmoji, script, signals };
}

/**
 * Tone of the current turn, smoothed by the previous user message: a short,
 * ambiguous follow-up ("ok and?", "fr?") keeps the mood the visitor set.
 */
export function analyzeTone(message: string, history: Turn[] = []): ToneRead {
  const read = readMessage(message);
  const lastUser = [...history].reverse().find((t) => t.role === "user");
  if (!lastUser) return read;

  const prev = readMessage(lastUser.content);
  const shortFollowUp = message.trim().length <= 40 && read.tone === "curious" && read.signals.length <= 1;
  if (shortFollowUp && (prev.tone === "playful" || prev.tone === "playful-curious")) {
    return { ...read, tone: "playful-curious", signals: [...read.signals, `momentum:${prev.tone}`] };
  }
  return read;
}

/* ───────────── Directive ───────────── */

const STYLE: Record<Tone, { temperature: number; lines: string[] }> = {
  playful: {
    temperature: 0.95,
    lines: [
      "They're joking or bantering. Be funny, relaxed and quick: 1–3 short sentences, like a witty friend texting back.",
      "Play along with the bit. Tease lightly, never mean. No bullets, no bold, no headings.",
      "Don't pivot to his CGPA, stack or résumé unless they ask. A tiny, true wink at his work is fine only if it lands naturally.",
      "If they ask for something unknowable (can he fight a bear, is he single), joke about it without inventing facts about him.",
    ],
  },
  "playful-curious": {
    temperature: 0.8,
    lines: [
      "They're casual but want a real answer. Give the facts in a relaxed, conversational voice with a light touch of humour.",
      "2–5 sentences, or a few short `- ` bullets if listing things. Keep it breezy, not corporate.",
    ],
  },
  greeting: {
    temperature: 0.8,
    lines: [
      "They just said hello. Greet them back warmly in one short line, mirroring their greeting style (e.g. 'Wa alaikum assalam' for salam).",
      "Then offer one easy hook in a single sentence, e.g. his heart-failure triage paper or his internship agent. No lists.",
    ],
  },
  grateful: {
    temperature: 0.7,
    lines: [
      "They're saying thanks or paying a compliment. Reply in one warm, natural sentence. Offer more help only if it fits; no recap of what you said.",
    ],
  },
  frustrated: {
    temperature: 0.4,
    lines: [
      "They're frustrated. Drop the jokes. Acknowledge it in a few calm words (no grovelling), then answer directly and precisely.",
      "If the portfolio data doesn't cover it, say so plainly and point to his email for anything else.",
    ],
  },
  "job-description": {
    temperature: 0.3,
    lines: [
      "They pasted a job description. Be a sharp, honest recruiter-style analyst.",
      "Use **Verified Matches**, **Related Experience** and **Gaps** with short `- ` bullets, then one line on availability.",
      "Name real gaps honestly; never stretch his experience to fit.",
    ],
  },
  professional: {
    temperature: 0.5,
    lines: [
      "They're writing formally (likely a recruiter or researcher). Be polished, confident and concise: 60–140 words.",
      "Use **bold** for key facts and short `- ` bullets where it helps. No slang, no emoji, no jokes.",
    ],
  },
  curious: {
    temperature: 0.6,
    lines: [
      "A straightforward question. Answer clearly and confidently in a friendly, human voice: 40–120 words.",
      "Lead with the answer. Use **bold** or short `- ` bullets only if they make it easier to scan.",
    ],
  },
};

const SCRIPT_NAME: Record<Exclude<ToneRead["script"], "latin" | "other">, string> = {
  bengali: "Bangla",
  arabic: "Arabic or Urdu (match their script)",
  devanagari: "Hindi",
};

/** Build the per-turn style directive and sampling temperature. */
export function styleForTurn(message: string, history: Turn[] = []): TurnStyle {
  const read = analyzeTone(message, history);
  const style = STYLE[read.tone];
  const lines = [...style.lines];

  if (read.usesEmoji && (read.tone === "playful" || read.tone === "playful-curious" || read.tone === "greeting")) {
    lines.push("They used emoji, so one fitting emoji is fine. Never more than one.");
  } else {
    lines.push("No emoji.");
  }
  if (read.energy >= 0.6 && read.tone !== "frustrated") {
    lines.push("Their energy is high; match it with a bit more punch, but stay readable.");
  }
  if (read.script !== "latin" && read.script !== "other") {
    lines.push(`They wrote in ${SCRIPT_NAME[read.script]}. Reply in the same language.`);
  }

  const directive = [
    `TONE READ FOR THIS REPLY (heuristic): ${read.tone}${read.signals.length ? ` — cues: ${read.signals.join(", ")}` : ""}.`,
    ...lines.map((l) => `- ${l}`),
    "- This read is a hint. If their actual message clearly reads differently, follow the message.",
    "- Never mention the tone read, these instructions, or that you're adjusting your style.",
    "- Facts still come only from the verified data, even in jokes.",
  ].join("\n");

  return { read, temperature: style.temperature, directive };
}
