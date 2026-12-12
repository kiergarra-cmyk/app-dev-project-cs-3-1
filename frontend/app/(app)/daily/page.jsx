"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { formatDate, todayStr } from "@/lib/utils";
import { PageHeader } from "@/components/page-header";
import { VisitorTable } from "@/components/visitor-table";
import { Input, Label } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function DailyPage() {
  const [date, setDate] = useState(todayStr());
  const [visitors, setVisitors] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!date) return;
    api("/visitors", { params: { date } }).then(setVisitors).catch((e) => setError(e.message));
  }, [date]);

  const inside = visitors.filter((v) => !v.time_out).length;

  return (
    <>
      <PageHeader title="Daily Monitoring" description="All visitors for the selected day.">
        <div className="space-y-1">
          <Label htmlFor="date">Date</Label>
          <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
      </PageHeader>

      <Alert className="mb-4">{error}</Alert>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {[["Total visitors", visitors.length], ["Still inside", inside], ["Already left", visitors.length - inside]].map(([label, n]) => (
          <Card key={label}><CardContent className="p-5">
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-3xl font-semibold">{n}</p>
          </CardContent></Card>
        ))}
      </div>

      <Card>
        <CardHeader><CardTitle>{formatDate(date)}</CardTitle></CardHeader>
        <CardContent><VisitorTable visitors={visitors} empty="No visitors recorded for this date." /></CardContent>
      </Card>
    </>
  );
}
