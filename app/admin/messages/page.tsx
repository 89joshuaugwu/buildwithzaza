"use client";

import { useEffect, useState } from "react";
import { collection, query, orderBy, onSnapshot, doc, updateDoc, deleteDoc, Timestamp } from "firebase/firestore";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { db } from "@/lib/firebase/client";
import { ChevronDown, Inbox, Mail, MailOpen, Phone, Trash2 } from "lucide-react";
import { AdminEmpty, AdminError, AdminListSkeleton, AdminPageHeader } from "@/components/admin/page-header";

interface Message {
  id: string;
  type: "contact" | "hire";
  name: string;
  email: string;
  phone?: string;
  whatsapp?: string;
  subject?: string;
  description: string;
  projectType?: string;
  contactPrefs?: string[];
  read: boolean;
  createdAt?: Timestamp;
}

const FILTERS = [
  { value: "all", label: "All" },
  { value: "hire", label: "Project requests" },
  { value: "contact", label: "Messages" },
] as const;

function when(ts?: Timestamp) {
  if (!ts) return "";
  const d = ts.toDate();
  const sameDay = d.toDateString() === new Date().toDateString();
  return sameDay ? d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : d.toLocaleDateString([], { day: "numeric", month: "short", year: d.getFullYear() === new Date().getFullYear() ? undefined : "numeric" });
}

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [filter, setFilter] = useState<"all" | "contact" | "hire">("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const q = query(collection(db, "messages"), orderBy("createdAt", "desc"));
    return onSnapshot(
      q,
      (snap) => { setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Message)); setStatus("ready"); },
      () => setStatus("error")
    );
  }, []);

  async function markRead(id: string, read: boolean) {
    await updateDoc(doc(db, "messages", id), { read });
  }

  async function remove(id: string, name: string) {
    if (!confirm(`Delete the message from ${name}? This can't be undone.`)) return;
    await deleteDoc(doc(db, "messages", id));
  }

  const filtered = messages.filter((m) => filter === "all" || m.type === filter);
  const unreadCount = messages.filter((m) => !m.read).length;

  return (
    <div className="space-y-8">
      <AdminPageHeader eyebrow="Inbox" title="Messages" description={status === "ready" ? `${unreadCount} unread of ${messages.length}` : "Contact and project requests from the site"} />

      <div role="group" aria-label="Filter messages" className="flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const count = f.value === "all" ? messages.length : messages.filter((m) => m.type === f.value).length;
          return (
            <button key={f.value} type="button" onClick={() => setFilter(f.value)} aria-pressed={filter === f.value} className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors duration-150 ${filter === f.value ? "border-fg bg-fg text-bg" : "border-border text-fg-muted hover:text-fg"}`}>
              {f.label} <span className="text-xs tabular-nums opacity-70">{count}</span>
            </button>
          );
        })}
      </div>

      {status === "loading" && <AdminListSkeleton />}
      {status === "error" && <AdminError message="Messages couldn't load. Check your connection or that the Firestore rules are published." />}
      {status === "ready" && filtered.length === 0 && (
        <AdminEmpty icon={<Inbox size={20} aria-hidden="true" />} title={messages.length ? "Nothing in this view" : "Inbox zero"} body={messages.length ? "Try another filter." : "New messages from /contact and /hire appear here in real time."} />
      )}

      {status === "ready" && filtered.length > 0 && (
        <ul className="card divide-y divide-border overflow-hidden">
          {filtered.map((m) => {
            const expanded = expandedId === m.id;
            return (
              <li key={m.id} className={m.read ? "" : "bg-brand-soft/40"}>
                <div className="flex items-start gap-2 p-2 sm:p-3">
                  <button
                    type="button"
                    onClick={() => { setExpandedId(expanded ? null : m.id); if (!m.read) markRead(m.id, true); }}
                    aria-expanded={expanded}
                    aria-controls={`msg-${m.id}`}
                    className="flex min-w-0 flex-1 items-start gap-3 rounded-sm p-2 text-left hover:bg-surface-raised"
                  >
                    <span aria-hidden="true" className={`mt-2 h-2 w-2 shrink-0 rounded-full ${m.read ? "bg-transparent" : "bg-brand"}`} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className={`truncate text-base ${m.read ? "font-normal" : "font-medium"}`}>{m.name}</span>
                        <span className="shrink-0 text-xs text-fg-muted">{m.type === "hire" ? "Project request" : "Message"}</span>
                        <span className="ml-auto shrink-0 text-xs text-fg-muted">{when(m.createdAt)}</span>
                      </span>
                      <span className="mt-1 block truncate text-sm text-fg-muted">{m.subject || m.description}</span>
                      {!m.read && <span className="sr-only">Unread</span>}
                    </span>
                    <ChevronDown size={18} className={`mt-1 shrink-0 text-fg-muted transition-transform duration-200 ${expanded ? "rotate-180" : ""}`} aria-hidden="true" />
                  </button>
                  <div className="flex shrink-0 items-center">
                    <button type="button" onClick={() => markRead(m.id, !m.read)} className="grid h-11 w-11 place-items-center rounded-sm text-fg-muted hover:bg-surface-raised hover:text-fg" aria-label={m.read ? `Mark message from ${m.name} as unread` : `Mark message from ${m.name} as read`} title={m.read ? "Mark unread" : "Mark read"}>
                      {m.read ? <MailOpen size={18} aria-hidden="true" /> : <Mail size={18} aria-hidden="true" />}
                    </button>
                    <button type="button" onClick={() => remove(m.id, m.name)} className="grid h-11 w-11 place-items-center rounded-sm text-fg-muted hover:bg-danger-soft hover:text-danger" aria-label={`Delete message from ${m.name}`} title="Delete">
                      <Trash2 size={18} aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div
                      id={`msg-${m.id}`}
                      initial={reduce ? false : { opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0, transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] } }}
                      exit={{ opacity: 0, transition: { duration: 0.15 } }}
                      className="px-4 pb-6 sm:pl-12 sm:pr-6"
                    >
                      {m.subject && <p className="font-medium">{m.subject}</p>}
                      <p className="mt-2 whitespace-pre-wrap text-base leading-relaxed text-fg">{m.description}</p>
                      <dl className="mt-6 grid gap-4 rounded-sm bg-surface-raised p-4 text-sm sm:grid-cols-2">
                        <div><dt className="text-fg-muted">Email</dt><dd className="mt-1"><a href={`mailto:${m.email}`} className="font-medium text-brand hover:underline">{m.email}</a></dd></div>
                        {m.phone && <div><dt className="text-fg-muted">Phone</dt><dd className="mt-1"><a href={`tel:${m.phone}`} className="inline-flex items-center gap-1 font-medium hover:text-brand"><Phone size={14} aria-hidden="true" />{m.phone}</a></dd></div>}
                        {m.whatsapp && <div><dt className="text-fg-muted">WhatsApp</dt><dd className="mt-1"><a href={`https://wa.me/${m.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="font-medium hover:text-brand">{m.whatsapp}</a></dd></div>}
                        {m.projectType && <div><dt className="text-fg-muted">Project type</dt><dd className="mt-1 font-medium capitalize">{m.projectType}</dd></div>}
                        {m.contactPrefs?.length ? <div><dt className="text-fg-muted">Prefers</dt><dd className="mt-1 font-medium capitalize">{m.contactPrefs.join(", ")}</dd></div> : null}
                      </dl>
                      <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || "your message"}`)}`} className="btn btn-primary btn-sm mt-4"><Mail size={16} aria-hidden="true" /> Reply by email</a>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
