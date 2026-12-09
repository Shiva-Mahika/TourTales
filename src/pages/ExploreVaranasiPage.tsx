import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Compass, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import type { Attraction, Destination } from '../types.ts';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { VaranasiMap } from '../components/VaranasiMap.tsx';

export function ExploreVaranasiPage() {
  const { lang } = useAuth();
  const navigate = useNavigate();
  const [destination, setDestination] = useState<Destination | null>(null);
  const [attractions, setAttractions] = useState<Attraction[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch('/api/destinations').then((r) => r.json()),
      fetch(`/api/attractions?destinationSlug=varanasi&lang=${lang}`).then((r) => r.json()),
    ])
      .then(([destData, attrData]) => {
        if (!cancelled) {
          setDestination((destData.destinations || [])[0] || null);
          setAttractions(attrData.attractions || []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [lang]);

  const categories = [
    'All',
    'Ghats and riverfront',
    'Religious and spiritual',
    'Historical',
    'Cultural',
    'Architecture',
    'Food and local experiences',
  ];

  const filtered =
    activeCategory === 'All'
      ? attractions
      : attractions.filter((a) => a.category === activeCategory);

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-10 space-y-12">
      {/* Destination Editorial Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-4">
          <p className="text-xs font-medium uppercase tracking-wider text-[#B85328]">
            Destination Overview · {destination?.state || 'Uttar Pradesh'}, India
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#11223A]">
            Explore {destination?.name || 'Varanasi'}
          </h1>
          <p className="text-base text-[#3A4D66] leading-relaxed">
            {destination?.description ||
              'Set along a sweeping crescent of the Ganga in Uttar Pradesh, Varanasi weaves sacred riverfront ghats, Buddhist heritage at Sarnath, classical music quarters, and centuries-old artisan lanes.'}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/plan"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#B85328] text-[#FAF8F4] hover:bg-[#943F1C] transition-colors"
            >
              Build a Varanasi Itinerary <ArrowRight size={15} />
            </Link>
            <Link
              to="/guide"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg border border-[#D4CCC0] bg-white text-[#11223A] hover:bg-[#F2EDE3] transition-colors"
            >
              <Compass size={15} /> Open Cultural Guide
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 aspect-[16/10] rounded-2xl overflow-hidden border border-[#DFD8CA]">
          <ResilientImage
            src={destination?.hero_image || '/src/assets/images/hero_varanasi_ghats_1796818824533.jpg'}
            alt="Varanasi riverfront panorama"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Quick Category Atlas + Interactive Map */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#11223A]">
              Interactive Heritage Atlas
            </h2>
            <p className="text-sm text-[#5E6D82] tabular-nums">
              {filtered.length} recorded Varanasi landmarks shown on OpenStreetMap
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 p-1 bg-[#F2EDE3] rounded-lg">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  activeCategory === cat
                    ? 'bg-white text-[#11223A] shadow-sm'
                    : 'text-[#3A4D66] hover:text-[#11223A]'
                }`}
              >
                {cat === 'All' ? 'All Themes' : cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="h-[420px] rounded-xl border border-[#DFD8CA] bg-[#F2EDE3] animate-pulse" />
        ) : (
          <VaranasiMap
            heightClass="h-[440px]"
            onOpenAttraction={(slug) => navigate(`/attractions/${slug}`)}
            markers={filtered.map((a) => ({
              id: a.id,
              slug: a.slug,
              name: a.display_name || a.name,
              category: a.category,
              latitude: a.latitude,
              longitude: a.longitude,
              subtitle: `${a.estimated_duration_mins} mins`,
            }))}
          />
        )}
      </section>

      {/* Curated Neighborhood Zones */}
      <section className="border-t border-[#E3DDD1] pt-10 space-y-6">
        <h2 className="font-display text-3xl font-semibold text-[#11223A]">
          Key Quarters of Varanasi
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-xl border border-[#DFD8CA] bg-white p-6 space-y-2">
            <p className="text-xs font-mono text-[#B85328]">ZONE 01 · CENTRAL RIVERFRONT</p>
            <h3 className="font-display text-2xl font-semibold text-[#11223A]">
              Old Kashi &amp; Dashashwamedh
            </h3>
            <p className="text-sm text-[#3A4D66] leading-relaxed">
              Dense heritage alleys around Kashi Vishwanath Temple, Manikarnika, Scindia Ghat,
              Thatheri Bazaar, and the evening Ganga Aarti steps.
            </p>
          </div>
          <div className="rounded-xl border border-[#DFD8CA] bg-white p-6 space-y-2">
            <p className="text-xs font-mono text-[#B85328]">ZONE 02 · SOUTHERN SCHOLARSHIP</p>
            <h3 className="font-display text-2xl font-semibold text-[#11223A]">
              Assi, Tulsi Ghat &amp; BHU
            </h3>
            <p className="text-sm text-[#3A4D66] leading-relaxed">
              Sunrise Subah-e-Banaras mornings, Sankat Mochan courtyard, Durga Kund, Banaras Hindu
              University, and Ramnagar Fort across the river.
            </p>
          </div>
          <div className="rounded-xl border border-[#DFD8CA] bg-white p-6 space-y-2">
            <p className="text-xs font-mono text-[#B85328]">ZONE 03 · NORTHERN HERITAGE</p>
            <h3 className="font-display text-2xl font-semibold text-[#11223A]">
              Sarnath Buddhist Circuit
            </h3>
            <p className="text-sm text-[#3A4D66] leading-relaxed">
              Peaceful monastic park ~10 km northeast featuring Dhamek Stupa, Chaukhandi Stupa,
              Ashokan Pillar remains, and the Sarnath Museum.
            </p>
          </div>
        </div>
      </section>

      {/* Filtered Attraction List */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-[#11223A]">
            Attractions in Selection
          </h2>
          <Link to="/attractions" className="text-xs font-semibold text-[#B85328] hover:underline">
            Open full searchable directory
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.slice(0, 9).map((attr) => (
            <Link
              key={attr.id}
              to={`/attractions/${attr.slug}`}
              className="rounded-xl border border-[#DFD8CA] bg-white p-5 hover:border-[#B85328] transition-colors space-y-2"
            >
              <p className="text-xs text-[#5E6D82] tabular-nums">
                {attr.category} · {attr.estimated_duration_mins} mins
              </p>
              <h3 className="font-display text-xl font-semibold text-[#11223A]">
                {attr.display_name || attr.name}
              </h3>
              <p className="text-sm text-[#3A4D66] line-clamp-2">
                {attr.display_description || attr.short_description}
              </p>
              <div className="pt-1 flex items-center gap-1.5 text-xs font-semibold text-[#B85328]">
                <MapPin size={13} /> View guide &amp; coordinates
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
