"use client";

import { useState } from "react";
import {
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaGithub,
  FaLinkedin,
  FaTwitter,
  FaPaperPlane,
  FaCheck,
  FaTimes,
} from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import AmbientBackground from "../components/AmbientBackground";
import MiniScenePanel from "../components/three/MiniScenePanel";
import {
  CONTACT_INTENTS,
  JOB_TYPES,
  PROJECT_BUDGETS,
  PROJECT_TIMELINES,
  PROJECT_TYPES,
  intentDescriptions,
  intentLabels,
  type ContactIntent,
} from "@/lib/contact";

interface FormData {
  name: string;
  email: string;
  subject: string;
  message: string;
  intent: ContactIntent;
  projectType: string;
  budget: string;
  timeline: string;
  companyName: string;
  website: string;
  jobType: string;
}

type FormStatus = "idle" | "loading" | "success" | "error";

const socials = [
  { icon: FaGithub, label: "GitHub", href: "https://github.com/hollali" },
  { icon: FaLinkedin, label: "LinkedIn", href: "https://www.linkedin.com/in/hollali-kelvin-18600b225/" },
  { icon: FaTwitter, label: "Twitter", href: "https://twitter.com/h_ollali" },
];

const contactInfo = [
  { icon: FaEnvelope, label: "Email", value: "dheztinykartel@gmail.com", href: "mailto:dheztinykartel@gmail.com" },
  { icon: FaPhone, label: "Phone", value: "0505306932", href: "tel:+233050306932" },
  { icon: FaMapMarkerAlt, label: "Location", value: "Accra, Ghana" },
];

const initialForm: FormData = {
  name: "",
  email: "",
  subject: "",
  message: "",
  intent: "hi",
  projectType: "",
  budget: "",
  timeline: "",
  companyName: "",
  website: "",
  jobType: "",
};

function FieldLabel({
  htmlFor,
  label,
  required,
  hint,
}: {
  htmlFor: string;
  label: string;
  required?: boolean;
  hint?: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="text-[10px] text-terminal-subtle uppercase mb-1.5 block tracking-wider"
    >
      {label}
      {!required && <span className="text-terminal-soft"> (optional)</span>}
      {hint && <span className="text-terminal-soft normal-case tracking-normal"> — {hint}</span>}
    </label>
  );
}

function SelectField({
  id,
  name,
  value,
  onChange,
  onFocus,
  onBlur,
  options,
  placeholder,
  required,
  focused,
}: {
  id: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onFocus: () => void;
  onBlur: () => void;
  options: readonly string[];
  placeholder: string;
  required?: boolean;
  focused: boolean;
}) {
  return (
    <div className="relative">
      <span
        className="absolute left-0 top-1/2 -translate-y-1/2 text-xs pointer-events-none transition-colors"
        style={{ color: focused ? "var(--terminal-accent)" : "#666" }}
      >
        $
      </span>
      <select
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        onFocus={onFocus}
        onBlur={onBlur}
        required={required}
        className="terminal-input pl-5 text-xs appearance-none cursor-pointer pr-8"
        style={{ color: value ? undefined : "#666" }}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option} value={option} className="bg-[#0a0a0a] text-terminal-text">
            {option}
          </option>
        ))}
      </select>
      <span className="absolute right-0 top-1/2 -translate-y-1/2 text-[10px] text-terminal-subtle pointer-events-none">
        ▾
      </span>
    </div>
  );
}

export default function ContactClient() {
  const [formData, setFormData] = useState<FormData>(initialForm);
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");
  const [statusError, setStatusError] = useState("");
  const [focusField, setFocusField] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setStatusError("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, company: honeypot }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || "Failed to send message");
      }

      setStatus("success");
      setFormData((prev) => ({ ...initialForm, intent: prev.intent }));
      setHoneypot("");
      setTimeout(() => setStatus("idle"), 5000);
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : "");
      setStatus("error");
      setTimeout(() => setStatus("idle"), 4000);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const setIntent = (intent: ContactIntent) => {
    setFormData((prev) => ({ ...prev, intent }));
    setStatus("idle");
    setStatusError("");
  };

  const submitLabel =
    formData.intent === "project"
      ? "[send project inquiry]"
      : formData.intent === "job"
        ? "[send job inquiry]"
        : "[send message]";

  const successMessage =
    formData.intent === "project"
      ? "# project inquiry received! I'll review the details and get back to you within 24 hours."
      : formData.intent === "job"
        ? "# message received! I'll review the role details and get back to you soon."
        : "# message sent successfully! I'll get back to you soon.";

  const messagePlaceholder =
    formData.intent === "project"
      ? "Tell me what you're building, your goals, and what you need help with..."
      : formData.intent === "job"
        ? "Share the role, team, stack, and what you're looking for..."
        : "enter your message...";

  return (
    <div className="pb-20">
      {/* Header */}
      <section className="relative overflow-hidden pt-14 pb-10 md:pt-20 md:pb-12">
        <AmbientBackground />
        <div className="relative z-10 max-w-6xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-flex items-center gap-2 terminal-btn text-xs px-3 py-1.5 mb-5">
              <span className="relative flex h-2 w-2">
                <motion.span
                  className="absolute inset-0 -m-1 rounded-full border"
                  style={{ borderColor: "var(--terminal-accent)" }}
                  animate={{ scale: [0.5, 1.6], opacity: [0.8, 0] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                />
                <span
                  className="relative inline-flex h-2 w-2 rounded-full"
                  style={{ background: "var(--terminal-accent)" }}
                />
              </span>
              <span className="text-terminal-text">
                available for freelance & full-time roles
              </span>
            </span>
            <p className="text-xs md:text-sm mb-3" style={{ color: "var(--terminal-accent)" }}>
              hollali@portfolio ~ % cd contact/ && ./mail
            </p>
            <h1 className="text-2xl md:text-4xl font-bold text-terminal-text mb-3">
              Get in touch
            </h1>
            <p className="text-sm md:text-base text-terminal-subtle leading-relaxed max-w-2xl">
              Have a project in mind, a role to fill, or just want to say hi?
              Pick the right option below and I&apos;ll get back to you as soon as possible.
            </p>
            <hr className="terminal-separator" />
          </motion.div>
        </div>
      </section>

      {/* Quick contact strip */}
      <div className="max-w-6xl mx-auto px-4 mb-8">
        <motion.div
          className="terminal-card p-0! overflow-hidden"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="grid gap-px bg-[#2a2a2a] md:grid-cols-[minmax(0,1fr)_auto]">
            <div className="bg-[#141414] px-4 py-4 md:px-5">
              <div className="text-[10px] uppercase tracking-wider text-terminal-subtle mb-3">
                <span style={{ color: "var(--terminal-accent)" }}>#</span> direct_contact
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {contactInfo.map((item) => (
                  <div key={item.label} className="flex items-start gap-3 min-w-0">
                    <span
                      className="mt-0.5 h-8 w-8 flex items-center justify-center border shrink-0"
                      style={{
                        color: "var(--terminal-accent)",
                        borderColor: "color-mix(in srgb, var(--terminal-accent) 28%, #2a2a2a)",
                        background: "color-mix(in srgb, var(--terminal-accent) 6%, transparent)",
                      }}
                    >
                      <item.icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[10px] text-terminal-subtle uppercase tracking-wider leading-none mb-1.5">
                        {item.label}
                      </div>
                      {"href" in item && item.href ? (
                        <a
                          href={item.href}
                          className="text-xs text-terminal-text hover:text-[var(--terminal-accent)] transition-colors break-all"
                        >
                          {item.value}
                        </a>
                      ) : (
                        <span className="text-xs text-terminal-text">{item.value}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#141414] px-4 py-4 md:px-5 md:min-w-[260px]">
              <div className="text-[10px] uppercase tracking-wider text-terminal-subtle mb-3">
                <span style={{ color: "var(--terminal-accent)" }}>#</span> connect
              </div>
              <div className="flex flex-wrap gap-2">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="terminal-btn text-xs flex items-center gap-2 px-3 py-2 cursor-pointer
                      hover:text-[var(--terminal-accent)] hover:border-[var(--terminal-accent)] transition-colors"
                  >
                    <s.icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {s.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="max-w-6xl mx-auto px-4 grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-start">
        {/* Form */}
        <motion.div
          className="terminal-card p-0! overflow-hidden"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <div className="border-b border-[#2a2a2a] px-5 py-4 md:px-6">
            <div className="flex items-center gap-2 mb-2">
              <span style={{ color: "var(--terminal-accent)" }} className="text-xs">$</span>
              <span className="text-xs text-terminal-muted">
                mail --send --to hollali{formData.intent !== "hi" ? ` --${formData.intent}` : ""}
              </span>
            </div>
            <h2 className="text-base md:text-lg font-bold text-terminal-text">Send a message</h2>
            <p className="text-xs text-terminal-subtle mt-1">
              Pick the intent, fill the details, and I’ll get a structured email.
            </p>
          </div>

          <div className="px-5 py-5 md:px-6 md:py-6">

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="absolute h-0 w-0 overflow-hidden" aria-hidden="true">
              <label htmlFor="company">Company</label>
              <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
            </div>

            {/* Intent selector */}
            <div>
              <div className="flex items-center justify-between gap-3 mb-2">
                <p className="text-[10px] text-terminal-subtle uppercase tracking-wider">
                  What&apos;s this about?
                </p>
                <span className="text-[10px] text-terminal-faint font-mono">select_one</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {CONTACT_INTENTS.map((intent) => {
                  const active = formData.intent === intent;
                  return (
                    <button
                      key={intent}
                      type="button"
                      onClick={() => setIntent(intent)}
                      className="text-left px-3 py-3 border text-xs transition-all cursor-pointer"
                      style={{
                        borderColor: active ? "var(--terminal-accent)" : "#2a2a2a",
                        color: active ? "var(--terminal-accent)" : "#b0b0b0",
                        background: active
                          ? "color-mix(in srgb, var(--terminal-accent) 10%, transparent)"
                          : "#101010",
                        boxShadow: active ? "inset 0 0 0 1px color-mix(in srgb, var(--terminal-accent) 25%, transparent)" : "none",
                      }}
                      aria-pressed={active}
                    >
                      <span className="block font-mono">
                        <span style={{ opacity: active ? 1 : 0.55 }}>{active ? ">" : "$"}</span>{" "}
                        {intentLabels[intent]}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 text-[11px] text-terminal-subtle border-l border-[#2a2a2a] pl-3">
                <span style={{ color: "var(--terminal-accent)" }}>#</span> {intentDescriptions[formData.intent]}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <FieldLabel htmlFor="name" label="Name" required />
                <div className="relative">
                  <span
                    className="absolute left-0 top-1/2 -translate-y-1/2 text-xs pointer-events-none transition-colors"
                    style={{ color: focusField === "name" ? "var(--terminal-accent)" : "#666" }}
                  >
                    $
                  </span>
                  <input
                    id="name"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    autoComplete="name"
                    maxLength={80}
                    className="terminal-input pl-5 text-xs"
                    placeholder="enter your name..."
                    onFocus={() => setFocusField("name")}
                    onBlur={() => setFocusField(null)}
                  />
                </div>
              </div>

              <div>
                <FieldLabel htmlFor="email" label="Email" required />
                <div className="relative">
                  <span
                    className="absolute left-0 top-1/2 -translate-y-1/2 text-xs pointer-events-none transition-colors"
                    style={{ color: focusField === "email" ? "var(--terminal-accent)" : "#666" }}
                  >
                    $
                  </span>
                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    autoComplete="email"
                    maxLength={254}
                    className="terminal-input pl-5 text-xs"
                    placeholder="enter your email..."
                    onFocus={() => setFocusField("email")}
                    onBlur={() => setFocusField(null)}
                  />
                </div>
              </div>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {formData.intent === "project" && (
                <motion.div
                  key="project-fields"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <FieldLabel htmlFor="projectType" label="Project type" required />
                      <SelectField
                        id="projectType"
                        name="projectType"
                        value={formData.projectType}
                        onChange={handleChange}
                        onFocus={() => setFocusField("projectType")}
                        onBlur={() => setFocusField(null)}
                        options={PROJECT_TYPES}
                        placeholder="select project type..."
                        required
                        focused={focusField === "projectType"}
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="budget" label="Budget range" required />
                      <SelectField
                        id="budget"
                        name="budget"
                        value={formData.budget}
                        onChange={handleChange}
                        onFocus={() => setFocusField("budget")}
                        onBlur={() => setFocusField(null)}
                        options={PROJECT_BUDGETS}
                        placeholder="select budget range..."
                        required
                        focused={focusField === "budget"}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <FieldLabel htmlFor="timeline" label="Timeline" required />
                      <SelectField
                        id="timeline"
                        name="timeline"
                        value={formData.timeline}
                        onChange={handleChange}
                        onFocus={() => setFocusField("timeline")}
                        onBlur={() => setFocusField(null)}
                        options={PROJECT_TIMELINES}
                        placeholder="select timeline..."
                        required
                        focused={focusField === "timeline"}
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="companyName" label="Company / project name" />
                      <div className="relative">
                        <span
                          className="absolute left-0 top-1/2 -translate-y-1/2 text-xs pointer-events-none transition-colors"
                          style={{ color: focusField === "companyName" ? "var(--terminal-accent)" : "#666" }}
                        >
                          $
                        </span>
                        <input
                          id="companyName"
                          type="text"
                          name="companyName"
                          value={formData.companyName}
                          onChange={handleChange}
                          className="terminal-input pl-5 text-xs"
                          placeholder="company or project name..."
                          onFocus={() => setFocusField("companyName")}
                          onBlur={() => setFocusField(null)}
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <FieldLabel htmlFor="website" label="Reference / website" hint="https://..." />
                    <div className="relative">
                      <span
                        className="absolute left-0 top-1/2 -translate-y-1/2 text-xs pointer-events-none transition-colors"
                        style={{ color: focusField === "website" ? "var(--terminal-accent)" : "#666" }}
                      >
                        $
                      </span>
                      <input
                        id="website"
                        type="url"
                        name="website"
                        value={formData.website}
                        onChange={handleChange}
                        autoComplete="url"
                        maxLength={200}
                        className="terminal-input pl-5 text-xs"
                        placeholder="https://example.com"
                        onFocus={() => setFocusField("website")}
                        onBlur={() => setFocusField(null)}
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {formData.intent === "job" && (
                <motion.div
                  key="job-fields"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <FieldLabel htmlFor="jobType" label="Role type" required />
                      <SelectField
                        id="jobType"
                        name="jobType"
                        value={formData.jobType}
                        onChange={handleChange}
                        onFocus={() => setFocusField("jobType")}
                        onBlur={() => setFocusField(null)}
                        options={JOB_TYPES}
                        placeholder="select role type..."
                        required
                        focused={focusField === "jobType"}
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="companyName" label="Company / team" />
                      <div className="relative">
                        <span
                          className="absolute left-0 top-1/2 -translate-y-1/2 text-xs pointer-events-none transition-colors"
                          style={{ color: focusField === "companyName" ? "var(--terminal-accent)" : "#666" }}
                        >
                          $
                        </span>
                        <input
                          id="companyName"
                          type="text"
                          name="companyName"
                          value={formData.companyName}
                          onChange={handleChange}
                          className="terminal-input pl-5 text-xs"
                          placeholder="company or team name..."
                          onFocus={() => setFocusField("companyName")}
                          onBlur={() => setFocusField(null)}
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <FieldLabel htmlFor="timeline" label="Start timeline" />
                    <SelectField
                      id="timeline"
                      name="timeline"
                      value={formData.timeline}
                      onChange={handleChange}
                      onFocus={() => setFocusField("timeline")}
                      onBlur={() => setFocusField(null)}
                      options={PROJECT_TIMELINES}
                      placeholder="select timeline (optional)..."
                      focused={focusField === "timeline"}
                    />
                  </div>
                </motion.div>
              )}

              {formData.intent === "hi" && (
                <motion.div
                  key="hi-fields"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                >
                  <FieldLabel htmlFor="subject" label="Subject" />
                  <div className="relative">
                    <span
                      className="absolute left-0 top-1/2 -translate-y-1/2 text-xs pointer-events-none transition-colors"
                      style={{ color: focusField === "subject" ? "var(--terminal-accent)" : "#666" }}
                    >
                      $
                    </span>
                    <input
                      id="subject"
                      type="text"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      className="terminal-input pl-5 text-xs"
                      placeholder="enter subject..."
                      onFocus={() => setFocusField("subject")}
                      onBlur={() => setFocusField(null)}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <FieldLabel
                htmlFor="message"
                label={formData.intent === "project" ? "Project details" : "Message"}
                required
                hint={formData.intent === "project" ? "goals, scope, links, anything useful" : undefined}
              />
              <div className="relative">
                <span
                  className="absolute left-0 top-2.5 text-xs pointer-events-none transition-colors"
                  style={{ color: focusField === "message" ? "var(--terminal-accent)" : "#666" }}
                >
                  $
                </span>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  minLength={10}
                  maxLength={5000}
                  rows={6}
                  className="terminal-input pl-5 text-xs resize-none leading-relaxed"
                  placeholder={messagePlaceholder}
                  onFocus={() => setFocusField("message")}
                  onBlur={() => setFocusField(null)}
                />
              </div>
            </div>

            <p className="text-[11px] text-terminal-subtle">
              <span style={{ color: "var(--terminal-accent)" }}>#</span> no spam — I’ll reply to your email within 24 hours.
            </p>

            <motion.button
              type="submit"
              disabled={status === "loading"}
              className="terminal-btn terminal-btn-accent text-xs w-full cursor-pointer flex items-center justify-center gap-2 py-3"
              whileHover={status === "idle" ? { scale: 1.01 } : {}}
              whileTap={status === "idle" ? { scale: 0.99 } : {}}
            >
              {status === "loading" ? (
                <>
                  sending<span className="terminal-loading" />
                </>
              ) : status === "success" ? (
                <>
                  <FaCheck className="h-3 w-3" aria-hidden="true" /> message sent
                </>
              ) : status === "error" ? (
                <>
                  <FaTimes className="h-3 w-3" aria-hidden="true" /> failed to send
                </>
              ) : (
                <>
                  <FaPaperPlane className="h-3 w-3" aria-hidden="true" /> {submitLabel}
                </>
              )}
            </motion.button>

            <AnimatePresence>
              {status === "success" && (
                <motion.div
                  role="status"
                  aria-live="polite"
                  className="text-xs text-center p-2 rounded font-mono"
                  style={{ color: "var(--terminal-accent)", background: "color-mix(in srgb, var(--terminal-accent) 5%, transparent)" }}
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                >
                  {successMessage}
                </motion.div>
              )}
              {status === "error" && (
                <motion.div
                  role="alert"
                  className="text-xs text-center p-2 rounded font-mono"
                  style={{ color: "#ff4444", background: "rgba(255, 68, 68, 0.05)" }}
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                >
                  # {statusError || "failed to send message. please try again."}
                </motion.div>
              )}
            </AnimatePresence>
          </form>
          </div>
        </motion.div>

        {/* Sidebar */}
        <aside className="space-y-4 lg:sticky lg:top-6">
          <motion.div
            className="terminal-card p-0! overflow-hidden"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="px-5 py-4 border-b border-[#2a2a2a] flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span
                  className="absolute inline-flex h-full w-full rounded-full opacity-75"
                  style={{ background: "var(--terminal-accent)" }}
                />
                <span
                  className="relative inline-flex h-2 w-2 rounded-full"
                  style={{ background: "var(--terminal-accent)" }}
                />
              </span>
              <span className="text-xs text-terminal-text">system_online</span>
              <span className="text-xs text-[#22c55e] ml-auto">[OK]</span>
            </div>
            <dl className="divide-y divide-[#2a2a2a] text-xs">
              <div className="flex items-center justify-between px-5 py-3">
                <dt className="text-terminal-subtle">availability</dt>
                <dd style={{ color: "var(--terminal-accent)" }}>open</dd>
              </div>
              <div className="flex items-center justify-between px-5 py-3">
                <dt className="text-terminal-subtle">response time</dt>
                <dd className="text-terminal-text">&lt; 24 hours</dd>
              </div>
              <div className="flex items-center justify-between px-5 py-3">
                <dt className="text-terminal-subtle">timezone</dt>
                <dd className="text-terminal-text">GMT+0 (Accra)</dd>
              </div>
            </dl>
          </motion.div>

          <MiniScenePanel
            variant="keyboard"
            command="~/contact --keyboard"
            title="start typing"
            caption="Prefer a real keyboard? The form is right there."
            height="h-52"
          />
        </aside>
      </div>
    </div>
  );
}
