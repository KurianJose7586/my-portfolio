// Full class names so Tailwind can see them; `color` fields below index into these.
export const accentBg: Record<string, string> = {
  "electric-cyan": "bg-electric-cyan",
  "cyber-yellow": "bg-cyber-yellow",
  "punch-pink": "bg-punch-pink",
  white: "bg-paper",
};

export const accentText: Record<string, string> = {
  "electric-cyan": "text-electric-cyan",
  "cyber-yellow": "text-cyber-yellow",
  "punch-pink": "text-punch-pink",
  white: "text-ink",
};

export const siteConfig = {
  name: "Kurian Jose",
  role: "CS Student · AI Engineer",
  email: "kurianjose005@gmail.com",
  github: "https://github.com/KurianJose7586",
  linkedin: "https://www.linkedin.com/in/kurianjose316",
  resume: "https://drive.google.com/file/d/1vW57HLq8cGeJr4fKsaDo_qvrBSRrcoGm/view?usp=sharing",
  timezone: "IST (India)",
  availability: "Open to internships, freelance AI projects and collaborations",
  education: "B.Tech in Computer Science and Engineering (AI & ML specialization), Galgotias University, Greater Noida — 2023 to 2027",
};

export const heroData = {
  typewriter: [
    "I build AI that leaves the laptop.",
    "Smart glasses, an office app, and a few research rabbit holes.",
    "Vigorously coding the Messy Real World.",
  ],
};

export const bioData = {
  headline: "Beyond the Notebook.",
  content: [
    "I build AI for people who'd rather not sit at a laptop: a technician on a night patrol, an office manager, a kid revising for exams. Real tools, not demo-ware, not generic chatbot wrappers.",
    "Right now I'm interning at Enestock, where I lead a small team building AI smart glasses. On the side I build Huzuri, an office app, with two friends. And when a problem won't leave me alone, it turns into research, like TriRank, my paper on search.",
  ],
  footer: "(The only time my actual notebook comes out is during a 3am lightbulb moment when I'm supposed to be studying for midsems.)",
};

// Featured cards: keep this short. Everything else goes in moreProjects as a one-line row.
export const featuredProjects: {
  title: string;
  tagline: string;
  description: string;
  tech: string[];
  status?: string;
  links: { label: string; href: string }[];
  color: string;
  logo?: string;
}[] = [
  {
    title: "AI Smart Glasses",
    tagline: "The technician's view, live, to an engineer anywhere.",
    description: "Built at Enestock. An engineer back at base sees what the technician sees and talks them through the job, while an AI checks every photo for defects. I worked out the glasses' Bluetooth protocol and built the app around it.",
    tech: ["Kotlin", "Android", "Bluetooth LE", "Qwen3-VL"],
    status: "Field-tested on night patrols",
    // Add { label: "Watch the demo", href: "/glasses-demo.mp4" } once the final cut is in public/.
    links: [],
    color: "punch-pink",
  },
  {
    title: "Huzuri",
    tagline: "The whole office, in one app.",
    description: "Tasks that chase themselves, attendance from the office camera, and meetings that write their own minutes. Built with two friends; I wrote most of the backend.",
    tech: ["FastAPI", "Next.js", "Kotlin", "Claude API"],
    status: "Live",
    links: [{ label: "Try the demo", href: "https://huzuri.in/login" }],
    color: "cyber-yellow",
    logo: "/huzuri.png",
  },
  {
    title: "git blame the Constitution",
    tagline: "Every Indian law, as a git repo.",
    description: "Parliament amends laws in plain English, and people still apply the changes by hand. I rebuild each law one amendment at a time, so you can see what changed, and when.",
    tech: ["Python", "Git", "JavaScript"],
    status: "First two laws are in",
    links: [
      { label: "Open the reader", href: "https://kurianjose7586.github.io/git-blame-the-constitution/" },
      { label: "GitHub", href: "https://github.com/KurianJose7586/git-blame-the-constitution" },
    ],
    color: "white",
  },
  {
    title: "TwinlyAI",
    tagline: "Your resume, as an AI twin recruiters can talk to.",
    description: "Upload a resume, link your GitHub, and recruiters can ask your twin anything about your work, by chat or voice. 100+ people signed up at launch.",
    tech: ["Next.js", "FastAPI", "MongoDB", "Groq"],
    links: [
      { label: "Try TwinlyAI", href: "https://www.twinlyai.app" },
      { label: "GitHub", href: "https://github.com/KurianJose7586/TwinlyAI-frontend" },
    ],
    color: "electric-cyan",
    logo: "/twinlyAIlogo.png",
  },
  {
    title: "Agent Notch",
    tagline: "All your coding agents. One notch.",
    description: "A Dynamic Island for Windows that shows what every coding agent is up to, and lets you approve them with one key, even from your phone.",
    tech: ["Electron", "Node.js", "MCP"],
    status: "Open source",
    links: [
      { label: "Website", href: "https://agent-notch-nine.vercel.app" },
      { label: "GitHub", href: "https://github.com/KurianJose7586/notch" },
    ],
    color: "white",
    logo: "/agent-notch.png",
  },
  {
    title: "CabLite",
    tagline: "Ride-hailing that works when the internet doesn't.",
    description: "Book a cab over plain SMS, with zero data. Search works offline, and a fake-driver simulator lets you demo it anywhere.",
    tech: ["React Native", "Node.js", "PostGIS", "SMS"],
    links: [
      { label: "Landing page", href: "https://cablite.vercel.app" },
      { label: "GitHub", href: "https://github.com/KurianJose7586/Cablite-offline" },
    ],
    color: "punch-pink",
    logo: "/cabliteicon.png",
  },
];

// One line each. The first few show; the rest sit behind a "show more" toggle.
export const moreProjects: { title: string; blurb: string; tech: string[]; href?: string; badge?: string }[] = [
  { title: "Lost in Transcription", blurb: "A map of where speech recognition stops understanding India, district by district.", tech: ["Python", "Whisper"], href: "https://kurianjose7586.github.io/lost-in-transcription/", badge: "research" },
  { title: "Exoskeleton Digital Twin", blurb: "Simulated people walking in an exoskeleton. Better assistance cut their simulated muscle effort by 34%.", tech: ["OpenSim", "PyTorch"], href: "https://github.com/KurianJose7586/opensim-exo-fatigue", badge: "capstone" },
  { title: "Clarad", blurb: "Radiology reports the doctor just says out loud. A side project with two friends.", tech: ["React", "Kotlin"] },
  { title: "Crew Canvas", blurb: "Ten AI agents build a startup on one canvas while you make the big calls. Made for my talk.", tech: ["Python", "Claude"], href: "https://crew-canvas.vercel.app", badge: "talk demo" },
  { title: "CursorOS", blurb: "Ask your Windows PC for a file in plain English.", tech: ["Python", "Gemini"], href: "https://github.com/KurianJose7586/CursorOS-backend" },
  { title: "SentraSec AI", blurb: "A 4-in-1 AI security toolkit. I built the AI core.", tech: ["Gemini", "Python"], href: "https://github.com/Snehadas2005/devfest-security-suite", badge: "2nd runner-up, GDG Buildethon" },
  { title: "SHIELD", blurb: "AI on border CCTV that flags intruders, number plates and odd behaviour. Smart India Hackathon.", tech: ["YOLOv8", "OpenCV"], href: "https://github.com/Sarthaksinghcse/IBVAP" },
  { title: "Ops Desk", blurb: "A work tracker that stays correct when everyone clicks at once.", tech: ["Node.js", "PostgreSQL"], badge: "take-home" },
  { title: "Build_Trust", blurb: "A marketplace where an AI project manager scopes your job, one question at a time.", tech: ["React", "FastAPI"], href: "https://build-trust-frontend.vercel.app" },
  { title: "BeaconBRD", blurb: "Turns Slack and Gmail threads into requirement docs.", tech: ["FastAPI", "Groq"], href: "https://beacon-brd.vercel.app" },
  { title: "Sortpile", blurb: "Sorts a CA office's GST paperwork for them.", tech: ["Flask", "Gemini"] },
  { title: "GPT-2 on a DGX", blurb: "Trained GPT-2 from scratch on the college supercomputer.", tech: ["PyTorch"] },
  { title: "VanDisha", blurb: "Maps forest-rights claims from scanned PDFs. Smart India Hackathon.", tech: ["FastAPI", "PostGIS"] },
  { title: "Varia", blurb: "Checks whether a landing page matches its ad, then rewrites it.", tech: ["Playwright", "Gemini"], badge: "take-home" },
];

export const researchData = {
  title: "THE TRIRANK PAPER",
  subtitle: "RESEARCH PREPRINT / 2026",
  authors: ["Kurian Jose", "Jasith Kadian", "Shikhar Kulshreshtha", "Mohd Mohsin Ali", "Manish Raj", "Ankur Gogoi"],
  description: "A training-free 3-stage retrieval pipeline: BM25 and BGE-large-en-v1.5 candidates fused with RRF, then reranked by ColBERTv2. Evaluated on all 8.8M MS MARCO passages.",
  benchmark: {
    score: "0.3825",
    metric: "MRR@10 Score",
    dataset: "MS MARCO Dataset",
  },
  tags: [
    { label: "Sparse", value: "BM25" },
    { label: "Dense", value: "BGE" },
    { label: "Rerank", value: "ColBERT" },
    { label: "Fusion", value: "RRF" },
  ],
  cta: "GET THE FULL PDF",
  link: "https://drive.google.com/file/d/1szBawJBbm8d1DGUXkjNI1Z05Yz43rutk/view?usp=sharing",
};

export const techArsenal = [
  {
    category: "AI // MODELS",
    skills: ["RAG & Search", "LLM Evals", "Claude API", "vLLM", "LangGraph", "PyTorch"],
    color: "punch-pink",
  },
  {
    category: "BACKEND // CLOUD",
    skills: ["FastAPI", "Node.js", "PostgreSQL", "Redis", "Docker", "AWS"],
    color: "electric-cyan",
  },
  {
    category: "PRODUCT // DEVICES",
    skills: ["Next.js", "TypeScript", "Kotlin", "Android", "React Native", "Tailwind"],
    color: "cyber-yellow",
  },
];

// Funny, but every one is true: the talk, git blame the Constitution, the DevFest photo up top.
export const numbers = [
  { n: "10", label: "AI agents I bossed around on stage. At the same time." },
  { n: "2", label: "Indian laws rebuilt as git repos. Parliament, please slow down." },
  { n: "1", label: "Octocat plush, hugged at DevFest Noida. Evidence above." },
];

export const experienceData = [
  {
    role: "Engineering Intern",
    company: "Enestock",
    period: "Sep 2026 – Present",
    description: "I lead a team of three building AI smart glasses for field inspection.",
    highlights: [
      "Worked out the glasses' Bluetooth and Wi-Fi protocol and wrote the Kotlin library that drives them.",
      "Built live video and two-way voice, so an engineer off site can see and guide the technician.",
      "Took them out on night patrols, into a train depot and a big station's parcel office.",
    ],
    tech: ["Kotlin", "Android", "Bluetooth LE", "vLLM"],
    color: "cyber-yellow"
  },
  {
    role: "AI and Product Engineering Intern",
    company: "LrnAi Technologies",
    period: "July 2026 – October 2026",
    description: "Built ELIE, the AI tutor in the LrnAi app, now on Google Play.",
    highlights: [
      "Got the right textbook passage into the top 3 results 90% of the time, up from 25%.",
      "Built a checker that catches 12 of 13 wrong answers in AI-made quizzes.",
      "Roughly halved the AI cost per student.",
    ],
    tech: ["Node.js", "pgvector", "Gemini", "Redis"],
    color: "electric-cyan"
  },
  {
    role: "AI / Backend Engineer (Freelance)",
    company: "Flyio.ai",
    period: "July 2026 – Present",
    description: "The search and itinerary backend for a travel planner.",
    highlights: [
      "Built hybrid search over travel knowledge: keyword and embedding results, reranked by ColBERTv2.",
      "When it doesn't know a place, it scrapes it, stores it and tries again.",
    ],
    tech: ["FastAPI", "Qdrant", "Fly.io"],
    color: "punch-pink"
  },
  {
    role: "AI/ML Developer Intern",
    company: "Astron Financial Advisors",
    period: "June 2025 – August 2025",
    description: "My first internship: AI for lawyers and accountants.",
    highlights: [
      "Built a case-brief generator for 250+ page judgments that cut review time by about 40%.",
      "Automated GST reconciliation across 1,200+ invoices.",
    ],
    tech: ["Python", "Flask", "FAISS", "Docker"],
    color: "white"
  },
  {
    role: "Tech Lead & Core Member",
    company: "GDG on Campus — Galgotias University",
    period: "2025 – Present",
    description: "I co-founded our university's Google Developer Groups chapter, and spend most of my time convincing people that debugging is, in fact, part of programming.",
    highlights: [
      "Helped run a 100+ person hackathon and 10+ events.",
      "Mentor students on AI and backend projects.",
    ],
    tech: ["Mentoring", "Events"],
    color: "punch-pink"
  }
];

// Extra facts for KurianGPT (/api/chat) that the page doesn't show.
export const assistantNotes = [
  "Kurian doesn't name the client or the sites of his Enestock smart-glasses work publicly. If asked, say they aren't public.",
  "Clarad is Kurian's own side project with two friends, not internship work.",
  "Kurian gave the talk 'One Human, Ten AI Agents' at Galgotias University on 29 November 2026 and built Crew Canvas as its live demo.",
  "Huzuri is Kurian's own project, separate from his Enestock internship. Its parts: a FastAPI + PostgreSQL backend, a Next.js web app, a Kotlin Android app, and an assistant on the Claude API.",
  "TwinlyAI internals: a LangGraph ReAct agent on Groq; GitHub code indexed in Qdrant; voice via Groq Whisper speech-to-text and edge-tts; CI/CD with GitHub Actions to Amazon ECR and AWS App Runner.",
  "At LrnAi, Kurian also built a Bayesian Knowledge Tracing model of what each student has mastered.",
  "Agent Notch is a solo project.",
  "Hackathon results: Kurian's team placed 2nd Runner-Up (third place) at GDG Noida Buildethon with SentraSec AI; Kurian wrote its AI core. He also built SHIELD and VanDisha for Smart India Hackathon.",
  "TriRank's status: a research preprint (2026), not yet published at a venue.",
  "TriRank: Kurian is first author. The work was done at Galgotias University and run on the college DGX, using bm25s and chunked exact GPU search over all 8.8M MS MARCO passages.",
  "At GDG on Campus, Kurian runs workshops, including 'Build Your Own Copilot' (FastAPI, LangChain, Ollama, Chroma RAG, CrewAI).",
  "Other skills: Python, TypeScript, Java, C, SQL, LangGraph, Qdrant, pgvector, OpenRouter, JWT/OAuth, Twilio, GitHub Actions, Expo, Streamlit, Electron, Kotlin.",
];
