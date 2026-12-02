import React from 'react';
import {
  Music,
  Pause,
  Play,
  Volume2,
  VolumeX,
  Eye,
  EyeOff,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
import { extractYouTubeId } from '../data/defaultData';
import { LanguageMode } from '../types/birthday';
import { PlayerStatus } from './YouTubeAudioPlayer';

interface MusicCardProps {
  youtubeUrl: string;
  songTitle: string;
  songArtist: string;
  lang: LanguageMode;
  status: PlayerStatus;
  showMiniVideo: boolean;
  onTogglePlay: () => void;
  onRestart: () => void;
  onToggleMute: () => void;
  onVolumeChange: (vol: number) => void;
  onSeek: (seconds: number) => void;
  onToggleMiniVideo: () => void;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const MusicCard: React.FC<MusicCardProps> = ({
  youtubeUrl,
  songTitle,
  songArtist,
  lang,
  status,
  showMiniVideo,
  onTogglePlay,
  onRestart,
  onToggleMute,
  onVolumeChange,
  onSeek,
  onToggleMiniVideo,
}) => {
  const isAr = lang === 'ar';
  const videoId = extractYouTubeId(youtubeUrl);
  const progressPct =
    status.duration > 0 ? Math.min(100, (status.currentTime / status.duration) * 100) : 0;

  return (
    <div
      className="rounded-3xl border border-rose-200/80 bg-white p-4 shadow-xs sm:p-5"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={status.isPlaying ? 'Pause background song' : 'Play background song'}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-700 text-white transition-transform hover:bg-rose-800 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
          >
            {status.isPlaying ? (
              <Pause className="h-5 w-5" />
            ) : (
              <Play className="h-5 w-5 translate-x-[1px]" />
            )}
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <Music className="h-3.5 w-3.5 shrink-0 text-rose-700" aria-hidden="true" />
              <p className="truncate text-sm font-semibold text-zinc-900">{songTitle}</p>
            </div>
            <p className="mt-0.5 truncate text-xs text-zinc-500">
              {songArtist}
              <span aria-hidden="true"> · </span>
              <span className="tabular-nums">
                {formatTime(status.currentTime)} /{' '}
                {status.duration > 0 ? formatTime(status.duration) : '--:--'}
              </span>
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onRestart}
            disabled={!status.isReady}
            title={isAr ? 'إعادة الأغنية' : 'Restart song'}
            aria-label="Restart song"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-zinc-600 transition-colors hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMiniVideo}
            title={
              showMiniVideo
                ? isAr
                  ? 'إخفاء الفيديو'
                  : 'Hide video'
                : isAr
                  ? 'عرض الفيديو'
                  : 'Show video'
            }
            aria-label={showMiniVideo ? 'Hide YouTube video' : 'Show YouTube video'}
            className="flex h-11 w-11 items-center justify-center rounded-xl text-zinc-600 transition-colors hover:bg-rose-50 hover:text-rose-700"
          >
            {showMiniVideo ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>

          <a
            href={`https://youtu.be/${videoId}`}
            target="_blank"
            rel="noopener noreferrer"
            title={isAr ? 'فتح على يوتيوب' : 'Open on YouTube'}
            aria-label="Open song on YouTube"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-zinc-600 transition-colors hover:bg-rose-50 hover:text-rose-700"
          >
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>

      {/* Seek & Volume row */}
      <div className="mt-3 flex items-center gap-3">
        <div className="relative flex flex-1 items-center">
          <input
            type="range"
            min={0}
            max={status.duration || 100}
            value={Math.min(status.currentTime, status.duration || 100)}
            onChange={(e) => onSeek(Number(e.target.value))}
            disabled={!status.isReady || status.duration === 0}
            aria-label="Song progress"
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-zinc-200 accent-rose-700 disabled:cursor-default"
            style={{
              background: `linear-gradient(to right, #be123c ${progressPct}%, #e4e4e7 ${progressPct}%)`,
            }}
          />
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={status.isMuted ? 'Unmute audio' : 'Mute audio'}
            className="flex h-11 w-11 items-center justify-center rounded-xl text-zinc-600 hover:bg-rose-50 hover:text-rose-700"
          >
            {status.isMuted || status.volume === 0 ? (
              <VolumeX className="h-4 w-4 text-rose-700" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={100}
            value={status.isMuted ? 0 : status.volume}
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            aria-label="Volume"
            className="hidden h-1.5 w-16 cursor-pointer appearance-none rounded-full bg-zinc-200 accent-zinc-800 sm:block"
          />
        </div>
      </div>

      {!status.isPlaying && !status.embedError && (
        <p className="mt-1.5 text-xs text-zinc-500">
          {isAr
            ? 'اضغطي تشغيل لو الصوت ما بدأش تلقائياً على موبايلك.'
            : 'Tap Play above if your browser paused automatic audio.'}
        </p>
      )}

      {status.embedError && (
        <p className="mt-1.5 text-xs text-rose-700">
          {isAr
            ? 'تعذر تشغيل المقطع المضمن هنا. يمكنك فتحه على يوتيوب من الأيقونة بالأعلى.'
            : 'Embedded playback was blocked here. Tap the YouTube link icon above to listen.'}
        </p>
      )}
    </div>
  );
};
