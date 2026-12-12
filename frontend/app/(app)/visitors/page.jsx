"use client";

import { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import { api } from "@/lib/api";
import { nowTimeStr, todayStr } from "@/lib/utils";
import { PageHeader } from "@/components/page-header";
import { VisitorTable } from "@/components/visitor-table";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const blank = () => ({ full_name: "", visit_date: todayStr(), purpose: "", time_in: nowTimeStr(), time_out: "" });

export default function VisitorsPage() {
  const [visitors, setVisitors] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(blank());
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api("/visitors", { params: { search } }).then(setVisitors).catch((e) => setError(e.message));
  }, [search]);

  // Reload (debounced) whenever the search text changes
  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setError(""); setOk(""); setBusy(true);
    try {
      if (editingId) {
        await api(`/visitors/${editingId}`, { method: "PUT", body: { ...form, time_out: form.time_out || null } });
        setOk("Visitor record updated.");
      } else {
        const { time_out, ...body } = form;
        await api("/visitors", { method: "POST", body });
        setOk("Visitor logged. Time-in saved.");
      }
      setForm(blank()); setEditingId(null); load();
    } catch (err) {
      setError(Object.values(err.errors || {}).flat()[0] || err.message);
    } finally {
      setBusy(false);
    }
  }

  function onEdit(v) {
    setEditingId(v.visitor_id);
    setForm({
      full_name: v.full_name,
      visit_date: String(v.visit_date).slice(0, 10),
      purpose: v.purpose,
      time_in: (v.time_in || "").slice(0, 5),
      time_out: (v.time_out || "").slice(0, 5),
    });
    setOk(""); setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function onTimeOut(v) {
    setError(""); setOk("");
    try {
      await api(`/visitors/${v.visitor_id}/timeout`, { method: "PATCH" });
      setOk(`Time-out recorded for ${v.full_name}.`);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <PageHeader title="Visitor Log" description="Record visitors, edit entries and log their time out." />

      <Card className="mb-6">
        <CardHeader><CardTitle>{editingId ? "Edit visitor record" : "Add visitor"}</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="full_name">Full name</Label>
              <Input id="full_name" required maxLength={100} value={form.full_name} onChange={set("full_name")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="visit_date">Date of visit</Label>
              <Input id="visit_date" type="date" required value={form.visit_date} onChange={set("visit_date")} />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="purpose">Purpose of visit</Label>
              <Textarea id="purpose" required value={form.purpose} onChange={set("purpose")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="time_in">Time in</Label>
              <Input id="time_in" type="time" required value={form.time_in} onChange={set("time_in")} />
            </div>
            {editingId && (
              <div className="space-y-2">
                <Label htmlFor="time_out">Time out</Label>
                <Input id="time_out" type="time" value={form.time_out} onChange={set("time_out")} />
              </div>
            )}
            <div className="flex flex-wrap items-center gap-3 md:col-span-2">
              <Button type="submit" disabled={busy}>{editingId ? "Save changes" : "Save visitor"}</Button>
              {editingId && <Button type="button" variant="outline" onClick={() => { setEditingId(null); setForm(blank()); }}>Cancel</Button>}
              <div className="flex-1"><Alert>{error}</Alert><Alert variant="success">{ok}</Alert></div>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
          <CardTitle>Visit history</CardTitle>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input className="pl-9" placeholder="Search by name or purpose" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </CardHeader>
        <CardContent>
          <VisitorTable visitors={visitors} onEdit={onEdit} onTimeOut={onTimeOut} />
        </CardContent>
      </Card>
    </>
  );
}
