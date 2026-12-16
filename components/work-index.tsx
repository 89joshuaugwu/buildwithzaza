import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/data/projects";
import { ProjectCover } from "./project-cover";

export function WorkIndex({ projects, selected }: { projects: Project[]; selected: Project[] }) {
  const rest = projects.filter((p) => !selected.includes(p));
  const list = rest.slice(0, 5);
  return (
    <section className="catalogue container-page" aria-labelledby="catalogue-title">
      <div className="catalogue-top">
        <h2 id="catalogue-title" className="poster-type">
          More work<i>.</i>
        </h2>
        <Link href="/projects" className="text-link">
          All projects ({projects.length}) <ArrowUpRight size={19} />
        </Link>
      </div>
      <ul>
        {list.map((p, i) => (
          <li key={p.slug}>
            <Link href={"/projects/" + p.slug}>
              <span className="fine">0{i + 1}</span>
              <h3>{p.title}</h3>
              <span className="proof">
                <ProjectCover project={p} index={i} />
              </span>
              <span className="stack">{p.stack.slice(0, 3).join(" / ")}</span>
              <ArrowUpRight className="jump" strokeWidth={1.4} />
            </Link>
          </li>
        ))}
      </ul>
      <div className="notes">
        <p>
          My independent projects started with a question I had at university. What grades would I need next
          semester to reach my target?
        </p>
        <div>
          <Link href="/about" className="text-link">
            My story <ArrowUpRight size={18} />
          </Link>
          <Link href="/ventures" className="text-link">
            My ventures <ArrowUpRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}
