"use client";

import { useId, useMemo, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { Search, X } from "lucide-react";
import type { Project, ProjectCategory } from "@/lib/data/projects";
import { ProjectCard } from "./project-card";

const FILTERS: { label: string; value: ProjectCategory | "all" }[] = [
  { label: "All work", value: "all" },
  { label: "Client work", value: "client" },
  { label: "Products", value: "product" },
  { label: "Ventures", value: "venture" },
  { label: "Collaborations", value: "collaboration" },
];

function isVenture(project: Project) {
  return project.category === "venture" || project.ventureSpotlight;
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export function ProjectsGrid({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<ProjectCategory | "all">("all");
  const [query, setQuery] = useState("");
  const reduce = useReducedMotion();
  const searchId = useId();

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: projects.length };
    for (const p of projects) c[p.category] = (c[p.category] ?? 0) + 1;
    c.venture = projects.filter(isVenture).length;
    return c;
  }, [projects]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects
      .filter((p) => (filter === "all" || p.category === filter || (filter==="venture" && isVenture(p))) && (!q || `${p.title} ${p.summary} ${p.stack.join(" ")}`.toLowerCase().includes(q)))
      .sort((a, b) => a.order - b.order);
  }, [projects, filter, query]);

  const filters = FILTERS.filter((f) => f.value === "all" || counts[f.value]);

  return (
    <div className="mt-12">
      <div className="project-filters sticky top-16 z-30 -mx-4 flex flex-col gap-4 border-y border-border bg-bg px-4 py-4 sm:mx-0 sm:px-0 md:top-[4.5rem] xl:flex-row xl:items-center xl:justify-between">
        <LayoutGroup id="filters">
          <div role="group" aria-label="Filter by type" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 lg:pb-0">
            {filters.map((item) => {
              const active = filter === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setFilter(item.value)}
                  aria-pressed={active}
                  className={`relative flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors duration-150 ${active ? "text-bg" : "text-fg-muted hover:text-fg"}`}
                >
                  {active && <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full bg-fg" transition={reduce ? { duration: 0 } : { duration: 0.3, ease: EASE_OUT }} />}
                  <span className="relative">{item.label}</span>
                  <span className={`relative text-xs tabular-nums ${active ? "text-bg/70" : "text-fg-muted"}`}>{counts[item.value] ?? 0}</span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>
        <div className="relative xl:w-72">
          <label htmlFor={searchId} className="sr-only">Search projects</label>
          <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-fg-muted" size={16} aria-hidden="true" />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or stack"
            className="field !mt-0 pl-10 pr-10"
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-1 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-sm text-fg-muted hover:text-fg">
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">{visible.length} {visible.length === 1 ? "project" : "projects"} shown</p>

      {visible.length ? (
        <motion.ul layout={!reduce} className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map((project, index) => (
              <motion.li
                key={project.slug}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE_OUT } }}
                exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.15, ease: [0.7, 0, 0.84, 0] } }}
              >
                <ProjectCard project={project} index={index} headingLevel="h2" />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      ) : (
        <div className="mt-10 rounded-md border border-dashed border-border-strong px-6 py-16 text-center">
          <Search className="mx-auto text-fg-muted" size={24} aria-hidden="true" />
          <p className="mt-4 font-display text-xl font-semibold">No projects match &ldquo;{query}&rdquo;</p>
          <p className="mt-2 text-sm text-fg-muted">Try a technology like &ldquo;Firebase&rdquo;, or clear the filters.</p>
          <button type="button" onClick={() => { setQuery(""); setFilter("all"); }} className="btn btn-secondary btn-sm mt-6">Clear search and filters</button>
        </div>
      )}
    </div>
  );
}
