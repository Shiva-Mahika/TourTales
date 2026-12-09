import { Link } from 'react-router-dom';

export function AboutPage() {
  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="space-y-3 border-b border-[#E3DDD1] pb-6">
        <p className="text-xs font-medium uppercase tracking-wider text-[#B85328]">
          About TourTales
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#11223A]">
          Plan your journey. Discover the stories.
        </h1>
        <p className="text-base text-[#3A4D66] leading-relaxed">
          TourTales combines structured itinerary planning with respectful, verifiable cultural
          storytelling—built first for Varanasi and engineered to expand across Indian heritage
          destinations.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-semibold text-[#11223A]">
          01. Data Accuracy &amp; Grounded AI
        </h2>
        <p className="text-sm sm:text-base text-[#3A4D66] leading-relaxed">
          Unlike generic trip generators that hallucinate addresses, prices, or opening hours,
          TourTales retrieves every attraction strictly from a curated relational database. Where
          fees or temple darshan timings vary seasonally, records explicitly advise local
          verification rather than inventing numbers.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-semibold text-[#11223A]">
          02. Bilingual Cultural Context &amp; Open Maps
        </h2>
        <p className="text-sm sm:text-base text-[#3A4D66] leading-relaxed">
          Every itinerary connects directly to OpenStreetMap via Leaflet, paired with HTML5 and
          browser speech narration in English and Hindi so visitors can listen while walking the
          ghats and old-city lanes.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-semibold text-[#11223A]">
          03. Built for Travelers &amp; Local Hospitality
        </h2>
        <p className="text-sm sm:text-base text-[#3A4D66] leading-relaxed">
          Independent travelers can save and share their itineraries, while Varanasi hotels and cab
          agencies can customize guest schedules and generate reception-ready QR codes without
          exposing private customer details.
        </p>
      </section>

      <div className="pt-4 flex flex-wrap gap-3">
        <Link
          to="/plan"
          className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#B85328] text-white hover:bg-[#943F1C]"
        >
          Plan Your Varanasi Trip
        </Link>
        <Link
          to="/contact"
          className="px-5 py-2.5 text-sm font-semibold rounded-lg border border-[#D4CCC0] text-[#11223A] hover:bg-[#F2EDE3]"
        >
          Contact the Team
        </Link>
      </div>
    </div>
  );
}
