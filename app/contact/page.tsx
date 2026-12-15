"use client";

import { useState, type FormEvent } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { AlertCircle, ArrowUpRight, Clock, Loader2, Mail, MapPin } from "lucide-react";
import Link from "next/link";
import { SectionArt } from "@/components/section-art";
import { SplitHeading } from "@/components/split-heading";
import { FormSuccess } from "@/components/form-success";

const EMAIL = "joshuaugwu89@gmail.com";
type Errors = Partial<Record<"name" | "email" | "message", string>>;

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState("");

  function validate(): Errors {
    const next: Errors = {};
    if (!name.trim()) next.name = "Enter your name.";
    if (!email.trim()) next.email = "Enter your email so I can reply.";
    else if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = "That email doesn't look right — check for typos.";
    if (!message.trim()) next.message = "Write a short message.";
    return next;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(`contact-${Object.keys(found)[0]}`)?.focus();
      return;
    }
    setSubmitting(true);
    try {
      await addDoc(collection(db, "messages"), {
        type: "contact",
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim() || null,
        description: message.trim(),
        read: false,
        createdAt: serverTimestamp(),
      });
      setSubmitted(true);
    } catch {
      setError(`Your message couldn't be sent. Your text is still here — try again, or email ${EMAIL} directly.`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="hero-glow entry-form">
      <div className="container-page grid gap-12 py-16 sm:py-20 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-0 lg:py-24">
        <div className="lg:col-span-5 lg:row-start-1">
          <SectionArt name="contact"/>
          <p className="eyebrow fade-up">Contact</p>
          <SplitHeading text="Get in touch." className="display-lg mt-6" />
          <p className="lead fade-up mt-6 max-w-md" style={{ ["--d" as string]: "300ms" }}>
            Send a question, share feedback on a tool or tell me about a collaboration.
          </p>
        </div>

        <div className="fade-up lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1" style={{ ["--d" as string]: "240ms" }}>
          {submitted ? (
            <FormSuccess title="Message sent" body="Thanks for reaching out. I'll get back to you within 24 hours." />
          ) : (
            <form onSubmit={handleSubmit} noValidate className="card card-shadow space-y-6 p-6 sm:p-8">
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="label">Your name</label>
                  <input id="contact-name" type="text" autoComplete="name" value={name} onChange={(e) => { setName(e.target.value); if (errors.name) setErrors((x) => ({ ...x, name: undefined })); }} aria-invalid={!!errors.name} aria-describedby={errors.name ? "contact-name-error" : undefined} className="field" />
                  {errors.name && <p id="contact-name-error" className="field-error">{errors.name}</p>}
                </div>
                <div>
                  <label htmlFor="contact-email" className="label">Email</label>
                  <input id="contact-email" onBlur={() => { if (email.trim() && !/^\S+@\S+\.\S+$/.test(email.trim())) setErrors((x) => ({ ...x, email: "That email doesn't look right — check for typos." })); }} type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => { setEmail(e.target.value); if (errors.email) setErrors((x) => ({ ...x, email: undefined })); }} placeholder="you@example.com" aria-invalid={!!errors.email} aria-describedby={errors.email ? "contact-email-error" : undefined} className="field" />
                  {errors.email && <p id="contact-email-error" className="field-error">{errors.email}</p>}
                </div>
              </div>
              <div>
                <label htmlFor="contact-subject" className="label">Subject <span className="hint">(optional)</span></label>
                <input id="contact-subject" type="text" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="What is this about?" className="field" />
              </div>
              <div>
                <label htmlFor="contact-message" className="label">Message</label>
                <textarea id="contact-message" value={message} onChange={(e) => { setMessage(e.target.value); if (errors.message) setErrors((x) => ({ ...x, message: undefined })); }} rows={6} placeholder="Tell me a bit about it…" aria-invalid={!!errors.message} aria-describedby={errors.message ? "contact-message-error" : undefined} className="field" />
                {errors.message && <p id="contact-message-error" className="field-error">{errors.message}</p>}
              </div>
              {error && <p role="alert" className="alert alert-error"><AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />{error}</p>}
              <button type="submit" disabled={submitting} className="btn btn-brand w-full sm:w-auto">
                {submitting ? <><Loader2 size={16} className="animate-spin" aria-hidden="true" /> Sending…</> : <>Send message <ArrowUpRight size={16} className="arrow" aria-hidden="true" /></>}
              </button>
            </form>
          )}
        </div>
        <div className="lg:col-span-5 lg:row-start-2">
          <ul className="fade-up space-y-4 border-t lg:mt-10 border-border pt-8 text-base" style={{ ["--d" as string]: "380ms" }}>
            <li><a href={`mailto:${EMAIL}`} className="group inline-flex items-center gap-3 font-medium hover:text-brand"><Mail size={18} className="text-fg-muted" aria-hidden="true" /><span className="link-underline">{EMAIL}</span></a></li>
            <li className="flex items-center gap-3 text-fg-muted"><Clock size={18} aria-hidden="true" /> Replies within 24 hours</li>
            <li className="flex items-center gap-3 text-fg-muted"><MapPin size={18} aria-hidden="true" /> Enugu, Nigeria (WAT, UTC+1)</li>
          </ul>
          <div className="fade-up mt-10 rounded-md bg-surface-raised p-6" style={{ ["--d" as string]: "440ms" }}>
            <p className="font-medium">Have a full project in mind?</p>
            <p className="mt-1 text-sm text-fg-muted">Use the project brief to tell me about the product and how you’d like to work together.</p>
            <Link href="/hire" className="group mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand">Start a project <ArrowUpRight size={16} className="arrow" aria-hidden="true" /></Link>
          </div>
        </div>
      </div>
    </main>
  );
}
