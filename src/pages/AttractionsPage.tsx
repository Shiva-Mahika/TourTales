import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import type { Attraction } from '../types.ts';
import { ResilientImage } from '../components/ResilientImage.tsx';

const CATEGORIES = [
  'All',
  'Ghats and riverfront',
  'Religious and spiritual',
  'Historical',
  'Cultural',
  'Architecture',
  'Food and local experiences',
];

export function AttractionsPage() {
  const { lang } = useAuth();
  const [attractions, setAttractions] = useState<Attraction[]>([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const params = new URLSearchParams({ lang });
    if (category !== 'All') params.set('category', category);
    if (search.trim()) params.set('search', search.trim());

    fetch(`/api/attractions?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) {
          setAttractions(data.attractions || []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [category, search, lang]);

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E3DDD1] pb-6">
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wider text-[#B85328]">
            Varanasi Catalog · {attractions.length} Places
          </p>
          <h1 className="font-display text-4xl font-semibold text-[#11223A]">
            Varanasi Attractions &amp; Cultural Sites
          </h1>
          <p className="text-sm text-[#3A4D66] max-w-2xl">
            Verified landmarks and curated starter entries across Varanasi’s ghats, shrines,
            Buddhist sites, architecture, and heritage food lanes.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5E6D82]"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search temples, ghats, museums..."
            aria-label="Search Varanasi attractions"
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-[#D4CCC0] bg-white text-[#11223A] placeholder:text-[#7D8A9C] focus:outline-none focus:border-[#B85328]"
          />
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="flex flex-wrap gap-1.5 p-1.5 bg-[#F2EDE3] rounded-xl">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              category === cat
                ? 'bg-white text-[#11223A] shadow-sm'
                : 'text-[#3A4D66] hover:text-[#11223A]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-80 rounded-xl border border-[#DFD8CA] bg-white animate-pulse" />
          ))}
        </div>
      ) : attractions.length === 0 ? (
        <div className="rounded-xl border border-[#DFD8CA] bg-white p-12 text-center space-y-3">
          <p className="font-display text-2xl text-[#11223A]">No matching attractions found</p>
          <p className="text-sm text-[#5E6D82]">
            Try clearing your search term or switching back to all categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              setSearch('');
            }}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#B85328] text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {attractions.map((attr) => (
            <Link
              key={attr.id}
              to={`/attractions/${attr.slug}`}
              className="group rounded-xl border border-[#DFD8CA] bg-white overflow-hidden hover:border-[#B85328] transition-colors flex flex-col"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#EBE5D9]">
                <ResilientImage
                  src={attr.image_url}
                  alt={attr.display_name || attr.name}
                  title={attr.display_name || attr.name}
                  category={attr.category}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-2">
                  <p className="text-xs text-[#5E6D82] tabular-nums">
                    {attr.category} · {attr.estimated_duration_mins} mins ·{' '}
                    {attr.record_status === 'verified' ? 'Verified' : 'Sample record'}
                  </p>
                  <h2 className="font-display text-2xl font-semibold text-[#11223A] group-hover:text-[#B85328] transition-colors">
                    {attr.display_name || attr.name}
                  </h2>
                  <p className="text-sm text-[#3A4D66] leading-relaxed line-clamp-2">
                    {attr.display_description || attr.short_description}
                  </p>
                </div>
                <div className="pt-2 flex items-center justify-between text-xs">
                  <span className="text-[#5E6D82] capitalize">Best: {attr.best_time_of_day}</span>
                  <span className="font-semibold text-[#B85328] inline-flex items-center gap-1">
                    Details <ArrowRight size={13} />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
