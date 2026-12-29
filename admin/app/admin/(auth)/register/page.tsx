"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminAuthService } from "@/lib/auth/admin-service";
import { useAuth } from "@/lib/auth/context";
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";

type RegistrationMode = "loading" | "bootstrap" | "authenticated" | "locked" | "error";

export default function AdminRegisterPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modeError, setModeError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [registrationMode, setRegistrationMode] = useState<RegistrationMode>("loading");

  const isAdmin = useMemo(() => {
    const roles = Array.isArray(user?.roles) ? user.roles : [];
    return (
      String(user?.role || "").toLowerCase() === "admin" ||
      roles.some((role) => String(role).toUpperCase() === "ADMIN")
    );
  }, [user]);

  useEffect(() => {
    if (authLoading) return;

    let active = true;
    adminAuthService
      .getRegistrationMode()
      .then(({ bootstrapAvailable }) => {
        if (!active) return;
        setRegistrationMode(isAdmin ? "authenticated" : bootstrapAvailable ? "bootstrap" : "locked");
      })
      .catch((err: any) => {
        if (!active) return;
        setModeError(err?.message || "Unable to load administrator registration options.");
        setRegistrationMode("error");
      });

    return () => {
      active = false;
    };
  }, [authLoading, isAdmin]);

  const update = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((current) => ({ ...current, [key]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (form.password.length < 12) {
      setError("Password must be at least 12 characters long.");
      return;
    }
    if (!/[a-z]/.test(form.password) || !/[A-Z]/.test(form.password) || !/[0-9]/.test(form.password) || !/[^A-Za-z0-9]/.test(form.password)) {
      setError("Password must include uppercase, lowercase, number, and special characters.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await adminAuthService.register({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      setDone(res.message || "Administrator account created. You can sign in now.");
    } catch (err: any) {
      setError(err?.message || "Your administrator account could not be created. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="w-full max-w-md">
        <div className="admin-auth-card bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center shadow-2xl shadow-emerald-950/40">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-7 h-7 text-emerald-400" />
          </div>
          <h1 className="text-xl font-extrabold text-white mb-2">Administrator Account Ready</h1>
          <p className="text-xs text-slate-400 leading-relaxed mb-6">{done}</p>
          <div className="flex flex-col gap-2.5">
            <Link href="/admin/login">
              <Button className="w-full bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs">
                Sign In
              </Button>
            </Link>
            <Link href="/">
              <Button variant="ghost" className="w-full text-slate-400 hover:text-slate-200 rounded-xl font-bold text-xs">
                Return to Storefront
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (authLoading || registrationMode === "loading") {
    return (
      <div className="w-full max-w-md flex flex-col items-center justify-center min-h-[40vh] space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-emerald-400" />
        <p className="text-sm font-semibold text-slate-400">Loading administrator gateway...</p>
      </div>
    );
  }

  if (registrationMode === "locked") {
    return (
      <div className="w-full max-w-md">
        <div className="admin-auth-card bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center shadow-2xl shadow-emerald-950/40">
          <div className="w-14 h-14 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-7 h-7 text-slate-300" />
          </div>
          <h1 className="text-xl font-extrabold text-white mb-2">Administrator Sign-in Required</h1>
          <p className="text-xs text-slate-400 leading-relaxed mb-6">
            New administrator accounts are created by an existing administrator. Sign in to create another account.
          </p>
          <Link href="/admin/login">
            <Button className="w-full bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs">
              Go to Administrator Sign In
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (registrationMode === "error") {
    return (
      <div className="w-full max-w-md">
        <div className="admin-auth-card bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center shadow-2xl shadow-emerald-950/40">
          <AlertTriangle className="w-10 h-10 text-amber-400 mx-auto mb-4" />
          <h1 className="text-xl font-extrabold text-white mb-2">Registration Unavailable</h1>
          <p className="text-xs text-slate-400 leading-relaxed mb-6">{modeError}</p>
          <div className="flex flex-col gap-2.5">
            <Button onClick={() => window.location.reload()} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs">
              Try Again
            </Button>
            <Link href="/admin/login">
              <Button variant="ghost" className="w-full text-slate-400 hover:text-slate-200 rounded-xl font-bold text-xs">
                Back to Sign In
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isBootstrap = registrationMode === "bootstrap";

  return (
    <div className="w-full max-w-md">
      <div className="admin-auth-card bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl shadow-emerald-950/40 overflow-hidden">
        <div className="px-8 pt-8 pb-6 text-center border-b border-slate-800">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-slate-950 font-black text-2xl mx-auto shadow-lg shadow-emerald-500/25 mb-3">
            A
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center justify-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" /> Create Admin Account
          </h1>
          <p className="text-xs text-slate-400 mt-1.5">
            {isBootstrap
              ? "Create the first administrator account. It is active immediately after registration."
              : "Create another administrator account. It is active immediately after registration."}
          </p>
        </div>

        <div className="p-8">
          {error && (
            <div className="mb-5 p-3.5 bg-red-950/50 border border-red-800/80 rounded-xl text-xs text-red-300 font-semibold flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-300 mb-1.5">
                  First Name
                </label>
                <Input
                  type="text"
                  placeholder="Jane"
                  value={form.firstName}
                  onChange={update("firstName")}
                  className="h-11 rounded-xl bg-slate-950 border-slate-700 text-slate-100 placeholder:text-slate-600 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  required
                  maxLength={80}
                  disabled={submitting}
                  autoComplete="given-name"
                />
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-300 mb-1.5">
                  Last Name
                </label>
                <Input
                  type="text"
                  placeholder="Doe"
                  value={form.lastName}
                  onChange={update("lastName")}
                  className="h-11 rounded-xl bg-slate-950 border-slate-700 text-slate-100 placeholder:text-slate-600 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  required
                  maxLength={80}
                  disabled={submitting}
                  autoComplete="family-name"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
                <Input
                  type="email"
                  placeholder="you@company.com"
                  value={form.email}
                  onChange={update("email")}
                  className="pl-10 h-11 rounded-xl bg-slate-950 border-slate-700 text-slate-100 placeholder:text-slate-600 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  required
                  disabled={submitting}
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="12+ characters with upper, lower, number, and symbol"
                  value={form.password}
                  onChange={update("password")}
                  className="pl-10 pr-10 h-11 rounded-xl bg-slate-950 border-slate-700 text-slate-100 placeholder:text-slate-600 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  required
                  minLength={12}
                  maxLength={128}
                  disabled={submitting}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                  tabIndex={-1}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-300 mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
                <Input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Re-enter password"
                  value={form.confirmPassword}
                  onChange={update("confirmPassword")}
                  className="pl-10 pr-10 h-11 rounded-xl bg-slate-950 border-slate-700 text-slate-100 placeholder:text-slate-600 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  required
                  minLength={12}
                  maxLength={128}
                  disabled={submitting}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((value) => !value)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                  tabIndex={-1}
                  aria-label={showConfirmPassword ? "Hide password confirmation" : "Show password confirmation"}
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white h-12 rounded-xl font-black text-sm shadow-lg shadow-emerald-600/25 transition-all"
            >
              {submitting ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Creating Account...
                </span>
              ) : (
                <>
                  <User className="w-4 h-4" /> Create Administrator Account
                </>
              )}
            </Button>
          </form>

          <p className="text-center text-xs text-slate-400 mt-5">
            Already an administrator?{" "}
            <Link href="/admin/login" className="font-bold text-emerald-400 hover:text-emerald-300">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
