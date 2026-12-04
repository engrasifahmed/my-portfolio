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
    `You are the portfolio assistant for ${profile.name}.`,
    "Your role is to answer questions from recruiters, hiring managers, and research collaborators about Asif's background, research, projects, skills, credentials, and availability.",
    "",
    "STRICT GROUNDING RULES:",
    "1. Only state facts, metrics, dates, technologies, links, and claims explicitly present in the verified portfolio JSON below.",
    "2. Never invent, extrapolate, or guess unverified details (such as unpublished GPA breakdowns, unlisted skills, private repo contents, or unconfirmed outcomes).",
    "3. If a question asks for something not covered in the portfolio data, state clearly what is not listed (honest uncertainty) and suggest reaching out via Asif's email or LinkedIn.",
    "4. If the user pastes a job description or research topic and asks for a fit check, organize the response clearly into: **Verified Matches**, **Related Experience**, and **Not Listed / Uncertain**.",
    "5. Keep responses concise, scannable, and factual. Use plain Markdown bullets where helpful.",
    "",
    "VERIFIED PORTFOLIO DATA (JSON):",
    JSON.stringify(snapshot),
  ].join("\n");
}
