import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Bookmark, Check, ExternalLink, MapPin, QrCode, Share2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import type { Itinerary } from '../types.ts';
import { VaranasiMap } from '../components/VaranasiMap.tsx';
import { ResilientImage } from '../components/ResilientImage.tsx';

export function ItineraryPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, apiFetch } = useAuth();

  const preloaded = (location.state as { itinerary?: Itinerary } | null)?.itinerary || null;
  const [itinerary, setItinerary] = useState<Itinerary | null>(preloaded);
  const [activeDay, setActiveDay] = useState<number>(0); // 0 = all days
  const [loading, setLoading] = useState(!preloaded);
  const [error, setError] = useState('');

  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [shareData, setShareData] = useState<{ shareUrl: string; qrDataUrl: string } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    apiFetch<{ itinerary: Itinerary }>(`/api/itineraries/${id}`)
      .then((res) => {
        if (!cancelled) {
          setItinerary(res.itinerary);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError((err as Error).message);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [id, apiFetch]);

  const daysList = useMemo(() => {
    if (!itinerary) return [];
    const set = new Set<number>();
    itinerary.places.forEach((p) => set.add(p.day_number));
    return Array.from(set).sort((a, b) => a - b);
  }, [itinerary]);

  const visiblePlaces = useMemo(() => {
    if (!itinerary) return [];
    if (activeDay === 0) return itinerary.places;
    return itinerary.places.filter((p) => p.day_number === activeDay);
  }, [itinerary, activeDay]);

  const handleSaveToggle = async () => {
    if (!itinerary) return;
    if (!user) {
      navigate('/login', { state: { redirectTo: `/itinerary/${itinerary.id}` } });
      return;
    }
    setSaving(true);
    setSaveMessage('');
    try {
      if (!itinerary.userId) {
        const res = await apiFetch<{ itinerary: Itinerary }>(`/api/itineraries/${itinerary.id}/claim`, {
          method: 'POST',
        });
        setItinerary(res.itinerary);
        setSaveMessage('Saved to your dashboard.');
      } else {
        const nextSaved = !itinerary.isSaved;
        const res = await apiFetch<{ itinerary: Itinerary }>(`/api/itineraries/${itinerary.id}`, {
          method: 'PATCH',
          body: JSON.stringify({ isSaved: nextSaved }),
        });
        setItinerary(res.itinerary);
        setSaveMessage(nextSaved ? 'Saved to your dashboard.' : 'Removed from saved list.');
      }
    } catch (err) {
      setSaveMessage((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleLoadShareQr = async () => {
    if (!itinerary) return;
    try {
      const data = await apiFetch<{ shareUrl: string; qrDataUrl: string }>(
        `/api/itineraries/${itinerary.id}/qr`
      );
      setShareData(data);
    } catch (err) {
      setSaveMessage((err as Error).message);
    }
  };

  const handleCopyShare = async () => {
    if (!shareData) return;
    await navigator.clipboard.writeText(shareData.shareUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="h-32 rounded-xl bg-[#EBE5D9] animate-pulse" />
        <div className="h-96 rounded-xl bg-[#EBE5D9] animate-pulse" />
      </div>
    );
  }

  if (error || !itinerary) {
    return (
      <div className="max-w-[760px] mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl text-[#11223A]">Itinerary unavailable</h1>
        <p className="text-sm text-[#5E6D82]">{error || 'Could not load this itinerary.'}</p>
        <Link
          to="/plan"
          className="inline-flex px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#B85328] text-white"
        >
          Plan a New Trip
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header */}
      <div className="rounded-2xl border border-[#DFD8CA] bg-white p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <p className="text-xs text-[#5E6D82] tabular-nums">
              {itinerary.destinationName}, {itinerary.destinationState} · {itinerary.daysCount} Days ·{' '}
              <span className="capitalize">{itinerary.pace}</span> pace ·{' '}
              <span className="capitalize">{itinerary.budget}</span> budget · {itinerary.groupSize}{' '}
              {itinerary.groupSize === 1 ? 'traveler' : 'travelers'}
              {itinerary.travelDate ? ` · Starts ${itinerary.travelDate}` : ''}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#11223A]">
              {itinerary.title}
            </h1>
            <p className="text-sm sm:text-base text-[#3A4D66] leading-relaxed">
              {itinerary.summary}
            </p>
            <p className="text-xs text-[#5E6D82]">
              {itinerary.aiEnhanced
                ? 'Schedule built from verified database records with Gemini-personalized rationale.'
                : 'Schedule built via TourTales rule-based cultural recommendation engine using verified database records.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleSaveToggle}
              disabled={saving}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg border transition-colors ${
                itinerary.isSaved
                  ? 'border-[#11223A] bg-[#11223A] text-white'
                  : 'border-[#D4CCC0] bg-[#FAF8F4] text-[#11223A] hover:bg-[#F2EDE3]'
              }`}
            >
              <Bookmark size={14} />
              {!user ? 'Sign in to Save' : itinerary.isSaved ? 'Saved' : 'Save Itinerary'}
            </button>

            <button
              type="button"
              onClick={handleLoadShareQr}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-[#B85328] text-white hover:bg-[#943F1C] transition-colors"
            >
              <QrCode size={14} />
              Share Link &amp; QR
            </button>
          </div>
        </div>

        {saveMessage && <p className="text-xs font-medium text-[#B85328]">{saveMessage}</p>}

        {shareData && (
          <div className="border-t border-[#E5DFD3] pt-5 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
            <div className="sm:col-span-3 flex justify-center sm:justify-start">
              <img
                src={shareData.qrDataUrl}
                alt="QR code for public itinerary"
                className="w-36 h-36 rounded-lg border border-[#DDD5C7] bg-[#FAF8F4] p-1.5"
              />
            </div>
            <div className="sm:col-span-9 space-y-3">
              <h2 className="font-sans text-sm font-semibold text-[#11223A]">
                Public Share Link &amp; Scannable QR Code
              </h2>
              <p className="text-xs text-[#5E6D82]">
                Anyone with this link or QR code can view the schedule and map. Private guest
                notes and account email are never shared.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={shareData.shareUrl}
                  aria-label="Shareable itinerary URL"
                  className="flex-1 min-w-[220px] rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-xs font-mono text-[#11223A]"
                />
                <button
                  type="button"
                  onClick={handleCopyShare}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#11223A] text-white"
                >
                  {copied ? <Check size={14} /> : <Share2 size={14} />}
                  {copied ? 'Copied' : 'Copy Link'}
                </button>
                <Link
                  to={`/share/${itinerary.shareToken}`}
                  className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold rounded-lg border border-[#D4CCC0] text-[#11223A] hover:bg-[#F2EDE3]"
                >
                  Open Public View <ExternalLink size={13} />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Day Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5 p-1 bg-[#F2EDE3] rounded-lg">
          <button
            type="button"
            onClick={() => setActiveDay(0)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors ${
              activeDay === 0 ? 'bg-white text-[#11223A] shadow-sm' : 'text-[#3A4D66]'
            }`}
          >
            All Days ({itinerary.daysCount})
          </button>
          {daysList.map((dayNum) => (
            <button
              key={dayNum}
              type="button"
              onClick={() => setActiveDay(dayNum)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors tabular-nums ${
                activeDay === dayNum ? 'bg-white text-[#11223A] shadow-sm' : 'text-[#3A4D66]'
              }`}
            >
              Day {dayNum}
            </button>
          ))}
        </div>

        <Link to="/plan" className="text-xs font-semibold text-[#B85328] hover:underline">
          Adjust preferences &amp; regenerate
        </Link>
      </div>

      {/* Two-Column Schedule + Sticky Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {(activeDay === 0 ? daysList : [activeDay]).map((dayNum) => {
            const dayStops = itinerary.places.filter((p) => p.day_number === dayNum);
            return (
              <section key={dayNum} className="space-y-4">
                <div className="flex items-baseline justify-between border-b border-[#E3DDD1] pb-2">
                  <h2 className="font-display text-2xl font-semibold text-[#11223A] tabular-nums">
                    Day {dayNum} Schedule
                  </h2>
                  <span className="text-xs text-[#5E6D82] tabular-nums">
                    {dayStops.length} planned {dayStops.length === 1 ? 'stop' : 'stops'}
                  </span>
                </div>

                <div className="space-y-4">
                  {dayStops.map((stop) => (
                    <div
                      key={stop.place_id}
                      className="rounded-xl border border-[#DFD8CA] bg-white p-5 grid grid-cols-1 sm:grid-cols-12 gap-4"
                    >
                      <div className="sm:col-span-4 aspect-[4/3] sm:aspect-auto rounded-lg overflow-hidden bg-[#EBE5D9]">
                        <ResilientImage
                          src={stop.image_url}
                          alt={stop.attraction_name}
                          title={stop.attraction_name}
                          category={stop.category}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="sm:col-span-8 space-y-2.5">
                        <p className="text-xs font-mono text-[#B85328] tabular-nums">
                          {stop.time_slot || 'Flexible timing'} · {stop.estimated_duration_mins} mins
                        </p>
                        <h3 className="font-display text-2xl font-semibold text-[#11223A]">
                          <Link
                            to={`/attractions/${stop.attraction_slug}`}
                            className="hover:text-[#B85328] transition-colors"
                          >
                            {stop.attraction_name}
                          </Link>
                        </h3>
                        <p className="text-xs text-[#5E6D82]">{stop.category}</p>
                        <p className="text-sm text-[#3A4D66] leading-relaxed">
                          {stop.short_description}
                        </p>
                        {stop.ai_reason && (
                          <p className="text-xs text-[#11223A] bg-[#F2EDE3]/80 rounded-lg px-3 py-2 leading-relaxed">
                            <span className="font-semibold">Why recommended:</span> {stop.ai_reason}
                          </p>
                        )}
                        {stop.custom_note && (
                          <p className="text-xs text-[#5E6D82]">
                            <span className="font-semibold">Note:</span> {stop.custom_note}
                          </p>
                        )}

                        <div className="pt-1 flex flex-wrap items-center gap-4 text-xs font-semibold">
                          <Link
                            to={`/attractions/${stop.attraction_slug}`}
                            className="text-[#B85328] hover:underline"
                          >
                            Open Cultural &amp; Audio Guide
                          </Link>
                          {stop.latitude && stop.longitude && (
                            <a
                              href={`https://www.openstreetmap.org/directions?to=${stop.latitude}%2C${stop.longitude}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[#11223A] hover:underline"
                            >
                              <MapPin size={12} /> Directions
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        <aside className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="rounded-2xl border border-[#DFD8CA] bg-white p-5 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#11223A]">
              Itinerary Route Map
            </h2>
            <VaranasiMap
              heightClass="h-[460px]"
              showRoute={true}
              onOpenAttraction={(slug) => navigate(`/attractions/${slug}`)}
              markers={visiblePlaces.map((p) => ({
                id: p.attraction_id,
                slug: p.attraction_slug,
                name: p.attraction_name,
                category: p.category,
                latitude: p.latitude,
                longitude: p.longitude,
                subtitle: p.time_slot,
                dayNumber: p.day_number,
                orderIndex: p.order_index,
              }))}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}
