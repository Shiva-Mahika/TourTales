import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Compass, Loader2, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import type { Destination, Itinerary } from '../types.ts';

const INTEREST_OPTIONS = [
  'Spirituality',
  'History',
  'Culture',
  'Food',
  'Architecture',
  'Local Experiences',
];

export function PlanTripPage() {
  const { user, apiFetch } = useAuth();
  const navigate = useNavigate();

  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [destinationId, setDestinationId] = useState<number>(1);
  const [days, setDays] = useState<number>(3);
  const [budget, setBudget] = useState<'low' | 'medium' | 'high'>('medium');
  const [interests, setInterests] = useState<string[]>(['Spirituality', 'History', 'Culture']);
  const [pace, setPace] = useState<'relaxed' | 'moderate' | 'fast'>('moderate');
  const [groupSize, setGroupSize] = useState<number>(2);
  const [travelDate, setTravelDate] = useState<string>('');
  const [customerReference, setCustomerReference] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/destinations')
      .then((r) => r.json())
      .then((d) => {
        const list: Destination[] = d.destinations || [];
        setDestinations(list);
        if (list.length > 0) setDestinationId(list[0].id);
      })
      .catch(() => {});
  }, []);

  const toggleInterest = (label: string) => {
    setInterests((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (interests.length === 0) {
      setError('Select at least one interest so we can tailor your schedule.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ itinerary: Itinerary }>('/api/itineraries/generate', {
        method: 'POST',
        body: JSON.stringify({
          destinationId,
          days,
          budget,
          interests,
          pace,
          groupSize,
          travelDate,
          customerReference: user?.role === 'business' ? customerReference : undefined,
        }),
      });
      navigate(`/itinerary/${res.itinerary.id}`, { state: { itinerary: res.itinerary } });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1040px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2 border-b border-[#E3DDD1] pb-6">
        <p className="text-xs font-medium uppercase tracking-wider text-[#B85328]">
          Hybrid Itinerary Builder
        </p>
        <h1 className="font-display text-4xl font-semibold text-[#11223A]">
          Plan Your Varanasi Journey
        </h1>
        <p className="text-sm text-[#3A4D66] max-w-2xl">
          Every itinerary is constructed strictly from verified database attractions, balanced by
          visit duration and walking pace, and optionally personalized with Gemini explanations.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#DFD8CA] bg-white p-6 sm:p-10 space-y-8"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Destination */}
          <div className="space-y-2">
            <label htmlFor="destination" className="block text-sm font-semibold text-[#11223A]">
              Destination
            </label>
            <select
              id="destination"
              value={destinationId}
              onChange={(e) => setDestinationId(Number(e.target.value))}
              className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#11223A] focus:outline-none focus:border-[#B85328]"
            >
              {destinations.length === 0 ? (
                <option value={1}>Varanasi, Uttar Pradesh</option>
              ) : (
                destinations.map((dest) => (
                  <option key={dest.id} value={dest.id}>
                    {dest.name}, {dest.state}
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Days 1-5 */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-[#11223A]">
              Trip Duration (1–5 days)
            </label>
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setDays(num)}
                  className={`py-2.5 text-sm font-semibold rounded-lg border transition-colors tabular-nums ${
                    days === num
                      ? 'border-[#B85328] bg-[#B85328] text-white'
                      : 'border-[#D4CCC0] bg-[#FAF8F4] text-[#11223A] hover:bg-[#F2EDE3]'
                  }`}
                >
                  {num}d
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Interests */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-[#11223A]">
              Cultural &amp; Travel Interests
            </label>
            <span className="text-xs text-[#5E6D82] tabular-nums">
              {interests.length} selected
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {INTEREST_OPTIONS.map((item) => {
              const selected = interests.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleInterest(item)}
                  className={`px-4 py-2.5 text-sm font-medium rounded-lg border text-left transition-colors ${
                    selected
                      ? 'border-[#11223A] bg-[#11223A] text-white'
                      : 'border-[#D4CCC0] bg-[#FAF8F4] text-[#3A4D66] hover:bg-[#F2EDE3]'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        {/* Budget & Pace */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-[#11223A]">Budget Comfort</label>
            <div className="grid grid-cols-3 gap-2 p-1 bg-[#F2EDE3] rounded-lg">
              {(['low', 'medium', 'high'] as const).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setBudget(tier)}
                  className={`py-2 text-xs font-semibold rounded-md capitalize transition-colors ${
                    budget === tier ? 'bg-white text-[#11223A] shadow-sm' : 'text-[#3A4D66]'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-[#11223A]">Travel Pace</label>
            <div className="grid grid-cols-3 gap-2 p-1 bg-[#F2EDE3] rounded-lg">
              {(['relaxed', 'moderate', 'fast'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPace(p)}
                  className={`py-2 text-xs font-semibold rounded-md capitalize transition-colors ${
                    pace === p ? 'bg-white text-[#11223A] shadow-sm' : 'text-[#3A4D66]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Group size & optional travel date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label htmlFor="groupSize" className="block text-sm font-semibold text-[#11223A]">
              <span className="inline-flex items-center gap-1.5">
                <Users size={15} /> Group Size
              </span>
            </label>
            <input
              id="groupSize"
              type="number"
              min={1}
              max={50}
              value={groupSize}
              onChange={(e) => setGroupSize(Math.max(1, Math.min(50, Number(e.target.value) || 1)))}
              className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#11223A] tabular-nums focus:outline-none focus:border-[#B85328]"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="travelDate" className="block text-sm font-semibold text-[#11223A]">
              <span className="inline-flex items-center gap-1.5">
                <Calendar size={15} /> Travel Start Date (optional)
              </span>
            </label>
            <input
              id="travelDate"
              type="date"
              value={travelDate}
              onChange={(e) => setTravelDate(e.target.value)}
              className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#11223A] focus:outline-none focus:border-[#B85328]"
            />
          </div>
        </div>

        {user?.role === 'business' && (
          <div className="space-y-2 pt-2 border-t border-[#ECE6DA]">
            <label htmlFor="customerRef" className="block text-sm font-semibold text-[#11223A]">
              Private Guest / Booking Reference (business internal only — hidden on public share links)
            </label>
            <input
              id="customerRef"
              type="text"
              value={customerReference}
              onChange={(e) => setCustomerReference(e.target.value)}
              placeholder="e.g., Room 204 · Mr. Sharma family"
              className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#11223A] focus:outline-none focus:border-[#B85328]"
            />
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-[#9E2A2B]/30 bg-[#9E2A2B]/10 px-4 py-3 text-sm text-[#7A1E1F]">
            {error}
          </div>
        )}

        <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-[#5E6D82]">
            Zero duplicate stops · Coordinates &amp; hours grounded in TourTales database
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-7 py-3 text-sm font-semibold rounded-lg bg-[#B85328] text-white hover:bg-[#943F1C] disabled:opacity-60 transition-colors"
          >
            {submitting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Building Itinerary...
              </>
            ) : (
              <>
                <Compass size={16} />
                Generate Itinerary
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
