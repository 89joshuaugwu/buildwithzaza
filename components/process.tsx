import { ScrollReveal, RevealItem } from "./scroll-reveal";

const STEPS = [
  { title: "Understand the problem", body: "Build for a specific person with a real problem. I start with who it's for and what it has to change." },
  { title: "Make the useful path obvious", body: "Design the flow so the main job takes the fewest decisions, then sweat the details that build trust." },
  { title: "Ship, then learn", body: "Launch the smallest complete version, watch how it's used, and improve it with real feedback." },
];

export function Process() {
  return (
    <section aria-labelledby="process-title" className="container-page section">
      <ScrollReveal className="max-w-2xl">
        <p className="eyebrow">How I work</p>
        <h2 id="process-title" className="display-md mt-4">From messy idea to a product people use.</h2>
      </ScrollReveal>
      <ScrollReveal stagger as="ol" className="mt-12 grid gap-6 md:grid-cols-3">
        {STEPS.map((step, i) => (
          <RevealItem as="li" key={step.title}>
            <div className="h-full border-t-2 border-fg pt-6">
              <span className="font-display text-sm font-medium tabular-nums text-brand">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-4 font-display text-2xl font-semibold tracking-[-0.02em]">{step.title}</h3>
              <p className="mt-3 text-base leading-relaxed text-fg-muted">{step.body}</p>
            </div>
          </RevealItem>
        ))}
      </ScrollReveal>
    </section>
  );
}
