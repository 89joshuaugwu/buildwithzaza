import type { Project } from "./projects";

// Published tools that predate their portfolio entries. A matching CMS slug
// takes precedence, including its gallery, copy and sort order.
export const tools: Project[] = [
  {
    slug: "zazaguard",
    title: "ZazaGuard",
    category: "product",
    order: 0,
    summary:
      "A local security review for developers. Check a project’s code, dependencies and AI agent settings, then trace each finding back to a file.",
    problem:
      "A security report is hard to act on when it skips the source of a finding. I wanted to be able to open the file and check the evidence myself.",
    approach:
      "I built a local scanner that developers can run from the command line or connect to an AI assistant through MCP. The report pairs each finding with its location and a next step.",
    outcome:
      "ZazaGuard is available as an open-source npm package. Developers can run the local checks without an API key.",
    stack: ["MCP", "Node.js", "CLI"],
    liveUrl: "https://zazaguard.vercel.app",
    repoUrl: "https://github.com/89joshuaugwu/zazaguard-mcp",
    images: ["/studio/guard.webp"],
    featured: false,
    ventureSpotlight: false,
  },
  {
    slug: "zazalens",
    title: "ZazaLens",
    category: "product",
    order: 0,
    summary:
      "An on-device inspector for hidden image and document metadata, with a text checker for invisible characters.",
    problem:
      "A photo can carry a location, a document can include an author’s name, and pasted text can contain characters you can’t see.",
    approach:
      "I designed separate inspection flows for images, documents and text. People can review the information locally before deciding what to share.",
    outcome: "ZazaLens runs in the browser and also connects to AI assistants over MCP.",
    stack: ["MCP", "JavaScript", "Web APIs"],
    liveUrl: "https://zazalens.vercel.app",
    images: ["/studio/lens.webp"],
    featured: false,
    ventureSpotlight: false,
  },
];

export function withTools(projects: Project[]) {
  return [...tools.filter((tool) => !projects.some((p) => p.slug === tool.slug)), ...projects].sort(
    (a, b) => a.order - b.order,
  );
}
