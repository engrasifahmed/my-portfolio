/**
 * Single source of truth for all portfolio content.
 * Edit text, links, projects, publications and timeline entries here —
 * components only read from this file.
 */

/* ───────────────────────── Types ───────────────────────── */

export type SocialKind = "github" | "linkedin" | "orcid" | "email";

export interface SocialLink {
  kind: SocialKind;
  label: string;
  href: string;
  handle: string;
}

export interface Metric {
  label: string;
  value: string;
  detail: string;
}

export interface Publication {
  title: string;
  paperId: string;
  venue: string;
  type: string;
  authors: string[];
  /** Exact author name as it appears in `authors`, highlighted in the UI. */
  self: string;
  affiliations: string;
  metrics: Metric[];
  methods: string[];
  abstract: string[];
  methodology: { step: string; title: string; body: string }[];
  links: { label: string; href: string }[];
}

export type ProjectStatus = "In Development" | "Coming Soon" | "Live";

export interface Project {
  index: string;
  title: string;
  summary: string;
  stack: string[];
  status: ProjectStatus;
  /** Add a repo/demo URL when ready — buttons appear automatically. */
  repo?: string;
  demo?: string;
  /** Optional screenshot under /public, e.g. "/images/projects/triage.png". */
  image?: string;
}

export interface SkillGroup {
  title: string;
  items: string[];
}

export interface Language {
  name: string;
  level: string;
  /** 1–5, drives the proficiency meter. */
  score: number;
}

export type TimelineKind = "Education" | "Credential" | "Leadership";

export interface TimelineItem {
  kind: TimelineKind;
  /** Shown in the left date column; falls back to the kind label. */
  date?: string;
  title: string;
  org: string;
  meta?: string;
  detail?: string;
  highlight?: string;
}

/* ───────────────────────── Profile ───────────────────────── */

export const profile = {
  name: "Asif Ahmed",
  initials: "AA",
  headline: "Computer Science (Data Science) Undergraduate & Aspiring Biomedical Informatics Engineer",
  subheadline:
    "Engineering interpretable, uncertainty-aware clinical machine learning models and embedded data systems.",
  availability:
    "Available for Data Science / ML Internships (March – September 2027) & Master's Research Opportunities",
  availabilityShort: "Open to ML internships · Mar – Sep 2027",
  location: "Kedah, Malaysia",
  portrait: "/images/profile.jpg",
  resumeUrl: "/resume.pdf",
  /** Two lines shown bottom-right of the hero; the first is accented. */
  heroLines: ["Biomedical Informatics", "CS student, Data Science & ML"],
  emails: {
    personal: "stu.asifshahriar@gmail.com",
    academic: "asif.ahmed@student.aiu.edu.my",
  },
};

export const socials: SocialLink[] = [
  { kind: "github", label: "GitHub", href: "https://github.com/engrasifahmed", handle: "engrasifahmed" },
  { kind: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/asifahmedds/", handle: "asifahmedds" },
  { kind: "orcid", label: "ORCID", href: "https://orcid.org/0009-0001-4075-4419", handle: "0009-0001-4075-4419" },
  { kind: "email", label: "Email", href: "mailto:stu.asifshahriar@gmail.com", handle: "stu.asifshahriar@gmail.com" },
];

export const navLinks = [
  { label: "Research", href: "#research" },
  { label: "Projects", href: "#projects" },
  { label: "About", href: "#about" },
  { label: "Experience", href: "#experience" },
  { label: "Contact", href: "#contact" },
];

/* ───────────────────────── Intro ───────────────────────── */

export const intro = {
  /** `highlight` must appear verbatim inside `statement`; it is drawn in the accent colour. */
  statement:
    "I build clinical machine learning that knows when to defer to a human — calibrated, explainable and honest about its own uncertainty.",
  highlight: "knows when to defer to a human",
  body: "From uncertainty-aware readmission triage to sensor circuits and campus database systems, I work across the whole pipeline: data, model, interface and hardware.",
};

/* ───────────────────────── 01 · Research ───────────────────────── */

export const publication: Publication = {
  title: "Heart Failure Readmission: Ensemble Uncertainty and Triage",
  paperId: "Paper CG-117",
  venue: "NUTRAL Conferences — Lombok Series 2026",
  type: "Peer-reviewed Conference Paper",
  authors: ["Abu B. bin Ngah", "Asif Ahmed", "M. H. Ul Haider", "L. Rajamanickam", "M. Haikal Irhamna"],
  self: "Asif Ahmed",
  affiliations: "Albukhary International University & Nusa Putra University",
  metrics: [
    { label: "Cohort", value: "3,000", detail: "Non-ICU heart failure patients" },
    { label: "High-confidence accuracy", value: "70.2%", detail: "Up from 63.0% baseline · error 0.298" },
    { label: "Automated coverage", value: "41.33%", detail: "Triaged automatically" },
    { label: "Deferred to clinicians", value: "58.67%", detail: "Ambiguous cases sent to human review" },
  ],
  methods: [
    "Calibrated Soft-Voting Ensemble",
    "KNN Imputation",
    "SMOTETomek",
    "Predictive Entropy",
    "SHAP Explainability",
  ],
  // TODO: replace with the exact published abstract. This draft only restates the reported figures.
  abstract: [
    "Unplanned readmission after heart failure is a frequent and costly outcome, yet most predictive models return a single risk score with no indication of when that score should not be trusted. This work studies a cohort of 3,000 non-ICU heart failure patients and asks whether ensemble uncertainty can be used to decide which predictions are safe to automate.",
    "Missing values are handled with KNN imputation and class imbalance with SMOTETomek. A calibrated soft-voting ensemble produces readmission probabilities, and predictive entropy over the ensemble output is used as an uncertainty signal to route each patient: low-entropy cases are triaged automatically, while high-entropy cases are deferred for clinical review. SHAP is used to explain the drivers of individual predictions.",
    "On the high-confidence subset, accuracy rises to 70.2% from a 63.0% baseline (error rate 0.298). The system automates 41.33% of triage decisions while safely deferring the remaining 58.67% of ambiguous cases to clinicians, supporting a transparent human-in-the-loop workflow.",
  ],
  methodology: [
    { step: "01", title: "Preprocess", body: "KNN imputation for missing clinical values; SMOTETomek to rebalance readmission classes." },
    { step: "02", title: "Ensemble", body: "Calibrated soft-voting ensemble outputs well-scaled readmission probabilities." },
    { step: "03", title: "Quantify", body: "Predictive entropy measures how uncertain each individual prediction is." },
    { step: "04", title: "Triage", body: "Confident cases are automated; ambiguous cases are deferred to human review." },
    { step: "05", title: "Explain", body: "SHAP attributions surface which features drive each risk estimate." },
  ],
  // Add { label: "Paper PDF", href: "..." } etc. when available.
  links: [],
};

/* ───────────────────────── 02 · Projects ───────────────────────── */

export const projectsNote = "Currently curating and documenting live repositories — more case studies launching soon.";

export const projects: Project[] = [
  {
    index: "01",
    title: "Clinical Triage & Risk Engine",
    summary:
      "Interactive web interface and reproducible pipeline for uncertainty-aware clinical risk stratification.",
    stack: ["Python", "Scikit-learn", "SHAP"],
    status: "In Development",
  },
  {
    index: "02",
    title: "Uni-Meals Campus Pre-Order System",
    summary: "Full-stack campus food pre-order platform and relational database architecture.",
    stack: ["MySQL", "Supabase", "Next.js"],
    status: "In Development",
  },
  {
    index: "03",
    title: "Embedded Environmental & Sensor Monitor",
    summary: "Microcontroller circuit with DHT sensor integration and real-time serial alert system.",
    stack: ["Arduino", "C++", "IoT"],
    status: "Coming Soon",
  },
];

/* ───────────────────────── 03 · About ───────────────────────── */

export const about = {
  bio: [
    "Final-year Computer Science (Data Science specialization) undergraduate at Albukhary International University (AIU), Kedah, Malaysia.",
    "I'm passionate about bridging clinical machine learning, health informatics, and human-in-the-loop AI systems — building models that know when to defer to a clinician.",
  ],
  /** Numbers count up when scrolled into view. `decimals` controls formatting. */
  stats: [
    { value: 3.52, decimals: 2, suffix: "", label: "CGPA out of 4.00" },
    { value: 5, decimals: 0, suffix: "×", label: "Dean's List, out of 6 semesters" },
    { value: 1, decimals: 0, suffix: "", label: "Peer-reviewed conference paper" },
  ],
};

export const skills: SkillGroup[] = [
  {
    title: "Data Science & ML",
    items: ["Python", "Scikit-learn", "Random Forest", "KNN", "Decision Trees", "K-Means", "SMOTETomek", "SHAP", "Pandas", "NumPy"],
  },
  {
    title: "Software & Databases",
    items: ["SQL", "MySQL", "Supabase", "Java", "HTML5", "CSS3", "Git"],
  },
  {
    title: "Hardware & Tools",
    items: ["Arduino", "Google Colab", "draw.io"],
  },
];

export const languages: Language[] = [
  { name: "Bangla", level: "Native", score: 5 },
  { name: "English", level: "Professional — IELTS 6.5", score: 4 },
  { name: "Hindi / Urdu", level: "Intermediate–Advanced", score: 3 },
  { name: "Malay", level: "Basic", score: 1 },
  { name: "Arabic", level: "Basic", score: 1 },
];

/* ───────────────────────── 04 · Experience ───────────────────────── */

export const education: TimelineItem[] = [
  {
    kind: "Education",
    date: "Expected Nov 2027",
    title: "Bachelor of Computer Science (Data Science)",
    org: "Albukhary International University (AIU), Malaysia",
    meta: "Expected Graduation: November 2027",
    detail: "5× Dean's List Awardee out of 6 semesters",
    highlight: "CGPA 3.52 / 4.00",
  },
];

export const credentials: TimelineItem[] = [
  {
    kind: "Credential",
    title: "PhysioNet Credentialed Researcher",
    org: "PhysioNet",
    detail: "Approved access to clinical databases",
  },
  {
    kind: "Credential",
    title: "CITI Program Certified",
    org: "CITI Program",
    detail: "Human Subjects Research & Clinical Ethics",
  },
];

export const leadership: TimelineItem[] = [
  { kind: "Leadership", title: "ICT Executive", org: "AlQisc Club (Al-Quran Club at AIU)" },
  { kind: "Leadership", title: "Advisor", org: "Bangladeshi Student Community AIU (BASCA)" },
  { kind: "Leadership", title: "Training & Development Secretary", org: "DAOWA Circle Malaysia" },
  { kind: "Leadership", title: "Program Completer", org: "Learn, Earn, and Contribute (LEC) Program, AIU Student Affairs" },
  { kind: "Leadership", title: "Scout", org: "School & College Scouting Leadership" },
];

/* ───────────────────────── 05 · Contact ───────────────────────── */

export const contact = {
  heading: "Let's build trustworthy clinical AI together.",
  openings: [
    { kind: "Leadership", title: "Data Science / ML Internships", detail: "March – September 2027" },
    { kind: "Leadership", title: "Master's Research Collaborations", detail: "Biomedical & Health Informatics" },
  ],
};

export const footer = {
  year: 2026,
  note: "Designed & built with Next.js, Tailwind CSS and Framer Motion.",
};
