import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin } from 'lucide-react';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not send message.');
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1040px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
      <div className="lg:col-span-5 space-y-5">
        <p className="text-xs font-medium uppercase tracking-wider text-[#B85328]">Get in Touch</p>
        <h1 className="font-display text-4xl font-semibold text-[#11223A]">Contact TourTales</h1>
        <p className="text-sm text-[#3A4D66] leading-relaxed">
          Suggest factual updates to Varanasi heritage records, inquire about hotel or cab agency
          onboarding, or send feedback on audio and translation coverage.
        </p>

        <div className="space-y-3 pt-2 text-sm text-[#3A4D66]">
          <p className="flex items-center gap-2">
            <MapPin size={16} className="text-[#B85328]" /> Varanasi, Uttar Pradesh, India
          </p>
          <p className="flex items-center gap-2">
            <Mail size={16} className="text-[#B85328]" /> Messages are stored directly in the
            platform admin inbox
          </p>
        </div>
      </div>

      <div className="lg:col-span-7">
        {submitted ? (
          <div className="rounded-2xl border border-[#DFD8CA] bg-white p-8 space-y-4">
            <CheckCircle2 size={28} className="text-[#1D6F42]" />
            <h2 className="font-display text-2xl font-semibold text-[#11223A]">
              Thank you for reaching out
            </h2>
            <p className="text-sm text-[#3A4D66]">
              Your message has been recorded in our database for review by a TourTales
              administrator.
            </p>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#11223A] text-white"
            >
              Send Another Message
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-[#DFD8CA] bg-white p-6 sm:p-8 space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="contactName" className="text-sm font-semibold text-[#11223A]">
                  Your Name
                </label>
                <input
                  id="contactName"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#B85328]"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="contactEmail" className="text-sm font-semibold text-[#11223A]">
                  Email Address
                </label>
                <input
                  id="contactEmail"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#B85328]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contactSubject" className="text-sm font-semibold text-[#11223A]">
                Subject
              </label>
              <input
                id="contactSubject"
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Heritage record correction or Business inquiry"
                className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#B85328]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contactMessage" className="text-sm font-semibold text-[#11223A]">
                Message
              </label>
              <textarea
                id="contactMessage"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#B85328]"
              />
            </div>

            {error && <p className="text-xs text-[#9E2A2B]">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 text-sm font-semibold rounded-lg bg-[#B85328] text-white hover:bg-[#943F1C] disabled:opacity-60"
            >
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
