import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Headphones } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import type { Attraction, AttractionDetail, MediaItem } from '../types.ts';
import { AudioGuidePlayer } from '../components/AudioGuidePlayer.tsx';
import { VideoEmbed } from '../components/VideoEmbed.tsx';
import { ResilientImage } from '../components/ResilientImage.tsx';

export function InteractiveGuidePage() {
  const { lang, setLang } = useAuth();
  const [attractions, setAttractions] = useState<Attraction[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>('kashi-vishwanath-temple');
  const [detailData, setDetailData] = useState<{
    attraction: Attraction;
    details: Record<string, AttractionDetail>;
    media: MediaItem[];
  } | null>(null);

  useEffect(() => {
    fetch(`/api/attractions?lang=${lang}`)
      .then((r) => r.json())
      .then((d) => {
        const list: Attraction[] = d.attractions || [];
        setAttractions(list);
        if (list.length > 0 && !list.some((a) => a.slug === selectedSlug)) {
          setSelectedSlug(list[0].slug);
        }
      })
      .catch(() => {});
  }, [lang]);

  useEffect(() => {
    if (!selectedSlug) return;
    fetch(`/api/attractions/${selectedSlug}`)
      .then((r) => r.json())
      .then((d) => setDetailData(d))
      .catch(() => {});
  }, [selectedSlug]);

  const activeDetail = detailData?.details[lang] || detailData?.details.en;
  const audioMedia =
    detailData?.media.find((m) => m.media_type === 'audio' && m.language_code === lang) ||
    detailData?.media.find((m) => m.media_type === 'audio');
  const videoMedia = detailData?.media.find((m) => m.media_type === 'video');

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E3DDD1] pb-6">
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wider text-[#B85328]">
            Interactive Cultural Guide · Audio &amp; Story Archive
          </p>
          <h1 className="font-display text-4xl font-semibold text-[#11223A]">
            Listen &amp; Explore Varanasi Stories
          </h1>
          <p className="text-sm text-[#3A4D66] max-w-2xl">
            Select any Varanasi site from the index to listen to narrated history, compare English
            and Hindi cultural notes, or watch documentary references.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-[#F2EDE3] rounded-lg">
          <button
            type="button"
            onClick={() => setLang('en')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md ${
              lang === 'en' ? 'bg-white text-[#11223A] shadow-sm' : 'text-[#3A4D66]'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => setLang('hi')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md ${
              lang === 'hi' ? 'bg-white text-[#11223A] shadow-sm' : 'text-[#3A4D66]'
            }`}
          >
            हिन्दी
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left index */}
        <aside className="lg:col-span-4 rounded-xl border border-[#DFD8CA] bg-white divide-y divide-[#ECE6DA] max-h-[680px] overflow-y-auto">
          {attractions.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedSlug(item.slug)}
              className={`w-full text-left px-4 py-3.5 transition-colors flex items-center justify-between gap-3 ${
                selectedSlug === item.slug
                  ? 'bg-[#F2EDE3] text-[#11223A]'
                  : 'hover:bg-[#FAF8F4] text-[#3A4D66]'
              }`}
            >
              <div>
                <div className="text-sm font-semibold text-[#11223A]">
                  {item.display_name || item.name}
                </div>
                <div className="text-xs text-[#5E6D82]">
                  {item.category} · {item.has_hindi_translation ? 'EN / HI' : 'EN'}
                </div>
              </div>
              <Headphones
                size={15}
                className={selectedSlug === item.slug ? 'text-[#B85328]' : 'text-[#9AA5B5]'}
              />
            </button>
          ))}
        </aside>

        {/* Active Cultural Story Reader */}
        <div className="lg:col-span-8 space-y-6">
          {detailData && (
            <>
              <div className="rounded-2xl border border-[#DFD8CA] bg-white overflow-hidden">
                <div className="aspect-[16/8] overflow-hidden bg-[#EBE5D9]">
                  <ResilientImage
                    src={detailData.attraction.image_url}
                    alt={activeDetail?.name_localized || detailData.attraction.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 sm:p-8 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-[#5E6D82]">
                      {detailData.attraction.category} ·{' '}
                      {detailData.attraction.estimated_duration_mins} mins
                    </span>
                    <Link
                      to={`/attractions/${detailData.attraction.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#B85328] hover:underline"
                    >
                      Open full attraction page <ArrowRight size={13} />
                    </Link>
                  </div>

                  <h2 className="font-display text-3xl font-semibold text-[#11223A]">
                    {activeDetail?.name_localized || detailData.attraction.name}
                  </h2>

                  {lang === 'hi' && !detailData.details.hi && (
                    <p className="text-xs text-[#5E6D82] bg-[#F2EDE3] px-3 py-2 rounded-lg">
                      Hindi translation is not yet verified for this attraction; showing English
                      version.
                    </p>
                  )}

                  <p className="text-base text-[#3A4D66] leading-relaxed">
                    {activeDetail?.description}
                  </p>

                  {activeDetail?.historical_background && (
                    <div className="pt-2 space-y-1">
                      <h3 className="font-sans text-sm font-semibold text-[#11223A]">
                        Historical Background
                      </h3>
                      <p className="text-sm text-[#3A4D66] leading-relaxed">
                        {activeDetail.historical_background}
                      </p>
                    </div>
                  )}

                  {activeDetail?.cultural_significance && (
                    <div className="pt-2 space-y-1">
                      <h3 className="font-sans text-sm font-semibold text-[#11223A]">
                        Cultural Significance
                      </h3>
                      <p className="text-sm text-[#3A4D66] leading-relaxed">
                        {activeDetail.cultural_significance}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <AudioGuidePlayer
                title={activeDetail?.name_localized || detailData.attraction.name}
                narrationText={
                  activeDetail?.audio_narration_text || activeDetail?.description || ''
                }
                audioFileUrl={audioMedia?.url}
                language={detailData.details[lang] ? lang : 'en'}
              />

              <VideoEmbed video={videoMedia} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
