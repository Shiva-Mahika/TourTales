import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import type { Attraction, Destination, MediaItem } from '../types.ts';

interface AdminOverview {
  stats: {
    totalUsers: number;
    totalBusinesses: number;
    totalDestinations: number;
    totalAttractions: number;
    verifiedAttractions: number;
    sampleAttractions: number;
    totalItineraries: number;
    totalReviews: number;
    totalMessages: number;
  };
  users: Array<{
    id: number;
    name: string;
    email: string;
    role: 'tourist' | 'business' | 'admin';
    city: string;
    is_active: number;
    business_name?: string;
  }>;
  businesses: Array<{
    id: number;
    business_name: string;
    business_type: string;
    owner_name: string;
    owner_email: string;
    verified: number;
  }>;
  destinations: Destination[];
  messages: Array<{
    id: number;
    name: string;
    email: string;
    subject: string;
    message: string;
    created_at: string;
  }>;
}

export function AdminDashboardPage() {
  const { user, logout, apiFetch } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'overview' | 'attractions' | 'media' | 'destinations' | 'users'>(
    'overview'
  );
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [attractions, setAttractions] = useState<Attraction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  // Attraction Editor State
  const [editingId, setEditingId] = useState<number | 'new' | null>(null);
  const [attrForm, setAttrForm] = useState({
    destinationId: 1,
    name: '',
    category: 'Religious and spiritual',
    shortDescription: '',
    latitude: '',
    longitude: '',
    estimatedDurationMins: 60,
    estimatedCostInr: 'Unverified — check locally',
    openingHours: 'Unverified — check locally',
    budgetTier: 'low' as 'low' | 'medium' | 'high',
    bestTimeOfDay: 'morning' as 'sunrise' | 'morning' | 'afternoon' | 'evening' | 'anytime',
    recordStatus: 'sample' as 'verified' | 'sample',
    isFeatured: false,
    enHistory: '',
    enCulture: '',
    enFacts: '',
    enNarration: '',
    hiName: '',
    hiDescription: '',
    hiHistory: '',
    hiCulture: '',
    hiNarration: '',
  });

  // Media attachment state
  const [mediaAttrId, setMediaAttrId] = useState<number>(0);
  const [mediaList, setMediaList] = useState<MediaItem[]>([]);
  const [mediaForm, setMediaForm] = useState({
    mediaType: 'video' as 'video' | 'audio' | 'image',
    title: '',
    url: '',
    languageCode: 'en' as 'en' | 'hi',
    attribution: '',
    isVerified: true,
  });

  // Destination form
  const [destForm, setDestForm] = useState({
    name: '',
    state: '',
    tagline: '',
    description: '',
    latitude: '',
    longitude: '',
  });

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [ov, attrRes] = await Promise.all([
        apiFetch<AdminOverview>('/api/admin/overview'),
        fetch('/api/attractions').then((r) => r.json()),
      ]);
      setOverview(ov);
      const list: Attraction[] = attrRes.attractions || [];
      setAttractions(list);
      if (list.length > 0 && mediaAttrId === 0) {
        setMediaAttrId(list[0].id);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      loadAll();
    } else {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!mediaAttrId || user?.role !== 'admin') return;
    fetch(`/api/attractions/${mediaAttrId}`)
      .then((r) => r.json())
      .then((d) => setMediaList(d.media || []))
      .catch(() => {});
  }, [mediaAttrId, user]);

  const openEditAttraction = async (id: number) => {
    const res = await fetch(`/api/attractions/${id}`).then((r) => r.json());
    const a: Attraction = res.attraction;
    const en = res.details?.en || {};
    const hi = res.details?.hi || {};
    setEditingId(a.id);
    setAttrForm({
      destinationId: a.destination_id,
      name: a.name,
      category: a.category,
      shortDescription: a.short_description,
      latitude: a.latitude !== null ? String(a.latitude) : '',
      longitude: a.longitude !== null ? String(a.longitude) : '',
      estimatedDurationMins: a.estimated_duration_mins,
      estimatedCostInr: a.estimated_cost_inr,
      openingHours: a.opening_hours,
      budgetTier: a.budget_tier,
      bestTimeOfDay: a.best_time_of_day,
      recordStatus: a.record_status,
      isFeatured: a.is_featured === 1,
      enHistory: en.historical_background || '',
      enCulture: en.cultural_significance || '',
      enFacts: en.interesting_facts || '',
      enNarration: en.audio_narration_text || '',
      hiName: hi.name_localized || '',
      hiDescription: hi.description || '',
      hiHistory: hi.historical_background || '',
      hiCulture: hi.cultural_significance || '',
      hiNarration: hi.audio_narration_text || '',
    });
  };

  const handleSaveAttraction = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg('');
    const payload = {
      destinationId: attrForm.destinationId,
      name: attrForm.name,
      category: attrForm.category,
      shortDescription: attrForm.shortDescription,
      latitude: attrForm.latitude,
      longitude: attrForm.longitude,
      estimatedDurationMins: attrForm.estimatedDurationMins,
      estimatedCostInr: attrForm.estimatedCostInr,
      openingHours: attrForm.openingHours,
      budgetTier: attrForm.budgetTier,
      bestTimeOfDay: attrForm.bestTimeOfDay,
      recordStatus: attrForm.recordStatus,
      isFeatured: attrForm.isFeatured,
      en: {
        nameLocalized: attrForm.name,
        description: attrForm.shortDescription,
        historicalBackground: attrForm.enHistory,
        culturalSignificance: attrForm.enCulture,
        interestingFacts: attrForm.enFacts,
        audioNarrationText: attrForm.enNarration,
        translationVerified: attrForm.recordStatus === 'verified',
      },
      hi: {
        nameLocalized: attrForm.hiName,
        description: attrForm.hiDescription,
        historicalBackground: attrForm.hiHistory,
        culturalSignificance: attrForm.hiCulture,
        audioNarrationText: attrForm.hiNarration,
        translationVerified: Boolean(attrForm.hiName.trim()),
      },
    };

    if (editingId === 'new') {
      await apiFetch('/api/admin/attractions', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setStatusMsg('New attraction created.');
    } else if (typeof editingId === 'number') {
      await apiFetch(`/api/admin/attractions/${editingId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      setStatusMsg('Attraction record updated.');
    }
    setEditingId(null);
    await loadAll();
  };

  const handleAddMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaAttrId) return;
    await apiFetch(`/api/admin/attractions/${mediaAttrId}/media`, {
      method: 'POST',
      body: JSON.stringify(mediaForm),
    });
    setMediaForm({ ...mediaForm, title: '', url: '', attribution: '' });
    const d = await fetch(`/api/attractions/${mediaAttrId}`).then((r) => r.json());
    setMediaList(d.media || []);
    setStatusMsg('Media entry added.');
  };

  const handleDeleteMedia = async (mediaId: number) => {
    await apiFetch(`/api/admin/media/${mediaId}`, { method: 'DELETE' });
    setMediaList((prev) => prev.filter((m) => m.id !== mediaId));
  };

  const handleAddDestination = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/destinations', {
      method: 'POST',
      body: JSON.stringify(destForm),
    });
    setDestForm({ name: '', state: '', tagline: '', description: '', latitude: '', longitude: '' });
    setStatusMsg('Destination added.');
    await loadAll();
  };

  const toggleUserActive = async (uId: number, current: number) => {
    await apiFetch(`/api/admin/users/${uId}`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive: current !== 1 }),
    });
    await loadAll();
  };

  const toggleBusinessVerify = async (bId: number, current: number) => {
    await apiFetch(`/api/admin/businesses/${bId}`, {
      method: 'PATCH',
      body: JSON.stringify({ verified: current !== 1 }),
    });
    await loadAll();
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-[640px] mx-auto px-4 py-16 text-center space-y-4">
        <ShieldCheck size={32} className="mx-auto text-[#B85328]" />
        <h1 className="font-display text-3xl font-semibold text-[#11223A]">
          Administrator Authorization Required
        </h1>
        <p className="text-sm text-[#3A4D66]">
          {user
            ? 'Access denied. Only platform administrators can edit verified attractions, media links, and user accounts.'
            : 'Sign in with an administrator account (or claim the initial admin account on first setup) to access the Admin Console.'}
        </p>
        <Link
          to="/login"
          className="inline-flex px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#11223A] text-white"
        >
          Go to Sign In / Admin Setup
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E3DDD1] pb-6">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-[#B85328]">
            Administration Console
          </p>
          <h1 className="font-display text-4xl font-semibold text-[#11223A]">
            TourTales Platform Management
          </h1>
          <p className="text-sm text-[#5E6D82]">Signed in as {user.email}</p>
        </div>

        <button
          type="button"
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-[#D4CCC0] text-[#3A4D66]"
        >
          <LogOut size={14} /> Logout
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-[#F2EDE3] rounded-xl">
        {(
          [
            ['overview', 'Overview & Inbox'],
            ['attractions', 'Attractions & Cultural Content'],
            ['media', 'Audio & Video Media'],
            ['destinations', 'Destinations'],
            ['users', 'Users & Businesses'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
              tab === key ? 'bg-white text-[#11223A] shadow-sm' : 'text-[#3A4D66]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {statusMsg && <p className="text-xs font-semibold text-[#1D6F42]">{statusMsg}</p>}
      {error && <p className="text-xs font-semibold text-[#9E2A2B]">{error}</p>}

      {loading || !overview ? (
        <div className="h-48 rounded-2xl bg-[#EBE5D9] animate-pulse" />
      ) : (
        <>
          {tab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  ['Registered Users', overview.stats.totalUsers],
                  ['Business Partners', overview.stats.totalBusinesses],
                  ['Verified Landmarks', overview.stats.verifiedAttractions],
                  ['Sample Records', overview.stats.sampleAttractions],
                  ['Generated Itineraries', overview.stats.totalItineraries],
                  ['Destinations', overview.stats.totalDestinations],
                  ['Traveler Reviews', overview.stats.totalReviews],
                  ['Contact Messages', overview.stats.totalMessages],
                ].map(([label, value]) => (
                  <div
                    key={String(label)}
                    className="rounded-xl border border-[#DFD8CA] bg-white p-5 space-y-1"
                  >
                    <p className="text-xs text-[#5E6D82]">{label}</p>
                    <p className="font-mono text-2xl font-semibold text-[#11223A] tabular-nums">
                      {value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-[#DFD8CA] bg-white p-6 space-y-4">
                <h2 className="font-display text-2xl font-semibold text-[#11223A]">
                  Contact Form Messages
                </h2>
                {overview.messages.length === 0 ? (
                  <p className="text-sm text-[#5E6D82]">No messages submitted yet.</p>
                ) : (
                  <div className="divide-y divide-[#ECE6DA]">
                    {overview.messages.map((m) => (
                      <div key={m.id} className="py-3 space-y-1">
                        <div className="flex flex-wrap justify-between text-xs text-[#5E6D82]">
                          <span>
                            <strong className="text-[#11223A]">{m.name}</strong> ({m.email})
                          </span>
                          <span>{m.created_at}</span>
                        </div>
                        <p className="text-sm font-semibold text-[#11223A]">{m.subject}</p>
                        <p className="text-sm text-[#3A4D66]">{m.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'attractions' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="font-display text-2xl font-semibold text-[#11223A]">
                  Manage Attractions &amp; Cultural Content ({attractions.length})
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setEditingId('new');
                    setAttrForm({
                      destinationId: overview.destinations[0]?.id || 1,
                      name: '',
                      category: 'Cultural',
                      shortDescription: '',
                      latitude: '',
                      longitude: '',
                      estimatedDurationMins: 60,
                      estimatedCostInr: 'Unverified — check locally',
                      openingHours: 'Unverified — check locally',
                      budgetTier: 'low',
                      bestTimeOfDay: 'morning',
                      recordStatus: 'sample',
                      isFeatured: false,
                      enHistory: '',
                      enCulture: '',
                      enFacts: '',
                      enNarration: '',
                      hiName: '',
                      hiDescription: '',
                      hiHistory: '',
                      hiCulture: '',
                      hiNarration: '',
                    });
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#B85328] text-white"
                >
                  <Plus size={14} /> Add Attraction
                </button>
              </div>

              {editingId !== null && (
                <form
                  onSubmit={handleSaveAttraction}
                  className="rounded-2xl border border-[#B85328]/40 bg-white p-6 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-2xl font-semibold text-[#11223A]">
                      {editingId === 'new' ? 'New Attraction' : `Edit ${attrForm.name}`}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="text-xs text-[#5E6D82]"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <input
                      type="text"
                      required
                      placeholder="Attraction Name"
                      value={attrForm.name}
                      onChange={(e) => setAttrForm({ ...attrForm, name: e.target.value })}
                      className="rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-sm"
                    />
                    <select
                      value={attrForm.category}
                      onChange={(e) => setAttrForm({ ...attrForm, category: e.target.value })}
                      className="rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-sm"
                    >
                      <option value="Religious and spiritual">Religious and spiritual</option>
                      <option value="Ghats and riverfront">Ghats and riverfront</option>
                      <option value="Historical">Historical</option>
                      <option value="Cultural">Cultural</option>
                      <option value="Architecture">Architecture</option>
                      <option value="Food and local experiences">Food and local experiences</option>
                    </select>
                    <select
                      value={attrForm.recordStatus}
                      onChange={(e) =>
                        setAttrForm({
                          ...attrForm,
                          recordStatus: e.target.value as 'verified' | 'sample',
                        })
                      }
                      className="rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-sm"
                    >
                      <option value="verified">Verified record</option>
                      <option value="sample">Sample record</option>
                    </select>
                  </div>

                  <textarea
                    rows={2}
                    placeholder="Short English summary"
                    value={attrForm.shortDescription}
                    onChange={(e) =>
                      setAttrForm({ ...attrForm, shortDescription: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-sm"
                  />

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <input
                      type="text"
                      placeholder="Latitude (blank if unverified)"
                      value={attrForm.latitude}
                      onChange={(e) => setAttrForm({ ...attrForm, latitude: e.target.value })}
                      className="rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-xs font-mono"
                    />
                    <input
                      type="text"
                      placeholder="Longitude (blank if unverified)"
                      value={attrForm.longitude}
                      onChange={(e) => setAttrForm({ ...attrForm, longitude: e.target.value })}
                      className="rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-xs font-mono"
                    />
                    <input
                      type="number"
                      placeholder="Duration mins"
                      value={attrForm.estimatedDurationMins}
                      onChange={(e) =>
                        setAttrForm({ ...attrForm, estimatedDurationMins: Number(e.target.value) })
                      }
                      className="rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-xs"
                    />
                    <label className="flex items-center gap-2 text-xs font-medium text-[#11223A] px-2">
                      <input
                        type="checkbox"
                        checked={attrForm.isFeatured}
                        onChange={(e) =>
                          setAttrForm({ ...attrForm, isFeatured: e.target.checked })
                        }
                      />
                      Featured on Home
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Opening hours (or mark unverified)"
                      value={attrForm.openingHours}
                      onChange={(e) => setAttrForm({ ...attrForm, openingHours: e.target.value })}
                      className="rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Estimated cost (or mark unverified)"
                      value={attrForm.estimatedCostInr}
                      onChange={(e) =>
                        setAttrForm({ ...attrForm, estimatedCostInr: e.target.value })
                      }
                      className="rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <textarea
                      rows={3}
                      placeholder="English historical background"
                      value={attrForm.enHistory}
                      onChange={(e) => setAttrForm({ ...attrForm, enHistory: e.target.value })}
                      className="rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-xs"
                    />
                    <textarea
                      rows={3}
                      placeholder="English cultural significance"
                      value={attrForm.enCulture}
                      onChange={(e) => setAttrForm({ ...attrForm, enCulture: e.target.value })}
                      className="rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-xs"
                    />
                  </div>

                  <textarea
                    rows={2}
                    placeholder="English audio guide narration text"
                    value={attrForm.enNarration}
                    onChange={(e) => setAttrForm({ ...attrForm, enNarration: e.target.value })}
                    className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-xs"
                  />

                  <div className="border-t border-[#ECE6DA] pt-3 space-y-2">
                    <p className="text-xs font-semibold text-[#11223A]">
                      Hindi Translation (optional — manually reviewed)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Hindi Name (हिन्दी नाम)"
                        value={attrForm.hiName}
                        onChange={(e) => setAttrForm({ ...attrForm, hiName: e.target.value })}
                        className="rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Hindi Audio Narration Script"
                        value={attrForm.hiNarration}
                        onChange={(e) => setAttrForm({ ...attrForm, hiNarration: e.target.value })}
                        className="rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="px-5 py-2.5 text-xs font-semibold rounded-lg bg-[#11223A] text-white"
                  >
                    Save Attraction Record
                  </button>
                </form>
              )}

              <div className="rounded-2xl border border-[#DFD8CA] bg-white divide-y divide-[#ECE6DA]">
                {attractions.map((a) => (
                  <div
                    key={a.id}
                    className="p-4 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-xs text-[#5E6D82] tabular-nums">
                        {a.category} · {a.record_status === 'verified' ? 'Verified' : 'Sample'} ·{' '}
                        {a.estimated_duration_mins} mins
                      </p>
                      <p className="font-display text-xl font-semibold text-[#11223A]">
                        {a.name}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openEditAttraction(a.id)}
                      className="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-[#D4CCC0] hover:bg-[#F2EDE3]"
                    >
                      Edit Content
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'media' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <form
                onSubmit={handleAddMedia}
                className="lg:col-span-5 rounded-2xl border border-[#DFD8CA] bg-white p-6 space-y-4"
              >
                <h2 className="font-display text-2xl font-semibold text-[#11223A]">
                  Attach Audio or Video Link
                </h2>
                <select
                  value={mediaAttrId}
                  onChange={(e) => setMediaAttrId(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-sm"
                >
                  {attractions.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
                <select
                  value={mediaForm.mediaType}
                  onChange={(e) =>
                    setMediaForm({
                      ...mediaForm,
                      mediaType: e.target.value as 'video' | 'audio' | 'image',
                    })
                  }
                  className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-sm"
                >
                  <option value="video">Authorized YouTube Video</option>
                  <option value="audio">HTML5 Audio File URL</option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="Title"
                  value={mediaForm.title}
                  onChange={(e) => setMediaForm({ ...mediaForm, title: e.target.value })}
                  className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-sm"
                />
                <input
                  type="url"
                  required
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={mediaForm.url}
                  onChange={(e) => setMediaForm({ ...mediaForm, url: e.target.value })}
                  className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Attribution / Source"
                  value={mediaForm.attribution}
                  onChange={(e) => setMediaForm({ ...mediaForm, attribution: e.target.value })}
                  className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 text-xs font-semibold rounded-lg bg-[#B85328] text-white"
                >
                  Attach Media Link
                </button>
              </form>

              <div className="lg:col-span-7 rounded-2xl border border-[#DFD8CA] bg-white p-6 space-y-4">
                <h2 className="font-display text-2xl font-semibold text-[#11223A]">
                  Media Attached to Selected Attraction
                </h2>
                <div className="divide-y divide-[#ECE6DA]">
                  {mediaList.map((m) => (
                    <div key={m.id} className="py-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-mono text-[#B85328] uppercase">{m.media_type}</p>
                        <p className="text-sm font-semibold text-[#11223A]">{m.title}</p>
                        <p className="text-xs text-[#5E6D82] truncate max-w-md">{m.url}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteMedia(m.id)}
                        aria-label="Delete media item"
                        className="p-2 text-[#9E2A2B] hover:bg-[#F2EDE3] rounded-lg"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'destinations' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <form
                onSubmit={handleAddDestination}
                className="lg:col-span-5 rounded-2xl border border-[#DFD8CA] bg-white p-6 space-y-4"
              >
                <h2 className="font-display text-2xl font-semibold text-[#11223A]">
                  Add New Destination
                </h2>
                <input
                  type="text"
                  required
                  placeholder="City Name (e.g., Ayodhya or Prayagraj)"
                  value={destForm.name}
                  onChange={(e) => setDestForm({ ...destForm, name: e.target.value })}
                  className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="State (e.g., Uttar Pradesh)"
                  value={destForm.state}
                  onChange={(e) => setDestForm({ ...destForm, state: e.target.value })}
                  className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Latitude"
                    value={destForm.latitude}
                    onChange={(e) => setDestForm({ ...destForm, latitude: e.target.value })}
                    className="rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-sm font-mono"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Longitude"
                    value={destForm.longitude}
                    onChange={(e) => setDestForm({ ...destForm, longitude: e.target.value })}
                    className="rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-sm font-mono"
                  />
                </div>
                <textarea
                  rows={3}
                  placeholder="Destination overview"
                  value={destForm.description}
                  onChange={(e) => setDestForm({ ...destForm, description: e.target.value })}
                  className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 text-xs font-semibold rounded-lg bg-[#B85328] text-white"
                >
                  Create Destination
                </button>
              </form>

              <div className="lg:col-span-7 rounded-2xl border border-[#DFD8CA] bg-white p-6 space-y-4">
                <h2 className="font-display text-2xl font-semibold text-[#11223A]">
                  Active Destinations
                </h2>
                <div className="divide-y divide-[#ECE6DA]">
                  {overview.destinations.map((d) => (
                    <div key={d.id} className="py-3">
                      <p className="font-display text-xl font-semibold text-[#11223A]">
                        {d.name}, {d.state}
                      </p>
                      <p className="text-xs font-mono text-[#5E6D82] tabular-nums">
                        {d.latitude}, {d.longitude}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'users' && (
            <div className="space-y-8">
              <div className="rounded-2xl border border-[#DFD8CA] bg-white p-6 space-y-4">
                <h2 className="font-display text-2xl font-semibold text-[#11223A]">
                  Registered Users ({overview.users.length})
                </h2>
                <div className="divide-y divide-[#ECE6DA]">
                  {overview.users.map((u) => (
                    <div
                      key={u.id}
                      className="py-3 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#11223A]">
                          {u.name} · <span className="font-normal text-[#5E6D82]">{u.email}</span>
                        </p>
                        <p className="text-xs text-[#5E6D82] capitalize">
                          Role: {u.role} · Status: {u.is_active ? 'Active' : 'Suspended'}
                        </p>
                      </div>
                      {u.id !== user.id && (
                        <button
                          type="button"
                          onClick={() => toggleUserActive(u.id, u.is_active)}
                          className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#D4CCC0]"
                        >
                          {u.is_active ? 'Suspend' : 'Activate'}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[#DFD8CA] bg-white p-6 space-y-4">
                <h2 className="font-display text-2xl font-semibold text-[#11223A]">
                  Hotels &amp; Cab Agencies ({overview.businesses.length})
                </h2>
                {overview.businesses.length === 0 ? (
                  <p className="text-sm text-[#5E6D82]">No business accounts registered yet.</p>
                ) : (
                  <div className="divide-y divide-[#ECE6DA]">
                    {overview.businesses.map((b) => (
                      <div
                        key={b.id}
                        className="py-3 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#11223A]">{b.business_name}</p>
                          <p className="text-xs text-[#5E6D82]">
                            {b.business_type} · Owner: {b.owner_name} ({b.owner_email}) ·{' '}
                            {b.verified ? 'Verified' : 'Pending verification'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleBusinessVerify(b.id, b.verified)}
                          className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#D4CCC0]"
                        >
                          {b.verified ? 'Unverify' : 'Verify Partner'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
