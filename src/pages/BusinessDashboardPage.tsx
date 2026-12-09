import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowUp, LogOut, Plus, QrCode, Share2, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import type { Attraction, Itinerary, ItineraryPlace, ItinerarySummary } from '../types.ts';

const INTERESTS = [
  'Spirituality',
  'History',
  'Culture',
  'Food',
  'Architecture',
  'Local Experiences',
];

export function BusinessDashboardPage() {
  const { user, logout, apiFetch } = useAuth();
  const navigate = useNavigate();

  const [business, setBusiness] = useState<{
    id: number;
    business_name: string;
    business_type: string;
    phone: string;
    address: string;
    verified: number;
  } | null>(null);
  const [itineraries, setItineraries] = useState<ItinerarySummary[]>([]);
  const [attractions, setAttractions] = useState<Attraction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Create form
  const [customerRef, setCustomerRef] = useState('');
  const [days, setDays] = useState(2);
  const [budget, setBudget] = useState<'low' | 'medium' | 'high'>('medium');
  const [pace, setPace] = useState<'relaxed' | 'moderate' | 'fast'>('moderate');
  const [groupSize, setGroupSize] = useState(2);
  const [interests, setInterests] = useState<string[]>(['Spirituality', 'Culture']);
  const [creating, setCreating] = useState(false);

  // Customization editor
  const [editingItin, setEditingItin] = useState<Itinerary | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPlaces, setEditPlaces] = useState<ItineraryPlace[]>([]);
  const [addAttractionId, setAddAttractionId] = useState<number>(0);
  const [savingEdit, setSavingEdit] = useState(false);

  // QR modal/panel
  const [qrPanel, setQrPanel] = useState<{
    title: string;
    shareUrl: string;
    qrDataUrl: string;
  } | null>(null);

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const [dash, attrData] = await Promise.all([
        apiFetch<{ business: typeof business; itineraries: ItinerarySummary[] }>(
          '/api/business/dashboard'
        ),
        fetch('/api/attractions').then((r) => r.json()),
      ]);
      setBusiness(dash.business);
      setItineraries(dash.itineraries || []);
      const list: Attraction[] = attrData.attractions || [];
      setAttractions(list);
      if (list.length > 0) setAddAttractionId(list[0].id);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && (user.role === 'business' || user.role === 'admin')) {
      loadDashboard();
    } else {
      setLoading(false);
    }
  }, [user]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (interests.length === 0) return;
    setCreating(true);
    setError('');
    try {
      const res = await apiFetch<{ itinerary: Itinerary }>('/api/itineraries/generate', {
        method: 'POST',
        body: JSON.stringify({
          destinationSlug: 'varanasi',
          days,
          budget,
          pace,
          groupSize,
          interests,
          customerReference: customerRef,
        }),
      });
      setCustomerRef('');
      await loadDashboard();
      openCustomizer(res.itinerary.id);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setCreating(false);
    }
  };

  const openCustomizer = async (itineraryId: number) => {
    try {
      const res = await apiFetch<{ itinerary: Itinerary }>(`/api/itineraries/${itineraryId}`);
      setEditingItin(res.itinerary);
      setEditTitle(res.itinerary.title);
      setEditPlaces(res.itinerary.places);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const moveStop = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= editPlaces.length) return;
    const copy = [...editPlaces];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setEditPlaces(copy.map((p, idx) => ({ ...p, order_index: idx + 1 })));
  };

  const removeStop = (attractionId: number) => {
    setEditPlaces((prev) => prev.filter((p) => p.attraction_id !== attractionId));
  };

  const addStop = () => {
    if (!addAttractionId) return;
    if (editPlaces.some((p) => p.attraction_id === addAttractionId)) {
      setError('This attraction is already in the itinerary.');
      return;
    }
    const attr = attractions.find((a) => a.id === addAttractionId);
    if (!attr) return;
    setError('');
    setEditPlaces((prev) => [
      ...prev,
      {
        place_id: Date.now(),
        day_number: 1,
        order_index: prev.length + 1,
        time_slot: 'Flexible Timing',
        custom_note: '',
        ai_reason: 'Added by hospitality concierge for guest preference.',
        attraction_id: attr.id,
        attraction_slug: attr.slug,
        attraction_name: attr.name,
        category: attr.category,
        short_description: attr.short_description,
        latitude: attr.latitude,
        longitude: attr.longitude,
        estimated_duration_mins: attr.estimated_duration_mins,
        estimated_cost_inr: attr.estimated_cost_inr,
        opening_hours: attr.opening_hours,
        image_url: attr.image_url,
        record_status: attr.record_status,
      },
    ]);
  };

  const saveCustomization = async () => {
    if (!editingItin) return;
    setSavingEdit(true);
    setError('');
    try {
      await apiFetch(`/api/itineraries/${editingItin.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: editTitle,
          places: editPlaces.map((p, idx) => ({
            attractionId: p.attraction_id,
            dayNumber: p.day_number,
            orderIndex: idx + 1,
            timeSlot: p.time_slot,
            customNote: p.custom_note,
            aiReason: p.ai_reason,
          })),
        }),
      });
      await loadDashboard();
      setEditingItin(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSavingEdit(false);
    }
  };

  const openQr = async (id: number, title: string) => {
    const data = await apiFetch<{ shareUrl: string; qrDataUrl: string }>(
      `/api/itineraries/${id}/qr`
    );
    setQrPanel({ title, shareUrl: data.shareUrl, qrDataUrl: data.qrDataUrl });
  };

  if (!user || (user.role !== 'business' && user.role !== 'admin')) {
    return (
      <div className="max-w-[680px] mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-semibold text-[#11223A]">
          Hotel &amp; Cab Agency Portal
        </h1>
        <p className="text-sm text-[#3A4D66]">
          {user
            ? 'Your current account is registered as a Tourist. Please sign in with a Business partner account to access customer itinerary customization.'
            : 'Sign in or register a Hotel / Cab Agency account to create guest itineraries and printable QR codes.'}
        </p>
        <div className="flex justify-center gap-3">
          <Link
            to="/login"
            className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#11223A] text-white"
          >
            Sign In
          </Link>
          <Link
            to="/register?role=business"
            className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#B85328] text-white"
          >
            Register Business
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E3DDD1] pb-6">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-[#B85328]">
            Business Portal · {business?.business_type === 'cab_agency' ? 'Cab Agency' : 'Hotel / Hospitality'}
          </p>
          <h1 className="font-display text-4xl font-semibold text-[#11223A]">
            {business?.business_name || user.business_name || 'Partner Workspace'}
          </h1>
          <p className="text-sm text-[#5E6D82]">
            {business?.verified ? 'Verified Partner' : 'Active Partner Account'} ·{' '}
            {business?.address || user.city || 'Varanasi'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-[#D4CCC0] text-[#3A4D66] hover:bg-[#F2EDE3]"
        >
          <LogOut size={14} /> Logout
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-[#9E2A2B]/30 bg-[#9E2A2B]/10 px-4 py-3 text-sm text-[#7A1E1F]">
          {error}
        </div>
      )}

      {/* QR Code Preview Drawer */}
      {qrPanel && (
        <div className="rounded-2xl border border-[#B85328]/40 bg-white p-6 flex flex-col sm:flex-row items-center gap-6">
          <img
            src={qrPanel.qrDataUrl}
            alt="Guest itinerary QR code"
            className="w-36 h-36 rounded-lg border border-[#DDD5C7] p-1 bg-[#FAF8F4]"
          />
          <div className="flex-1 space-y-2">
            <h2 className="font-display text-2xl font-semibold text-[#11223A]">
              {qrPanel.title}
            </h2>
            <p className="text-xs text-[#5E6D82]">
              Public guest link (private customer booking reference is excluded automatically):
            </p>
            <input
              type="text"
              readOnly
              value={qrPanel.shareUrl}
              className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-xs font-mono"
            />
            <div className="flex gap-2 pt-1">
              <Link
                to={`/share/${qrPanel.shareUrl.split('/share/')[1]}`}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#11223A] text-white"
              >
                Preview Public Page
              </Link>
              <button
                type="button"
                onClick={() => setQrPanel(null)}
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-[#D4CCC0]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Create Customer Itinerary Form */}
        <form
          onSubmit={handleGenerate}
          className="lg:col-span-5 rounded-2xl border border-[#DFD8CA] bg-white p-6 space-y-5"
        >
          <h2 className="font-display text-2xl font-semibold text-[#11223A]">
            Create Customer Itinerary
          </h2>
          <p className="text-xs text-[#5E6D82]">
            Uses the verified Varanasi attraction engine. You can reorder stops right after
            generating.
          </p>

          <div className="space-y-1.5">
            <label htmlFor="custRef" className="text-xs font-semibold text-[#11223A]">
              Internal Guest Reference (private, never shown publicly)
            </label>
            <input
              id="custRef"
              type="text"
              value={customerRef}
              onChange={(e) => setCustomerRef(e.target.value)}
              placeholder="e.g., Booking #408 · Room 12"
              className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="bizDays" className="text-xs font-semibold text-[#11223A]">
                Days (1–5)
              </label>
              <select
                id="bizDays"
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-sm"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'Day' : 'Days'}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="bizGroup" className="text-xs font-semibold text-[#11223A]">
                Guests
              </label>
              <input
                id="bizGroup"
                type="number"
                min={1}
                max={50}
                value={groupSize}
                onChange={(e) => setGroupSize(Number(e.target.value) || 1)}
                className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="bizBudget" className="text-xs font-semibold text-[#11223A]">
                Budget
              </label>
              <select
                id="bizBudget"
                value={budget}
                onChange={(e) => setBudget(e.target.value as 'low' | 'medium' | 'high')}
                className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-sm"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="bizPace" className="text-xs font-semibold text-[#11223A]">
                Pace
              </label>
              <select
                id="bizPace"
                value={pace}
                onChange={(e) => setPace(e.target.value as 'relaxed' | 'moderate' | 'fast')}
                className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-sm"
              >
                <option value="relaxed">Relaxed</option>
                <option value="moderate">Moderate</option>
                <option value="fast">Fast</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold text-[#11223A]">Guest Interests</span>
            <div className="flex flex-wrap gap-1.5">
              {INTERESTS.map((label) => {
                const active = interests.includes(label);
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() =>
                      setInterests((prev) =>
                        prev.includes(label) ? prev.filter((i) => i !== label) : [...prev, label]
                      )
                    }
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border ${
                      active
                        ? 'border-[#11223A] bg-[#11223A] text-white'
                        : 'border-[#D4CCC0] bg-[#FAF8F4] text-[#3A4D66]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={creating}
            className="w-full py-2.5 text-sm font-semibold rounded-lg bg-[#B85328] text-white hover:bg-[#943F1C] disabled:opacity-60"
          >
            {creating ? 'Generating Guest Plan...' : 'Generate Customer Itinerary'}
          </button>
        </form>

        {/* Right Side: Customizer or List of Created Itineraries */}
        <div className="lg:col-span-7 space-y-6">
          {editingItin && (
            <div className="rounded-2xl border border-[#B85328]/50 bg-white p-6 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-semibold text-[#11223A]">
                  Customize Guest Schedule
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingItin(null)}
                  className="text-xs font-semibold text-[#5E6D82] hover:text-[#11223A]"
                >
                  Close Editor
                </button>
              </div>

              <div className="space-y-1">
                <label htmlFor="editItinTitle" className="text-xs font-semibold text-[#11223A]">
                  Itinerary Title
                </label>
                <input
                  id="editItinTitle"
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-sm"
                />
              </div>

              <div className="space-y-2 max-h-[360px] overflow-y-auto divide-y divide-[#ECE6DA] border border-[#E5DFD3] rounded-xl">
                {editPlaces.map((stop, idx) => (
                  <div key={`${stop.attraction_id}-${idx}`} className="p-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-1 flex-1 min-w-[180px]">
                      <div className="text-sm font-semibold text-[#11223A]">
                        {stop.attraction_name}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label="Day number"
                          value={stop.day_number}
                          onChange={(e) => {
                            const dayNum = Number(e.target.value);
                            setEditPlaces((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, day_number: dayNum } : item
                              )
                            );
                          }}
                          className="rounded border border-[#D4CCC0] bg-[#FAF8F4] px-2 py-1 text-xs"
                        >
                          {Array.from({ length: editingItin.daysCount }, (_, d) => d + 1).map(
                            (d) => (
                              <option key={d} value={d}>
                                Day {d}
                              </option>
                            )
                          )}
                        </select>
                        <input
                          type="text"
                          value={stop.time_slot}
                          onChange={(e) => {
                            const val = e.target.value;
                            setEditPlaces((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, time_slot: val } : item
                              )
                            );
                          }}
                          className="rounded border border-[#D4CCC0] bg-[#FAF8F4] px-2 py-1 text-xs w-40"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveStop(idx, -1)}
                        aria-label="Move stop up"
                        className="p-1.5 rounded border border-[#D4CCC0] hover:bg-[#F2EDE3]"
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveStop(idx, 1)}
                        aria-label="Move stop down"
                        className="p-1.5 rounded border border-[#D4CCC0] hover:bg-[#F2EDE3]"
                      >
                        <ArrowDown size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeStop(stop.attraction_id)}
                        aria-label="Remove stop"
                        className="p-1.5 rounded border border-[#D4CCC0] text-[#9E2A2B] hover:bg-[#F2EDE3]"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={addAttractionId}
                  onChange={(e) => setAddAttractionId(Number(e.target.value))}
                  className="flex-1 min-w-[200px] rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-xs"
                >
                  {attractions.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.category})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={addStop}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-lg border border-[#D4CCC0] bg-white hover:bg-[#F2EDE3]"
                >
                  <Plus size={13} /> Add Stop
                </button>
              </div>

              <button
                type="button"
                onClick={saveCustomization}
                disabled={savingEdit}
                className="px-5 py-2.5 text-xs font-semibold rounded-lg bg-[#11223A] text-white"
              >
                {savingEdit ? 'Saving Schedule...' : 'Save Customized Itinerary'}
              </button>
            </div>
          )}

          <div className="rounded-2xl border border-[#DFD8CA] bg-white p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#11223A]">
              Customer Itineraries ({itineraries.length})
            </h2>

            {loading ? (
              <div className="h-32 rounded-xl bg-[#EBE5D9] animate-pulse" />
            ) : itineraries.length === 0 ? (
              <p className="text-sm text-[#5E6D82]">
                No guest itineraries created yet. Use the form on the left to build your first
                customer schedule.
              </p>
            ) : (
              <div className="divide-y divide-[#ECE6DA]">
                {itineraries.map((item) => (
                  <div key={item.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-xs text-[#5E6D82] tabular-nums">
                        {item.days_count}d · {item.stops_count} stops
                        {item.customer_reference ? ` · Ref: ${item.customer_reference}` : ''}
                      </p>
                      <Link
                        to={`/itinerary/${item.id}`}
                        className="font-display text-xl font-semibold text-[#11223A] hover:text-[#B85328]"
                      >
                        {item.title}
                      </Link>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openCustomizer(item.id)}
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#D4CCC0] text-[#11223A] hover:bg-[#F2EDE3]"
                      >
                        Customize
                      </button>
                      <button
                        type="button"
                        onClick={() => openQr(item.id, item.title)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#B85328] text-white"
                      >
                        <QrCode size={13} /> QR &amp; Share
                      </button>
                      <Link
                        to={`/share/${item.share_token}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#D4CCC0] text-[#11223A]"
                      >
                        <Share2 size={13} /> Public View
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
