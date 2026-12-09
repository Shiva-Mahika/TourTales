import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bookmark, Compass, LogOut, Plus, Share2, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import type { ItinerarySummary, User } from '../types.ts';

export function TouristDashboardPage() {
  const { user, logout, updateUser, setLang, apiFetch } = useAuth();
  const navigate = useNavigate();

  const [itineraries, setItineraries] = useState<ItinerarySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProfile, setEditingProfile] = useState(false);

  const [name, setName] = useState(user?.name || '');
  const [city, setCity] = useState(user?.city || '');
  const [prefLang, setPrefLang] = useState<'en' | 'hi'>(user?.preferred_language || 'en');
  const [profileMsg, setProfileMsg] = useState('');

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    setName(user.name);
    setCity(user.city || '');
    setPrefLang(user.preferred_language || 'en');

    apiFetch<{ itineraries: ItinerarySummary[] }>('/api/itineraries/mine')
      .then((d) => {
        setItineraries(d.itineraries || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [user, apiFetch]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg('');
    try {
      const res = await apiFetch<{ user: User }>('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({ name, city, preferredLanguage: prefLang }),
      });
      updateUser(res.user);
      setLang(res.user.preferred_language);
      setEditingProfile(false);
      setProfileMsg('Profile updated.');
    } catch (err) {
      setProfileMsg((err as Error).message);
    }
  };

  const handleToggleSaved = async (item: ItinerarySummary) => {
    const next = !item.is_saved;
    await apiFetch(`/api/itineraries/${item.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isSaved: next }),
    });
    setItineraries((prev) =>
      prev.map((it) => (it.id === item.id ? { ...it, is_saved: next ? 1 : 0 } : it))
    );
  };

  const handleDelete = async (id: number) => {
    await apiFetch(`/api/itineraries/${id}`, { method: 'DELETE' });
    setItineraries((prev) => prev.filter((it) => it.id !== id));
  };

  if (!user) {
    return (
      <div className="max-w-[640px] mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-semibold text-[#11223A]">Tourist Dashboard</h1>
        <p className="text-sm text-[#3A4D66]">
          Sign in to view your saved Varanasi itineraries, share links, and travel preferences.
        </p>
        <div className="flex justify-center gap-3">
          <Link
            to="/login"
            className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#B85328] text-white"
          >
            Sign In
          </Link>
          <Link
            to="/register"
            className="px-5 py-2.5 text-sm font-semibold rounded-lg border border-[#D4CCC0] text-[#11223A]"
          >
            Register
          </Link>
        </div>
      </div>
    );
  }

  const savedList = itineraries.filter((i) => i.is_saved === 1);
  const recentList = itineraries;
  const sharedList = itineraries.filter((i) => i.is_public === 1);

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-10 space-y-10">
      {/* Header & Shortcuts */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E3DDD1] pb-6">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-[#B85328]">
            Tourist Account
          </p>
          <h1 className="font-display text-4xl font-semibold text-[#11223A]">
            Welcome, {user.name}
          </h1>
          <p className="text-sm text-[#5E6D82]">
            {user.email} · Preferred language: {user.preferred_language === 'hi' ? 'Hindi' : 'English'}
            {user.city ? ` · ${user.city}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/plan"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg bg-[#B85328] text-white hover:bg-[#943F1C]"
          >
            <Plus size={14} /> Plan New Trip
          </Link>
          <Link
            to="/attractions"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg border border-[#D4CCC0] bg-white text-[#11223A] hover:bg-[#F2EDE3]"
          >
            <Compass size={14} /> Explore Attractions
          </Link>
          <button
            type="button"
            onClick={() => setEditingProfile((prev) => !prev)}
            className="px-4 py-2.5 text-xs font-semibold rounded-lg border border-[#D4CCC0] bg-white text-[#11223A] hover:bg-[#F2EDE3]"
          >
            {editingProfile ? 'Cancel Edit' : 'Edit Profile'}
          </button>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg border border-[#D4CCC0] text-[#3A4D66] hover:bg-[#F2EDE3]"
          >
            <LogOut size={14} /> Logout
          </button>
        </div>
      </div>

      {profileMsg && <p className="text-xs font-medium text-[#B85328]">{profileMsg}</p>}

      {editingProfile && (
        <form
          onSubmit={handleSaveProfile}
          className="rounded-2xl border border-[#DFD8CA] bg-white p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end"
        >
          <div className="space-y-1">
            <label htmlFor="profName" className="text-xs font-semibold text-[#11223A]">
              Full Name
            </label>
            <input
              id="profName"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="profCity" className="text-xs font-semibold text-[#11223A]">
              City
            </label>
            <input
              id="profCity"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-sm"
            />
          </div>
          <div className="flex items-end gap-2">
            <div className="flex-1 space-y-1">
              <label htmlFor="profLang" className="text-xs font-semibold text-[#11223A]">
                Language
              </label>
              <select
                id="profLang"
                value={prefLang}
                onChange={(e) => setPrefLang(e.target.value as 'en' | 'hi')}
                className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-sm"
              >
                <option value="en">English</option>
                <option value="hi">Hindi</option>
              </select>
            </div>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#11223A] text-white"
            >
              Save
            </button>
          </div>
        </form>
      )}

      {/* Saved Itineraries */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#11223A]">
          Saved Itineraries ({savedList.length})
        </h2>
        {loading ? (
          <div className="h-32 rounded-xl bg-[#EBE5D9] animate-pulse" />
        ) : savedList.length === 0 ? (
          <div className="rounded-xl border border-[#DFD8CA] bg-white p-6 text-sm text-[#5E6D82]">
            No itineraries bookmarked yet. Click “Save” on any generated trip below or plan a new
            Varanasi trip.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {savedList.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[#DFD8CA] bg-white p-5 space-y-3"
              >
                <p className="text-xs text-[#5E6D82] tabular-nums">
                  {item.destination_name} · {item.days_count} days · {item.stops_count} stops
                </p>
                <h3 className="font-display text-2xl font-semibold text-[#11223A]">
                  <Link to={`/itinerary/${item.id}`} className="hover:text-[#B85328]">
                    {item.title}
                  </Link>
                </h3>
                <p className="text-sm text-[#3A4D66] line-clamp-2">{item.summary}</p>
                <div className="pt-2 flex flex-wrap items-center gap-3 text-xs font-semibold">
                  <Link to={`/itinerary/${item.id}`} className="text-[#B85328] hover:underline">
                    Open Schedule &amp; Map
                  </Link>
                  <Link
                    to={`/share/${item.share_token}`}
                    className="inline-flex items-center gap-1 text-[#11223A] hover:underline"
                  >
                    <Share2 size={12} /> Share View
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleToggleSaved(item)}
                    className="text-[#5E6D82] hover:text-[#11223A]"
                  >
                    Remove Bookmark
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recently Generated Trips & Shared Links */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#11223A]">
          Recently Generated &amp; Shared Trips ({recentList.length})
        </h2>
        {recentList.length === 0 ? (
          <div className="rounded-xl border border-[#DFD8CA] bg-white p-8 text-center space-y-3">
            <p className="text-sm text-[#3A4D66]">
              You have not generated any trips under this account yet.
            </p>
            <Link
              to="/plan"
              className="inline-flex px-4 py-2 text-xs font-semibold rounded-lg bg-[#B85328] text-white"
            >
              Generate Your First Varanasi Trip
            </Link>
          </div>
        ) : (
          <div className="rounded-xl border border-[#DFD8CA] bg-white divide-y divide-[#ECE6DA]">
            {recentList.map((item) => (
              <div
                key={item.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-xs text-[#5E6D82] tabular-nums">
                    {item.destination_name} · {item.days_count}d · {item.pace} ·{' '}
                    {item.stops_count} stops
                    {sharedList.some((s) => s.id === item.id) ? ' · Public share enabled' : ''}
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
                    onClick={() => handleToggleSaved(item)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#D4CCC0] text-[#11223A] hover:bg-[#F2EDE3]"
                  >
                    <Bookmark size={13} />
                    {item.is_saved ? 'Saved' : 'Save'}
                  </button>
                  <Link
                    to={`/share/${item.share_token}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#D4CCC0] text-[#11223A] hover:bg-[#F2EDE3]"
                  >
                    <Share2 size={13} /> Public Link
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    aria-label={`Delete ${item.title}`}
                    className="p-2 rounded-lg text-[#5E6D82] hover:text-[#9E2A2B] hover:bg-[#F2EDE3]"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
