import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { X } from 'lucide-react';
import { extractYouTubeId } from '../data/defaultData';
import { LanguageMode } from '../types/birthday';

declare global {
  interface Window {
    YT?: {
      Player: new (
        elementId: string | HTMLElement,
        options: {
          height?: string | number;
          width?: string | number;
          videoId: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (event: { target: YTPlayerInstance }) => void;
            onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void;
            onError?: (event: { data: number }) => void;
          };
        }
      ) => YTPlayerInstance;
      PlayerState: {
        UNSTARTED: number;
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
        BUFFERING: number;
        CUED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

export interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  setVolume: (volume: number) => void;
  getVolume: () => number;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  loadVideoById: (videoId: string) => void;
  cueVideoById: (videoId: string) => void;
  destroy: () => void;
}

export interface PlayerStatus {
  isReady: boolean;
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  currentTime: number;
  duration: number;
  embedError: boolean;
}

export interface YouTubePlayerHandle {
  playNow: () => void;
  togglePlay: () => void;
  restart: () => void;
  toggleMute: () => void;
  setVolume: (vol: number) => void;
  seekTo: (seconds: number) => void;
}

interface YouTubeAudioPlayerProps {
  youtubeUrl: string;
  lang: LanguageMode;
  playSignal: number;
  showMiniVideo: boolean;
  onCloseMiniVideo: () => void;
  onStatusChange: (status: PlayerStatus) => void;
}

let ytApiPromise: Promise<void> | null = null;

function loadYouTubeIframeAPI(): Promise<void> {
  if (window.YT && window.YT.Player) {
    return Promise.resolve();
  }
  if (ytApiPromise) {
    return ytApiPromise;
  }

  ytApiPromise = new Promise<void>((resolve) => {
    const existingCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (existingCallback) existingCallback();
      resolve();
    };

    const existingScript = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existingScript) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      document.head.appendChild(tag);
    }
  });

  return ytApiPromise;
}

export const YouTubeAudioPlayer = forwardRef<YouTubePlayerHandle, YouTubeAudioPlayerProps>(
  (
    {
      youtubeUrl,
      lang,
      playSignal,
      showMiniVideo,
      onCloseMiniVideo,
      onStatusChange,
    },
    ref
  ) => {
    const videoId = extractYouTubeId(youtubeUrl);
    const playerContainerRef = useRef<HTMLDivElement | null>(null);
    const playerRef = useRef<YTPlayerInstance | null>(null);
    const loadedVideoIdRef = useRef<string>(videoId);
    const pendingAutoPlayRef = useRef(false);
    const volumeRef = useRef(80);

    const [status, setStatus] = useState<PlayerStatus>({
      isReady: false,
      isPlaying: false,
      isMuted: false,
      volume: 80,
      currentTime: 0,
      duration: 0,
      embedError: false,
    });

    const updateStatus = (patch: Partial<PlayerStatus>) => {
      setStatus((prev) => ({ ...prev, ...patch }));
    };

    useEffect(() => {
      onStatusChange(status);
    }, [status, onStatusChange]);

    const startPlayback = () => {
      if (!playerRef.current) {
        pendingAutoPlayRef.current = true;
        return;
      }
      try {
        playerRef.current.unMute();
        playerRef.current.setVolume(volumeRef.current);
        playerRef.current.playVideo();
        pendingAutoPlayRef.current = false;
        updateStatus({ isMuted: false });
      } catch {
        pendingAutoPlayRef.current = true;
      }
    };

    useImperativeHandle(ref, () => ({
      playNow: () => {
        pendingAutoPlayRef.current = true;
        if (playerRef.current && status.isReady) {
          startPlayback();
        }
      },
      togglePlay: () => {
        if (!playerRef.current || !status.isReady) {
          pendingAutoPlayRef.current = true;
          return;
        }
        if (status.isPlaying) {
          playerRef.current.pauseVideo();
        } else {
          startPlayback();
        }
      },
      restart: () => {
        if (!playerRef.current || !status.isReady) return;
        playerRef.current.seekTo(0, true);
        playerRef.current.unMute();
        playerRef.current.playVideo();
        updateStatus({ isMuted: false, currentTime: 0 });
      },
      toggleMute: () => {
        if (!playerRef.current || !status.isReady) return;
        if (status.isMuted) {
          playerRef.current.unMute();
          updateStatus({ isMuted: false });
        } else {
          playerRef.current.mute();
          updateStatus({ isMuted: true });
        }
      },
      setVolume: (nextVol: number) => {
        volumeRef.current = nextVol;
        if (playerRef.current && status.isReady) {
          playerRef.current.setVolume(nextVol);
          if (nextVol > 0 && status.isMuted) {
            playerRef.current.unMute();
            updateStatus({ volume: nextVol, isMuted: false });
            return;
          }
        }
        updateStatus({ volume: nextVol });
      },
      seekTo: (seconds: number) => {
        if (playerRef.current && status.isReady) {
          playerRef.current.seekTo(seconds, true);
        }
        updateStatus({ currentTime: seconds });
      },
    }));

    // Mount persistent YT.Player once on initial app load
    useEffect(() => {
      let isMounted = true;

      loadYouTubeIframeAPI().then(() => {
        if (!isMounted || !playerContainerRef.current || !window.YT) return;
        if (playerRef.current) return;

        const mountTarget = document.createElement('div');
        playerContainerRef.current.innerHTML = '';
        playerContainerRef.current.appendChild(mountTarget);

        playerRef.current = new window.YT.Player(mountTarget, {
          height: '180',
          width: '320',
          videoId: loadedVideoIdRef.current,
          playerVars: {
            autoplay: 0,
            controls: 1,
            modestbranding: 1,
            rel: 0,
            playsinline: 1,
            enablejsapi: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (!isMounted) return;
              event.target.setVolume(volumeRef.current);
              const dur = event.target.getDuration() || 0;
              updateStatus({ isReady: true, duration: dur });

              if (pendingAutoPlayRef.current) {
                event.target.unMute();
                event.target.playVideo();
                pendingAutoPlayRef.current = false;
                updateStatus({ isReady: true, isMuted: false, duration: dur });
              }
            },
            onStateChange: (event) => {
              if (!isMounted || !window.YT) return;
              const state = event.data;
              if (state === window.YT.PlayerState.PLAYING) {
                const dur = event.target.getDuration() || 0;
                updateStatus({ isPlaying: true, embedError: false, duration: dur });
              } else if (state === window.YT.PlayerState.PAUSED) {
                updateStatus({ isPlaying: false });
              } else if (state === window.YT.PlayerState.ENDED) {
                event.target.seekTo(0, true);
                event.target.playVideo();
              }
            },
            onError: () => {
              if (!isMounted) return;
              updateStatus({ embedError: true, isPlaying: false });
            },
          },
        });
      });

      return () => {
        isMounted = false;
      };
    }, []);

    useEffect(() => {
      if (loadedVideoIdRef.current !== videoId) {
        loadedVideoIdRef.current = videoId;
        updateStatus({ embedError: false, currentTime: 0, duration: 0 });
        if (playerRef.current && status.isReady) {
          playerRef.current.loadVideoById(videoId);
        }
      }
    }, [videoId, status.isReady]);

    useEffect(() => {
      if (playSignal > 0) {
        pendingAutoPlayRef.current = true;
        if (playerRef.current && status.isReady) {
          startPlayback();
        }
      }
    }, [playSignal, status.isReady]);

    useEffect(() => {
      if (!status.isPlaying) return;
      const timer = window.setInterval(() => {
        if (playerRef.current) {
          const cur = playerRef.current.getCurrentTime();
          const dur = playerRef.current.getDuration();
          updateStatus({
            currentTime: Number.isFinite(cur) ? cur : status.currentTime,
            duration: Number.isFinite(dur) && dur > 0 ? dur : status.duration,
          });
        }
      }, 500);
      return () => window.clearInterval(timer);
    }, [status.isPlaying]);

    const isAr = lang === 'ar';

    // Permanently mounted in one consistent DOM parent so the YouTube iframe never unmounts or reloads
    return (
      <div
        className={
          showMiniVideo
            ? 'fixed right-4 bottom-4 z-40 w-[min(320px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-rose-200 bg-zinc-950 shadow-2xl'
            : 'pointer-events-none fixed -left-[9999px] -top-[9999px] h-[180px] w-[320px] opacity-0'
        }
        aria-hidden={!showMiniVideo}
      >
        {showMiniVideo && (
          <div
            className="flex items-center justify-between bg-zinc-900 px-3 py-2 text-xs text-white"
            dir={isAr ? 'rtl' : 'ltr'}
          >
            <span className="font-medium">
              {isAr ? 'فيديو الأغنية' : 'Song Video'}
            </span>
            <button
              type="button"
              onClick={onCloseMiniVideo}
              aria-label="Hide video"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-300 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
        <div ref={playerContainerRef} className="aspect-video w-full" />
      </div>
    );
  }
);

YouTubeAudioPlayer.displayName = 'YouTubeAudioPlayer';
