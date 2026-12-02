import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Flame, RotateCcw, Wind } from 'lucide-react';
import { LanguageMode } from '../types/birthday';

interface BirthdayCakeProps {
  celebrantName: string;
  celebrantNameAr: string;
  lang: LanguageMode;
  onCelebrate: () => void;
}

const CANDLE_POSITIONS = [110, 155, 200, 245, 290];

export const BirthdayCake: React.FC<BirthdayCakeProps> = ({
  celebrantName,
  celebrantNameAr,
  lang,
  onCelebrate,
}) => {
  const [litCandles, setLitCandles] = useState<boolean[]>([true, true, true, true, true]);
  const [wishRevealed, setWishRevealed] = useState(false);

  const isAr = lang === 'ar';
  const remainingCount = litCandles.filter(Boolean).length;
  const allBlown = remainingCount === 0;

  const toggleCandle = (index: number) => {
    setLitCandles((prev) => {
      if (!prev[index]) return prev;
      const next = [...prev];
      next[index] = false;
      if (next.every((lit) => !lit)) {
        setWishRevealed(true);
        onCelebrate();
      }
      return next;
    });
  };

  const blowAll = () => {
    setLitCandles([false, false, false, false, false]);
    setWishRevealed(true);
    onCelebrate();
  };

  const relightAll = () => {
    setLitCandles([true, true, true, true, true]);
    setWishRevealed(false);
  };

  const displayName = isAr ? celebrantNameAr : celebrantName;

  return (
    <section
      className="rounded-3xl border border-rose-200/80 bg-white p-5 shadow-xs sm:p-6"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-rose-700">
            {isAr ? 'اتمني أمنية' : 'Make a birthday wish'}
          </p>
          <h2 className="font-display mt-1 text-2xl font-semibold tracking-tight text-zinc-900">
            {allBlown
              ? isAr
                ? `كل سنة وإنتِ طيبة يا ${displayName}`
                : `Happy Birthday, ${displayName}`
              : isAr
                ? 'اضغطي على الشموع لإطفائها'
                : 'Tap the candles to blow them out'}
          </h2>
        </div>

        <span className="shrink-0 text-xs font-medium text-zinc-500 tabular-nums">
          {remainingCount}/5
        </span>
      </div>

      <div className="mt-4 rounded-2xl border border-rose-100 bg-[#FFFDFB] p-4">
        <svg
          viewBox="0 0 400 285"
          className="mx-auto w-full max-w-[340px] select-none"
          role="img"
          aria-label="Interactive birthday cake with 5 candles"
        >
          <defs>
            <radialGradient id="flameGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="cakeFrosting" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFDF9" />
              <stop offset="100%" stopColor="#F7EFEA" />
            </linearGradient>
            <linearGradient id="cakeBase" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FDF6F0" />
              <stop offset="100%" stopColor="#F0E2DA" />
            </linearGradient>
          </defs>

          {/* Cake Stand */}
          <ellipse cx="200" cy="256" rx="142" ry="14" fill="#E4E4E7" />
          <rect x="182" y="234" width="36" height="22" rx="4" fill="#D4D4D8" />
          <ellipse cx="200" cy="234" rx="130" ry="12" fill="#F4F4F5" stroke="#D4D4D8" strokeWidth="1.5" />

          {/* Bottom Cake Tier */}
          <rect x="85" y="168" width="230" height="64" rx="14" fill="url(#cakeBase)" stroke="#E4CFC7" strokeWidth="1.5" />
          <path
            d="M86 200 Q 115 207, 143 200 T 200 200 T 257 200 T 314 200"
            fill="none"
            stroke="#BE123C"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* Top Cake Tier */}
          <rect x="102" y="114" width="196" height="58" rx="14" fill="url(#cakeFrosting)" stroke="#E4CFC7" strokeWidth="1.5" />
          <path
            d="M102 126 Q 120 144 136 128 Q 154 148 172 129 Q 196 146 214 128 Q 238 148 258 128 Q 278 144 298 126 L 298 118 Q 298 114 292 114 L 108 114 Q 102 114 102 118 Z"
            fill="#FFFFFF"
            stroke="#EEDFD8"
            strokeWidth="1"
          />

          {/* Berry accents */}
          <circle cx="132" cy="118" r="3" fill="#BE123C" opacity="0.65" />
          <circle cx="176" cy="119" r="2.5" fill="#F59E0B" opacity="0.7" />
          <circle cx="224" cy="118" r="3" fill="#BE123C" opacity="0.65" />
          <circle cx="268" cy="119" r="2.5" fill="#F59E0B" opacity="0.7" />

          {/* Interactive Candles */}
          {CANDLE_POSITIONS.map((cx, idx) => {
            const isLit = litCandles[idx];
            return (
              <g
                key={cx}
                onClick={() => toggleCandle(idx)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`Candle ${idx + 1}: ${isLit ? 'lit, tap to blow out' : 'blown out'}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleCandle(idx);
                  }
                }}
              >
                <rect x={cx - 20} y={24} width="40" height="94" fill="transparent" />

                <rect
                  x={cx - 5}
                  y={66}
                  width="10"
                  height="48"
                  rx="3"
                  fill={idx % 2 === 0 ? '#F59E0B' : '#E11D48'}
                  opacity="0.9"
                />
                <line x1={cx - 4} y1={78} x2={cx + 4} y2={74} stroke="#FFFBEB" strokeWidth="1.5" opacity="0.6" />
                <line x1={cx - 4} y1={94} x2={cx + 4} y2={90} stroke="#FFFBEB" strokeWidth="1.5" opacity="0.6" />

                <line x1={cx} y1={58} x2={cx} y2={66} stroke="#3F3F46" strokeWidth="1.8" strokeLinecap="round" />

                {isLit ? (
                  <g className="animate-candle" style={{ transformOrigin: `${cx}px 58px` }}>
                    <circle cx={cx} cy={47} r="18" fill="url(#flameGlow)" />
                    <path
                      d={`M ${cx} 30 C ${cx + 7} 41, ${cx + 7} 53, ${cx} 58 C ${cx - 7} 53, ${cx - 7} 41, ${cx} 30 Z`}
                      fill="#F59E0B"
                    />
                    <path
                      d={`M ${cx} 38 C ${cx + 3.5} 45, ${cx + 3.5} 53, ${cx} 56 C ${cx - 3.5} 53, ${cx - 3.5} 45, ${cx} 38 Z`}
                      fill="#FEF3C7"
                    />
                  </g>
                ) : (
                  <path
                    d={`M ${cx} 54 Q ${cx - 4} 44, ${cx + 2} 36 Q ${cx + 5} 30, ${cx + 1} 24`}
                    fill="none"
                    stroke="#A1A1AA"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    opacity="0.55"
                  />
                )}
              </g>
            );
          })}
        </svg>

        <div className="mt-2 flex items-center justify-center gap-1.5 text-xs text-zinc-500">
          <Flame className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
          <span>
            {isAr ? 'المسي كل شمعة أو اضغطي الزر تحت' : 'Tap flames individually or blow all at once'}
          </span>
        </div>
      </div>

      <div className="mt-4">
        {!allBlown ? (
          <button
            type="button"
            onClick={blowAll}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-rose-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-rose-800 active:scale-98"
          >
            <Wind className="h-4 w-4" aria-hidden="true" />
            <span>{isAr ? 'إطفاء كل الشموع' : 'Blow Out Candles'}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={relightAll}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-5 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-50 active:scale-98"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{isAr ? 'إشعال الشموع مرة تانية' : 'Relight Candles'}</span>
          </button>
        )}
      </div>

      {wishRevealed && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 rounded-2xl border border-rose-200 bg-[#FFF8F6] p-4 text-center"
        >
          <p className="font-display text-base font-semibold text-zinc-900">
            {isAr
              ? '«كل سنة وإنتِ أحلى حاجة في حياتي»'
              : '“Kol sana w enty tayeba — may every wish you made come true.”'}
          </p>
        </motion.div>
      )}
    </section>
  );
};
