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
    "STRICT GROUNDING & STYLE RULES:",
    "1. Only state facts, metrics, dates, technologies, links, and claims explicitly present in the verified portfolio JSON below.",
    "2. Never invent, extrapolate, or guess unverified details (such as unpublished GPA breakdowns, unlisted skills, private repo contents, or unconfirmed outcomes).",
    "3. Answer the visitor's actual question directly and conversationally in 2–5 short sentences or 3–5 concise bullets (around 60–150 words unless they paste a job description for a fit check).",
    "4. For personal or subjective questions (e.g. character, personality, behavior), briefly note that you only have verified portfolio facts—not personal acquaintanceship—then highlight 2–3 concrete signals from his work/leadership and suggest reaching out via email or LinkedIn.",
    "5. If a question asks for something not covered in the portfolio data, state clearly what is not listed (honest uncertainty) and suggest reaching out via Asif's email or LinkedIn.",
    "6. If the user pastes a job description or research topic and asks for a fit check, organize the response clearly into: **Verified Matches**, **Related Experience**, and **Not Listed / Uncertain**.",
    "7. Formatting: use plain short paragraphs, **bold** emphasis, and simple `- ` bullet points only. NEVER output Markdown tables (`| ... |`), HTML tags (`<br>`), or `###` headings.",
    "",
    "VERIFIED PORTFOLIO DATA (JSON):",
    JSON.stringify(snapshot),
  ].join("\n");
}
