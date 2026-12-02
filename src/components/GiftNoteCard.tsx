import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Heart, MailOpen, Sparkles } from 'lucide-react';
import { CelebrationConfig } from '../types/birthday';

interface GiftNoteCardProps {
  config: CelebrationConfig;
  onCelebrate: () => void;
}

export const GiftNoteCard: React.FC<GiftNoteCardProps> = ({ config, onCelebrate }) => {
  const [isOpened, setIsOpened] = useState(false);

  const isAr = config.lang === 'ar';
  const title = isAr ? config.letterTitleAr : config.letterTitle;
  const body = isAr ? config.letterBodyAr : config.letterBody;
  const sender = isAr ? config.letterSenderAr : config.letterSender;
  const dateLabel = isAr ? config.dateLabelAr : config.dateLabel;

  const handleOpen = () => {
    if (!isOpened) {
      setIsOpened(true);
      onCelebrate();
    }
  };

  return (
    <section
      className="rounded-3xl border border-rose-200/80 bg-white p-5 shadow-xs sm:p-7"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <AnimatePresence mode="wait">
        {!isOpened ? (
          <motion.button
            key="sealed"
            type="button"
            onClick={handleOpen}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            whileTap={{ scale: 0.98 }}
            className="flex w-full flex-col items-center rounded-2xl border border-dashed border-rose-300 bg-gradient-to-b from-[#FFF8F6] to-white px-5 py-9 text-center transition-colors hover:border-rose-400"
          >
            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-700 text-white shadow-sm"
            >
              <MailOpen className="h-7 w-7" />
            </motion.div>
            <h2 className="font-display mt-4 text-xl font-semibold text-zinc-900">
              {isAr ? 'جواب عيد ميلادك' : 'Your Birthday Gift Note'}
            </h2>
            <p className="mt-1.5 text-sm text-zinc-600">
              {isAr ? 'اضغطي هنا عشان تفتحي الرسالة' : 'Tap to unseal and read your note'}
            </p>
            <span className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-rose-700 px-5 py-2.5 text-sm font-semibold text-white">
              <Heart className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>{isAr ? 'افتحي الرسالة' : 'Open Gift Note'}</span>
            </span>
          </motion.button>
        ) : (
          <motion.article
            key="letter"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className="relative"
          >
            <div className="flex items-center justify-between gap-3 border-b border-rose-100 pb-4">
              <div>
                <p className="text-xs font-medium text-rose-700">
                  {isAr ? `رسالة خاصة · ${dateLabel}` : `Gift Note · ${dateLabel}`}
                </p>
                <h2 className="font-display mt-1 text-2xl font-semibold tracking-tight text-zinc-900">
                  {title}
                </h2>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-700">
                <Heart className="h-5 w-5 fill-current" aria-hidden="true" />
              </div>
            </div>

            <div className="mt-5 space-y-4 text-[15px] leading-[1.8] text-zinc-700">
              {body.split('\n\n').map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-rose-100 pt-4">
              <p className="font-display text-base font-medium text-zinc-900">
                {sender}
              </p>

              <button
                type="button"
                onClick={onCelebrate}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-800 transition-colors hover:bg-rose-100 active:scale-95"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isAr ? 'احتفال أكثر' : 'More Confetti'}</span>
              </button>
            </div>
          </motion.article>
        )}
      </AnimatePresence>
    </section>
  );
};
