"use client";

import React, { useState } from "react";
import Image from "next/image";
import { HeartHandshake, Clock, MapPin, CheckCircle2, PhoneCall } from "lucide-react";
import { SiteSettings } from "@/types/store";
import { formatPhoneDisplay, formatPhoneTelHref } from "@/lib/format";

export function ConsultClient({ settings }: { settings: SiteSettings }) {
  const [patientName, setPatientName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [healthConcern, setHealthConcern] = useState("");
  const [preferredTime, setPreferredTime] = useState("Morning (10 AM - 1 PM)");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanPhone = phone.replace(/\D/g, "");
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/consultations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientName,
          phone: cleanPhone,
          email: email.trim() || null,
          healthConcern,
          preferredTime,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit appointment request.");
      } else {
        setSubmitted(true);
        setPatientName("");
        setPhone("");
        setEmail("");
        setHealthConcern("");
        setNotes("");
      }
    } catch {
      setError("Network error while submitting request.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-4 py-5 space-y-6">
      <div className="border-b border-olive-border pb-2">
        <h1 className="font-serif text-xl sm:text-2xl font-semibold text-olive-text">
          Ayurvedic Wellness Guidance
        </h1>
        <p className="text-xs sm:text-sm text-olive-muted mt-1">
          Send an enquiry to Our Team for personalized Prakriti assessment and formulation guidance.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Team Bio Card */}
        <section className="lg:col-span-5 bg-cream-card border border-olive-border rounded p-5 space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-20 h-20 rounded bg-sage/20 border border-olive-border flex items-center justify-center shrink-0 overflow-hidden">
              {settings.doctor_image_url ? (
                <Image
                  src={settings.doctor_image_url}
                  alt={settings.brand_name}
                  width={80}
                  height={80}
                  className="w-full h-full object-cover"
                />
              ) : (
                <HeartHandshake className="w-9 h-9 text-sage-header" />
              )}
            </div>
            <div>
              <h2 className="font-serif text-lg font-semibold text-olive-text">
                {settings.brand_name}
              </h2>
              <p className="text-xs font-semibold text-amber-accent mt-0.5">
                {settings.doctor_qualifications}
              </p>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-olive-text leading-relaxed">
            {settings.doctor_bio}
          </p>

          <div className="space-y-2 border-t border-olive-border pt-3 text-xs text-olive-muted">
            <div className="flex items-start gap-2">
              <PhoneCall className="w-4 h-4 text-sage-dark shrink-0 mt-0.5" />
              <a
                href={formatPhoneTelHref(settings.whatsapp_number)}
                className="font-medium text-sage-dark underline"
              >
                {formatPhoneDisplay(settings.whatsapp_number)}
              </a>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-sage-dark shrink-0 mt-0.5" />
              <span>{settings.clinic_address}</span>
            </div>
            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-sage-dark shrink-0 mt-0.5" />
              <span>{settings.clinic_hours}</span>
            </div>
          </div>
        </section>

        {/* Guidance Request Form */}
        <section className="lg:col-span-7 bg-cream-card border border-olive-border rounded p-5">
          <h2 className="font-serif text-lg font-semibold text-olive-text border-b border-olive-border pb-2 mb-4">
            Request Guidance / Enquiry
          </h2>

          {submitted ? (
            <div className="p-4 bg-sage/15 border border-sage-dark/40 rounded space-y-2 text-xs sm:text-sm">
              <div className="flex items-center gap-2 font-semibold text-sage-header">
                <CheckCircle2 className="w-5 h-5" />
                <span>Request Received</span>
              </div>
              <p className="text-olive-text">
                Thank you. Our Customer Support team will contact you via phone or WhatsApp to assist you.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-3 py-1.5 rounded bg-sage-dark text-cream-card text-xs font-semibold"
              >
                Submit Another Request
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="c-name" className="block text-xs font-semibold mb-1">
                    Patient Name *
                  </label>
                  <input
                    id="c-name"
                    type="text"
                    required
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="Full name"
                    className="w-full px-3 py-2 bg-cream border border-olive-border rounded text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="c-phone" className="block text-xs font-semibold mb-1">
                    10-Digit Mobile / WhatsApp *
                  </label>
                  <input
                    id="c-phone"
                    type="tel"
                    required
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                    placeholder="9876543210"
                    className="w-full px-3 py-2 bg-cream border border-olive-border rounded text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="c-email" className="block text-xs font-semibold mb-1">
                  Email (optional)
                </label>
                <input
                  id="c-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3 py-2 bg-cream border border-olive-border rounded text-sm"
                />
              </div>

              <div>
                <label htmlFor="c-concern" className="block text-xs font-semibold mb-1">
                  Primary Health Concern *
                </label>
                <input
                  id="c-concern"
                  type="text"
                  required
                  value={healthConcern}
                  onChange={(e) => setHealthConcern(e.target.value)}
                  placeholder="e.g. Digestion, Joint comfort, Hair & Scalp, Sleep..."
                  className="w-full px-3 py-2 bg-cream border border-olive-border rounded text-sm"
                />
              </div>

              <div>
                <label htmlFor="c-time" className="block text-xs font-semibold mb-1">
                  Preferred Consultation Time *
                </label>
                <select
                  id="c-time"
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="w-full px-3 py-2 bg-cream border border-olive-border rounded text-sm"
                >
                  <option value="Morning (10 AM - 1 PM)">Morning (10 AM - 1 PM)</option>
                  <option value="Afternoon (1 PM - 4 PM)">Afternoon (1 PM - 4 PM)</option>
                  <option value="Evening (4 PM - 7 PM)">Evening (4 PM - 7 PM)</option>
                </select>
              </div>

              <div>
                <label htmlFor="c-notes" className="block text-xs font-semibold mb-1">
                  Brief History / Current Medications (optional)
                </label>
                <textarea
                  id="c-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Age, duration of concern, or ongoing medications..."
                  className="w-full px-3 py-2 bg-cream border border-olive-border rounded text-sm"
                />
              </div>

              {error && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded p-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded bg-sage-dark hover:bg-amber-accent text-cream-card text-xs sm:text-sm font-semibold transition-colors"
              >
                {submitting ? "Submitting..." : "Submit Appointment Request"}
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
