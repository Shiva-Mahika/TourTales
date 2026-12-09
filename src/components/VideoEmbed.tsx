import { ExternalLink, Film } from 'lucide-react';
import type { MediaItem } from '../types.ts';

function extractYouTubeId(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtu.be')) {
      return parsed.pathname.slice(1).split('/')[0] || null;
    }
    if (parsed.hostname.includes('youtube.com')) {
      if (parsed.pathname.startsWith('/embed/')) {
        return parsed.pathname.split('/embed/')[1]?.split('/')[0] || null;
      }
      return parsed.searchParams.get('v');
    }
    return null;
  } catch {
    return null;
  }
}

export function VideoEmbed({ video }: { video?: MediaItem | null }) {
  if (!video) {
    return (
      <div className="rounded-xl border border-[#DDD5C7] bg-[#F2EDE3]/60 p-6 flex items-start gap-3">
        <Film size={20} className="text-[#5E6D82] mt-0.5 shrink-0" />
        <div className="space-y-1">
          <h4 className="font-sans text-sm font-semibold text-[#11223A]">
            Related Video Documentary
          </h4>
          <p className="text-sm text-[#5E6D82] leading-relaxed">
            No authorized YouTube documentary link has been attached to this attraction yet.
            Platform administrators can attach verified video URLs from the Admin Console.
          </p>
        </div>
      </div>
    );
  }

  const videoId = extractYouTubeId(video.url);

  if (!videoId) {
    return (
      <div className="rounded-xl border border-[#DDD5C7] bg-[#F2EDE3]/60 p-6 space-y-2">
        <h4 className="font-sans text-sm font-semibold text-[#11223A]">{video.title}</h4>
        <p className="text-xs text-[#5E6D82]">
          Direct external video reference ({video.attribution || 'External link'})
        </p>
        <a
          href={video.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B85328] hover:underline"
        >
          Open video resource <ExternalLink size={13} />
        </a>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#DDD5C7] bg-white overflow-hidden">
      <div className="aspect-video w-full bg-[#11223A]">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}`}
          title={video.title}
          className="w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
      <div className="p-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5DFD3]">
        <div>
          <p className="text-sm font-semibold text-[#11223A]">{video.title}</p>
          <p className="text-xs text-[#5E6D82]">
            {video.attribution || 'YouTube embed'} ·{' '}
            {video.is_verified ? 'Verified link' : 'Reference link (if unavailable in your region, open directly)'}
          </p>
        </div>
        <a
          href={video.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#B85328] hover:underline"
        >
          Watch on YouTube <ExternalLink size={13} />
        </a>
      </div>
    </div>
  );
}
