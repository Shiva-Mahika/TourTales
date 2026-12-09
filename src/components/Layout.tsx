import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, lang, setLang, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const dashboardPath =
    user?.role === 'admin'
      ? '/admin'
      : user?.role === 'business'
      ? '/business'
      : '/dashboard';

  const navItems = [
    { label: 'Explore', to: '/explore' },
    { label: 'Attractions', to: '/attractions' },
    { label: 'Plan Trip', to: '/plan' },
    { label: 'Cultural Guide', to: '/guide' },
    { label: 'About', to: '/about' },
  ];

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(`${path}/`);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#11223A]">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#FAF8F4]/95 backdrop-blur-sm border-b border-[#E3DDD1]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line wordmark */}
          <Link
            to="/"
            className="font-display text-2xl font-semibold tracking-tight text-[#11223A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#B85328] rounded"
          >
            TourTales
          </Link>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#3A4D66]"
          >
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                  isActive(item.to)
                    ? 'text-[#11223A] border-[#B85328]'
                    : 'border-transparent hover:text-[#11223A] hover:border-[#D6CEBE]'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Zone 3: 1 primary action + mobile drawer button */}
          <div className="flex items-center gap-3 shrink-0">
            {user ? (
              <Link
                to={dashboardPath}
                className="hidden sm:inline-flex items-center px-4 py-2 text-xs font-semibold text-[#FAF8F4] bg-[#11223A] rounded-lg hover:bg-[#1E3557] transition-colors whitespace-nowrap shrink-0"
              >
                {user.role === 'admin'
                  ? 'Admin Console'
                  : user.role === 'business'
                  ? 'Business Portal'
                  : 'Dashboard'}
              </Link>
            ) : (
              <Link
                to="/login"
                className="hidden sm:inline-flex items-center px-4 py-2 text-xs font-semibold text-[#FAF8F4] bg-[#B85328] rounded-lg hover:bg-[#943F1C] transition-colors whitespace-nowrap shrink-0"
              >
                Sign In
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#DDD5C7] text-[#11223A] hover:bg-[#F2EDE3]"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-[#E3DDD1] bg-[#FAF8F4] px-4 py-4 space-y-3">
            <nav className="flex flex-col space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={`px-3 py-2.5 rounded-lg text-sm font-medium ${
                    isActive(item.to)
                      ? 'bg-[#F2EDE3] text-[#11223A]'
                      : 'text-[#3A4D66] hover:bg-[#F2EDE3]/60'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#3A4D66] hover:bg-[#F2EDE3]/60"
              >
                Contact
              </Link>
            </nav>

            <div className="pt-3 border-t border-[#E3DDD1] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 bg-[#F2EDE3] rounded-lg">
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md ${
                    lang === 'en' ? 'bg-white text-[#11223A] shadow-sm' : 'text-[#3A4D66]'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLang('hi')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md ${
                    lang === 'hi' ? 'bg-white text-[#11223A] shadow-sm' : 'text-[#3A4D66]'
                  }`}
                >
                  हिन्दी
                </button>
              </div>

              {user ? (
                <div className="flex items-center gap-2">
                  <Link
                    to={dashboardPath}
                    onClick={() => setMobileOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-[#FAF8F4] bg-[#11223A] rounded-lg"
                  >
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMobileOpen(false);
                      navigate('/');
                    }}
                    className="px-3 py-2 text-xs font-medium text-[#3A4D66] border border-[#DDD5C7] rounded-lg"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-[#FAF8F4] bg-[#B85328] rounded-lg"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-[#11223A] border border-[#DDD5C7] rounded-lg"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Editorial Footer */}
      <footer className="bg-[#11223A] text-[#FAF8F4] mt-20">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-12 gap-10 border-b border-white/10">
          <div className="md:col-span-5 space-y-4">
            <Link to="/" className="font-display text-3xl font-semibold tracking-tight text-white">
              TourTales
            </Link>
            <p className="text-sm text-[#CBD4E0] leading-relaxed max-w-md">
              Plan your journey. Discover the stories. An AI-assisted itinerary planner and
              interactive cultural archive beginning with Varanasi, Uttar Pradesh.
            </p>
            <div className="pt-2 flex items-center gap-2">
              <span className="text-xs text-[#A5B3C5]">Interface language:</span>
              <div className="inline-flex items-center gap-1 p-1 bg-white/10 rounded-lg">
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                    lang === 'en' ? 'bg-white text-[#11223A]' : 'text-[#CBD4E0] hover:text-white'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLang('hi')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                    lang === 'hi' ? 'bg-white text-[#11223A]' : 'text-[#CBD4E0] hover:text-white'
                  }`}
                >
                  हिन्दी
                </button>
              </div>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#A5B3C5]">
              Discover &amp; Plan
            </h3>
            <ul className="space-y-2 text-sm text-[#E2E8F0]">
              <li><Link to="/explore" className="hover:text-white transition-colors">Explore Varanasi</Link></li>
              <li><Link to="/attractions" className="hover:text-white transition-colors">Attraction Directory</Link></li>
              <li><Link to="/plan" className="hover:text-white transition-colors">Plan Your Trip</Link></li>
              <li><Link to="/guide" className="hover:text-white transition-colors">Interactive Travel Guide</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#A5B3C5]">
              Accounts
            </h3>
            <ul className="space-y-2 text-sm text-[#E2E8F0]">
              <li><Link to="/login" className="hover:text-white transition-colors">Sign In</Link></li>
              <li><Link to="/register" className="hover:text-white transition-colors">Register</Link></li>
              <li><Link to="/dashboard" className="hover:text-white transition-colors">Tourist Dashboard</Link></li>
              <li><Link to="/business" className="hover:text-white transition-colors">Business Portal</Link></li>
              <li><Link to="/admin" className="hover:text-white transition-colors">Admin Console</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#A5B3C5]">
              Platform
            </h3>
            <ul className="space-y-2 text-sm text-[#E2E8F0]">
              <li><Link to="/about" className="hover:text-white transition-colors">About TourTales</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
            </ul>
          </div>
        </div>

        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A5B3C5]">
          <p>© {new Date().getFullYear()} TourTales. Cultural heritage records open to community verification.</p>
          <p>Maps powered by OpenStreetMap contributors · Audio narration via HTML5 &amp; Speech Synthesis</p>
        </div>
      </footer>
    </div>
  );
}
