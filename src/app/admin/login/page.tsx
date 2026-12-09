"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, CircleAlert, Info, Mail, Package, ShoppingBag, Sparkles, UserRound, UsersRound } from "lucide-react";
import Logo from "@/components/Logo";
import { Button, IconInput } from "@/components/admin/ui";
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
    <div className="grid grid-cols-1 min-h-screen bg-canvas lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-forest-800 via-forest-900 to-forest-950 p-12 text-white lg:flex lg:flex-col">
        <div className="pointer-events-none absolute -left-32 bottom-[-20%] h-[420px] w-[420px] rounded-full bg-saffron/10 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.07)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" aria-hidden />
        <div className="relative flex items-center gap-3">
          <Logo size={40} />
          <div className="leading-none">
            <p className="text-[16px] font-semibold">The Bin Store</p>
            <p className="mt-1 text-[12.5px] text-white/50">Admin console</p>
          </div>
        </div>
        <div className="relative mt-auto max-w-md">
          <p className="text-[44px] font-semibold leading-[1.05] tracking-[-0.035em]">
            Everything the shop runs on, <span className="text-saffron">in one place.</span>
          </p>
          <ul className="mt-9 grid gap-3">
            {[
              { icon: Package, t: "Products, photos, prices and stock" },
              { icon: ShoppingBag, t: "Pickups reserved over WhatsApp" },
              { icon: Sparkles, t: "AI that writes listings for you" },
              { icon: UsersRound, t: "Team access with clear roles" },
            ].map(({ icon: Icon, t }) => (
              <li key={t} className="flex items-center gap-3 text-[14.5px] text-white/75">
                <span className="grid h-8 w-8 place-items-center rounded-[9px] bg-white/[0.08] text-saffron ring-1 ring-inset ring-white/10">
                  <Icon size={16} strokeWidth={1.9} />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex items-center justify-center px-4 py-10 min-[400px]:px-6 sm:py-16">
        <form onSubmit={submit} className="w-full max-w-[400px]">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <Logo size={36} />
            <p className="text-[15px] font-semibold text-ink">The Bin Store</p>
          </div>
          <h1 className="text-[28px] font-semibold tracking-[-0.03em] text-ink">Sign in</h1>
          <p className="mt-1.5 text-[14.5px] text-stone-500">Use the email your team invited.</p>

          <div className="mt-8 rounded-[16px] border border-line bg-white p-5 shadow-raised sm:p-6">
            <label className="block">
              <span className="text-[13px] font-medium text-stone-700">Work email</span>
              <div className="mt-1.5"><IconInput icon={Mail} type="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@thebinstore.in" className="h-10 sm:h-10" /></div>
            </label>
            {needsName && (
              <label className="rise mt-4 block">
                <span className="text-[13px] font-medium text-stone-700">Your name</span>
                <div className="mt-1.5"><IconInput icon={UserRound} required value={name} onChange={(e) => setName(e.target.value)} placeholder="How the team will see you" className="h-10 sm:h-10" /></div>
                <span className="mt-1.5 block text-[12.5px] text-stone-500">You were invited. Add your name to join.</span>
              </label>
            )}
            {err && (
              <p className="mt-4 flex items-start gap-2 rounded-[10px] border border-brick/15 bg-[#fdf0ec] px-3 py-2.5 text-[13px] leading-snug text-brick">
                <CircleAlert size={15} className="mt-px shrink-0" />
                {err}
              </p>
            )}

            <Button type="submit" size="lg" className="mt-5 w-full">
              Continue <ArrowRight size={16} />
            </Button>
          </div>

          <div className="mt-5 flex gap-3 rounded-[12px] border border-line bg-white/60 p-4 text-[12.5px] leading-relaxed text-stone-600">
            <Info size={16} className="mt-0.5 shrink-0 text-stone-400" />
            <p>
              <span className="font-medium text-ink">Demo sign-in.</span> There&apos;s no password check until your backend is connected. Try{" "}
              <button type="button" onClick={() => setEmail("owner@thebinstore.in")} className="font-medium text-forest-700 underline decoration-forest-700/30 underline-offset-2 hover:decoration-forest-700">
                owner@thebinstore.in
              </button>
              . Swap in real auth in <code>src/app/admin/login</code>.
            </p>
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
