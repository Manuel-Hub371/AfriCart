import Link from "next/link";
import { ArrowLeft, ArrowRight, KeyRound, LockKeyhole, ShieldCheck, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminGatewayPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased flex flex-col relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-emerald-500/10 blur-3xl rounded-full" />
      </div>

      <header className="relative z-10 px-6 py-5 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-slate-950 font-black text-lg shadow-lg shadow-emerald-500/20">
            A
          </div>
          <div>
            <span className="font-extrabold text-white tracking-tight block leading-none">AfriCart</span>
            <span className="text-[10px] font-bold tracking-widest text-emerald-400 uppercase flex items-center gap-1 mt-1">
              <ShieldCheck className="w-3 h-3" /> Admin Control
            </span>
          </div>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-slate-200 bg-slate-900 hover:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-800 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Storefront
        </Link>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center p-6 py-16">
        <div className="w-full max-w-3xl">
          <div className="text-center mb-10">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-slate-950 font-black text-3xl mx-auto shadow-xl shadow-emerald-500/25 mb-5">
              A
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight flex items-center justify-center gap-3">
              <ShieldCheck className="w-8 h-8 text-emerald-400" /> AfriCart Admin Gateway
            </h1>
            <p className="text-sm text-slate-400 mt-3 max-w-xl mx-auto leading-relaxed">
              Sign in with an administrator account or create an administrator account to access the control center.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-7 shadow-2xl shadow-slate-950/30 flex flex-col">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mb-5">
                <KeyRound className="w-6 h-6 text-emerald-400" />
              </div>
              <h2 className="text-xl font-extrabold text-white">Admin Login</h2>
              <p className="text-xs text-slate-400 leading-relaxed mt-2 mb-6">
                Use your existing administrator credentials to open the AfriCart control center.
              </p>
              <Link href="/admin/login" className="mt-auto">
                <Button className="w-full bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-black text-sm h-12">
                  Sign In <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-7 shadow-2xl shadow-slate-950/30 flex flex-col">
              <div className="w-12 h-12 rounded-2xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center mb-5">
                <UserPlus className="w-6 h-6 text-teal-400" />
              </div>
              <h2 className="text-xl font-extrabold text-white">Create Admin Account</h2>
              <p className="text-xs text-slate-400 leading-relaxed mt-2 mb-6">
                New administrator accounts are active immediately. The first account bootstraps access; later accounts require a signed-in administrator.
              </p>
              <Link href="/admin/register" className="mt-auto">
                <Button className="w-full bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 rounded-xl font-black text-sm h-12">
                  Create Account <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 mt-8 text-[11px] text-slate-500">
            <LockKeyhole className="w-3.5 h-3.5" /> Credentials are stored securely and sessions use protected server-side records.
          </div>
        </div>
      </main>

      <footer className="relative z-10 px-6 py-4 text-center text-[10px] text-slate-600 border-t border-slate-800/60">
        Restricted area — administrator access only. Unauthorized use is prohibited.
      </footer>
    </div>
  );
}
