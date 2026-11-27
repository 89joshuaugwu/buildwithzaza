import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What personal data buildwithzaza collects, why, where it is stored, and how to have it deleted.",
};

const UPDATED = "26 November 2026";
const EMAIL = "joshuaugwu89@gmail.com";

const SECTIONS: { title: string; body: React.ReactNode }[] = [
  {
    title: "Who I am",
    body: <p>buildwithzaza is the portfolio and studio of Joshua Ugwu, a software engineer based in Enugu, Nigeria. I am responsible for the personal data described here. You can reach me at <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>,
  },
  {
    title: "What I collect, and when",
    body: <ul>
      <li><strong>Contact form:</strong> your name, email address, subject and message.</li>
      <li><strong>Start a project form:</strong> the type of project, your description of it, your name and email address, and, if you choose to give them, your phone and WhatsApp numbers and how you prefer to be contacted.</li>
      <li><strong>Shop purchases:</strong> your email address, the product you bought, the amount and the Paystack payment reference. Your card or bank details go directly to Paystack and never reach this site.</li>
      <li><strong>Access codes</strong> for restricted products are checked against a scrambled (hashed) copy; the codes themselves are not stored.</li>
    </ul>,
  },
  {
    title: "What I don't collect",
    body: <p>This site has no analytics, advertising or tracking cookies, and I do not sell, rent or share your data for marketing. Your light or dark theme choice is saved in your own browser and is never sent to me.</p>,
  },
  {
    title: "Why I use it",
    body: <ul>
      <li>To reply to your message or project request and to work with you if we agree to.</li>
      <li>To deliver products you buy and to keep a record of the order.</li>
      <li>To keep the site secure and working.</li>
    </ul>,
  },
  {
    title: "Where it is stored, and who helps",
    body: <ul>
      <li><strong>Google Firebase</strong> stores form messages and order records.</li>
      <li><strong>Paystack</strong> processes payments under its own privacy policy.</li>
      <li><strong>Vercel</strong> hosts the site and, like any web host, keeps short-lived technical logs such as IP addresses.</li>
      <li><strong>Cloudinary</strong> hosts the images on this site. It receives no personal data from you.</li>
    </ul>,
  },
  {
    title: "LinkedIn",
    body: <p>I use LinkedIn&apos;s official API only to publish posts that I have written and approved to my own LinkedIn profile and company page. This does not read, store or use data about visitors to this site or other LinkedIn members.</p>,
  },
  {
    title: "How long I keep it",
    body: <p>Messages are kept for as long as they are useful for our conversation or project. Order records are kept for accounting. You can ask me to delete your data at any time.</p>,
  },
  {
    title: "Your rights",
    body: <p>In line with the Nigeria Data Protection Act 2023, you can ask to see the personal data I hold about you, correct it, or have it deleted. Email <a href={`mailto:${EMAIL}`}>{EMAIL}</a> and I will reply within 30 days.</p>,
  },
  {
    title: "Changes",
    body: <p>If this policy changes, the new version will appear on this page with a new date.</p>,
  },
];

export default function PrivacyPage() {
  return <main className="hero-glow">
    <article className="container-page grid gap-12 py-16 sm:py-20 lg:grid-cols-12 lg:py-24">
      <header className="lg:col-span-4">
        <div className="lg:sticky lg:top-28">
          <p className="eyebrow fade-up">Privacy</p>
          <h1 className="display-lg fade-up mt-6" style={{ ["--d" as string]: "80ms" }}>Privacy policy</h1>
          <p className="lead fade-up mt-6" style={{ ["--d" as string]: "160ms" }}>The short version: I only collect what you send me through the forms and the shop, I use it to reply and deliver, and I never sell it.</p>
          <p className="mt-4 text-xs text-fg-muted">Last updated {UPDATED}</p>
          <nav aria-label="On this page" className="mt-8 hidden border-t border-border pt-6 lg:block">
            <ol className="space-y-2 text-sm">
              {SECTIONS.map((s, i) => <li key={s.title}><a href={`#s-${i}`} className="text-fg-muted hover:text-fg">{s.title}</a></li>)}
            </ol>
          </nav>
        </div>
      </header>
      <div className="lg:col-span-7 lg:col-start-6">
        <div className="divide-y divide-border border-y border-border">
          {SECTIONS.map((s, i) => <section key={s.title} id={`s-${i}`} className="scroll-mt-28 py-8">
            <h2 className="font-display text-2xl font-semibold tracking-[-0.02em]">{s.title}</h2>
            <div className="mt-4 max-w-[65ch] space-y-3 text-base leading-relaxed text-fg-muted [&_a]:font-medium [&_a]:text-brand [&_a:hover]:underline [&_strong]:font-medium [&_strong]:text-fg [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">{s.body}</div>
          </section>)}
        </div>
        <p className="mt-10 text-base text-fg-muted">Questions? <Link href="/contact" className="font-medium text-brand hover:underline">Send me a message</Link>.</p>
      </div>
    </article>
  </main>;
}
