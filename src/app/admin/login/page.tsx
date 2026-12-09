"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";
import Logo from "@/components/Logo";
import { Input } from "@/components/admin/ui";
import { activity, isMember, repo, session } from "@/lib/admin/repo";

function Login() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState(params.get("invite") ?? "");
  const [name, setName] = useState("");
  const [err, setErr] = useState("");
  const [needsName, setNeedsName] = useState(false);

  useEffect(() => {
    if (session.get()) router.replace("/admin");
  }, [router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    const db = await repo.load();
    const m = isMember(db, email);
    if (!m) {
      setErr("This email doesn't have access yet. Ask an owner or admin to invite you from Team & access.");
      return;
    }
    if (m.status === "invited" && !name.trim()) {
      setNeedsName(true);
      return;
    }
    const nm = m.status === "invited" ? name.trim() : m.name;
    const next = {
      ...db,
      members: db.members.map((x) => (x.id === m.id ? { ...x, name: nm, status: "active" as const, lastActive: new Date().toISOString() } : x)),
      activity: m.status === "invited" ? [activity(nm, "Accepted the invite and joined the team"), ...db.activity] : db.activity,
    };
    await repo.save(next);
    session.set({ email: m.email, name: nm, role: m.role });
    router.replace("/admin");
  };

  return (
    <div className="grid min-h-screen bg-bone lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden overflow-hidden bg-forest-950 p-12 text-bone lg:flex lg:flex-col">
        <div className="flex items-center gap-3">
          <Logo size={44} />
          <p className="text-[17px] font-semibold">The Bin Store</p>
        </div>
        <p className="display mt-auto text-[96px] uppercase leading-[0.86]">
          Back
          <br />
          <span className="text-saffron">of house.</span>
        </p>
        <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-bone/60">
          Products, photos, prices, pickups and who gets the keys. Everything the shop runs on.
        </p>
      </div>

      <div className="flex items-center justify-center px-6 py-16">
        <form onSubmit={submit} className="w-full max-w-[380px]">
          <div className="lg:hidden">
            <Logo size={44} />
          </div>
          <h1 className="display mt-8 text-[44px] uppercase leading-[0.9] text-forest-900 lg:mt-0">Sign in</h1>
          <p className="mt-2 text-[14.5px] text-stone-600">Use the email your team invited.</p>

          <label className="mt-8 block">
            <span className="text-[12.5px] font-medium text-stone-600">Work email</span>
            <Input type="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@thebinstore.in" className="mt-1.5 h-11" />
          </label>
          {needsName && (
            <label className="rise mt-4 block">
              <span className="text-[12.5px] font-medium text-stone-600">Your name</span>
              <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="How the team will see you" className="mt-1.5 h-11" />
              <span className="mt-1.5 block text-[12px] text-stone-500">You were invited. Add your name to join.</span>
            </label>
          )}
          {err && <p className="mt-3 rounded-[8px] bg-brick/10 px-3 py-2.5 text-[13px] text-brick">{err}</p>}

          <button className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-forest-900 text-[15px] font-semibold text-bone transition hover:bg-forest-800">
            Continue <ArrowRight size={16} />
          </button>

          <div className="mt-8 rounded-[10px] border border-stone-200 bg-paper p-4 text-[12.5px] leading-relaxed text-stone-600">
            <p className="font-semibold text-ink">Demo sign-in</p>
            There&apos;s no password check until your backend is connected. Try <button type="button" onClick={() => setEmail("owner@thebinstore.in")} className="font-semibold text-forest-800 underline underline-offset-2">owner@thebinstore.in</button>. Swap in real auth (email link, Google, or your own) in <code>src/app/admin/login</code>.
          </div>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <Login />
    </Suspense>
  );
}
