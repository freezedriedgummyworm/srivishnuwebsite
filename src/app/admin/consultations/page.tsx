"use client";

import React, { useCallback, useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";

interface ConsultationRow {
  id: string;
  patient_name: string;
  phone: string;
  email: string | null;
  health_concern: string;
  preferred_time: string;
  notes: string | null;
  status: string;
  created_at: string;
}

export default function AdminConsultationsPage() {
  const [rows, setRows] = useState<ConsultationRow[]>([]);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/consultations");
    if (res.ok) {
      const data = await res.json();
      setRows(data.consultations || []);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateStatus = async (id: string, status: string) => {
    await fetch("/api/admin/consultations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    load();
  };

  return (
    <div className="space-y-4">
      <h1 className="font-serif text-xl sm:text-2xl font-semibold border-b border-olive-border pb-2">
        Wellness Guidance &amp; Enquiry Requests
      </h1>

      <div className="space-y-2.5">
        {rows.length === 0 ? (
          <p className="text-xs text-olive-muted">No consultation requests yet.</p>
        ) : (
          rows.map((r) => (
            <div
              key={r.id}
              className="bg-cream-card border border-olive-border rounded p-4 flex flex-wrap items-start justify-between gap-3 text-xs"
            >
              <div className="space-y-1 max-w-2xl">
                <p className="font-semibold text-sm">
                  {r.patient_name} &middot; {r.phone}
                </p>
                <p className="text-olive-muted">
                  Preferred: {r.preferred_time} &middot; Requested:{" "}
                  {new Date(r.created_at).toLocaleString("en-IN")}
                </p>
                <p>
                  <strong>Concern:</strong> {r.health_concern}
                </p>
                {r.notes && (
                  <p>
                    <strong>Notes:</strong> {r.notes}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={r.status}
                  onChange={(e) => updateStatus(r.id, e.target.value)}
                  className="px-2.5 py-1.5 bg-cream border border-olive-border rounded"
                >
                  {["Pending", "Scheduled", "Completed", "Cancelled"].map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <a
                  href={`https://wa.me/91${r.phone.replace(/\D/g, "")}?text=${encodeURIComponent(
                    `Hello ${r.patient_name}, this is regarding your Ayurvedic consultation request for "${r.health_concern}".`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-amber-accent text-cream-card font-semibold"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
