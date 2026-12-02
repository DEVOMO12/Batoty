import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, PanInfo } from 'motion/react';
import { ChevronLeft, ChevronRight, Grid3X3, ImageOff, Maximize2, X } from 'lucide-react';
import { MEMORY_PHOTOS } from '../data/defaultData';
import { LanguageMode, MemoryPhoto } from '../types/birthday';

interface MemoryDeckProps {
  lang: LanguageMode;
}

export const MemoryDeck: React.FC<MemoryDeckProps> = ({ lang }) => {
  const isAr = lang === 'ar';
  const featured = useMemo(() => MEMORY_PHOTOS.filter((p) => p.featured), []);
  const [deckIndex, setDeckIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [showAllGrid, setShowAllGrid] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  const currentCard = featured[deckIndex];
  const visibleGridPhotos = showAllGrid ? MEMORY_PHOTOS : MEMORY_PHOTOS.slice(0, 9);

  const stepDeck = (delta: number) => {
    setDirection(delta >= 0 ? 1 : -1);
    setDeckIndex((prev) => (prev + delta + featured.length) % featured.length);
  };

  const handleDeckDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.x < -55 || info.velocity.x < -300) {
      stepDeck(1);
    } else if (info.offset.x > 55 || info.velocity.x > 300) {
      stepDeck(-1);
    }
  };

  const handleLightboxDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (lightboxIndex === null) return;
    if (info.offset.x < -55 || info.velocity.x < -300) {
      setLightboxIndex((lightboxIndex + 1) % MEMORY_PHOTOS.length);
    } else if (info.offset.x > 55 || info.velocity.x > 300) {
      setLightboxIndex((lightboxIndex - 1 + MEMORY_PHOTOS.length) % MEMORY_PHOTOS.length);
    }
  };

  const markFailed = (id: string) => {
    setFailedIds((prev) => ({ ...prev, [id]: true }));
  };

  const openPhotoInLightbox = (photoId: string) => {
    const idx = MEMORY_PHOTOS.findIndex((p) => p.id === photoId);
    setLightboxIndex(idx >= 0 ? idx : 0);
  };

  const activeLightboxPhoto: MemoryPhoto | null =
    lightboxIndex !== null ? MEMORY_PHOTOS[lightboxIndex] : null;

  return (
    <section className="space-y-6" dir={isAr ? 'rtl' : 'ltr'}>
      {/* Card 1: Swipeable Highlight Deck */}
      <div className="rounded-3xl border border-rose-200/80 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-rose-700">
              {isAr ? 'اسحبي الصورة يمين أو شمال' : 'Swipe or tap through'}
            </p>
            <h2 className="font-display mt-1 text-2xl font-semibold tracking-tight text-zinc-900">
              {isAr ? 'أجمل لحظاتنا' : 'Our Highlight Deck'}
            </h2>
          </div>

          <span className="text-xs font-semibold text-zinc-500 tabular-nums" dir="ltr">
            {deckIndex + 1} / {featured.length}
          </span>
        </div>

        {/* Stacked Swipeable Polaroid */}
        <div className="relative mt-5 flex min-h-[410px] items-center justify-center sm:min-h-[440px]">
          {/* Subtle back stack layers */}
          <div
            aria-hidden="true"
            className="absolute inset-x-4 top-3 bottom-1 rounded-2xl border border-rose-200/60 bg-[#FFF8F6] rotate-2"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-2 top-1.5 bottom-0 rounded-2xl border border-rose-200/70 bg-white -rotate-1"
          />

          <AnimatePresence mode="popLayout" initial={false} custom={direction}>
            <motion.div
              key={currentCard.id}
              custom={direction}
              initial={{ opacity: 0, x: direction > 0 ? 48 : -48, scale: 0.96, rotate: direction > 0 ? 2 : -2 }}
              animate={{ opacity: 1, x: 0, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, x: direction > 0 ? -48 : 48, scale: 0.94, rotate: direction > 0 ? -2 : 2 }}
              transition={{ type: 'spring', stiffness: 300, damping: 26 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.45}
              onDragEnd={handleDeckDragEnd}
              className="relative z-10 w-full cursor-grab active:cursor-grabbing rounded-2xl border border-zinc-200 bg-white p-3 shadow-sm"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-rose-50">
                {!failedIds[currentCard.id] ? (
                  <img
                    src={currentCard.imageSrc}
                    alt={isAr ? currentCard.titleAr : currentCard.titleEn}
                    referrerPolicy="no-referrer"
                    onError={() => markFailed(currentCard.id)}
                    draggable={false}
                    className={`h-full w-full select-none ${
                      currentCard.isCutout ? 'object-contain p-4' : 'object-cover'
                    }`}
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-zinc-400">
                    <ImageOff className="h-7 w-7" />
                    <span className="text-xs">{isAr ? 'الصورة غير متوفرة' : 'Photo unavailable'}</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => openPhotoInLightbox(currentCard.id)}
                  aria-label={isAr ? 'تكبير الصورة' : 'Expand photo'}
                  className="absolute right-2.5 bottom-2.5 flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-950/70 text-white backdrop-blur-xs transition-colors hover:bg-zinc-950"
                >
                  <Maximize2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3.5 px-1 pb-1">
                <p className="text-xs font-medium text-rose-700">
                  {isAr ? currentCard.tagAr : currentCard.tagEn}
                </p>
                <h3 className="font-display mt-0.5 text-lg font-semibold text-zinc-900">
                  {isAr ? currentCard.titleAr : currentCard.titleEn}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-zinc-600">
                  {isAr ? currentCard.captionAr : currentCard.captionEn}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Ergonomic Prev / Next controls */}
        <div className="mt-4 flex items-center justify-between gap-3" dir="ltr">
          <button
            type="button"
            onClick={() => stepDeck(-1)}
            aria-label="Previous memory"
            className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-[#FAF6F2] px-4 text-sm font-semibold text-zinc-800 transition-colors hover:bg-rose-50 active:scale-97"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>{isAr ? 'السابقة' : 'Prev'}</span>
          </button>

          <button
            type="button"
            onClick={() => stepDeck(1)}
            aria-label="Next memory"
            className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-rose-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-rose-800 active:scale-97"
          >
            <span>{isAr ? 'التالية' : 'Next'}</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Card 2: Full 35-Photo Vault */}
      <div className="rounded-3xl border border-rose-200/80 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-zinc-500">
              {isAr ? 'كل الصور اللي بتحكي حكايتنا' : 'Every memory saved here'}
            </p>
            <h2 className="font-display mt-1 text-xl font-semibold text-zinc-900">
              {isAr ? `ألبوم الذكريات · ${MEMORY_PHOTOS.length} صورة` : `Photo Keepsake · ${MEMORY_PHOTOS.length} Photos`}
            </h2>
          </div>
          <Grid3X3 className="h-5 w-5 shrink-0 text-rose-700" aria-hidden="true" />
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
          {visibleGridPhotos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setLightboxIndex(index)}
              className="group relative aspect-square overflow-hidden rounded-xl border border-zinc-200/80 bg-rose-50 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
            >
              {!failedIds[photo.id] ? (
                <img
                  src={photo.imageSrc}
                  alt={isAr ? photo.titleAr : photo.titleEn}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => markFailed(photo.id)}
                  className={`h-full w-full transition-transform duration-300 group-hover:scale-105 ${
                    photo.isCutout ? 'object-contain p-1.5' : 'object-cover'
                  }`}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-zinc-400">
                  <ImageOff className="h-5 w-5" />
                </div>
              )}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowAllGrid((prev) => !prev)}
          className="mt-4 flex min-h-[44px] w-full items-center justify-center rounded-xl border border-rose-200 bg-[#FFF8F6] px-4 text-sm font-semibold text-rose-800 transition-colors hover:bg-rose-50 active:scale-99"
        >
          {showAllGrid
            ? isAr
              ? 'إظهار عدد أقل'
              : 'Show fewer photos'
            : isAr
              ? `عرض كل الصور (${MEMORY_PHOTOS.length})`
              : `View all ${MEMORY_PHOTOS.length} photos`}
        </button>
      </div>

      {/* Touch Lightbox */}
      <AnimatePresence>
        {activeLightboxPhoto && lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-zinc-950/95 p-4 text-white backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label={isAr ? activeLightboxPhoto.titleAr : activeLightboxPhoto.titleEn}
            onClick={() => setLightboxIndex(null)}
          >
            {/* Top Bar */}
            <div
              className="mx-auto flex w-full max-w-2xl items-center justify-between"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="text-xs font-medium text-zinc-300 tabular-nums" dir="ltr">
                {lightboxIndex + 1} / {MEMORY_PHOTOS.length}
              </span>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close photo viewer"
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Swipeable Image */}
            <motion.div
              key={activeLightboxPhoto.id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.4}
              onDragEnd={handleLightboxDragEnd}
              onClick={(e) => e.stopPropagation()}
              className="mx-auto my-auto flex max-h-[68vh] w-full max-w-xl items-center justify-center overflow-hidden rounded-2xl"
            >
              {!failedIds[activeLightboxPhoto.id] ? (
                <img
                  src={activeLightboxPhoto.imageSrc}
                  alt={isAr ? activeLightboxPhoto.titleAr : activeLightboxPhoto.titleEn}
                  referrerPolicy="no-referrer"
                  onError={() => markFailed(activeLightboxPhoto.id)}
                  className="max-h-[68vh] w-auto max-w-full rounded-2xl object-contain"
                />
              ) : (
                <div className="flex h-64 w-full flex-col items-center justify-center gap-2 rounded-2xl bg-zinc-900 text-zinc-400">
                  <ImageOff className="h-8 w-8" />
                  <span className="text-sm">{isAr ? 'الصورة غير متوفرة' : 'Photo unavailable'}</span>
                </div>
              )}
            </motion.div>

            {/* Caption & Controls */}
            <div
              className="mx-auto w-full max-w-xl space-y-3 pb-2"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-center">
                <p className="font-display text-lg font-semibold">
                  {isAr ? activeLightboxPhoto.titleAr : activeLightboxPhoto.titleEn}
                </p>
                <p className="mt-1 text-sm text-zinc-300">
                  {isAr ? activeLightboxPhoto.captionAr : activeLightboxPhoto.captionEn}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3" dir="ltr">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + MEMORY_PHOTOS.length) % MEMORY_PHOTOS.length
                    )
                  }
                  className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-white/10 px-4 text-sm font-semibold text-white hover:bg-white/20"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>{isAr ? 'السابقة' : 'Prev'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIndex((lightboxIndex + 1) % MEMORY_PHOTOS.length)}
                  className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-white/10 px-4 text-sm font-semibold text-white hover:bg-white/20"
                >
                  <span>{isAr ? 'التالية' : 'Next'}</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
