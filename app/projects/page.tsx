import type { Metadata } from "next";
import { ProjectsGrid } from "@/components/projects-grid";
import { SplitHeading } from "@/components/split-heading";
import { getProjects } from "@/lib/data/get-projects";

export const revalidate = 60;
export const metadata: Metadata = { title: "Work", description: "Client platforms, student systems, AI tools and independent ventures built by Joshua Ugwu." };

export default async function ProjectsPage() {
  const projects = await getProjects();
  return (
    <main className="hero-glow">
      <section className="container-page pb-24 pt-16 sm:pt-20">
        <p className="eyebrow fade-up">Work archive</p>
        <SplitHeading text="A record of things I've made work." className="display-lg mt-6 max-w-4xl" />
        <p className="lead fade-up mt-6 max-w-2xl" style={{ ["--d" as string]: "360ms" }}>
          {projects.length} projects across client operations, student systems, AI tools, and independent ventures. Open any one to see the decisions behind it.
        </p>
        <ProjectsGrid projects={projects} />
      </section>
    </main>
  );
}
