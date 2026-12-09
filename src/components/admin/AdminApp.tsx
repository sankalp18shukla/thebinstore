"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Bot,
  CalendarCheck,
  Home,
  LayoutGrid,
  LogOut,
  Menu,
  Package,
  Settings as SettingsIcon,
  Store,
  Tags,
  Users,
  X,
} from "lucide-react";
import Logo from "@/components/Logo";
import { cx } from "@/lib/utils";
import { RESERVATIONS_KEY, type Reservation } from "@/components/Cart";
import { activity, repo, session as sessionStore } from "@/lib/admin/repo";
import { can, ROLE_INFO, type Db, type Permission, type Session } from "@/lib/admin/types";

/* ------------------------------------------------------------------ */
/*  Context                                                            */
/* ------------------------------------------------------------------ */

type AdminCtx = {
  db: Db;
  me: Session;
  /** Apply a change, log it, and persist. */
  update: (fn: (db: Db) => Db, log?: string) => void;
  allowed: (p: Permission) => boolean;
  reservations: Reservation[];
  setReservations: (r: Reservation[]) => void;
  toast: (msg: string) => void;
  replaceDb: (db: Db) => void;
};

const Ctx = createContext<AdminCtx | null>(null);
export const useAdmin = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAdmin outside AdminApp");
  return c;
};

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutGrid },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/ai", label: "AI catalogue assistant", icon: Bot, accent: true },
  { href: "/admin/reservations", label: "Pickups", icon: CalendarCheck },
  { href: "/admin/homepage", label: "Homepage", icon: Home },
  { href: "/admin/categories", label: "Categories", icon: Tags },
  { href: "/admin/stores", label: "Stores", icon: Store },
  { href: "/admin/team", label: "Team & access", icon: Users },
  { href: "/admin/settings", label: "Settings", icon: SettingsIcon },
];

export default function AdminApp({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [db, setDb] = useState<Db | null>(null);
  const [me, setMe] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [reservations, setRes] = useState<Reservation[]>([]);
  const [toastMsg, setToast] = useState<string | null>(null);
  const [navOpen, setNavOpen] = useState(false);
  const isLogin = pathname === "/admin/login";

  useEffect(() => {
    (async () => {
      const d = await repo.load();
      setDb(d);
      const s = sessionStore.get();
      // A session is only valid while the person is still on the team.
      const m = s && d.members.find((x) => x.email === s.email && x.status === "active");
      setMe(m ? { email: m.email, name: m.name, role: m.role } : null);
      try {
        setRes(JSON.parse(localStorage.getItem(RESERVATIONS_KEY) ?? "[]"));
      } catch {}
      setReady(true);
    })();
  }, [isLogin]);

  useEffect(() => {
    if (ready && !me && !isLogin) router.replace("/admin/login");
  }, [ready, me, isLogin, router]);

  useEffect(() => setNavOpen(false), [pathname]);

  const toast = useCallback((m: string) => {
    setToast(m);
    setTimeout(() => setToast((t) => (t === m ? null : t)), 2600);
  }, []);

  const value = useMemo<AdminCtx | null>(() => {
    if (!db || !me) return null;
    return {
      db,
      me,
      allowed: (p) => can(me.role, p),
      update: (fn, log) => {
        setDb((cur) => {
          if (!cur) return cur;
          let next = fn(cur);
          if (log) next = { ...next, activity: [activity(me.name, log), ...next.activity].slice(0, 200) };
          repo.save(next).catch(() => toast("Couldn't save. Browser storage may be full (large images)."));
          return next;
        });
      },
      reservations,
      setReservations: (r) => {
        setRes(r);
        localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(r));
      },
      toast,
      replaceDb: setDb,
    };
  }, [db, me, reservations, toast]);

  if (isLogin) return <>{children}</>;
  if (!value) {
    return (
      <div className="grid min-h-screen place-items-center bg-bone">
        <Logo size={44} />
      </div>
    );
  }

  const newPickups = reservations.filter((r) => r.status === "new").length;

  return (
    <Ctx.Provider value={value}>
      <div className="min-h-screen bg-bone lg:grid lg:grid-cols-[248px_1fr]">
        {/* Sidebar */}
        <aside
          className={cx(
            "fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col bg-forest-950 text-bone transition-transform duration-500 ease-[var(--ease-out-expo)] lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
            navOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <div className="flex items-center gap-3 px-5 pb-6 pt-6">
            <Logo size={36} still />
            <div className="leading-none">
              <p className="text-[15px] font-semibold">The Bin Store</p>
              <p className="mt-1 text-[11.5px] text-bone/45">Admin</p>
            </div>
            <button onClick={() => setNavOpen(false)} className="ml-auto grid h-8 w-8 place-items-center rounded-full hover:bg-white/10 lg:hidden" aria-label="Close menu">
              <X size={16} />
            </button>
          </div>
          <nav className="flex-1 space-y-0.5 overflow-y-auto px-3">
            {NAV.map(({ href, label, icon: Icon, accent }) => {
              const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cx(
                    "group flex h-10 items-center gap-3 rounded-[8px] px-3 text-[14px] transition",
                    active ? "bg-bone text-forest-950" : "text-bone/70 hover:bg-white/[0.06] hover:text-bone"
                  )}
                >
                  <Icon size={17} strokeWidth={1.8} className={cx(accent && !active && "text-saffron")} />
                  <span className="flex-1">{label}</span>
                  {href === "/admin/reservations" && newPickups > 0 && (
                    <span className="num grid h-5 min-w-5 place-items-center rounded-full bg-saffron px-1.5 text-[11px] font-bold text-forest-950">{newPickups}</span>
                  )}
                </Link>
              );
            })}
          </nav>
          <div className="border-t border-white/10 p-4">
            <Link href="/" target="_blank" className="mb-3 flex items-center justify-between rounded-[8px] px-2 py-1.5 text-[13px] text-bone/60 hover:text-bone">
              View the shop <ArrowUpRight size={14} />
            </Link>
            <div className="flex items-center gap-3 rounded-[10px] bg-white/[0.05] p-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[8px] bg-forest-700 text-[13px] font-semibold uppercase">
                {me!.name.slice(0, 2)}
              </span>
              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate text-[13.5px] font-medium">{me!.name}</p>
                <p className="truncate text-[11.5px] text-bone/50">{ROLE_INFO[me!.role].label}</p>
              </div>
              <button
                onClick={() => {
                  sessionStore.set(null);
                  router.replace("/admin/login");
                }}
                className="grid h-8 w-8 place-items-center rounded-full text-bone/60 hover:bg-white/10 hover:text-bone"
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut size={15} />
              </button>
            </div>
          </div>
        </aside>
        {navOpen && <div className="fixed inset-0 z-40 bg-forest-950/40 lg:hidden" onClick={() => setNavOpen(false)} />}

        <div className="min-w-0">
          {/* Top bar */}
          <div className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-stone-200 bg-bone/90 px-4 backdrop-blur-xl sm:px-8">
            <button onClick={() => setNavOpen(true)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-stone-150 lg:hidden" aria-label="Open menu">
              <Menu size={18} />
            </button>
            <p className="text-[12.5px] text-stone-500">
              <span className="mr-2 inline-block h-1.5 w-1.5 -translate-y-px rounded-full bg-saffron" />
              Demo mode: changes save in this browser only.<span className="hidden sm:inline"> Connect your backend in <code className="text-[12px]">src/lib/admin/repo.ts</code>.</span>
            </p>
          </div>
          <main className="mx-auto max-w-[1240px] px-4 pb-24 pt-8 sm:px-8">{children}</main>
        </div>
      </div>

      {toastMsg && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[100] flex justify-center px-4">
          <div className="rise rounded-[10px] bg-forest-950 px-4 py-3 text-[14px] text-bone shadow-[0_20px_50px_-20px_rgb(10_29_21/0.6)]">{toastMsg}</div>
        </div>
      )}
    </Ctx.Provider>
  );
}
