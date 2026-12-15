import { ScrollReveal } from "./scroll-reveal";

const steps = [
  [
    "First conversation",
    "We walk through the job someone needs to do, what currently slows them down and how we’ll know the product helps.",
  ],
  [
    "Working prototype",
    "I map the main flow, build a version you can try and use your feedback to settle the details before the full build.",
  ],
  [
    "Launch and handover",
    "I connect the services, test the critical paths and walk you through the live product. We decide what to improve from real use.",
  ],
];

export function Process() {
  return (
    <section aria-labelledby="process-title" className="container-page section">
      <ScrollReveal>
        <p className="eyebrow">Client projects</p>
        <h2 id="process-title" className="headline">
          How I work<span>.</span>
        </h2>
      </ScrollReveal>
      <ScrollReveal stagger as="ol" className="case-story mt-12 !max-w-none">
        {steps.map(([label, body], i) => (
          <li key={label}>
            <div>
              <span className="fine text-brand">0{i + 1}</span>
              <h3 className="text-2xl">{label}</h3>
              <p className="text-fg-muted">{body}</p>
            </div>
          </li>
        ))}
      </ScrollReveal>
    </section>
  );
}
