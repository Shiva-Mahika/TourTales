import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Square, Volume2 } from 'lucide-react';
import type { AppLang } from '../types.ts';

interface AudioGuidePlayerProps {
  title: string;
  narrationText: string;
  audioFileUrl?: string | null;
  language: AppLang;
}

export function AudioGuidePlayer({
  title,
  narrationText,
  audioFileUrl,
  language,
}: AudioGuidePlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [status, setStatus] = useState<'stopped' | 'playing' | 'paused'>('stopped');
  const [speechSupported] = useState<boolean>(
    typeof window !== 'undefined' && 'speechSynthesis' in window
  );

  useEffect(() => {
    return () => {
      if (speechSupported) {
        window.speechSynthesis.cancel();
      }
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [narrationText, language, audioFileUrl, speechSupported]);

  // Reset playback state when language or attraction changes
  useEffect(() => {
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setStatus('stopped');
  }, [title, language, speechSupported]);

  const handlePlay = () => {
    if (audioFileUrl && audioRef.current) {
      audioRef.current.play().catch(() => {});
      setStatus('playing');
      return;
    }
    if (!speechSupported || !narrationText.trim()) return;

    if (status === 'paused' && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setStatus('playing');
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(narrationText);
    utterance.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
    utterance.rate = 0.96;
    utterance.onend = () => setStatus('stopped');
    utterance.onerror = () => setStatus('stopped');
    window.speechSynthesis.speak(utterance);
    setStatus('playing');
  };

  const handlePause = () => {
    if (audioFileUrl && audioRef.current) {
      audioRef.current.pause();
      setStatus('paused');
      return;
    }
    if (speechSupported && window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      setStatus('paused');
    }
  };

  const handleStop = () => {
    if (audioFileUrl && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setStatus('stopped');
      return;
    }
    if (speechSupported) {
      window.speechSynthesis.cancel();
      setStatus('stopped');
    }
  };

  return (
    <div className="rounded-xl border border-[#DDD5C7] bg-[#F2EDE3]/70 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Volume2 size={18} className="text-[#B85328] shrink-0" />
          <div>
            <h3 className="font-sans text-sm font-semibold text-[#11223A]">
              Cultural Audio Guide — {title}
            </h3>
            <p className="text-xs text-[#5E6D82]">
              {audioFileUrl
                ? 'Recorded HTML5 audio track'
                : speechSupported
                ? `Browser speech narration (${language === 'hi' ? 'Hindi · hi-IN' : 'English · en-IN'})`
                : 'Audio narration script (speech synthesis unavailable in this browser)'}
            </p>
          </div>
        </div>

        <span className="text-xs font-mono text-[#3A4D66] capitalize">
          Status: {status}
        </span>
      </div>

      {audioFileUrl && (
        <audio
          ref={audioRef}
          src={audioFileUrl}
          onEnded={() => setStatus('stopped')}
          onPause={() => setStatus((prev) => (prev === 'stopped' ? 'stopped' : 'paused'))}
          onPlay={() => setStatus('playing')}
          controls
          className="w-full h-9"
        />
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handlePlay}
          disabled={!audioFileUrl && (!speechSupported || !narrationText.trim())}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#B85328] text-[#FAF8F4] hover:bg-[#943F1C] disabled:opacity-50 transition-colors"
        >
          <Play size={14} />
          {status === 'paused' ? 'Resume' : 'Play Narration'}
        </button>

        <button
          type="button"
          onClick={handlePause}
          disabled={status !== 'playing'}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-[#D4CCC0] bg-white text-[#11223A] hover:bg-[#FAF8F4] disabled:opacity-40 transition-colors"
        >
          <Pause size={14} />
          Pause
        </button>

        <button
          type="button"
          onClick={handleStop}
          disabled={status === 'stopped'}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-[#D4CCC0] bg-white text-[#11223A] hover:bg-[#FAF8F4] disabled:opacity-40 transition-colors"
        >
          <Square size={14} />
          Stop
        </button>
      </div>

      {narrationText && (
        <p className="text-sm text-[#3A4D66] leading-relaxed border-t border-[#E0D8CA] pt-3">
          {narrationText}
        </p>
      )}
    </div>
  );
}
