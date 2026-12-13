// The places on the home page KurianGPT can walk a visitor to. Home.tsx marks each with
// data-tour={id}; the chat route lists them for the model and drops any stop not listed here.
import { experienceData, featuredProjects, moreProjects, numbers, researchData, techArsenal } from "./data";
import { slug } from "./terminalData";

export const roleStop = (company: string) => `role:${slug(company.split(" — ")[0])}`;

export const tourStops = [
  // the project's card, opened: what it is and how he built it
  ...featuredProjects.map((p) => ({ id: `project:${slug(p.title)}`, what: `${p.title}, its card opened` })),
  ...moreProjects.map((p) => ({ id: `more:${slug(p.title)}`, what: `${p.title}, in the list of smaller projects` })),
  ...numbers.map((x, i) => ({ id: `number:${i + 1}`, what: `the big number ${x.n}: ${x.label}` })),
  { id: "about", what: "about him, in his own words" },
  { id: "photos", what: "photos from his talks and events" },
  { id: "research", what: "the TriRank paper" },
  { id: "score", what: `TriRank's result, ${researchData.benchmark.score} ${researchData.benchmark.metric}` },
  ...experienceData.map((e) => ({ id: roleStop(e.company), what: `${e.role}, ${e.company.split(" — ")[0]}` })),
  ...techArsenal.map((g) => ({ id: `tools:${slug(g.category)}`, what: `his ${g.category.replace(" // ", " / ").toLowerCase()} tools: ${g.skills.join(", ")}` })),
  { id: "contact", what: "the contact form and his email" },
  { id: "now", what: "what he's open to right now" },
];
