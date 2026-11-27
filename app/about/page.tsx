import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, GraduationCap, MapPin, Rocket } from "lucide-react";
import { SplitHeading } from "@/components/split-heading";
import { Process } from "@/components/process";
import { ContactCta } from "@/components/contact-cta";
import { ScrollReveal } from "@/components/scroll-reveal";

export const metadata: Metadata = { title: "About", description: "Joshua Ugwu — final-year Computer Science student at ESUT and an independent product builder from Enugu." };

const FACTS = [
  { icon: MapPin, title: "Based in Enugu", body: "Working with people and teams anywhere." },
  { icon: GraduationCap, title: "Computer Science, ESUT", body: "Graduating August 2026." },
  { icon: Rocket, title: "Builder by default", body: "I like ambiguity, systems, and getting things live." },
];

export default function AboutPage() {
  return (
    <main>
      <section className="hero-glow border-b border-border">
        <div className="container-page grid gap-12 py-16 sm:py-20 lg:grid-cols-12 lg:py-28">
          <div className="lg:col-span-7">
            <p className="eyebrow fade-up">About Joshua</p>
            <SplitHeading text="I'm interested in the moment software becomes genuinely useful." highlight={["useful"]} className="display-lg mt-6" />
            <p className="lead fade-up mt-8 max-w-2xl" style={{ ["--d" as string]: "520ms" }}>
              I&apos;m Joshua Ugwu — a final-year Computer Science student at ESUT and an independent product builder from Enugu. I started by turning problems around me into software, then kept going: education tools, operational platforms, AI-assisted workflows, and ventures built for Nigeria.
            </p>
            <div className="fade-up mt-10 flex flex-wrap gap-3" style={{ ["--d" as string]: "600ms" }}>
              <Link href="/hire" className="btn btn-primary group">Work with me <ArrowUpRight size={16} className="arrow" aria-hidden="true" /></Link>
              <Link href="/projects" className="btn btn-secondary">See the work</Link>
            </div>
          </div>
          <aside aria-label="Quick facts" className="fade-up lg:col-span-4 lg:col-start-9 lg:self-end" style={{ ["--d" as string]: "400ms" }}>
            <ul className="card card-shadow divide-y divide-border">
              {FACTS.map(({ icon: Icon, title, body }) => (
                <li key={title} className="flex gap-4 p-6">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-sm bg-brand-soft text-brand"><Icon size={18} aria-hidden="true" /></span>
                  <span>
                    <span className="block font-medium">{title}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-fg-muted">{body}</span>
                  </span>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>

      <section aria-labelledby="story-title" className="container-page section">
        <ScrollReveal className="grid gap-8 lg:grid-cols-12">
          <h2 id="story-title" className="display-md lg:col-span-5">Shipping since before final year.</h2>
          <div className="space-y-5 text-lg leading-relaxed text-fg-muted lg:col-span-6 lg:col-start-7">
            <p>Somewhere between coursework and deadlines I started shipping real apps for real problems around me, and never really stopped.</p>
            <p>Now I split my time between client work, my own ventures, and helping other Nigerian students build the same way — by doing it, not just reading about it.</p>
          </div>
        </ScrollReveal>
      </section>

      <div className="border-t border-border"><Process /></div>
      <ContactCta />
    </main>
  );
}
