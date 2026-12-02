import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Globe,
  Heart,
  Lock,
  Pause,
  Play,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import {
  CHILDHOOD_PHOTO,
  DEFAULT_CONFIG,
  HERO_COUPLE_PHOTO,
  STICKER_CUTOUT_PHOTO,
} from './data/defaultData';
import { CelebrationConfig } from './types/birthday';
import {
  PlayerStatus,
  YouTubeAudioPlayer,
  YouTubePlayerHandle,
} from './components/YouTubeAudioPlayer';
import { MusicCard } from './components/MusicCard';
import { ConfettiCanvas } from './components/ConfettiCanvas';
import { PasscodeGate } from './components/PasscodeGate';
import { GiftNoteCard } from './components/GiftNoteCard';
import { MemoryDeck } from './components/MemoryDeck';
import { BirthdayCake } from './components/BirthdayCake';
import { CustomizeDrawer } from './components/CustomizeDrawer';

const CONFIG_STORAGE_KEY = 'kol_sana_gift_note_config_v2';

function loadInitialConfig(): CelebrationConfig {
  try {
    const hash = window.location.hash;
    if (hash.startsWith('#c=')) {
      const encoded = hash.slice(3);
      const json = decodeURIComponent(escape(atob(encoded)));
      const parsed = JSON.parse(json) as Partial<CelebrationConfig>;
      return { ...DEFAULT_CONFIG, ...parsed };
    }
    const saved = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (saved) {
      return { ...DEFAULT_CONFIG, ...(JSON.parse(saved) as Partial<CelebrationConfig>) };
    }
  } catch {
    // Ignore malformed hash or storage
  }
  return DEFAULT_CONFIG;
}

export default function App() {
  const [config, setConfig] = useState<CelebrationConfig>(loadInitialConfig);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [playSignal, setPlaySignal] = useState(0);
  const [showMiniVideo, setShowMiniVideo] = useState(false);
  const [playerStatus, setPlayerStatus] = useState<PlayerStatus>({
    isReady: false,
    isPlaying: false,
    isMuted: false,
    volume: 80,
    currentTime: 0,
    duration: 0,
    embedError: false,
  });
  const [confettiBurst, setConfettiBurst] = useState(0);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [showThrowback, setShowThrowback] = useState(false);
  const [heroPhotoFailed, setHeroPhotoFailed] = useState(false);

  const playerRef = useRef<YouTubePlayerHandle | null>(null);
  const isAr = config.lang === 'ar';

  useEffect(() => {
    try {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore quota errors
    }
  }, [config]);

  const handleBeforeUnlockPlay = () => {
    playerRef.current?.playNow();
    setPlaySignal((prev) => prev + 1);
  };

  const handleUnlock = () => {
    setIsUnlocked(true);
    setConfettiBurst((prev) => prev + 1);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleCelebrate = () => {
    setConfettiBurst((prev) => prev + 1);
    if (!playerStatus.isPlaying) {
      playerRef.current?.playNow();
      setPlaySignal((prev) => prev + 1);
    }
  };

  const handleToggleLang = () => {
    setConfig((prev) => ({
      ...prev,
      lang: prev.lang === 'en' ? 'ar' : 'en',
    }));
  };

  const handleResetConfig = () => {
    setConfig(DEFAULT_CONFIG);
    if (window.location.hash.startsWith('#c=')) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  };

  const displayName = isAr ? config.celebrantNameAr : config.celebrantName;
  const displayDate = isAr ? config.dateLabelAr : config.dateLabel;
  const displayGreeting = isAr ? config.heroGreetingAr : config.heroGreeting;

  return (
    <div
      className="min-h-[100dvh] bg-[#FAF6F2] text-zinc-900"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <ConfettiCanvas burstKey={confettiBurst} />

      {/* Permanently mounted single YouTube player instance so autoplay survives unlock transition */}
      <YouTubeAudioPlayer
        ref={playerRef}
        youtubeUrl={config.youtubeUrl}
        lang={config.lang}
        playSignal={playSignal}
        showMiniVideo={isUnlocked && showMiniVideo}
        onCloseMiniVideo={() => setShowMiniVideo(false)}
        onStatusChange={setPlayerStatus}
      />

      <AnimatePresence mode="wait">
        {!isUnlocked ? (
          <PasscodeGate
            key="passcode-gate"
            expectedPasscode={config.passcode || '312'}
            lang={config.lang}
            onToggleLang={handleToggleLang}
            onBeforeUnlockPlay={handleBeforeUnlockPlay}
            onUnlock={handleUnlock}
          />
        ) : (
          <motion.div
            key="gift-surprise"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="pb-14"
          >
            {/* Compact Sticky Top Bar (56px — well under 15% mobile height cap) */}
            <header className="sticky top-0 z-30 h-14 border-b border-rose-200/60 bg-[#FAF6F2]/90 backdrop-blur-md">
              <div className="mx-auto flex h-full max-w-5xl items-center justify-between gap-2 px-4">
                <div className="flex min-w-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => playerRef.current?.togglePlay()}
                    aria-label={playerStatus.isPlaying ? 'Pause music' : 'Play music'}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-700 text-white transition-transform hover:bg-rose-800 active:scale-94"
                  >
                    {playerStatus.isPlaying ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="h-4 w-4 translate-x-[1px]" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-zinc-900">
                      {config.songTitle}
                    </p>
                    <p className="truncate text-[11px] text-zinc-500">
                      {playerStatus.isPlaying
                        ? isAr
                          ? 'شغالة الآن'
                          : 'Now Playing'
                        : isAr
                          ? 'اضغطي للتشغيل'
                          : 'Tap to Play'}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={handleToggleLang}
                    aria-label="Switch language"
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-xl px-2.5 text-xs font-semibold text-zinc-700 transition-colors hover:bg-white"
                  >
                    <Globe className="h-4 w-4 text-rose-700" aria-hidden="true" />
                    <span>{isAr ? 'EN' : 'عربي'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsCustomizeOpen(true)}
                    aria-label="Customize gift note"
                    className="flex h-11 w-11 items-center justify-center rounded-xl text-zinc-700 transition-colors hover:bg-white"
                  >
                    <SlidersHorizontal className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowMiniVideo(false);
                      setIsUnlocked(false);
                    }}
                    title={isAr ? 'قفل الهدية' : 'Lock note'}
                    aria-label="Lock gift note"
                    className="flex h-11 w-11 items-center justify-center rounded-xl text-zinc-500 transition-colors hover:bg-white hover:text-zinc-900"
                  >
                    <Lock className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </header>

            {/* Main Gift Note Canvas */}
            <main className="mx-auto mt-5 max-w-5xl px-4">
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start lg:gap-6">
                {/* Left Column: Surprise Hero + Music Card + Gift Note + Cake */}
                <div className="space-y-5 lg:col-span-6">
                  {/* Surprise Hero Card */}
                  <motion.section
                    initial={{ opacity: 0, y: 16, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: 0.08, duration: 0.45, ease: 'easeOut' }}
                    className="relative overflow-hidden rounded-3xl border border-rose-200/80 bg-gradient-to-b from-[#FFF9F7] to-white p-5 shadow-xs sm:p-6"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-medium text-rose-700">
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isAr ? 'كل سنة وإنتِ طيبة' : 'Happy Birthday'}</span>
                        <span aria-hidden="true">·</span>
                        <span>{displayDate}</span>
                      </div>
                      <Heart className="h-4 w-4 fill-current text-rose-600" aria-hidden="true" />
                    </div>

                    <h1 className="font-display mt-3 text-3xl font-semibold leading-[1.12] tracking-tight text-zinc-900 sm:text-4xl [text-wrap:balance]">
                      {isAr
                        ? `كل سنة وإنتِ طيبة يا ${displayName}`
                        : `Happy Birthday, ${displayName}`}
                    </h1>

                    <p className="mt-3 text-sm leading-relaxed text-zinc-600 sm:text-base">
                      {displayGreeting}
                    </p>

                    {/* Hero Photo with Tap-to-Peek Throwback */}
                    <div className="relative mt-5">
                      <button
                        type="button"
                        onClick={() => setShowThrowback((v) => !v)}
                        className="group relative block w-full overflow-hidden rounded-2xl border border-rose-200/80 bg-rose-50 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden">
                          {!heroPhotoFailed ? (
                            <motion.img
                              key={showThrowback ? 'throwback' : 'couple'}
                              initial={{ opacity: 0.5, scale: 1.03 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ duration: 0.35 }}
                              src={showThrowback ? CHILDHOOD_PHOTO : HERO_COUPLE_PHOTO}
                              alt={
                                showThrowback
                                  ? 'Childhood throwback photo dated 31-1-2008'
                                  : 'Our favorite smiling photo together'
                              }
                              referrerPolicy="no-referrer"
                              onError={() => setHeroPhotoFailed(true)}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-rose-50 text-rose-700">
                              <Heart className="h-10 w-10 fill-current" />
                            </div>
                          )}
                        </div>

                        <div className="flex min-h-[44px] items-center justify-between border-t border-rose-100 bg-white/95 px-3.5 py-2.5 text-xs">
                          <span className="font-semibold text-zinc-900">
                            {showThrowback
                              ? isAr
                                ? 'صورة الطفولة · ٣١-١-٢٠٠٨'
                                : 'Since 31-1-2008'
                              : isAr
                                ? 'أحلى صورة لينا سوا'
                                : 'My favorite photo of us'}
                          </span>
                          <span className="font-medium text-rose-700">
                            {showThrowback
                              ? isAr
                                ? 'اضغطي للعودة لينا'
                                : 'Tap for us now'
                              : isAr
                                ? 'اضغطي لصورة الطفولة'
                                : 'Tap for throwback'}
                          </span>
                        </div>
                      </button>

                      {/* Cute floating sticker cutout */}
                      <motion.img
                        src={STICKER_CUTOUT_PHOTO}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        animate={{ y: [0, -5, 0], rotate: [-4, 2, -4] }}
                        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                        className="pointer-events-none absolute -top-4 -right-2 h-16 w-16 object-contain drop-shadow-md sm:h-20 sm:w-20"
                      />
                    </div>
                  </motion.section>

                  {/* Inline Music Card */}
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.12, duration: 0.45 }}
                  >
                    <MusicCard
                      youtubeUrl={config.youtubeUrl}
                      songTitle={config.songTitle}
                      songArtist={config.songArtist}
                      lang={config.lang}
                      status={playerStatus}
                      showMiniVideo={showMiniVideo}
                      onTogglePlay={() => playerRef.current?.togglePlay()}
                      onRestart={() => playerRef.current?.restart()}
                      onToggleMute={() => playerRef.current?.toggleMute()}
                      onVolumeChange={(vol) => playerRef.current?.setVolume(vol)}
                      onSeek={(secs) => playerRef.current?.seekTo(secs)}
                      onToggleMiniVideo={() => setShowMiniVideo((v) => !v)}
                    />
                  </motion.div>

                  {/* Interactive Sealed Gift Note */}
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.16, duration: 0.45 }}
                  >
                    <GiftNoteCard config={config} onCelebrate={handleCelebrate} />
                  </motion.div>

                  {/* Interactive Candle Blow-Out */}
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.24, duration: 0.45 }}
                  >
                    <BirthdayCake
                      celebrantName={config.celebrantName}
                      celebrantNameAr={config.celebrantNameAr}
                      lang={config.lang}
                      onCelebrate={handleCelebrate}
                    />
                  </motion.div>
                </div>

                {/* Right Column: Swipeable Polaroid Deck + All 35 Real Photos */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.45 }}
                  className="lg:col-span-6"
                >
                  <MemoryDeck lang={config.lang} />
                </motion.div>
              </div>
            </main>
          </motion.div>
        )}
      </AnimatePresence>

      <CustomizeDrawer
        isOpen={isCustomizeOpen}
        onClose={() => setIsCustomizeOpen(false)}
        config={config}
        onChange={setConfig}
        onReset={handleResetConfig}
      />
    </div>
  );
}
