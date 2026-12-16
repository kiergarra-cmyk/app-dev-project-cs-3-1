"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createOfficial, getOfficials, type Official } from "@/lib/api";

export default function OfficialsPage() {
  const [officials, setOfficials] = useState<Official[]>([]);
  const [fullName, setFullName] = useState("");
  const [position, setPosition] = useState("");
  const [status, setStatus] = useState("Active");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadOfficials() {
    setLoading(true);
    const res = await getOfficials();
    if (res.fromApi && res.data) {
      setOfficials(res.data);
      setMessage(null);
    } else {
      setMessage("Unable to fetch officials from API.");
    }
    setLoading(false);
  }

  useEffect(() => {
    loadOfficials();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);

    const res = await createOfficial({
      full_name: fullName,
      position,
      status,
    });

    if (res.fromApi && res.data) {
      setFullName("");
      setPosition("");
      setStatus("Active");
      setMessage("Official added.");
      await loadOfficials();
    } else {
      setMessage("Failed to save official. Check fields or auth token.");
    }
  }

  return (
    <main className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Barangay Officials</h1>

      <form onSubmit={handleSubmit} className="flex flex-wrap gap-2">
        <input
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Full name"
          required
          className="border p-2 rounded"
        />
        <input
          type="text"
          value={position}
          onChange={(e) => setPosition(e.target.value)}
          placeholder="Position (e.g. Kagawad)"
          required
          className="border p-2 rounded"
        />
        <input
          type="text"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          placeholder="Status"
          className="border p-2 rounded"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-blue-600 text-white rounded"
        >
          Add Official
        </button>
      </form>

      {message && <p className="text-sm">{message}</p>}

      {loading ? (
        <p>Loading officials...</p>
      ) : (
        <ul className="space-y-2">
          {officials.map((official) => (
            <li key={official.id} className="border p-3 rounded flex justify-between">
              <div>
                <strong>{official.full_name}</strong> — {official.position}
              </div>
              <span className="text-sm opacity-75">{official.status ?? "N/A"}</span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}