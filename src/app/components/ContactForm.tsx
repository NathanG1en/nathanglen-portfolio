"use client";

import { useState } from "react";
import { Check } from "lucide-react";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("Thanks for reaching out — I'll get back to you soon.");
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border-2 border-desk-border bg-desk-surface p-6 shadow-card"
    >
      <h2 className="text-lg font-semibold tracking-tight text-desk-ink">
        Send a message
      </h2>
      <p className="mt-1 text-sm text-desk-ink-muted">
        Always happy to chat about projects, research, or anything else.
      </p>

      <div className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="name"
            className="mb-1.5 block text-xs font-medium text-desk-ink-muted"
          >
            Name
          </label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="Your name"
            className="w-full rounded-xl border border-desk-border bg-desk-bg px-3.5 py-2.5 text-sm text-desk-ink placeholder:text-desk-ink-muted/60 focus:border-accent focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-xs font-medium text-desk-ink-muted"
          >
            Email
          </label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="you@example.com"
            className="w-full rounded-xl border border-desk-border bg-desk-bg px-3.5 py-2.5 text-sm text-desk-ink placeholder:text-desk-ink-muted/60 focus:border-accent focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="message"
            className="mb-1.5 block text-xs font-medium text-desk-ink-muted"
          >
            Message
          </label>
          <textarea
            id="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            rows={4}
            placeholder="What's on your mind?"
            className="w-full rounded-xl border border-desk-border bg-desk-bg px-3.5 py-2.5 text-sm text-desk-ink placeholder:text-desk-ink-muted/60 focus:border-accent focus:outline-none"
          />
        </div>

        <button
          type="submit"
          className="w-full rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink transition-opacity hover:opacity-90"
        >
          Send message
        </button>

        {status && (
          <p className="flex items-center gap-2 rounded-xl bg-accent-soft px-3.5 py-2.5 text-xs font-medium text-accent">
            <Check className="h-4 w-4 shrink-0" />
            {status}
          </p>
        )}
      </div>
    </form>
  );
}
