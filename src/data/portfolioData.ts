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
  /** Place and dates of the conference. */
  venueDetail: string;
  /** Publication status badge, e.g. "Presented · under review". */
  status: string;
  /** Your role on the paper, shown next to your name. */
  role: string;
  authors: string[];
  /** Exact author name as it appears in `authors`, highlighted in the UI. */
  self: string;
  /** Explicit triage percentages for the coverage bar (avoids fragile metric array indexing). */
  automatedPct: number;
  deferredPct: number;
  /** Clarification note displayed above the verbatim abstract. */
  dataNote?: string;
  metrics: Metric[];
  methods: string[];
  abstract: string[];
  methodology: { step: string; title: string; body: string }[];
  links: { label: string; href: string }[];
}

export type ProjectStatus = "In Development" | "Coming Soon" | "Live";

/** Animated diagram used on a project card until a real screenshot is added. */
export type ProjectVisual = "portal" | "iot" | "pipeline" | "order" | "geo" | "triage" | "sensor";

export interface Project {
  index: string;
  title: string;
  /** Short context line under the title, e.g. "Personal project · in daily use". */
  subtitle?: string;
  summary: string;
  /** Optional extra bullet points shown under the summary. */
  points?: string[];
  stack: string[];
  status: ProjectStatus;
  /** Add a repo/demo URL when ready — buttons appear automatically. */
  repo?: string;
  demo?: string;
  /** Optional screenshot under /public, e.g. "/images/projects/triage.png". Takes priority over `visual`. */
  image?: string;
  /** Diagram shown when there is no screenshot. */
  visual?: ProjectVisual;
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

export type TimelineKind = "Work" | "Education" | "Credential" | "Leadership";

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

/**
 * Internship window — used everywhere the site mentions availability.
 * TODO(confirm): CV says "March – August 2027"; align if needed.
 */
const INTERNSHIP_WINDOW = "March – September 2027";
const INTERNSHIP_WINDOW_SHORT = "Mar – Sep 2027";

export const profile = {
  name: "Asif Ahmed",
  initials: "AA",
  headline: "Computer Science (Data Science) Undergraduate & Aspiring Biomedical Informatics Engineer",
  subheadline:
    "Engineering interpretable, uncertainty-aware clinical machine learning models and embedded data systems.",
  availability:
    `Available for a 6-month Data Science / ML internship (${INTERNSHIP_WINDOW}) & Master's research opportunities`,
  availabilityShort: `Open to ML internships · ${INTERNSHIP_WINDOW_SHORT}`,
  location: "Alor Setar, Kedah, Malaysia",
  /** Studio headshot used in the hero. */
  portrait: "/images/headshot.jpg",
  /** Casual photo for the About section (the hero keeps the studio headshot). */
  aboutPortrait: "/images/about-doodle.jpg",
  /** Comic shown on the back of the About photo card (hover / tap to flip). Square image. */
  aboutComic: "/images/about-comic.jpg",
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
  venue: "Nutral Conference in Computer Science and Engineering (CompGineer 2026)",
  venueDetail: "Universitas Hamzanwadi, Lombok, Indonesia · 26–28 Aug 2026",
  status: "Presented · under review",
  role: "Co-author & presenter",
  authors: ["Abu Bakar bin Ngah", "Asif Ahmed", "Hasib Ul Haider"],
  self: "Asif Ahmed",
  automatedPct: 41.33,
  deferredPct: 58.67,
  dataNote:
    "Cohort note: Although the submitted abstract refers to a 3,000-patient cohort, all experiments were evaluated on a 3,000-record synthetic heart-failure dataset with 14 clinical and socioeconomic features.",
  // Figures below match the paper's abstract (held-out test set, n = 300).
  metrics: [
    { label: "Dataset", value: "3,000", detail: "Synthetic heart-failure records · 14 features" },
    { label: "High-confidence accuracy", value: "70.2%", detail: "Up from 63.0% baseline · error 0.298" },
    { label: "Automated coverage", value: "41.33%", detail: "Triaged automatically" },
    { label: "Deferred to clinicians", value: "58.67%", detail: "Ambiguous cases sent to human review" },
  ],
  methods: [
    "Calibrated Soft-Voting Ensemble",
    "KNN Imputation",
    "SMOTETomek",
    "Predictive Entropy",
    "Ensemble Disagreement",
    "SHAP Explainability",
  ],
  /** Verbatim from the paper, split into paragraphs at sentence boundaries. */
  abstract: [
    "The persistent problem of heart failure (HF) 30-day hospital readmissions with no planned discharge has been a clinical and economic challenge. Although machine learning (ML) models have been proposed for use in predicting readmission, many are developed from data in a specific intensive care unit (ICU) that are limited to medical information and do not provide a quantified prediction uncertainty (PU) or take into account social determinants of health (SDOH). Thus, restricting their safe clinical use.",
    "This study aims to propose an interpretable uncertainty-aware ensemble learning framework to classify the 30-day HF readmission and triage the patient safely utilizing both clinical and socioeconomic data. This research used a structured non-ICU cohort of 3000 HF patients and constructed a calibrated soft-voting ensemble based on a k-nearest-neighbor imputation and hybrid resampling (SMOTETomek). The forced-choice classifiers were deemed to be insufficient. So a novel unsupervised triage layer was added. The predictive entropy and ensemble disagreement were measured by. The predictions in the framework were organized by high/low risk with confidence level, and a category of uncertain. SHAPley Additive exPlanations (SHAP) were employed to make the model interpretable.",
    "The baseline ensemble accuracy on a held-out test set (n=300) was 0.630, and the AUROC was 0.663. Triaged layer forwarded 58.67% ambiguous cases for manual clinical review and got 41.33% automated coverage rate. By identifying these as subject to doubt. The accuracy of the model in the high confidence events subset has increased quite a bit from 0.630 to 0.702, and the high confidence events error rate has decreased significantly to 0.298. Epistemic representation of uncertainty is the most important step for quantitative incorporation that enhances the reliability of automated readmission prediction. Delaying ambiguous patient examples makes the system a safe human-in-the-loop clinical AI that shows mathematical models are best when they know what they cannot know.",
  ],
  methodology: [
    { step: "01", title: "Preprocess", body: "k-nearest-neighbour imputation for missing values; SMOTETomek hybrid resampling to rebalance classes." },
    { step: "02", title: "Ensemble", body: "Calibrated soft-voting ensemble: baseline accuracy 0.630 and AUROC 0.663 on a held-out test set (n = 300)." },
    { step: "03", title: "Quantify", body: "Predictive entropy and ensemble disagreement measure how uncertain each prediction is." },
    { step: "04", title: "Triage", body: "An unsupervised triage layer labels predictions high- or low-risk with confidence, or uncertain for clinician review." },
    { step: "05", title: "Explain", body: "SHAP attributions show which features drive each risk estimate." },
  ],
  // Add { label: "Paper PDF", href: "..." } etc. when available.
  links: [],
};

/* ───────────────────────── 02 · Projects ───────────────────────── */

export const projectsNote =
  "Delivered production builds, active final-year edge-AI hardware, and ongoing ML research — source links shown for public repositories.";

export const projects: Project[] = [
  {
    index: "01",
    title: "Ilham Education Student-Management System",
    subtitle: "Client delivery · 1st for UI design · top 5 AIU course project",
    summary:
      "End-to-end student and admin portal built for Ilham Education Consultancy: applications with status history, documents, invoices, IELTS courses/mock tests, notifications, and a site content editor.",
    points: [
      "100+ Express REST endpoints backed by MySQL with triggers and versioned migrations.",
      "JWT + bcrypt authentication, email OTP verification (Nodemailer), and document uploads (Multer).",
    ],
    stack: ["React 19", "TypeScript", "Vite", "TanStack Query", "Node.js", "Express", "MySQL", "JWT"],
    status: "Live",
    repo: "https://github.com/engrasifahmed/ilham-backend",
    // Live site is currently down for updates — no demo link for now.
    visual: "portal",
  },
  {
    index: "02",
    title: "LoRa-Based Pilgrim Health & Location Monitoring with Edge AI",
    subtitle: "Final year project · team of 3 · team lead, all software",
    // Facts from C:\FYP\03_Planning\DECISION_LOG.md (last updated 29 Nov 2026). The BLE waist hub was
    // dropped; heat risk is now ECTemp + PSI rules (XGBoost in shadow), not Random Forest.
    summary:
      "Offline-first safety system for Hajj crowds: a wrist node per pilgrim (ESP32-S3, GNSS, heart-rate and motion sensors) talks over encrypted two-way LoRa to a Raspberry Pi gateway carried by the group leader.",
    points: [
      "On-wrist INT8 TinyML fall detection (trained on SisFall and FallAllD), with an \u201cI'm OK\u201d cancel window and an SOS button.",
      "Gateway: heat-strain risk screening with a 10-minute forecast, geofence alerts and a dashboard that works with no Internet; Telegram/SMS alerts and Supabase sync when online.",
    ],
    stack: ["ESP32-S3", "LoRa", "TinyML", "Raspberry Pi", "Python", "MQTT", "React", "Supabase", "AES-128-GCM"],
    status: "In Development",
    // No repo link: the repository is private (checked 5 Dec 2026).
    visual: "iot",
  },
  {
    index: "03",
    title: "Internship Search AI Agent",
    subtitle: "Personal project · in daily use since Dec 2026",
    // Verified against the agent repo's committed code (main @ a3212ff, 5 Dec 2026).
    summary:
      "Weekdays, a Cloudflare Worker triggers GitHub Actions: JSearch → rule filters → Claude checklist scoring → tailored one-page CVs.",
    points: [
      "Guardrail: Claude picks CV content by ID only, validated in code, so a CV can't contain invented claims.",
      "Telegram bot: send a job link, text or screenshots for a tailored CV, or run /search on demand.",
      "Gmail sends an application only after my one-tap approval; the bot answers only my chat.",
    ],
    stack: ["Python", "Claude API", "GitHub Actions", "Cloudflare Workers", "Telegram Bot API", "Gmail SMTP", "pytest"],
    status: "Live",
    visual: "pipeline",
    // No repo link: the repository is private (it holds personal data).
  },
  {
    index: "04",
    title: "Uni-Meals Pre-Order System",
    subtitle: "Campus venture · 10+ orders/day over 3 months",
    summary:
      "A web app for ordering home-style food ahead of time on the AIU campus: customers choose a portion (normal or extra rice) and a payment method.",
    // TODO(confirm): exact stack and public repo / live URL.
    stack: [],
    status: "Live",
    visual: "order",
  },
  {
    index: "05",
    title: "Explainable AI for Oil Palm Yield Prediction",
    subtitle: "Research project · team of 5",
    summary:
      "Climate and satellite-driven yield forecasting combining ERA5 climate reanalysis with MODIS and Sentinel-2 vegetation indices via Google Earth Engine.",
    points: [
      "Year-grouped cross-validation (GroupKFold) in scikit-learn to prevent temporal leakage.",
      "Global and local feature attribution using SHAP and LIME for agronomic interpretability.",
    ],
    stack: ["Python", "scikit-learn", "Google Earth Engine", "ERA5", "MODIS / Sentinel-2", "SHAP", "LIME"],
    status: "In Development",
    visual: "geo",
  },
];

/* ───────────────────────── 03 · About ───────────────────────── */

export const about = {
  bio: [
    "Computer Science (Data Science) undergraduate at Albukhary International University (AIU) in Alor Setar, Kedah, Malaysia, on a fully funded Albukhary Foundation Scholarship.",
    "I'm passionate about bridging clinical machine learning, health informatics, and human-in-the-loop AI systems — building models that know when to defer to a clinician.",
  ],
  /** Numbers count up when scrolled into view. `decimals` controls formatting. */
  stats: [
    { value: 3.5, decimals: 2, suffix: "", label: "CGPA out of 4.00" },
    { value: 5, decimals: 0, suffix: "×", label: "Dean's List, out of 6 semesters" },
    { value: 1, decimals: 0, suffix: "", label: "Conference paper presented" },
  ],
};

export const skills: SkillGroup[] = [
  {
    title: "ML & data",
    items: ["Python", "PyTorch", "scikit-learn", "pandas", "NumPy", "SHAP", "SMOTE / SMOTETomek", "Google Colab", "TensorFlow (coursework)"],
  },
  {
    title: "Web & backend",
    items: ["JavaScript", "TypeScript", "React", "Node.js", "Express", "REST APIs", "HTML", "CSS", "PHP (basic)"],
  },
  {
    title: "Databases",
    items: ["SQL", "MySQL", "SQLite", "Supabase"],
  },
  {
    title: "AI engineering & tools",
    items: ["Claude API", "GitHub Actions", "Telegram Bot API", "pytest", "Git", "GitHub"],
  },
  {
    title: "IoT & hardware",
    items: ["ESP32", "Raspberry Pi", "LoRa", "BLE", "GPS", "Arduino"],
  },
  {
    title: "Other languages",
    items: ["Java", "C", "C#"],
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

export const work: TimelineItem[] = [
  {
    kind: "Work",
    date: "Mar 2026 – Aug 2026",
    title: "IT Operator (Remote)",
    org: "Ilham Education Consultancy · Dhaka, Bangladesh",
    meta: "Requirements elicitation · Full-stack design & development · Testing & handover",
    detail:
      "Built the company's student-management system end to end with non-technical staff; placed top 5 among course projects at AIU and 1st for UI design.",
    highlight: "1st for UI design",
  },
  {
    kind: "Work",
    date: "Jun 2026 – Aug 2026",
    title: "Founder",
    org: "Uni-Meals: Taste of Home · AIU Campus",
    detail: "Founded and operated a campus pre-order home-food service averaging 10+ orders a day for 3 months.",
    highlight: "10+ orders / day",
  },
];

export const education: TimelineItem[] = [
  {
    kind: "Education",
    date: "Oct 2024 – Nov 2027",
    title: "BSc Computer Science (Hons), Data Science",
    org: "Albukhary International University (AIU), Malaysia",
    meta: "Coursework: Machine Learning · Data Mining & Analytics · Probability & Statistics · Web Design & Development · Software Engineering · Database Systems · IoT · Cloud Computing",
    detail: "Dean's List in 5 of 6 semesters · Albukhary Foundation Scholarship (fully funded) · Expected graduation Nov 2027",
    highlight: "CGPA 3.50 / 4.00",
  },
];

export const credentials: TimelineItem[] = [
  {
    kind: "Credential",
    date: "2026",
    title: "PhysioNet Credentialed Researcher",
    org: "PhysioNet",
    detail: "Credentialed access to MIMIC-IV",
  },
  {
    kind: "Credential",
    date: "2026",
    title: "CITI Program Certified",
    org: "CITI Program",
    detail: "Human Subjects / Biomedical Research ethics",
  },
];

export const leadership: TimelineItem[] = [
  { kind: "Leadership", date: "Dec 2025 – present", title: "ICT Executive", org: "AlQisc Club (AIU)" },
  { kind: "Leadership", date: "Dec 2025 – present", title: "Advisor", org: "BASCA (Bangladeshi Student Community AIU)" },
  { kind: "Leadership", date: "Dec 2025 – present", title: "Training Secretary", org: "DAWAH Circle Malaysia" },
  { kind: "Leadership", title: "Learn, Earn and Contribute (LEC) programme", org: "AIU · Completed" },
  { kind: "Leadership", title: "Scout", org: "School and college (former)" },
];

/* ───────────────────────── 05 · Contact ───────────────────────── */

export const contact = {
  heading: "Let's build trustworthy clinical AI together.",
  openings: [
    { title: "Data Science / ML Internships", detail: `6 months · ${INTERNSHIP_WINDOW}` },
    { title: "Master's Research Collaborations", detail: "Biomedical & Health Informatics" },
  ],
};

export const footer = {
  year: 2026,
  note: "Designed & built with Next.js, Tailwind CSS and Framer Motion.",
};
