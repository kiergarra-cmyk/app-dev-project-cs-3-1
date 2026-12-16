"use client";

import { useEffect, useState } from "react";
import { getAuditLogs, type AuditLog } from "@/lib/api";

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadLogs() {
    setLoading(true);
    const res = await getAuditLogs();
    if (res.fromApi && res.data) {
      setLogs(res.data);
      setMessage(null);
    } else {
      setMessage("Unable to fetch audit logs from API.");
    }
    setLoading(false);
  }

  useEffect(() => {
    loadLogs();
  }, []);

  return (
    <main className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Audit Logs</h1>
        <button
          type="button"
          onClick={loadLogs}
          className="px-3 py-1.5 border rounded text-sm hover:bg-gray-800"
        >
          Refresh
        </button>
      </div>

      {message && <p className="text-sm text-red-500">{message}</p>}

      {loading ? (
        <p className="text-sm">Loading audit logs...</p>
      ) : (
        <div className="space-y-2">
          {logs.length === 0 ? (
            <p className="text-sm opacity-70">No audit logs found.</p>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="border p-3 rounded space-y-1">
                <div className="font-semibold text-sm">{log.action}</div>
                <div className="text-xs opacity-80">{log.description}</div>
                {log.created_at && (
                  <div className="text-xs opacity-50">{log.created_at}</div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </main>
  );
}