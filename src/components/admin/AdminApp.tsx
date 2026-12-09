"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PanelsTopLeft,
  Settings2,
  Shapes,
  ShoppingBag,
  Sparkles,
  Store,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react";
import Logo from "@/components/Logo";
import { Avatar, cx } from "./ui";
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
  toast: (msg: string, tone?: "success" | "error") => void;
  replaceDb: (db: Db) => void;
};

const Ctx = createContext<AdminCtx | null>(null);
export const useAdmin = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAdmin outside AdminApp");
  return c;
};

type NavItem = { href: string; label: string; icon: LucideIcon; accent?: boolean };

const NAV: { label?: string; items: NavItem[] }[] = [
  {
    items: [
      { href: "/admin", label: "Overview", icon: LayoutDashboard },
      { href: "/admin/products", label: "Products", icon: Package },
      { href: "/admin/reservations", label: "Pickups", icon: ShoppingBag },
      { href: "/admin/ai", label: "AI assistant", icon: Sparkles, accent: true },
    ],
  },
  {
    label: "Storefront",
    items: [
      { href: "/admin/homepage", label: "Homepage", icon: PanelsTopLeft },
      { href: "/admin/categories", label: "Categories", icon: Shapes },
      { href: "/admin/stores", label: "Stores", icon: Store },
    ],
  },
  {
    label: "Workspace",
    items: [
      { href: "/admin/team", label: "Team & access", icon: UsersRound },
      { href: "/admin/settings", label: "Settings", icon: Settings2 },
    ],
  },
];

const isActive = (href: string, pathname: string) => (href === "/admin" ? pathname === href : pathname.startsWith(href));

export default function AdminApp({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [db, setDb] = useState<Db | null>(null);
  const [me, setMe] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [reservations, setRes] = useState<Reservation[]>([]);
  const [toastMsg, setToast] = useState<{ text: string; tone: "success" | "error" } | null>(null);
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

  const toast = useCallback((text: string, tone: "success" | "error" = "success") => {
    const t = { text, tone };
    setToast(t);
    setTimeout(() => setToast((cur) => (cur === t ? null : cur)), 2800);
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
          repo.save(next).catch(() => toast("Couldn't save. Browser storage may be full (large images).", "error"));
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

  if (isLogin) return <div className="admin-ui">{children}</div>;
  if (!value) {
    return (
      <div className="grid min-h-screen place-items-center bg-canvas">
        <div className="flex flex-col items-center gap-4">
          <Logo size={44} />
          <span className="h-1 w-24 overflow-hidden rounded-full bg-line">
            <span className="block h-full w-1/3 animate-[admin-load_1.1s_ease-in-out_infinite] rounded-full bg-forest-700" />
          </span>
        </div>
      </div>
    );
  }

  const newPickups = reservations.filter((r) => r.status === "new").length;
  const current = NAV.flatMap((g) => g.items).find((i) => isActive(i.href, pathname));
  const onSubpage = current && pathname !== current.href;
  const signOut = () => {
    sessionStore.set(null);
    router.replace("/admin/login");
  };

  return (
    <Ctx.Provider value={value}>
      <div className="admin-ui min-h-screen bg-canvas lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
        {/* Sidebar */}
        <aside
          className={cx(
            "fixed inset-y-0 left-0 z-50 flex w-[min(256px,85vw)] flex-col border-r border-line bg-[#fbfaf8] transition-transform duration-500 ease-[var(--ease-out-expo)] lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
            navOpen ? "translate-x-0 shadow-pop" : "-translate-x-full"
          )}
        >
          <div className="flex h-16 items-center gap-2.5 px-4">
            <Logo size={32} still />
            <div className="min-w-0 leading-none">
              <p className="truncate text-[14.5px] font-semibold tracking-[-0.01em] text-ink">The Bin Store</p>
              <p className="mt-1 text-[12px] text-stone-500">Admin console</p>
            </div>
            <button onClick={() => setNavOpen(false)} className="ml-auto grid h-8 w-8 place-items-center rounded-[8px] text-stone-500 hover:bg-stone-100 hover:text-ink lg:hidden" aria-label="Close menu">
              <X size={17} />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 pb-4 pt-2">
            {NAV.map((group, gi) => (
              <div key={gi} className={cx(gi > 0 && "mt-6")}>
                {group.label && <p className="mb-1.5 px-2.5 text-[11.5px] font-medium uppercase tracking-[0.06em] text-stone-400">{group.label}</p>}
                <ul className="space-y-0.5">
                  {group.items.map(({ href, label, icon: Icon, accent }) => {
                    const active = isActive(href, pathname);
                    return (
                      <li key={href}>
                        <Link
                          href={href}
                          aria-current={active ? "page" : undefined}
                          className={cx(
                            "group relative flex h-9 items-center gap-2.5 rounded-[9px] px-2.5 text-[13.5px] font-medium transition",
                            active ? "bg-white text-ink shadow-[0_1px_2px_rgb(16_26_21/0.06),0_0_0_1px_rgb(16_26_21/0.05)]" : "text-stone-600 hover:bg-stone-100/80 hover:text-ink"
                          )}
                        >
                          {active && <span className="absolute -left-3 top-2 h-5 w-[3px] rounded-r-full bg-forest-700" />}
                          <Icon
                            size={17}
                            strokeWidth={active ? 2 : 1.8}
                            className={cx("shrink-0 transition", active ? "text-forest-700" : accent ? "text-[#6d4fd6]" : "text-stone-400 group-hover:text-stone-600")}
                          />
                          <span className="flex-1 truncate">{label}</span>
                          {href === "/admin/reservations" && newPickups > 0 && (
                            <span className="num grid h-5 min-w-5 place-items-center rounded-full bg-saffron px-1.5 text-[11px] font-semibold text-forest-950">{newPickups}</span>
                          )}
                          {accent && !active && <span className="rounded-full bg-[#efebfb] px-1.5 py-px text-[10.5px] font-semibold text-[#5b3fb8]">New</span>}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>

          <div className="space-y-2 border-t border-line p-3">
            <Link
              href="/"
              target="_blank"
              className="group flex h-9 items-center gap-2.5 rounded-[9px] px-2.5 text-[13.5px] font-medium text-stone-600 transition hover:bg-stone-100/80 hover:text-ink"
            >
              <Store size={17} strokeWidth={1.8} className="text-stone-400 group-hover:text-stone-600" />
              <span className="flex-1">View the shop</span>
              <ArrowUpRight size={15} className="text-stone-400 transition group-hover:-translate-y-px group-hover:translate-x-px group-hover:text-stone-600" />
            </Link>
            <div className="flex items-center gap-2.5 rounded-[11px] border border-line bg-white p-2.5 shadow-card">
              <Avatar name={me!.name} size={34} />
              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate text-[13.5px] font-medium text-ink">{me!.name}</p>
                <p className="truncate text-[12px] text-stone-500">{ROLE_INFO[me!.role].label}</p>
              </div>
              <button onClick={signOut} className="grid h-8 w-8 place-items-center rounded-[8px] text-stone-400 transition hover:bg-stone-100 hover:text-ink" aria-label="Sign out" title="Sign out">
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </aside>
        {navOpen && <div className="fixed inset-0 z-40 bg-ink/30 backdrop-blur-[2px] lg:hidden" onClick={() => setNavOpen(false)} />}

        <div className="min-w-0">
          {/* Top bar */}
          <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line bg-canvas/85 px-4 backdrop-blur-xl sm:gap-3 sm:px-8">
            <button onClick={() => setNavOpen(true)} className="-ml-1 grid h-10 w-10 shrink-0 place-items-center rounded-[9px] text-stone-600 hover:bg-stone-100 lg:hidden" aria-label="Open menu">
              <Menu size={19} />
            </button>
            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[13.5px]">
              <Link href="/admin" className="hidden text-stone-500 hover:text-ink sm:inline">
                Admin
              </Link>
              {current && (
                <>
                  <ChevronRight size={14} className="hidden shrink-0 text-stone-300 sm:block" />
                  {onSubpage ? (
                    <Link href={current.href} className="flex min-w-0 items-center gap-1.5 text-stone-500 hover:text-ink">
                      <current.icon size={15} strokeWidth={1.9} className="shrink-0" />
                      <span className="truncate">{current.label}</span>
                    </Link>
                  ) : (
                    <span className="flex min-w-0 items-center gap-1.5 font-medium text-ink">
                      <current.icon size={15} strokeWidth={1.9} className="shrink-0 text-forest-700" />
                      <span className="truncate">{current.label}</span>
                    </span>
                  )}
                  {onSubpage && (
                    <>
                      <ChevronRight size={14} className="shrink-0 text-stone-300" />
                      <span className="truncate font-medium text-ink">{pathname.endsWith("/new") ? "New" : "Edit"}</span>
                    </>
                  )}
                </>
              )}
            </nav>
            <div className="ml-auto flex shrink-0 items-center gap-2">
              <span
                className="inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-full border border-saffron/35 bg-[#fdf5e1] px-2.5 text-[12px] font-medium text-[#7d5200]"
                title="Changes save in this browser only. Connect your backend in src/lib/admin/repo.ts."
              >
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-saffron opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-saffron" />
                </span>
                <span className="hidden min-[360px]:inline">Demo mode</span><span className="hidden md:inline"> · saved in this browser</span>
              </span>
            </div>
          </header>
          <main className="mx-auto max-w-[1200px] px-4 pb-24 pt-6 sm:px-8 sm:pt-8 min-[1800px]:max-w-[1440px]">{children}</main>
        </div>
      </div>

      {toastMsg && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[100] flex justify-center px-4" role="status" aria-live="polite">
          <div className="rise flex max-w-full items-center gap-2.5 rounded-[12px] bg-ink py-2.5 pl-3 pr-4 text-[13.5px] font-medium text-white shadow-pop">
            {toastMsg.tone === "error" ? <CircleAlert size={17} className="text-[#f0a48f]" /> : <CircleCheck size={17} className="text-[#7fd1a0]" />}
            {toastMsg.text}
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}
