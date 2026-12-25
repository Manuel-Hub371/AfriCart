"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { apiFetch } from "@/lib/api/client";

type Status = "idle" | "loading" | "success" | "error";

interface NewsletterFormProps {
  variant?: "light" | "dark";
  source?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function NewsletterForm({ variant = "light", source = "storefront" }: NewsletterFormProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  const isDark = variant === "dark";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = email.trim();
    if (!clean || !EMAIL_RE.test(clean)) {
      setStatus("error");
      setMessage("Please enter a valid email address");
      return;
    }

    setStatus("loading");
    setMessage("");
    try {
      const res = await apiFetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: clean, source }),
      });
      if (res.ok) {
        setStatus("success");
        setMessage("You're subscribed! Watch your inbox for updates.");
        setEmail("");
      } else {
        const data = await res.json().catch(() => ({}));
        setStatus("error");
        setMessage(data?.message || "Could not subscribe right now. Please try again.");
      }
    } catch {
      setStatus("error");
      setMessage("Could not subscribe right now. Please try again.");
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="flex gap-[7px] w-full">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setStatus("idle");
            setMessage("");
          }}
          placeholder="Enter your email address"
          aria-label="Email address"
          className={`h-[43px] min-w-0 flex-1 px-3 rounded-[5px] border text-[10px] outline-none transition-colors max-[760px]:h-[41px] ${
            isDark
              ? "bg-white/10 border-white/25 text-white placeholder:text-white/50 focus:border-white/60"
              : "bg-white border-africart-line text-africart-ink placeholder:text-africart-muted focus:border-africart-green"
          }`}
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="px-[17px] rounded-[5px] bg-africart-green text-white text-[10px] font-bold hover:bg-africart-green-dark transition-colors disabled:opacity-60 shrink-0 max-[760px]:px-3 max-[760px]:text-[9px]"
        >
          {status === "loading" ? "Subscribing..." : "Subscribe"}
        </button>
      </form>
      {message && (
        <p
          role={status === "error" ? "alert" : "status"}
          className={`mt-2 text-[10px] flex items-center gap-1.5 ${
            status === "error" ? "text-africart-terra" : isDark ? "text-[#e4c69d]" : "text-africart-green"
          }`}
        >
          {status === "success" && <CheckCircle2 className="h-3.5 w-3.5" />}
          {message}
        </p>
      )}
    </div>
  );
}
