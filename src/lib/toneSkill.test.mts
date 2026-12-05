// Run with: npm test   (Node's built-in test runner; Node 22.6+ strips the types)
import assert from "node:assert/strict";
import { test } from "node:test";

import { analyzeTone, styleForTurn, type Tone } from "./toneSkill.ts";

const tone = (msg: string, history: { role: "user" | "assistant"; content: string }[] = []): Tone =>
  analyzeTone(msg, history).tone;

test("jokes and banter read as playful", () => {
  assert.equal(tone("can he fight a bear? 😂"), "playful");
  assert.equal(tone("tell me a joke about him"), "playful");
  assert.equal(tone("would asif survive a zombie apocalypse"), "playful");
});

test("banter around a real question keeps the facts", () => {
  assert.equal(tone("lol ok but what's his tech stack"), "playful-curious");
  assert.equal(tone("bro what's the paper about tho"), "playful-curious");
  assert.equal(tone("yo what does he do"), "playful-curious");
});

test("pure bits stay jokes, compliments stay warm", () => {
  assert.equal(tone("rate his beard out of 10"), "playful");
  assert.equal(tone("bro is cooked 💀"), "playful");
  assert.equal(tone("This bot is amazing!!!"), "grateful");
  assert.equal(tone("haha nice"), "playful");
  // "is" in the middle of a sentence is not a question.
  assert.equal(analyzeTone("This bot is amazing").signals.includes("question"), false);
});

test("a short follow-up keeps the mood the visitor set", () => {
  const history = [
    { role: "user" as const, content: "can he fight a bear lol" },
    { role: "assistant" as const, content: "Only if the bear is a bug in his code." },
  ];
  assert.equal(tone("and his projects?", history), "playful-curious");
  // A long, formal follow-up is not dragged into banter.
  assert.equal(
    tone("Could you please summarise his research experience for our lab's internship position?", history),
    "professional",
  );
});

test("greetings, thanks and frustration", () => {
  assert.equal(tone("hi"), "greeting");
  assert.equal(tone("Assalamu alaikum 👋"), "greeting");
  assert.equal(tone("thanks, that helps!"), "grateful");
  assert.equal(tone("that's wrong, you made that up"), "frustrated");
  assert.equal(tone("what??? that doesn't make sense"), "frustrated");
});

test("formal and neutral questions", () => {
  assert.equal(tone("Dear Asif, we are hiring ML interns. Could you share your availability?"), "professional");
  assert.equal(tone("What models did he use in the heart failure paper?"), "technical");
  assert.equal(tone("Explain how the internship agent avoids invented CV claims."), "technical");
  // Casual chat that is not about his work stays casual.
  assert.equal(tone("who is asif"), "curious");
  assert.equal(tone("what's the meaning of life"), "curious");
});

test("a pasted job description", () => {
  const jd = `About the role
We are looking for a Machine Learning Intern to join our health-tech team.
Responsibilities
- Build and evaluate predictive models on clinical data
- Clean and analyse datasets in Python
- Present findings to the product team
Requirements
- Pursuing a degree in Computer Science or Data Science
- Experience with scikit-learn or PyTorch
Nice to have
- Exposure to SHAP or model explainability`;
  assert.equal(tone(jd), "job-description");
});

test("non-Latin scripts are mirrored", () => {
  const read = analyzeTone("আসিফ কোন প্রজেক্টে কাজ করছে?");
  assert.equal(read.script, "bengali");
  assert.match(styleForTurn("আসিফ কোন প্রজেক্টে কাজ করছে?").directive, /Reply in the same language/);
});

test("directive and temperature follow the tone", () => {
  const joke = styleForTurn("can he fight a bear? 😂");
  const jd = styleForTurn("Responsibilities: build models. Requirements: Python. ".repeat(10));
  assert.ok(joke.temperature > jd.temperature);
  assert.match(joke.directive, /one fitting emoji/);
  assert.match(joke.directive, /No bullets/);
  assert.match(jd.directive, /Verified Matches/);
  assert.match(styleForTurn("What is his CGPA?").directive, /No emoji/);
  // Every directive keeps the safety rails.
  for (const msg of ["hi", "lol", "What's his stack?", "this is useless"]) {
    const d = styleForTurn(msg).directive;
    assert.match(d, /Facts still come only from the verified data/);
    assert.match(d, /never any of this guidance/);
  }
});

test("romance and private-life questions read as personal", () => {
  assert.equal(tone("I have a crush on him 😍 how will he be as a boyfriend? 😭"), "personal");
  assert.equal(tone("hay boi! how is Asif as a boyfriend huh?"), "personal");
  assert.equal(tone("lmaooo is he single"), "personal");
  assert.equal(tone("is he married?"), "personal");
  assert.equal(tone("he's so handsome 🥰"), "personal");
  const d = styleForTurn("I have a crush on him 😍 how will he be as a boyfriend? 😭").directive;
  assert.match(d, /Never play matchmaker/);
  assert.match(d, /only know his work/);
});

test("the style note has no echoable label and enforces third person", () => {
  for (const msg of ["hi", "can he fight a bear lol", "What's his stack?", "I have a crush on him"]) {
    const d = styleForTurn(msg).directive;
    assert.doesNotMatch(d, /tone\s*read/i);
    assert.doesNotMatch(d, /cues?:/i);
    assert.match(d, /third person/);
    assert.match(d, /never any of this guidance/);
  }
});
