import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import type { Itinerary } from '../types.ts';
import { VaranasiMap } from '../components/VaranasiMap.tsx';
import { ResilientImage } from '../components/ResilientImage.tsx';

export function SharedItineraryPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    setLoading(true);
    fetch(`/api/share/${token}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || 'Shared itinerary not found.');
        return d;
      })
      .then((data) => {
        if (!cancelled) {
          setItinerary(data.itinerary);
          setQrDataUrl(data.qrDataUrl || '');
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
  }, [token]);

  if (loading) {
    return (
      <div className="max-w-[1140px] mx-auto px-4 py-12">
        <div className="h-64 rounded-2xl bg-[#EBE5D9] animate-pulse" />
      </div>
    );
  }

  if (error || !itinerary) {
    return (
      <div className="max-w-[760px] mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl text-[#11223A]">Shared itinerary unavailable</h1>
        <p className="text-sm text-[#5E6D82]">{error}</p>
        <Link
          to="/plan"
          className="inline-flex px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#B85328] text-white"
        >
          Plan Your Own Trip
        </Link>
      </div>
    );
  }

  const days = Array.from(new Set(itinerary.places.map((p) => p.day_number))).sort((a, b) => a - b);

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="rounded-2xl border border-[#DFD8CA] bg-white p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <p className="text-xs text-[#5E6D82] tabular-nums">
            Shared TourTales Itinerary · {itinerary.destinationName} · {itinerary.daysCount} Days ·{' '}
            <span className="capitalize">{itinerary.pace}</span> pace
            {itinerary.businessName ? ` · Prepared by ${itinerary.businessName}` : ''}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#11223A]">
            {itinerary.title}
          </h1>
          <p className="text-sm text-[#3A4D66] leading-relaxed">{itinerary.summary}</p>
        </div>

        {qrDataUrl && (
          <div className="shrink-0 text-center space-y-1">
            <img
              src={qrDataUrl}
              alt="QR code for this shared itinerary"
              className="w-28 h-28 rounded-lg border border-[#DDD5C7] bg-[#FAF8F4] p-1"
            />
            <p className="text-[11px] text-[#5E6D82]">Scan on mobile</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {days.map((dayNum) => (
            <section key={dayNum} className="space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#11223A] border-b border-[#E3DDD1] pb-2 tabular-nums">
                Day {dayNum}
              </h2>
              {itinerary.places
                .filter((p) => p.day_number === dayNum)
                .map((stop) => (
                  <div
                    key={stop.place_id}
                    className="rounded-xl border border-[#DFD8CA] bg-white p-4 grid grid-cols-1 sm:grid-cols-12 gap-4"
                  >
                    <div className="sm:col-span-4 aspect-[4/3] sm:aspect-auto rounded-lg overflow-hidden bg-[#EBE5D9]">
                      <ResilientImage
                        src={stop.image_url}
                        alt={stop.attraction_name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="sm:col-span-8 space-y-2">
                      <p className="text-xs font-mono text-[#B85328] tabular-nums">
                        {stop.time_slot} · {stop.estimated_duration_mins} mins
                      </p>
                      <h3 className="font-display text-xl font-semibold text-[#11223A]">
                        <Link
                          to={`/attractions/${stop.attraction_slug}`}
                          className="hover:text-[#B85328]"
                        >
                          {stop.attraction_name}
                        </Link>
                      </h3>
                      <p className="text-sm text-[#3A4D66]">{stop.short_description}</p>
                      {stop.ai_reason && (
                        <p className="text-xs text-[#3A4D66] bg-[#F2EDE3]/70 rounded-lg px-3 py-2">
                          {stop.ai_reason}
                        </p>
                      )}
                      <div className="pt-1 flex items-center gap-4 text-xs font-semibold">
                        <Link
                          to={`/attractions/${stop.attraction_slug}`}
                          className="text-[#B85328] hover:underline"
                        >
                          Cultural &amp; Audio Guide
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
            </section>
          ))}
        </div>

        <aside className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="rounded-2xl border border-[#DFD8CA] bg-white p-5 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#11223A]">Route Map</h2>
            <VaranasiMap
              heightClass="h-[440px]"
              showRoute={true}
              onOpenAttraction={(slug) => navigate(`/attractions/${slug}`)}
              markers={itinerary.places.map((p) => ({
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
