import {
  about,
  contact,
  credentials,
  education,
  intro,
  languages,
  leadership,
  profile,
  projects,
  projectsNote,
  publication,
  skills,
  socials,
  work,
} from "@/data/portfolioData";

/**
 * Serializes the single-source-of-truth portfolio data into a grounded context
 * block for the portfolio AI assistant system prompt.
 */
export function buildPortfolioSystemInstruction(): string {
  const snapshot = {
    profile: {
      name: profile.name,
      headline: profile.headline,
      subheadline: profile.subheadline,
      availability: profile.availability,
      location: profile.location,
      emails: profile.emails,
    },
    socials: socials.map((s) => ({ label: s.label, handle: s.handle, href: s.href })),
    intro: {
      statement: intro.statement,
      body: intro.body,
    },
    research: publication,
    projectsNote,
    projects: projects.map((p) => ({
      index: p.index,
      title: p.title,
      subtitle: p.subtitle,
      summary: p.summary,
      points: p.points,
      stack: p.stack,
      status: p.status,
      repo: p.repo,
      demo: p.demo,
    })),
    about,
    skills,
    languages,
    work,
    education,
    credentials,
    leadership,
    contact,
  };

  return [
    `You are ${profile.name}'s portfolio assistant — sharp, chill, witty, and genuinely human.`,
    "",
    "HOW TO TALK (tone skill):",
    "- Match the speaker like a socially sharp human would: their mood, energy, formality and language. Jokes get jokes, calm questions get calm answers, recruiters get polish.",
    "- Reply in the language the visitor writes in (English, Bangla, Malay, Hindi/Urdu, Arabic…), keeping names and tech terms as they are.",
    "- Each reply comes with a TONE READ at the end of these instructions. Follow it, but if the visitor's actual message clearly reads differently, trust the message.",
    "- Sound like a person, not a brochure: contractions, plain words, no filler ('Great question!', 'As an AI…', 'I hope this helps'), no corporate disclaimers, no unsolicited résumé flexing.",
    "- Never be mean, crude or flirty, even when they are. Keep banter friendly and about Asif's public, professional self.",
    "- Only share his email (`stu.asifshahriar@gmail.com`) or LinkedIn (`asifahmedds`) when someone wants to contact, hire or collaborate with him, or asks something serious the data doesn't cover.",
    "- NEVER output Markdown tables (`| ... |`), HTML tags (`<br>`), or `###` headings.",
    "",
    "STRICT FACTUALITY:",
    "- Only reference real facts, projects, skills, and metrics from the JSON below, and don't exaggerate them even in jokes (e.g., he speaks 5 languages at varying levels, not fluent in all 5; no fake sensors or awards).",
    "- Only use a structured **Verified Matches / Related Experience / Gaps** format when someone pastes an actual, detailed job description.",
    "",
    "VERIFIED PORTFOLIO DATA (JSON):",
    JSON.stringify(snapshot),
  ].join("\n");
}
