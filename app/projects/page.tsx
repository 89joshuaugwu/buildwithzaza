import type { Metadata } from "next";
import { ProjectsGrid } from "@/components/projects-grid";
import { SectionArt } from "@/components/section-art";
import { SplitHeading } from "@/components/split-heading";
import { getProjects } from "@/lib/data/get-projects";

export const revalidate = 60;
export const metadata: Metadata = { title: "Work", description: "Client platforms, student systems, AI tools and independent ventures built by Joshua Ugwu." };

export default async function ProjectsPage() {
  const projects = await getProjects();
  return (
    <main className="hero-glow">
      <section className="container-page pb-24 pt-16 sm:pt-20">
        <div className="page-intro">
          <div>
        <p className="eyebrow fade-up">Work archive</p>
        <SplitHeading text="All projects." className="display-lg mt-6 max-w-4xl" />
        <p className="lead fade-up mt-6 max-w-2xl" style={{ ["--d" as string]: "360ms" }}>
          {projects.length} projects, from campus apps to developer tools. Search by product or technology, or filter by the kind of work.
        </p>
          </div>
          <SectionArt name="projects"/>
        </div>
        <ProjectsGrid projects={projects} />
      </section>
    </main>
  );
}
