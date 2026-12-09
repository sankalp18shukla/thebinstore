"use client";

import { useState } from "react";
import { Check, Crown, Eye, Link2, Mail, PenLine, ShieldCheck, Trash2, UserPlus, type LucideIcon } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminApp";
import { Avatar, Badge, Button, Field, IconInput, PageHead, Panel, Select, tableWrap, td, th, timeAgo } from "@/components/admin/ui";
import { newId } from "@/lib/admin/repo";
import { ROLE_INFO, type Permission, type Role } from "@/lib/admin/types";
import { cx } from "@/lib/utils";

const ROLES: Role[] = ["owner", "admin", "editor", "viewer"];
const ROLE_ICON: Record<Role, LucideIcon> = { owner: Crown, admin: ShieldCheck, editor: PenLine, viewer: Eye };
const PERMS: { id: Permission; label: string }[] = [
  { id: "products.edit", label: "Add & edit products" },
  { id: "ai.use", label: "Use the AI assistant" },
  { id: "products.delete", label: "Delete products" },
  { id: "homepage.edit", label: "Edit the homepage" },
  { id: "reservations.edit", label: "Handle pickups" },
  { id: "catalog.structure", label: "Edit categories" },
  { id: "settings.edit", label: "Stores & settings" },
  { id: "team.manage", label: "Invite & remove people" },
];

export default function Team() {
  const { db, update, allowed, me, toast } = useAdmin();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("editor");
  const [copied, setCopied] = useState<string | null>(null);
  const manage = allowed("team.manage");
  const owners = db.members.filter((m) => m.role === "owner").length;
  // admins can't touch owners or make new owners
  const canTouch = (r: Role) => manage && (me.role === "owner" || r !== "owner");
  const assignable = ROLES.filter((r) => me.role === "owner" || r !== "owner");

  const invite = (e: React.FormEvent) => {
    e.preventDefault();
    const em = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(em)) return toast("Enter a valid email", "error");
    if (db.members.some((m) => m.email === em)) return toast("Already on the team", "error");
    update(
      (d) => ({ ...d, members: [...d.members, { id: newId("m"), email: em, name: em.split("@")[0], role, status: "invited", invitedAt: new Date().toISOString(), invitedBy: me.name }] }),
      `Invited ${em} as ${ROLE_INFO[role].label}`
    );
    setEmail("");
    toast(`Invite created for ${em}`);
  };

  const link = (em: string) => `${window.location.origin}/admin/login?invite=${encodeURIComponent(em)}`;
  const copy = async (em: string) => {
    await navigator.clipboard.writeText(link(em));
    setCopied(em);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <>
      <PageHead title="Team & access" description={`${db.members.length} ${db.members.length === 1 ? "person" : "people"} can sign in to this admin. Invite teammates and choose what they can do.`} />

      <div className="grid gap-6 grid-cols-1">
        <div className="space-y-6">
          {manage && (
            <Panel title="Invite a teammate" icon={UserPlus} tone="forest" hint="They sign in at /admin with this email. Send them the invite link.">
              <form onSubmit={invite} className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_180px_auto] sm:items-end">
                <Field label="Email">
                  <IconInput icon={Mail} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" />
                </Field>
                <Field label="Role">
                  <Select value={role} onChange={(e) => setRole(e.target.value as Role)}>
                    {assignable.map((r) => (
                      <option key={r} value={r}>
                        {ROLE_INFO[r].label}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Button type="submit">
                  <UserPlus size={15} /> Send invite
                </Button>
              </form>
              <p className="mt-3 flex items-center gap-2 text-[12.5px] text-stone-500">
                {(() => {
                  const I = ROLE_ICON[role];
                  return <I size={14} className="shrink-0 text-stone-400" />;
                })()}
                {ROLE_INFO[role].blurb}
              </p>
            </Panel>
          )}

          <div className={tableWrap}>
            <table className="w-full md:min-w-[600px]">
              <thead className="border-b border-line">
                <tr>
                  <th className={th}>Person</th>
                  <th className={th}>Role</th>
                  <th className={cx(th, "hidden sm:table-cell")}>Status</th>
                  <th className={cx(th, "hidden whitespace-nowrap md:table-cell")}>Last active</th>
                  <th className={th} />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {db.members.map((m) => {
                  const self = m.email === me.email;
                  const lastOwner = m.role === "owner" && owners === 1;
                  return (
                    <tr key={m.id}>
                      <td className={td}>
                        <div className="flex items-center gap-3">
                          <Avatar name={m.name} size={36} dashed={m.status === "invited"} />
                          <span className="min-w-0">
                            <span className="block font-medium text-ink">
                              {m.status === "invited" ? "Invite pending" : m.name}
                              {self && <span className="ml-1.5 rounded-full bg-stone-100 px-1.5 py-px text-[11px] font-medium text-stone-500">You</span>}
                            </span>
                            <span className="block max-w-[220px] truncate text-[12.5px] text-stone-500 sm:max-w-none">{m.email}</span>
                          </span>
                        </div>
                      </td>
                      <td className={td}>
                        {canTouch(m.role) && !self && !lastOwner ? (
                          <Select
                            value={m.role}
                            onChange={(e) => update((d) => ({ ...d, members: d.members.map((x) => (x.id === m.id ? { ...x, role: e.target.value as Role } : x)) }), `Changed ${m.email} to ${ROLE_INFO[e.target.value as Role].label}`)}
                            className="h-8 w-[130px] text-[13px]"
                          >
                            {assignable.map((r) => (
                              <option key={r} value={r}>
                                {ROLE_INFO[r].label}
                              </option>
                            ))}
                          </Select>
                        ) : (
                          <Badge tone={m.role === "owner" ? "saffron" : "stone"} icon={ROLE_ICON[m.role]}>{ROLE_INFO[m.role].label}</Badge>
                        )}
                      </td>
                      <td className={cx(td, "hidden sm:table-cell")}>{m.status === "invited" ? <Badge tone="sky" dot>Invited {timeAgo(m.invitedAt)}</Badge> : <Badge tone="forest" dot>Active</Badge>}</td>
                      <td className={cx(td, "hidden whitespace-nowrap text-[12.5px] text-stone-500 md:table-cell")}>{timeAgo(m.lastActive)}</td>
                      <td className={cx(td, "text-right")}>
                        <div className="flex flex-wrap justify-end gap-1.5">
                          {m.status === "invited" && manage && (
                            <Button size="sm" variant="outline" onClick={() => copy(m.email)}>
                              {copied === m.email ? <Check size={14} className="text-forest-600" /> : <Link2 size={14} />} {copied === m.email ? "Copied" : "Copy link"}
                            </Button>
                          )}
                          {canTouch(m.role) && !self && !lastOwner && (
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => {
                                if (!window.confirm(`Remove ${m.email}? They lose access right away.`)) return;
                                update((d) => ({ ...d, members: d.members.filter((x) => x.id !== m.id) }), `Removed ${m.email} from the team`);
                              }}
                            >
                              <Trash2 size={14} /> {m.status === "invited" ? "Cancel" : "Remove"}
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <Panel title="What each role can do" icon={ShieldCheck} tone="sky" hint="Permissions are fixed per role." pad={false} className="max-w-[760px]">
          <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-[12.5px]">
            <thead>
              <tr className="border-b border-line bg-stone-50/70">
                <th className="px-4 py-2.5 sm:px-5" />
                {ROLES.map((r) => {
                  const I = ROLE_ICON[r];
                  return (
                    <th key={r} className="px-2 py-2.5 text-center font-medium text-stone-600">
                      <span className="inline-flex flex-col items-center gap-1">
                        <I size={15} className="text-stone-400" />
                        {ROLE_INFO[r].label}
                      </span>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {PERMS.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-2.5 text-[13px] text-ink sm:px-5">{p.label}</td>
                  {ROLES.map((r) => (
                    <td key={r} className="px-1.5 text-center">
                      {ROLE_INFO[r].can.includes(p.id) ? (
                        <span className="mx-auto grid h-5 w-5 place-items-center rounded-full bg-[#e8f1eb] text-forest-700">
                          <Check size={12} strokeWidth={2.6} />
                        </span>
                      ) : (
                        <span className="mx-auto block h-px w-2.5 bg-stone-300" />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          </div>
          <p className="border-t border-line px-4 py-3 sm:px-5 text-[12.5px] text-stone-500">Only owners can add or remove other owners. There&apos;s always at least one owner.</p>
        </Panel>
      </div>
    </>
  );
}
