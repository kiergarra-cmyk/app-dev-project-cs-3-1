"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { Input, Label, Select } from "@/components/ui/input";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const ROLES = ["Captain", "Kagawad", "Secretary", "Treasurer"];
const blank = { name: "", email: "", username: "", password: "", age: "", gender: "", role: "Kagawad" };

export default function OfficialsPage() {
  const { user } = useAuth();
  const canManage = ["Captain", "Secretary"].includes(user?.role);

  const [officials, setOfficials] = useState([]);
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api("/officials").then(setOfficials).catch((e) => setError(e.message));
  }, []);
  useEffect(load, [load]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setError(""); setOk(""); setBusy(true);
    const body = { ...form, age: form.age || null, gender: form.gender || null, username: form.username || null };
    try {
      if (editingId) {
        await api(`/officials/${editingId}`, { method: "PUT", body });
        setOk("Official updated.");
      } else {
        await api("/officials", { method: "POST", body });
        setOk("Official added.");
      }
      setForm(blank); setEditingId(null); load();
    } catch (err) {
      setError(Object.values(err.errors || {}).flat()[0] || err.message);
    } finally {
      setBusy(false);
    }
  }

  function onEdit(o) {
    setEditingId(o.id);
    setForm({ name: o.name, email: o.email, username: o.username || "", password: "", age: o.age ?? "", gender: o.gender || "", role: o.role });
    setOk(""); setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      <PageHeader title="Officials / Users" description="Barangay officials who can sign in to the system." />

      {canManage ? (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>{editingId ? "Edit official" : "Add official"}</CardTitle>
            <CardDescription>{editingId ? "Leave the password blank to keep the current one." : "The password must be at least 8 characters."}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2"><Label htmlFor="name">Full name</Label><Input id="name" required value={form.name} onChange={set("name")} /></div>
              <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" required value={form.email} onChange={set("email")} /></div>
              <div className="space-y-2"><Label htmlFor="username">Username</Label><Input id="username" value={form.username} onChange={set("username")} /></div>
              <div className="space-y-2"><Label htmlFor="password">Password</Label><Input id="password" type="password" minLength={8} required={!editingId} value={form.password} onChange={set("password")} autoComplete="new-password" /></div>
              <div className="space-y-2"><Label htmlFor="age">Age</Label><Input id="age" type="number" min={18} max={120} value={form.age} onChange={set("age")} /></div>
              <div className="space-y-2">
                <Label htmlFor="gender">Gender</Label>
                <Select id="gender" value={form.gender} onChange={set("gender")}>
                  <option value="">—</option><option value="male">Male</option><option value="female">Female</option>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <Select id="role" value={form.role} onChange={set("role")}>{ROLES.map((r) => <option key={r}>{r}</option>)}</Select>
              </div>
              <div className="flex flex-wrap items-center gap-3 md:col-span-2">
                <Button type="submit" disabled={busy}>{editingId ? "Save changes" : "Add official"}</Button>
                {editingId && <Button type="button" variant="outline" onClick={() => { setEditingId(null); setForm(blank); }}>Cancel</Button>}
                <div className="flex-1"><Alert>{error}</Alert><Alert variant="success">{ok}</Alert></div>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : (
        <Alert variant="success" className="mb-6 border-border bg-muted text-muted-foreground">Only the Captain or Secretary can add or edit officials.</Alert>
      )}

      <Card><CardContent className="p-3">
        <Table>
          <THead><TR><TH>Name</TH><TH>Username</TH><TH>Email</TH><TH>Age</TH><TH>Gender</TH><TH>Role</TH>{canManage && <TH className="text-right">Actions</TH>}</TR></THead>
          <TBody>
            {officials.map((o) => (
              <TR key={o.id}>
                <TD className="font-medium">{o.name}</TD>
                <TD>{o.username || "—"}</TD>
                <TD>{o.email}</TD>
                <TD>{o.age ?? "—"}</TD>
                <TD className="capitalize">{o.gender || "—"}</TD>
                <TD><Badge>{o.role}</Badge></TD>
                {canManage && <TD className="text-right"><Button size="sm" variant="outline" onClick={() => onEdit(o)}><Pencil className="h-3.5 w-3.5" /> Edit</Button></TD>}
              </TR>
            ))}
          </TBody>
        </Table>
      </CardContent></Card>
    </>
  );
}
