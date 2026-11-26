import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/footer";

export const metadata: Metadata = {
  title: "Privacy policy | buildwithzaza",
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
  return <div className="site-grain"><main className="page-glow">
    <article className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:py-28">
      <p className="eyebrow">Privacy</p>
      <h1 className="mt-6 font-display text-5xl font-bold leading-[.9] tracking-[-.07em] sm:text-6xl">Privacy policy</h1>
      <p className="mt-6 text-lg leading-8 text-fg-muted">The short version: I only collect what you send me through the forms and the shop, I use it to reply and deliver, and I never sell it.</p>
      <p className="mt-3 font-mono text-xs text-fg-muted">Last updated {UPDATED}</p>
      <div className="mt-12 space-y-10">
        {SECTIONS.map((s) => <section key={s.title}>
          <h2 className="font-display text-2xl font-bold tracking-[-.045em]">{s.title}</h2>
          <div className="mt-3 space-y-3 leading-7 text-fg-muted [&_a]:font-semibold [&_a]:text-brand [&_a:hover]:underline [&_strong]:text-fg [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">{s.body}</div>
        </section>)}
      </div>
      <p className="mt-14 text-sm text-fg-muted">Questions? <Link href="/contact" className="font-semibold text-brand hover:underline">Send me a message</Link>.</p>
    </article>
  </main><Footer /></div>;
}
