"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createVisitor, getVisitors, timeOutVisitor, type Visitor } from "@/lib/api";

export default function VisitorsPanel() {
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [fullName, setFullName] = useState("");
  const [purpose, setPurpose] = useState("");
  const [destination, setDestination] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadVisitors() {
    setLoading(true);
    const res = await getVisitors();
    if (res.fromApi && res.data) {
      setVisitors(res.data);
      setMessage(null);
    } else {
      setMessage("Could not load visitors from API.");
    }
    setLoading(false);
  }

  useEffect(() => {
    loadVisitors();
  }, []);

  async function handleAddVisitor(e: FormEvent) {
    e.preventDefault();
    setMessage(null);

    const res = await createVisitor({
      full_name: fullName,
      purpose,
      destination,
      contact_number: contactNumber,
    });

    if (res.fromApi && res.data) {
      setFullName("");
      setPurpose("");
      setDestination("");
      setContactNumber("");
      setMessage("Visitor logged successfully.");
      await loadVisitors();
    } else {
      setMessage("Failed to add visitor.");
    }
  }

  async function handleTimeOut(id: number) {
    const res = await timeOutVisitor(id);
    if (res.fromApi) {
      await loadVisitors();
    } else {
      setMessage("Failed to record time-out.");
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleAddVisitor} className="grid grid-cols-1 md:grid-cols-2 gap-3 border p-4 rounded-lg">
        <input
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Visitor Full Name *"
          required
          className="border p-2 rounded text-sm"
        />
        <input
          type="text"
          value={purpose}
          onChange={(e) => setPurpose(e.target.value)}
          placeholder="Purpose of Visit *"
          required
          className="border p-2 rounded text-sm"
        />
        <input
          type="text"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          placeholder="Destination / Office"
          className="border p-2 rounded text-sm"
        />
        <input
          type="text"
          value={contactNumber}
          onChange={(e) => setContactNumber(e.target.value)}
          placeholder="Contact Number"
          className="border p-2 rounded text-sm"
        />
        <button
          type="submit"
          className="md:col-span-2 py-2 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded text-sm"
        >
          Log Visitor Check-In
        </button>
      </form>

      {message && <p className="text-sm">{message}</p>}

      {loading ? (
        <p className="text-sm">Loading logs...</p>
      ) : (
        <div className="space-y-2">
          {visitors.length === 0 ? (
            <p className="text-sm opacity-70">No visitor records found.</p>
          ) : (
            visitors.map((v) => (
              <div key={v.id} className="border p-3 rounded flex items-center justify-between text-sm">
                <div>
                  <div className="font-semibold">{v.full_name}</div>
                  <div className="opacity-80">
                    {v.purpose} {v.destination ? `• ${v.destination}` : ""}
                  </div>
                  {v.time_in && <div className="text-xs opacity-60 mt-1">In: {v.time_in}</div>}
                </div>
                <div>
                  {v.time_out ? (
                    <span className="text-xs px-2 py-1 rounded border">Out: {v.time_out}</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleTimeOut(v.id)}
                      className="px-3 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded text-xs font-medium"
                    >
                      Time Out
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}