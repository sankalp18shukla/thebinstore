"use client";

import { useState } from "react";
import { Check, Copy, Mail } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminApp";
import { Badge, Button, Field, Input, PageHead, Panel, Select, td, th, timeAgo } from "@/components/admin/ui";
import { newId } from "@/lib/admin/repo";
import { ROLE_INFO, type Permission, type Role } from "@/lib/admin/types";
import { cx } from "@/lib/utils";

const ROLES: Role[] = ["owner", "admin", "editor", "viewer"];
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
    if (!/^\S+@\S+\.\S+$/.test(em)) return toast("Enter a valid email");
    if (db.members.some((m) => m.email === em)) return toast("Already on the team");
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
      <PageHead kicker={`${db.members.length} people`} title="Team & access" />

      <div className="grid gap-6 grid-cols-1">
        <div className="space-y-6">
          {manage && (
            <Panel title="Give someone access" hint="They sign in at /admin with this email. Send them the invite link.">
              <form onSubmit={invite} className="grid gap-3 sm:grid-cols-[1fr_160px_auto] sm:items-end">
                <Field label="Email">
                  <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" />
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
                  <Mail size={15} /> Invite
                </Button>
              </form>
              <p className="mt-2 text-[12.5px] text-stone-500">{ROLE_INFO[role].blurb}</p>
            </Panel>
          )}

          <div className="overflow-x-auto rounded-[12px] border border-stone-200 bg-paper">
            <table className="w-full min-w-[600px]">
              <thead className="border-b border-stone-200">
                <tr>
                  <th className={th}>Person</th>
                  <th className={th}>Role</th>
                  <th className={th}>Status</th>
                  <th className={cx(th, "whitespace-nowrap")}>Last active</th>
                  <th className={th} />
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {db.members.map((m) => {
                  const self = m.email === me.email;
                  const lastOwner = m.role === "owner" && owners === 1;
                  return (
                    <tr key={m.id}>
                      <td className={td}>
                        <div className="flex items-center gap-3">
                          <span className={cx("grid h-9 w-9 shrink-0 place-items-center rounded-[8px] text-[12px] font-semibold uppercase", m.status === "invited" ? "border border-dashed border-stone-300 text-stone-400" : "bg-forest-900 text-bone")}>
                            {m.name.slice(0, 2)}
                          </span>
                          <span className="min-w-0">
                            <span className="block font-medium">
                              {m.status === "invited" ? "Invite pending" : m.name}
                              {self && <span className="ml-1.5 text-[12px] font-normal text-stone-400">(you)</span>}
                            </span>
                            <span className="text-[12.5px] text-stone-500">{m.email}</span>
                          </span>
                        </div>
                      </td>
                      <td className={td}>
                        {canTouch(m.role) && !self && !lastOwner ? (
                          <Select
                            value={m.role}
                            onChange={(e) => update((d) => ({ ...d, members: d.members.map((x) => (x.id === m.id ? { ...x, role: e.target.value as Role } : x)) }), `Changed ${m.email} to ${ROLE_INFO[e.target.value as Role].label}`)}
                            className="h-8 w-[120px] text-[13px]"
                          >
                            {assignable.map((r) => (
                              <option key={r} value={r}>
                                {ROLE_INFO[r].label}
                              </option>
                            ))}
                          </Select>
                        ) : (
                          <Badge tone={m.role === "owner" ? "dark" : "stone"}>{ROLE_INFO[m.role].label}</Badge>
                        )}
                      </td>
                      <td className={td}>{m.status === "invited" ? <Badge tone="saffron">Invited {timeAgo(m.invitedAt)}</Badge> : <Badge tone="forest">Active</Badge>}</td>
                      <td className={cx(td, "whitespace-nowrap text-[12.5px] text-stone-500")}>{timeAgo(m.lastActive)}</td>
                      <td className={cx(td, "text-right")}>
                        <div className="flex justify-end gap-1.5">
                          {m.status === "invited" && manage && (
                            <Button size="sm" variant="outline" onClick={() => copy(m.email)}>
                              {copied === m.email ? <Check size={13} /> : <Copy size={13} />} Link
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
                              {m.status === "invited" ? "Cancel" : "Remove"}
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

        <Panel title="What each role can do" pad={false} className="max-w-[720px]">
          <table className="w-full text-[12.5px]">
            <thead>
              <tr className="border-b border-stone-200">
                <th className="px-4 py-2.5" />
                {ROLES.map((r) => (
                  <th key={r} className="px-1.5 py-2.5 text-center font-semibold text-stone-600">
                    {ROLE_INFO[r].label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {PERMS.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-2.5 text-ink">{p.label}</td>
                  {ROLES.map((r) => (
                    <td key={r} className="px-1.5 text-center">
                      {ROLE_INFO[r].can.includes(p.id) ? <Check size={14} className="mx-auto text-forest-700" /> : <span className="text-stone-300">–</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="border-t border-stone-200 px-4 py-3 text-[12px] text-stone-500">Only owners can add or remove other owners. There&apos;s always at least one owner.</p>
        </Panel>
      </div>
    </>
  );
}
