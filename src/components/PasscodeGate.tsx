import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Delete, Globe, Heart, Lock, Sparkles } from 'lucide-react';
import { LanguageMode } from '../types/birthday';

interface PasscodeGateProps {
  expectedPasscode: string;
  lang: LanguageMode;
  onToggleLang: () => void;
  onBeforeUnlockPlay: () => void;
  onUnlock: () => void;
}

const KEYPAD_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
];

export const PasscodeGate: React.FC<PasscodeGateProps> = ({
  expectedPasscode,
  lang,
  onToggleLang,
  onBeforeUnlockPlay,
  onUnlock,
}) => {
  const [digits, setDigits] = useState<string>('');
  const [errorShake, setErrorShake] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [isSuccess, setIsSuccess] = useState(false);

  const isAr = lang === 'ar';
  const codeLength = expectedPasscode.length || 3;

  const handleDigit = useCallback(
    (num: string) => {
      if (isSuccess || digits.length >= codeLength) return;
      const next = digits + num;
      setDigits(next);

      if (next.length === codeLength) {
        if (next === expectedPasscode) {
          setIsSuccess(true);
          // Synchronously fire YouTube playback inside the user gesture before React swaps screens
          onBeforeUnlockPlay();
          window.setTimeout(() => {
            onUnlock();
          }, 320);
        } else {
          setAttempts((a) => a + 1);
          setErrorShake((s) => s + 1);
          window.setTimeout(() => {
            setDigits('');
          }, 420);
        }
      }
    },
    [codeLength, digits, expectedPasscode, isSuccess, onBeforeUnlockPlay, onUnlock]
  );

  const handleBackspace = useCallback(() => {
    if (isSuccess) return;
    setDigits((prev) => prev.slice(0, -1));
  }, [isSuccess]);

  const handleClear = useCallback(() => {
    if (isSuccess) return;
    setDigits('');
  }, [isSuccess]);

  // Support physical keyboard entry too
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleClear();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDigit, handleBackspace, handleClear]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="relative flex min-h-[100dvh] flex-col justify-between overflow-hidden bg-gradient-to-b from-[#FFF8F6] via-[#FAF6F2] to-[#FCEEEB] px-5 py-6 text-zinc-900"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      {/* Subtle floating decorative sparkles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <motion.div
          animate={{ y: [-6, 8, -6], opacity: [0.35, 0.7, 0.35] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute left-[12%] top-[14%] text-rose-300"
        >
          <Sparkles className="h-5 w-5" />
        </motion.div>
        <motion.div
          animate={{ y: [8, -8, 8], opacity: [0.25, 0.6, 0.25] }}
          transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute right-[14%] top-[20%] text-amber-400"
        >
          <Heart className="h-4 w-4 fill-current" />
        </motion.div>
        <motion.div
          animate={{ y: [-5, 6, -5], opacity: [0.25, 0.55, 0.25] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute left-[18%] bottom-[22%] text-rose-300"
        >
          <Heart className="h-4 w-4 fill-current" />
        </motion.div>
      </div>

      {/* Top minimal language toggle */}
      <div className="relative z-10 mx-auto flex w-full max-w-md items-center justify-between">
        <span className="text-xs font-medium tracking-wide text-zinc-500">
          {isAr ? 'مفاجأة خاصة' : 'Private Birthday Note'}
        </span>
        <button
          type="button"
          onClick={onToggleLang}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-zinc-700 transition-colors hover:bg-white/80"
        >
          <Globe className="h-4 w-4 text-rose-700" aria-hidden="true" />
          <span>{isAr ? 'English' : 'العربية'}</span>
        </button>
      </div>

      {/* Center Header + Passcode Dots */}
      <div className="relative z-10 mx-auto my-auto flex w-full max-w-sm flex-col items-center text-center">
        <motion.div
          animate={
            isSuccess
              ? { scale: [1, 1.15, 1], rotate: [0, -6, 6, 0] }
              : { scale: 1 }
          }
          transition={{ duration: 0.35 }}
          className={`flex h-16 w-16 items-center justify-center rounded-2xl border shadow-xs transition-colors ${
            isSuccess
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : 'border-rose-200/80 bg-white text-rose-700'
          }`}
        >
          {isSuccess ? (
            <Heart className="h-7 w-7 fill-current" />
          ) : (
            <Lock className="h-7 w-7" />
          )}
        </motion.div>

        <h1 className="font-display mt-5 text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl">
          {isSuccess
            ? isAr
              ? 'اتفتحت المفاجأة!'
              : 'Surprise Unlocked!'
            : isAr
              ? 'اكتبي الباسورد عشان تفتحي هديتك'
              : 'Enter Passcode to Open Your Gift'}
        </h1>

        <p className="mt-2 text-sm text-zinc-500">
          {isAr
            ? 'دخّلي الرقم السري المكون من ٣ أرقام وعلّي الصوت'
            : 'Enter the 3-digit secret code & turn your sound up'}
        </p>

        {/* Passcode Indicator Boxes */}
        <motion.div
          key={errorShake}
          animate={
            errorShake > 0
              ? { x: [0, -10, 10, -8, 8, -4, 4, 0] }
              : { x: 0 }
          }
          transition={{ duration: 0.36 }}
          className="mt-7 flex items-center justify-center gap-4"
          dir="ltr"
          aria-label="Passcode digits"
        >
          {Array.from({ length: codeLength }).map((_, idx) => {
            const filled = idx < digits.length;
            const char = digits[idx];
            return (
              <motion.div
                key={idx}
                animate={filled ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                transition={{ duration: 0.16 }}
                className={`flex h-14 w-14 items-center justify-center rounded-2xl border-2 text-xl font-semibold tabular-nums transition-colors ${
                  isSuccess
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                    : filled
                      ? 'border-rose-700 bg-white text-rose-700 shadow-xs'
                      : 'border-rose-200/80 bg-white/70 text-zinc-300'
                }`}
              >
                {filled ? char : '•'}
              </motion.div>
            );
          })}
        </motion.div>

        {/* Subtle feedback line */}
        <div className="mt-4 min-h-[22px]">
          {attempts > 0 && !isSuccess && (
            <p className="text-xs font-medium text-rose-700">
              {attempts >= 2
                ? isAr
                  ? 'تلميح صغير: بيبدأ بـ 31...'
                  : 'Little hint: it starts with 31...'
                : isAr
                  ? 'مش ده الرقم — جربي تاني'
                  : 'Not quite — try again'}
            </p>
          )}
        </div>

        {/* Tactile Mobile Keypad (64x64px touch targets in thumb zone) */}
        <div className="mt-4 grid w-full max-w-[272px] grid-cols-3 gap-3.5" dir="ltr">
          {KEYPAD_ROWS.flat().map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => handleDigit(num)}
              className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-rose-200/70 bg-white text-2xl font-semibold text-zinc-900 shadow-xs transition-transform hover:bg-rose-50 active:scale-92 active:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
            >
              {num}
            </button>
          ))}

          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear passcode"
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-full text-xs font-semibold text-zinc-500 transition-colors hover:bg-white/70 hover:text-zinc-900 active:scale-95"
          >
            {isAr ? 'مسح' : 'Clear'}
          </button>

          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-rose-200/70 bg-white text-2xl font-semibold text-zinc-900 shadow-xs transition-transform hover:bg-rose-50 active:scale-92 active:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
          >
            0
          </button>

          <button
            type="button"
            onClick={handleBackspace}
            aria-label="Delete last digit"
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-full text-zinc-600 transition-colors hover:bg-white/70 hover:text-zinc-900 active:scale-92"
          >
            <Delete className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Quiet footer note */}
      <div className="relative z-10 text-center text-xs text-zinc-400">
        <span>{isAr ? 'مُعدة خصيصاً ليوم ميلادك' : 'Made with love for your birthday'}</span>
      </div>
    </motion.div>
  );
};
