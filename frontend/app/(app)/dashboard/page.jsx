"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { UserCheck, DoorOpen, BookUser, Users } from "lucide-react";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { PageHeader } from "@/components/page-header";
import { VisitorTable } from "@/components/visitor-table";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/dashboard").then(setData).catch((e) => setError(e.message));
  }, []);

  const stats = data && [
    { label: "Visitors today", value: data.visitors_today, icon: UserCheck },
    { label: "Still inside", value: data.still_inside, icon: DoorOpen },
    { label: "Total visitors", value: data.total_visitors, icon: BookUser },
    { label: "Officials / users", value: data.officials, icon: Users },
  ];

  return (
    <>
      <PageHeader title="Dashboard" description={data ? `Summary for ${formatDate(data.today)}` : "Summary of today's visitors"}>
        <Button asChild><Link href="/visitors">Log a visitor</Link></Button>
      </PageHeader>

      <Alert className="mb-4">{error}</Alert>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {(stats || []).map(({ label, value, icon: Icon }) => (
          <Card key={label}>
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="text-3xl font-semibold">{value}</p>
              </div>
              <Icon className="h-8 w-8 text-primary/70" />
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader><CardTitle>Latest visitors today</CardTitle></CardHeader>
        <CardContent>
          <VisitorTable visitors={data?.recent || []} empty="No visitors logged today yet." />
        </CardContent>
      </Card>
    </>
  );
}
