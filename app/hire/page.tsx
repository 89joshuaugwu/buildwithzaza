"use client";

import { useState, type FormEvent } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { AlertCircle, ArrowUpRight, Bot, Check, Globe, Loader2, Smartphone, Sparkles } from "lucide-react";
import { SectionArt } from "@/components/section-art";
import { SplitHeading } from "@/components/split-heading";
import { FormSuccess } from "@/components/form-success";

type ProjectType = "web" | "mobile" | "ai" | "other";
type ContactPref = "whatsapp" | "email" | "phone";
type Errors = Partial<Record<"projectType" | "description" | "name" | "email", string>>;

const PROJECT_TYPES: { value: ProjectType; label: string; hint: string; icon: typeof Globe }[] = [
  { value: "web", label: "Web app", hint: "Website or platform", icon: Globe },
  { value: "mobile", label: "Mobile app", hint: "iOS or Android", icon: Smartphone },
  { value: "ai", label: "AI system", hint: "Chatbot, automation, AI tool", icon: Bot },
  { value: "other", label: "Something else", hint: "Tell me about it", icon: Sparkles },
];

const CONTACT_OPTIONS: { value: ContactPref; label: string; hint: string }[] = [
  { value: "whatsapp", label: "WhatsApp", hint: "Fastest — I reply here most" },
  { value: "email", label: "Email", hint: "Good for detail and attachments" },
  { value: "phone", label: "Phone call", hint: "For a quick conversation" },
];

const STEPS = ["You send the brief", "I reply within a day with questions", "We agree scope, timeline and price", "I build, you see progress weekly"];

export default function HirePage() {
  const [projectType, setProjectType] = useState<ProjectType | "">("");
  const [description, setDescription] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [contactPrefs, setContactPrefs] = useState<ContactPref[]>(["whatsapp"]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState("");

  function toggleContactPref(pref: ContactPref) {
    setContactPrefs((prev) => (prev.includes(pref) ? prev.filter((p) => p !== pref) : [...prev, pref]));
  }

  function validate(): Errors {
    const next: Errors = {};
    if (!projectType) next.projectType = "Choose what you want built.";
    if (!description.trim()) next.description = "Describe the project in a few sentences.";
    if (!name.trim()) next.name = "Enter your name.";
    if (!email.trim()) next.email = "Enter your email.";
    else if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = "That email doesn't look right — check for typos.";
    return next;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const found = validate();
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(first === "projectType" ? "hire-type-web" : `hire-${first}`)?.focus();
      return;
    }
    setSubmitting(true);
    try {
      await addDoc(collection(db, "messages"), {
        type: "hire",
        projectType,
        description: description.trim(),
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || null,
        whatsapp: whatsapp.trim() || null,
        contactPrefs,
        read: false,
        createdAt: serverTimestamp(),
      });
      setSubmitted(true);
    } catch {
      setError("Your request couldn't be sent. Everything you typed is still here — try again, or message me on WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="hero-glow entry-form">
      <div className="container-page grid gap-12 py-16 sm:py-20 lg:grid-cols-12 lg:py-24">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <SectionArt name="hire"/>
            <p className="eyebrow fade-up">New project</p>
            <SplitHeading text="Start a project." className="display-lg mt-6" />
            <p className="lead fade-up mt-6" style={{ ["--d" as string]: "320ms" }}>Tell me who it’s for, what they need to do and any deadline you have in mind.</p>
            <ol className="fade-up mt-10 space-y-4 border-t border-border pt-8" style={{ ["--d" as string]: "400ms" }} aria-label="What happens next">
              {STEPS.map((step, i) => (
                <li key={step} className="flex gap-4 text-base">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-border-strong text-xs font-medium tabular-nums">{i + 1}</span>
                  <span className="pt-0.5 text-fg-muted">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="fade-up lg:col-span-7 lg:col-start-6" style={{ ["--d" as string]: "240ms" }}>
          {submitted ? (
            <FormSuccess title="Request sent" body={contactPrefs.includes("whatsapp") && (whatsapp.trim() || phone.trim()) ? "I'll reach out on WhatsApp first, usually within a day." : "I'll get back to you soon, usually within a day."} />
          ) : (
            <form onSubmit={handleSubmit} noValidate className="card card-shadow space-y-8 p-6 sm:p-8">
              <fieldset aria-describedby={errors.projectType ? "hire-type-error" : undefined}>
                <legend className="label">What do you want me to build?</legend>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {PROJECT_TYPES.map(({ value, label, hint, icon: Icon }) => {
                    const active = projectType === value;
                    return (
                      <label key={value} className={`relative flex cursor-pointer items-center gap-4 rounded-sm border p-4 transition-colors duration-150 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand ${active ? "border-brand bg-brand-soft" : "border-border hover:border-border-strong"}`}>
                        <input id={`hire-type-${value}`} type="radio" name="projectType" value={value} checked={active} onChange={() => { setProjectType(value); setErrors((x) => ({ ...x, projectType: undefined })); }} className="sr-only" />
                        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-sm ${active ? "bg-brand text-brand-fg" : "bg-surface-raised text-fg-muted"}`}><Icon size={18} aria-hidden="true" /></span>
                        <span>
                          <span className="block text-sm font-medium">{label}</span>
                          <span className="block text-sm text-fg-muted">{hint}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
                {errors.projectType && <p id="hire-type-error" className="field-error">{errors.projectType}</p>}
              </fieldset>

              <div>
                <label htmlFor="hire-description" className="label">Describe your project</label>
                <textarea id="hire-description" value={description} onChange={(e) => { setDescription(e.target.value); if (errors.description) setErrors((x) => ({ ...x, description: undefined })); }} rows={5} placeholder="Who is it for, what should it do, and is there a deadline?" aria-invalid={!!errors.description} aria-describedby={errors.description ? "hire-description-error" : undefined} className="field" />
                {errors.description && <p id="hire-description-error" className="field-error">{errors.description}</p>}
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="hire-name" className="label">Your name</label>
                  <input id="hire-name" type="text" autoComplete="name" value={name} onChange={(e) => { setName(e.target.value); if (errors.name) setErrors((x) => ({ ...x, name: undefined })); }} aria-invalid={!!errors.name} aria-describedby={errors.name ? "hire-name-error" : undefined} className="field" />
                  {errors.name && <p id="hire-name-error" className="field-error">{errors.name}</p>}
                </div>
                <div>
                  <label htmlFor="hire-email" className="label">Email</label>
                  <input id="hire-email" onBlur={() => { if (email.trim() && !/^\S+@\S+\.\S+$/.test(email.trim())) setErrors((x) => ({ ...x, email: "That email doesn't look right — check for typos." })); }} type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => { setEmail(e.target.value); if (errors.email) setErrors((x) => ({ ...x, email: undefined })); }} placeholder="you@example.com" aria-invalid={!!errors.email} aria-describedby={errors.email ? "hire-email-error" : undefined} className="field" />
                  {errors.email && <p id="hire-email-error" className="field-error">{errors.email}</p>}
                </div>
                <div>
                  <label htmlFor="hire-phone" className="label">Phone number <span className="hint">(optional)</span></label>
                  <input id="hire-phone" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+234…" className="field" />
                </div>
                <div>
                  <label htmlFor="hire-whatsapp" className="label">WhatsApp number <span className="hint">(optional)</span></label>
                  <input id="hire-whatsapp" type="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="+234…" className="field" />
                </div>
              </div>

              <fieldset>
                <legend className="label">How should I reach you? <span className="hint">Pick any that work</span></legend>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  {CONTACT_OPTIONS.map((opt) => {
                    const active = contactPrefs.includes(opt.value);
                    return (
                      <label key={opt.value} className={`flex cursor-pointer items-start gap-3 rounded-sm border p-4 transition-colors duration-150 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand ${active ? "border-brand bg-brand-soft" : "border-border hover:border-border-strong"}`}>
                        <input type="checkbox" checked={active} onChange={() => toggleContactPref(opt.value)} className="sr-only" />
                        <span aria-hidden="true" className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-[6px] border transition-colors duration-150 ${active ? "border-brand bg-brand text-brand-fg" : "border-border-strong"}`}>{active && <Check size={14} />}</span>
                        <span>
                          <span className="block text-sm font-medium">{opt.label}</span>
                          <span className="block text-sm text-fg-muted">{opt.hint}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              {error && <p role="alert" className="alert alert-error"><AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />{error}</p>}

              <div className="flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-fg-muted">Your details are only used to reply. <a href="/privacy" className="underline underline-offset-2 hover:text-fg">Privacy</a></p>
                <button type="submit" disabled={submitting} className="btn btn-brand w-full sm:w-auto">
                  {submitting ? <><Loader2 size={16} className="animate-spin" aria-hidden="true" /> Sending…</> : <>Send request <ArrowUpRight size={16} className="arrow" aria-hidden="true" /></>}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
