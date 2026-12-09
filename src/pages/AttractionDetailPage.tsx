import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, Coins, Compass, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import type { Attraction, AttractionDetail, MediaItem, ReviewItem } from '../types.ts';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { AudioGuidePlayer } from '../components/AudioGuidePlayer.tsx';
import { VideoEmbed } from '../components/VideoEmbed.tsx';
import { VaranasiMap } from '../components/VaranasiMap.tsx';

export function AttractionDetailPage() {
  const { idOrSlug } = useParams();
  const navigate = useNavigate();
  const { user, lang, setLang, apiFetch } = useAuth();

  const [attraction, setAttraction] = useState<Attraction | null>(null);
  const [details, setDetails] = useState<Record<string, AttractionDetail>>({});
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!idOrSlug) return;
    let cancelled = false;
    setLoading(true);
    setError('');

    fetch(`/api/attractions/${idOrSlug}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || 'Could not load attraction.');
        return d;
      })
      .then((data) => {
        if (!cancelled) {
          setAttraction(data.attraction);
          setDetails(data.details || {});
          setMedia(data.media || []);
          setReviews(data.reviews || []);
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
  }, [idOrSlug]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!attraction) return;
    setReviewError('');
    setSubmittingReview(true);
    try {
      const data = await apiFetch<{ reviews: ReviewItem[] }>(
        `/api/attractions/${attraction.id}/reviews`,
        {
          method: 'POST',
          body: JSON.stringify({ rating, comment }),
        }
      );
      setReviews(data.reviews);
      setComment('');
    } catch (err) {
      setReviewError((err as Error).message);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="h-80 rounded-2xl bg-[#EBE5D9] animate-pulse" />
        <div className="h-40 rounded-xl bg-[#EBE5D9] animate-pulse" />
      </div>
    );
  }

  if (error || !attraction) {
    return (
      <div className="max-w-[800px] mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl text-[#11223A]">Attraction not found</h1>
        <p className="text-sm text-[#5E6D82]">{error || 'This landmark record does not exist.'}</p>
        <Link
          to="/attractions"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#B85328] text-white"
        >
          Back to Attractions
        </Link>
      </div>
    );
  }

  const activeDetail = details[lang] || details.en;
  const isHindiFallback = lang === 'hi' && !details.hi;
  const audioMedia = media.find((m) => m.media_type === 'audio' && m.language_code === lang) ||
    media.find((m) => m.media_type === 'audio');
  const videoMedia = media.find((m) => m.media_type === 'video');

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 space-y-12">
      {/* Breadcrumb + Language selector */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/attractions"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#3A4D66] hover:text-[#11223A]"
        >
          <ArrowLeft size={16} /> Back to Varanasi Attractions
        </Link>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[#5E6D82]">Guide language:</span>
          <div className="inline-flex items-center gap-1 p-1 bg-[#F2EDE3] rounded-lg">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                lang === 'en' ? 'bg-white text-[#11223A] shadow-sm' : 'text-[#3A4D66]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLang('hi')}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                lang === 'hi' ? 'bg-white text-[#11223A] shadow-sm' : 'text-[#3A4D66]'
              }`}
            >
              हिन्दी
            </button>
          </div>
        </div>
      </div>

      {isHindiFallback && (
        <div className="rounded-lg border border-[#DFD8CA] bg-[#F2EDE3] px-4 py-3 text-xs text-[#3A4D66]">
          A manually reviewed Hindi translation for this attraction is not yet published; showing the
          verified English cultural guide instead.
        </div>
      )}

      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:min-h-[380px] rounded-2xl overflow-hidden border border-[#DFD8CA]">
          <ResilientImage
            src={attraction.image_url}
            alt={activeDetail?.name_localized || attraction.name}
            title={activeDetail?.name_localized || attraction.name}
            category={attraction.category}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#DFD8CA] bg-white p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <p className="text-xs text-[#5E6D82]">
              {attraction.category} · {attraction.destination_name || 'Varanasi'} ·{' '}
              {attraction.record_status === 'verified' ? 'Verified record' : 'Sample record'}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#11223A]">
              {activeDetail?.name_localized || attraction.name}
            </h1>
            <p className="text-sm text-[#3A4D66] leading-relaxed">
              {activeDetail?.description || attraction.short_description}
            </p>
          </div>

          <dl className="divide-y divide-[#ECE6DA] border-t border-[#ECE6DA] text-sm">
            <div className="py-3 flex items-start justify-between gap-4">
              <dt className="text-[#5E6D82] flex items-center gap-1.5 shrink-0">
                <Clock size={14} /> Duration
              </dt>
              <dd className="text-right font-medium text-[#11223A] tabular-nums">
                {attraction.estimated_duration_mins} minutes (suggested)
              </dd>
            </div>
            <div className="py-3 flex items-start justify-between gap-4">
              <dt className="text-[#5E6D82] flex items-center gap-1.5 shrink-0">
                <Coins size={14} /> Entry / Cost
              </dt>
              <dd className="text-right text-[#11223A]">{attraction.estimated_cost_inr}</dd>
            </div>
            <div className="py-3 flex items-start justify-between gap-4">
              <dt className="text-[#5E6D82] flex items-center gap-1.5 shrink-0">
                <Compass size={14} /> Hours
              </dt>
              <dd className="text-right text-[#11223A]">{attraction.opening_hours}</dd>
            </div>
          </dl>

          <Link
            to="/plan"
            className="w-full text-center px-5 py-3 text-sm font-semibold rounded-lg bg-[#B85328] text-[#FAF8F4] hover:bg-[#943F1C] transition-colors"
          >
            Include in Custom Trip Plan
          </Link>
        </div>
      </section>

      {/* Main Content + Map Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-8">
          <AudioGuidePlayer
            title={activeDetail?.name_localized || attraction.name}
            narrationText={activeDetail?.audio_narration_text || activeDetail?.description || ''}
            audioFileUrl={audioMedia?.url}
            language={details[lang] ? lang : 'en'}
          />

          <article className="space-y-6">
            {activeDetail?.historical_background && (
              <section className="space-y-2 border-b border-[#E3DDD1] pb-6">
                <h2 className="font-display text-2xl font-semibold text-[#11223A]">
                  Historical Background
                </h2>
                <p className="text-base text-[#3A4D66] leading-relaxed">
                  {activeDetail.historical_background}
                </p>
              </section>
            )}

            {activeDetail?.cultural_significance && (
              <section className="space-y-2 border-b border-[#E3DDD1] pb-6">
                <h2 className="font-display text-2xl font-semibold text-[#11223A]">
                  Cultural Significance
                </h2>
                <p className="text-base text-[#3A4D66] leading-relaxed">
                  {activeDetail.cultural_significance}
                </p>
              </section>
            )}

            {activeDetail?.interesting_facts && (
              <section className="space-y-2">
                <h2 className="font-display text-2xl font-semibold text-[#11223A]">
                  Visitor Context &amp; Practical Notes
                </h2>
                <p className="text-base text-[#3A4D66] leading-relaxed">
                  {activeDetail.interesting_facts}
                </p>
              </section>
            )}
          </article>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-semibold text-[#11223A]">
              Video Context
            </h2>
            <VideoEmbed video={videoMedia} />
          </section>

          {/* Traveler Reviews */}
          <section className="border-t border-[#E3DDD1] pt-8 space-y-5">
            <h2 className="font-display text-2xl font-semibold text-[#11223A]">
              Traveler Notes &amp; Reviews ({reviews.length})
            </h2>

            {user ? (
              <form
                onSubmit={handleReviewSubmit}
                className="rounded-xl border border-[#DFD8CA] bg-white p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-sm font-medium text-[#11223A]">Share your visit note</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`Rate ${star} stars`}
                        className="p-1"
                      >
                        <Star
                          size={18}
                          className={
                            star <= rating
                              ? 'fill-[#B85328] text-[#B85328]'
                              : 'text-[#C8BFB0]'
                          }
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={3}
                  required
                  placeholder="Write a helpful note on timing, crowd levels, or nearby viewpoints..."
                  className="w-full rounded-lg border border-[#D4CCC0] px-3.5 py-2.5 text-sm text-[#11223A] focus:outline-none focus:border-[#B85328]"
                />
                {reviewError && <p className="text-xs text-[#9E2A2B]">{reviewError}</p>}
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#11223A] text-white hover:bg-[#1E3557] disabled:opacity-50"
                >
                  {submittingReview ? 'Posting...' : 'Post Review'}
                </button>
              </form>
            ) : (
              <p className="text-sm text-[#5E6D82]">
                <Link to="/login" className="font-semibold text-[#B85328] hover:underline">
                  Sign in
                </Link>{' '}
                to add a verified traveler note for this landmark.
              </p>
            )}

            <div className="space-y-3">
              {reviews.map((rev) => (
                <div key={rev.id} className="rounded-xl border border-[#E5DFD3] bg-white p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-[#5E6D82]">
                    <span className="font-semibold text-[#11223A]">{rev.reviewer_name}</span>
                    <span className="tabular-nums">{rev.rating} / 5 stars</span>
                  </div>
                  <p className="text-sm text-[#3A4D66] leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Interactive Map */}
        <aside className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
          <div className="rounded-2xl border border-[#DFD8CA] bg-white p-5 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#11223A]">
              Location &amp; Directions
            </h2>
            <VaranasiMap
              heightClass="h-[340px]"
              onOpenAttraction={(slug) => navigate(`/attractions/${slug}`)}
              markers={[
                {
                  id: attraction.id,
                  slug: attraction.slug,
                  name: activeDetail?.name_localized || attraction.name,
                  category: attraction.category,
                  latitude: attraction.latitude,
                  longitude: attraction.longitude,
                  subtitle: `${attraction.estimated_duration_mins} mins`,
                },
              ]}
            />
            {attraction.latitude && attraction.longitude && (
              <p className="text-xs font-mono text-[#5E6D82] tabular-nums">
                Coordinates: {attraction.latitude.toFixed(4)}° N, {attraction.longitude.toFixed(4)}° E
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
