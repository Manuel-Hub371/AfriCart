"use client";

import { useState } from "react";
import { CheckCircle2, Mail, Send } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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

  const inputClass = isDark
    ? "h-9 sm:h-12 px-3 sm:px-4 bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-green-500 text-xs sm:text-sm rounded-xl"
    : "pl-8 sm:pl-9 pr-3 h-9 sm:h-12 bg-white border-0 shadow-md rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-white/50 transition-all";

  return (
    <div>
      <form onSubmit={handleSubmit} className="flex flex-row gap-2 w-full max-w-lg mx-auto">
        <div className="relative flex-1">
          {!isDark && (
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-3.5 w-3.5" />
          )}
          <Input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setStatus("idle");
              setMessage("");
            }}
            placeholder="Enter your email address"
            className={inputClass}
            aria-label="Email address"
          />
        </div>
        <Button
          type="submit"
          size="sm"
          disabled={status === "loading"}
          className={
            isDark
              ? "gradient-primary h-9 sm:h-12 px-4 sm:px-6 text-xs sm:text-sm font-bold rounded-xl shadow-md flex-shrink-0"
              : "bg-white text-green-700 hover:bg-gray-100 h-9 sm:h-12 px-4 sm:px-6 rounded-xl shadow-md font-bold text-xs sm:text-sm transition-all"
          }
        >
          <Send className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1" />
          {status === "loading" ? "Subscribing..." : "Subscribe"}
        </Button>
      </form>

      {message && (
        <p
          role={status === "error" ? "alert" : "status"}
          className={`mt-3 text-xs font-medium flex items-center justify-center gap-1.5 ${
            status === "error"
              ? "text-red-300"
              : isDark
                ? "text-green-400"
                : "text-white"
          }`}
        >
          {status === "success" && <CheckCircle2 className="h-3.5 w-3.5" />}
          {message}
        </p>
      )}
    </div>
  );
}