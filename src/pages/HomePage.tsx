import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Headphones, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import type { Attraction } from '../types.ts';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { AudioGuidePlayer } from '../components/AudioGuidePlayer.tsx';

export function HomePage() {
  const { lang } = useAuth();
  const [featured, setFeatured] = useState<Attraction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/attractions?featured=1&lang=${lang}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) {
          setFeatured((data.attractions || []).slice(0, 6));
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

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-8 pb-16 lg:pt-12 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-center space-y-6">
            <p className="text-xs font-medium tracking-wider uppercase text-[#B85328]">
              Varanasi, Uttar Pradesh · Plan your journey. Discover the stories.
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-semibold leading-[1.08] tracking-tight text-[#11223A]">
              Discover Varanasi Beyond the Journey.
            </h1>
            <p className="text-base text-[#3A4D66] leading-relaxed max-w-xl">
              Build balanced day-by-day Varanasi itineraries grounded in verified landmark records,
              explore historical context on interactive OpenStreetMap routes, and listen to bilingual
              cultural audio guides as you walk the ghats.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/plan"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-lg bg-[#B85328] text-[#FAF8F4] hover:bg-[#943F1C] transition-colors"
              >
                Plan Your Trip
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-lg border border-[#D4CCC0] bg-white text-[#11223A] hover:bg-[#F2EDE3] transition-colors"
              >
                Explore Varanasi
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative h-[320px] sm:h-[420px] lg:h-full min-h-[380px] rounded-2xl overflow-hidden border border-[#DFD8CA]">
              <ResilientImage
                src="/src/assets/images/hero_varanasi_ghats_1796818824533.jpg"
                alt="Sunrise over the historic stone ghats of Varanasi along the Ganga river"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#11223A]/80 via-[#11223A]/20 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-6 text-[#FAF8F4]">
                <p className="text-xs text-[#E8DFD1]">
                  25.3068° N, 83.0104° E · Living Riverfront Heritage
                </p>
                <p className="font-display text-2xl font-medium mt-1">
                  Dawn along the crescent of Kashi’s stone ghats
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Attractions */}
      <section className="border-t border-[#E3DDD1] bg-[#F2EDE3]/55 py-16 lg:py-20">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-medium tracking-wider uppercase text-[#B85328]">
                Curated Landmarks
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#11223A] mt-1">
                Featured Varanasi Attractions
              </h2>
            </div>
            <Link
              to="/attractions"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B85328] hover:underline"
            >
              Browse all Varanasi sites <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-80 rounded-xl border border-[#E2DDD3] bg-white animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featured.map((item) => (
                <Link
                  key={item.id}
                  to={`/attractions/${item.slug}`}
                  className="group rounded-xl border border-[#DFD8CA] bg-white overflow-hidden hover:border-[#B85328]/60 transition-colors flex flex-col"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#EBE5D9]">
                    <ResilientImage
                      src={item.image_url}
                      alt={item.display_name || item.name}
                      title={item.display_name || item.name}
                      category={item.category}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-2">
                      <p className="text-xs text-[#5E6D82] tabular-nums">
                        {item.category} · {item.estimated_duration_mins} mins ·{' '}
                        {item.record_status === 'verified' ? 'Verified record' : 'Sample record'}
                      </p>
                      <h3 className="font-display text-2xl font-semibold text-[#11223A] group-hover:text-[#B85328] transition-colors">
                        {item.display_name || item.name}
                      </h3>
                      <p className="text-sm text-[#3A4D66] leading-relaxed line-clamp-2">
                        {item.display_description || item.short_description}
                      </p>
                    </div>
                    <div className="pt-2 text-xs font-semibold text-[#B85328] flex items-center gap-1">
                      Read cultural guide <ArrowRight size={13} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. How TourTales Works */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 space-y-3">
            <p className="text-xs font-medium tracking-wider uppercase text-[#B85328]">
              Planning Methodology
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#11223A]">
              How TourTales plans your days
            </h2>
            <p className="text-sm text-[#3A4D66] leading-relaxed">
              Every schedule is assembled from real database landmarks first, then tailored with
              explanatory context—so nothing is fabricated and travel times stay realistic.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-[#E3DDD1] border-y border-[#E3DDD1]">
            <div className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-4">
              <span className="sm:col-span-2 font-mono text-sm font-medium text-[#B85328] tabular-nums">
                01.
              </span>
              <div className="sm:col-span-10 space-y-1">
                <h3 className="font-display text-2xl font-semibold text-[#11223A]">
                  Share your trip duration, pace, and interests
                </h3>
                <p className="text-sm text-[#3A4D66] leading-relaxed">
                  Choose 1 to 5 days, select budget comfort, pick interests across spirituality,
                  history, architecture, or local food, and set your walking pace.
                </p>
              </div>
            </div>

            <div className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-4">
              <span className="sm:col-span-2 font-mono text-sm font-medium text-[#B85328] tabular-nums">
                02.
              </span>
              <div className="sm:col-span-10 space-y-1">
                <h3 className="font-display text-2xl font-semibold text-[#11223A]">
                  Hybrid database ranking &amp; AI personalization
                </h3>
                <p className="text-sm text-[#3A4D66] leading-relaxed">
                  Our engine ranks verified Varanasi sites, avoids repeats across days, aligns
                  sunrise ghats and evening aarti slots, and uses Gemini to tailor why each stop fits.
                </p>
              </div>
            </div>

            <div className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-4">
              <span className="sm:col-span-2 font-mono text-sm font-medium text-[#B85328] tabular-nums">
                03.
              </span>
              <div className="sm:col-span-10 space-y-1">
                <h3 className="font-display text-2xl font-semibold text-[#11223A]">
                  Navigate maps, listen to audio stories, and share
                </h3>
                <p className="text-sm text-[#3A4D66] leading-relaxed">
                  Open interactive OpenStreetMap routes, listen to English or Hindi narration on
                  foot, and save or share your trip link and QR code with companions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Cultural Audio & Video Guide Preview */}
      <section className="border-t border-[#E3DDD1] bg-[#F2EDE3]/45 py-16 lg:py-20">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-medium tracking-wider uppercase text-[#B85328]">
              Bilingual Cultural Storytelling
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#11223A]">
              Listen to Kashi’s heritage as you walk
            </h2>
            <p className="text-sm text-[#3A4D66] leading-relaxed">
              Every landmark detail page combines historical background, cultural context,
              authorized documentary video links, and an interactive audio narration player in
              English and Hindi.
            </p>

            <AudioGuidePlayer
              title="Dashashwamedh Ghat Preview"
              language={lang}
              narrationText={
                lang === 'hi'
                  ? 'दशाश्वमेध घाट पर आपका स्वागत है। अठारहवीं शताब्दी में निर्मित यह घाट अपनी दैनिक संध्या गंगा आरती के लिए प्रसिद्ध है, जहाँ दीपों की रोशनी और शंख ध्वनि पूरे तट को आलोकित करती है।'
                  : 'You are standing at Dashashwamedh Ghat, the vibrant ceremonial center of the Varanasi riverfront. Rebuilt in the eighteenth century by Peshwa Balaji Baji Rao, these broad stone steps host the daily evening Ganga Aarti.'
              }
            />

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/guide"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-lg bg-[#11223A] text-[#FAF8F4] hover:bg-[#1E3557] transition-colors"
              >
                <Headphones size={15} />
                Open Interactive Travel Guide
              </Link>
              <Link
                to="/attractions/dashashwamedh-ghat"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-lg border border-[#D4CCC0] bg-white text-[#11223A] hover:bg-[#FAF8F4] transition-colors"
              >
                <MapPin size={15} />
                Inspect Dashashwamedh Ghat
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-[#DFD8CA] bg-white">
              <div className="aspect-[4/3]">
                <ResilientImage
                  src="/src/assets/images/dashashwamedh_evening_aarti_1796818825269.jpg"
                  alt="Evening Ganga Aarti ceremony at Dashashwamedh Ghat in Varanasi"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 border-t border-[#E5DFD3] flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#5E6D82]">
                    Audio &amp; Video Cultural Archive · English &amp; हिन्दी
                  </p>
                  <p className="font-display text-xl font-semibold text-[#11223A] mt-0.5">
                    Verified heritage context with browser speech fallback
                  </p>
                </div>
                <Compass size={22} className="text-[#B85328] shrink-0" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Benefits for Hotels & Cab Agencies */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-16 lg:pt-20 pb-8">
        <div className="rounded-2xl border border-[#DFD8CA] bg-white p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-medium tracking-wider uppercase text-[#B85328]">
              For Hospitality &amp; Transport Partners
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#11223A]">
              Built for Varanasi hotels, guesthouses, and cab agencies
            </h2>
            <p className="text-sm text-[#3A4D66] leading-relaxed max-w-2xl">
              Generate tailored guest itineraries in seconds using the same verified attraction
              database, reorder stops around check-in or pickup times, and print a scannable QR
              code for reception desks or vehicle dashboards—without exposing private guest info.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
            <Link
              to="/register?role=business"
              className="px-5 py-3 text-sm font-semibold rounded-lg bg-[#B85328] text-[#FAF8F4] hover:bg-[#943F1C] transition-colors"
            >
              Register Business Account
            </Link>
            <Link
              to="/business"
              className="px-5 py-3 text-sm font-semibold rounded-lg border border-[#D4CCC0] text-[#11223A] hover:bg-[#F2EDE3] transition-colors"
            >
              Open Business Portal
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
