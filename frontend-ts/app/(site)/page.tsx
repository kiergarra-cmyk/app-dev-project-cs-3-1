"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import NavBar, {
  type ActiveTab,
  type SessionUser,
} from "../components/layout/NavBar";
import { API_BASE_URL, apiRequest } from "../../lib/api";

interface DashboardStats {
  active_visitors: number;
  total_visitors_today: number;
  officials_present: number;
  audit_logs_today: number;
}

interface VisitorRecord {
  id: number;
  full_name: string;
  contact_number?: string;
  purpose: string;
  person_to_visit?: string;
  time_in: string;
  time_out: string | null;
}

interface OfficialRecord {
  id: number;
  full_name: string;
  role: string;
  status: string;
  last_updated?: string;
}

interface AuditLogRecord {
  id: number;
  actor_name: string;
  action: string;
  target?: string;
  created_at: string;
}

const VALID_TABS: ActiveTab[] = [
  "dashboard",
  "logging",
  "officials",
  "monitoring",
  "audit",
];

function extractList<T>(payload: T[] | { data?: T[] } | null): T[] {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  return Array.isArray(payload.data) ? payload.data : [];
}

function BarangayWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const tabParam = searchParams.get("tab") as ActiveTab | null;
  const initialTab: ActiveTab =
    tabParam && VALID_TABS.includes(tabParam) ? tabParam : "dashboard";

  const [activeTab, setActiveTab] = useState<ActiveTab>(initialTab);
  const [currentUser, setCurrentUser] = useState<SessionUser | null>(null);
  const [apiConnected, setApiConnected] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  const [stats, setStats] = useState<DashboardStats>({
    active_visitors: 0,
    total_visitors_today: 0,
    officials_present: 0,
    audit_logs_today: 0,
  });
  const [visitors, setVisitors] = useState<VisitorRecord[]>([]);
  const [officials, setOfficials] = useState<OfficialRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);

  const [fullName, setFullName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [purpose, setPurpose] = useState("");
  const [personToVisit, setPersonToVisit] = useState("");

  useEffect(() => {
    if (tabParam && VALID_TABS.includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const loadWorkspaceData = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);

    const [meRes, statsRes, visitorsRes, officialsRes, auditRes] =
      await Promise.all([
        apiRequest<{ user?: SessionUser } | SessionUser>("/auth/me"),
        apiRequest<DashboardStats>("/dashboard/stats"),
        apiRequest<VisitorRecord[] | { data?: VisitorRecord[] }>("/visitors"),
        apiRequest<OfficialRecord[] | { data?: OfficialRecord[] }>("/officials"),
        apiRequest<AuditLogRecord[] | { data?: AuditLogRecord[] }>("/audit-logs"),
      ]);

    const connected = [meRes, statsRes, visitorsRes, officialsRes, auditRes].some(
      (r) => r.fromApi
    );
    setApiConnected(connected);

    if (meRes.fromApi && meRes.data) {
      const candidate =
        "user" in meRes.data && meRes.data.user
          ? meRes.data.user
          : (meRes.data as SessionUser);
      if (candidate && "username" in candidate) {
        setCurrentUser(candidate);
      }
    }

    if (statsRes.fromApi && statsRes.data) {
      setStats((prev) => ({ ...prev, ...statsRes.data }));
    }

    if (visitorsRes.fromApi) {
      setVisitors(extractList(visitorsRes.data));
    }

    if (officialsRes.fromApi) {
      setOfficials(extractList(officialsRes.data));
    }

    if (auditRes.fromApi) {
      setAuditLogs(extractList(auditRes.data));
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadWorkspaceData();
  }, [loadWorkspaceData]);

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    setNoticeMessage(null);
    setErrorMessage(null);
    router.replace(tab === "dashboard" ? "/" : `/?tab=${tab}`, {
      scroll: false,
    });
  };

  const handleLogout = async () => {
    await apiRequest("/auth/logout", { method: "POST" });
    setCurrentUser(null);
    setNoticeMessage("Signed out of official session.");
    router.push("/login");
  };

  const handleVisitorCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !purpose.trim()) {
      setErrorMessage("Visitor full name and purpose of visit are required.");
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);
    setNoticeMessage(null);

    const res = await apiRequest("/visitors/time-in", {
      method: "POST",
      body: JSON.stringify({
        full_name: fullName.trim(),
        contact_number: contactNumber.trim() || null,
        purpose: purpose.trim(),
        person_to_visit: personToVisit.trim() || null,
      }),
    });

    setSubmitting(false);

    if (!res.fromApi) {
      setErrorMessage("Could not record Time-In. Check Laravel API connection.");
      return;
    }

    setFullName("");
    setContactNumber("");
    setPurpose("");
    setPersonToVisit("");
    setNoticeMessage("Visitor Time-In recorded successfully.");
    await loadWorkspaceData();
  };

  const handleVisitorTimeOut = async (visitorId: number) => {
    setSubmitting(true);
    setErrorMessage(null);
    setNoticeMessage(null);

    const res = await apiRequest(`/visitors/${visitorId}/time-out`, {
      method: "PATCH",
    });

    setSubmitting(false);

    if (!res.fromApi) {
      setErrorMessage("Could not record Time-Out. Check Laravel API connection.");
      return;
    }

    setNoticeMessage("Visitor Time-Out recorded.");
    await loadWorkspaceData();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <NavBar
        currentUser={currentUser}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onLogout={currentUser ? handleLogout : undefined}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
          <div className="flex items-center gap-2.5 text-xs font-medium">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                apiConnected ? "bg-emerald-500" : "bg-amber-500"
              }`}
            />
            <span className="text-slate-700">
              {apiConnected
                ? `Connected (Laravel) — ${API_BASE_URL}`
                : `API Unreachable — Ensure Laravel is running (${API_BASE_URL})`}
            </span>
          </div>

          <button
            type="button"
            onClick={loadWorkspaceData}
            disabled={loading || submitting}
            className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "Refresh Data"}
          </button>
        </div>

        {errorMessage && (
          <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {errorMessage}
          </div>
        )}

        {noticeMessage && (
          <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {noticeMessage}
          </div>
        )}

        <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <p className="text-xs font-medium text-slate-500">
              Active Visitors Inside
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {stats.active_visitors}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <p className="text-xs font-medium text-slate-500">
              Total Visitors Today
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {stats.total_visitors_today}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <p className="text-xs font-medium text-slate-500">
              Officials Present
            </p>
            <p className="mt-1 text-2xl font-bold text-emerald-800">
              {stats.officials_present}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <p className="text-xs font-medium text-slate-500">
              Audit Events Today
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {stats.audit_logs_today}
            </p>
          </div>
        </section>

        {(activeTab === "dashboard" || activeTab === "logging") && (
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-1">
              <h2 className="text-base font-bold text-slate-900">
                Visitor Time-In
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Log incoming guests at Barangay Hall reception.
              </p>

              <form onSubmit={handleVisitorCheckIn} className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Juan Dela Cruz"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Contact Number
                  </label>
                  <input
                    type="text"
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    placeholder="09XX-XXX-XXXX"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Purpose of Visit *
                  </label>
                  <input
                    type="text"
                    required
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    placeholder="Barangay Clearance / Indigency"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Official / Office to Visit
                  </label>
                  <input
                    type="text"
                    value={personToVisit}
                    onChange={(e) => setPersonToVisit(e.target.value)}
                    placeholder="Barangay Secretary"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:opacity-50"
                >
                  {submitting ? "Saving..." : "Record Time-In"}
                </button>
              </form>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
              <h2 className="text-base font-bold text-slate-900">
                Visitor Reception Log
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Record Time-Out when visitors depart Barangay Hall.
              </p>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                      <th className="py-2.5 pr-3">Visitor</th>
                      <th className="py-2.5 px-3">Purpose</th>
                      <th className="py-2.5 px-3">Time-In</th>
                      <th className="py-2.5 px-3">Time-Out</th>
                      <th className="py-2.5 pl-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {visitors.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-6 text-center text-xs text-slate-500"
                        >
                          No visitor records found yet.
                        </td>
                      </tr>
                    ) : (
                      visitors.map((visitor) => (
                        <tr key={visitor.id} className="hover:bg-slate-50">
                          <td className="py-3 pr-3 font-medium text-slate-900">
                            {visitor.full_name}
                          </td>
                          <td className="py-3 px-3 text-slate-600">
                            {visitor.purpose}
                          </td>
                          <td className="py-3 px-3 text-xs text-slate-600">
                            {visitor.time_in}
                          </td>
                          <td className="py-3 px-3 text-xs text-slate-600">
                            {visitor.time_out ?? (
                              <span className="inline-flex rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                                Inside
                              </span>
                            )}
                          </td>
                          <td className="py-3 pl-3 text-right">
                            {!visitor.time_out ? (
                              <button
                                type="button"
                                disabled={submitting}
                                onClick={() => handleVisitorTimeOut(visitor.id)}
                                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                              >
                                Time-Out
                              </button>
                            ) : (
                              <span className="text-xs text-slate-400">
                                Completed
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {(activeTab === "officials" || activeTab === "monitoring") && (
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="text-base font-bold text-slate-900">
              Barangay Officials &amp; Personnel Monitoring
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Current duty status of Barangay officials and staff.
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                    <th className="py-2.5 pr-3">Name</th>
                    <th className="py-2.5 px-3">Designation</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 pl-3">Last Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {officials.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="py-6 text-center text-xs text-slate-500"
                      >
                        No official records available.
                      </td>
                    </tr>
                  ) : (
                    officials.map((official) => (
                      <tr key={official.id} className="hover:bg-slate-50">
                        <td className="py-3 pr-3 font-medium text-slate-900">
                          {official.full_name}
                        </td>
                        <td className="py-3 px-3 text-slate-600">
                          {official.role}
                        </td>
                        <td className="py-3 px-3">
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-800">
                            {official.status}
                          </span>
                        </td>
                        <td className="py-3 pl-3 text-xs text-slate-500">
                          {official.last_updated ?? "—"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === "audit" && (
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="text-base font-bold text-slate-900">System Audit Logs</h2>
            <p className="mt-1 text-xs text-slate-500">
              Chronological record of check-ins, check-outs, and official actions.
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                    <th className="py-2.5 pr-3">Actor</th>
                    <th className="py-2.5 px-3">Action</th>
                    <th className="py-2.5 px-3">Target</th>
                    <th className="py-2.5 pl-3">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {auditLogs.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="py-6 text-center text-xs text-slate-500"
                      >
                        No audit logs recorded yet.
                      </td>
                    </tr>
                  ) : (
                    auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50">
                        <td className="py-3 pr-3 font-medium text-slate-900">
                          {log.actor_name}
                        </td>
                        <td className="py-3 px-3 text-slate-700">{log.action}</td>
                        <td className="py-3 px-3 text-slate-500">
                          {log.target ?? "—"}
                        </td>
                        <td className="py-3 pl-3 text-xs text-slate-500">
                          {log.created_at}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default function SitePage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-600">
          Loading Barangay Logging System...
        </div>
      }
    >
      <BarangayWorkspace />
    </React.Suspense>
  );
}