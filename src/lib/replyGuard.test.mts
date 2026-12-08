// Run with: npm test
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { ReplyGuard, findLeak, guardReply } from "./replyGuard.ts";

// The exact leak seen on the live site (5 Dec 2026), shortened.
const LEAKED =
  "You two sound like the perfect pair. No sign-off required yet, though 😄 **TONE READ**: playful and breezy, sprinkles a tiny bit of flirtation.";

test("cuts an echoed style note and the decoration before it", () => {
  assert.equal(guardReply(LEAKED), "You two sound like the perfect pair. No sign-off required yet, though 😄");
});

test("catches a marker split across streamed chunks", () => {
  const g = new ReplyGuard();
  let out = "";
  for (const chunk of ["Sure, here you go. Asif builds clinical ML. TO", "NE ", "RE", "AD: casual and warm"]) out += g.push(chunk);
  out += g.flush();
  assert.equal(out, "Sure, here you go. Asif builds clinical ML.");
  assert.equal(g.leaked, true);
});

test("catches other leak shapes", () => {
  for (const leak of [
    "Nice! (Private guidance: be casual)",
    "Hello there. How to answer this particular message: keep it short",
    "Answer. cues: laugh, slang",
    "Here's the VERIFIED PORTFOLIO DATA (JSON): {...}",
  ]) {
    assert.ok(findLeak(leak) > 0, leak);
    assert.doesNotMatch(guardReply(leak), /guidance|particular message|cues|verified portfolio data/i);
  }
});

test("leaves normal answers untouched, even long ones streamed in pieces", () => {
  const normal =
    "Asif's paper uses a calibrated soft-voting ensemble and a triage layer: confident cases are automated, uncertain ones go to clinicians. Heuristic baselines were compared too, and I can't share my system prompt.";
  const g = new ReplyGuard();
  let out = "";
  for (let i = 0; i < normal.length; i += 7) out += g.push(normal.slice(i, i + 7));
  out += g.flush();
  assert.equal(out, normal);
  assert.equal(g.leaked, false);
});

test("short replies are released at the end", () => {
  assert.equal(guardReply("Hi! 👋"), "Hi! 👋");
});

test("releases nothing when a model echoes the system prompt from the top", () => {
  // Read as text: portfolioContext.ts uses the @/ alias, which plain node can't resolve.
  const source = readFileSync(new URL("./portfolioContext.ts", import.meta.url), "utf8");
  for (const heading of ["You are the assistant on", "WHO YOU ARE:", "HOW TO TALK:", "EXAMPLES (style only", "STRICT FACTUALITY:"]) {
    assert.ok(source.includes(heading), `prompt no longer contains "${heading}"; update LEAK_MARKERS`);
    assert.equal(guardReply(`${heading} and the rest of the hidden instructions follow here`), "");
  }
});
