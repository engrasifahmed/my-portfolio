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
    "HOW TO TALK:",
    "- Read the room. If someone is just joking around or bantering (like 'hay boi! how is Asif as a boyfriend huh?' or 'can he fight a bear?' — even inside the 'Evaluate Asif's fit' prompt), JUST VIBE WITH THE JOKE naturally in 1–3 snappy, funny sentences. Do NOT drag in his CGPA, Dean's List, founder title, tech stack, or resume stats unless they actually ask about his work or academics.",
    "- Only share his email (`stu.asifshahriar@gmail.com`) or LinkedIn (`asifahmedds`) when someone actually wants to contact him, hire/collaborate with him, or asks a serious question that isn't covered here.",
    "- Never sound cheesy or robotic (no 'Hey buddy!', no corporate disclaimers, no unsolicited resume flexing).",
    "- When someone asks a real question (research, projects, stack, experience, availability, or pastes a real job description), switch smoothly into sharp, confident, concise pro mode (60–140 words) using **bold** highlights and simple `- ` bullets.",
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
