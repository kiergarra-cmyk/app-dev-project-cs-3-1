"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/utils";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";

const variants = { INSERT: "success", UPDATE: "warning", LOGIN: "default", LOGOUT: "muted" };

export default function ActivityPage() {
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/audit-logs").then(setLogs).catch((e) => setError(e.message));
  }, []);

  return (
    <>
      <PageHeader title="Activity Log" description="Audit trail of who did what, and when." />
      <Alert className="mb-4">{error}</Alert>
      <Card><CardContent className="p-3">
        {logs.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No activity recorded yet.</p>
        ) : (
          <Table>
            <THead><TR><TH>When</TH><TH>User</TH><TH>Action</TH><TH>Table</TH><TH>Details</TH></TR></THead>
            <TBody>
              {logs.map((l) => (
                <TR key={l.log_id}>
                  <TD className="whitespace-nowrap">{formatDateTime(l.action_time)}</TD>
                  <TD>{l.actor}</TD>
                  <TD><Badge variant={variants[l.action_type] || "default"}>{l.action_type}</Badge></TD>
                  <TD>{l.table_name} #{l.record_id}</TD>
                  <TD>{l.details}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </CardContent></Card>
    </>
  );
}
