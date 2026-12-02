import React, { useState } from 'react';
import { X, Copy, Check, RotateCcw } from 'lucide-react';
import { DEFAULT_CONFIG, extractYouTubeId } from '../data/defaultData';
import { CelebrationConfig } from '../types/birthday';

interface CustomizeDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  config: CelebrationConfig;
  onChange: (next: CelebrationConfig) => void;
  onReset: () => void;
}

export const CustomizeDrawer: React.FC<CustomizeDrawerProps> = ({
  isOpen,
  onClose,
  config,
  onChange,
  onReset,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const isAr = config.lang === 'ar';

  const updateField = <K extends keyof CelebrationConfig>(
    key: K,
    value: CelebrationConfig[K]
  ) => {
    onChange({ ...config, [key]: value });
  };

  const handleCopyLink = async () => {
    try {
      const payload = btoa(unescape(encodeURIComponent(JSON.stringify(config))));
      const shareUrl = `${window.location.origin}${window.location.pathname}#c=${payload}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      const payload = btoa(unescape(encodeURIComponent(JSON.stringify(config))));
      window.location.hash = `c=${payload}`;
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  };

  const parsedId = extractYouTubeId(config.youtubeUrl);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/45 backdrop-blur-xs sm:items-center sm:justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Customize Birthday Gift Note"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90dvh] w-full flex-col rounded-t-3xl bg-white shadow-2xl sm:h-full sm:max-h-none sm:max-w-md sm:rounded-none"
        onClick={(e) => e.stopPropagation()}
        dir={isAr ? 'rtl' : 'ltr'}
      >
        <div className="mx-auto mt-3 h-1.5 w-10 rounded-full bg-zinc-300 sm:hidden" aria-hidden="true" />

        <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-zinc-900">
              {isAr ? 'تخصيص الهدية' : 'Customize Gift Note'}
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              {isAr ? 'تُحفظ التعديلات ويمكن مشاركتها برابط' : 'Edit details & share a custom link'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customization panel"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* Language Switch */}
          <div>
            <span className="block text-xs font-medium text-zinc-600">
              {isAr ? 'اللغة' : 'Language'}
            </span>
            <div className="mt-2 grid grid-cols-2 gap-2 rounded-xl bg-zinc-100 p-1">
              <button
                type="button"
                onClick={() => updateField('lang', 'en')}
                className={`min-h-[44px] rounded-lg px-3 text-xs font-semibold transition-colors ${
                  config.lang === 'en'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => updateField('lang', 'ar')}
                className={`min-h-[44px] rounded-lg px-3 text-xs font-semibold transition-colors ${
                  config.lang === 'ar'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                العربية
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700">
                {isAr ? 'الاسم (إنجليزي)' : 'Her Name (EN)'}
              </label>
              <input
                type="text"
                value={config.celebrantName}
                onChange={(e) => updateField('celebrantName', e.target.value)}
                className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-sm text-zinc-900 focus:border-rose-700 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700">
                {isAr ? 'الاسم (عربي)' : 'Her Name (AR)'}
              </label>
              <input
                type="text"
                value={config.celebrantNameAr}
                onChange={(e) => updateField('celebrantNameAr', e.target.value)}
                className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-sm text-zinc-900 focus:border-rose-700 focus:outline-none"
                dir="rtl"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700">
                {isAr ? 'الباسورد' : 'Passcode'}
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={config.passcode}
                onChange={(e) =>
                  updateField('passcode', e.target.value.replace(/\D/g, '') || '312')
                }
                className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-sm text-zinc-900 tabular-nums focus:border-rose-700 focus:outline-none"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700">
                {isAr ? 'التاريخ' : 'Birthday Date'}
              </label>
              <input
                type="text"
                value={isAr ? config.dateLabelAr : config.dateLabel}
                onChange={(e) =>
                  updateField(isAr ? 'dateLabelAr' : 'dateLabel', e.target.value)
                }
                className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-sm text-zinc-900 focus:border-rose-700 focus:outline-none"
              />
            </div>
          </div>

          {/* Background Song YouTube URL */}
          <div className="border-t border-zinc-200 pt-4">
            <label className="block text-xs font-medium text-zinc-700">
              {isAr ? 'رابط أغنية الخلفية (يوتيوب)' : 'Background Song YouTube URL'}
            </label>
            <input
              type="url"
              value={config.youtubeUrl}
              onChange={(e) => updateField('youtubeUrl', e.target.value)}
              placeholder={DEFAULT_CONFIG.youtubeUrl}
              className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-sm text-zinc-900 focus:border-rose-700 focus:outline-none"
              dir="ltr"
            />
            <p className="mt-1 text-xs text-zinc-500">
              {isAr ? `معرف الفيديو الحالي: ${parsedId}` : `Active YouTube ID: ${parsedId}`}
            </p>
          </div>

          {/* Dedication Message */}
          <div className="border-t border-zinc-200 pt-4">
            <label className="block text-xs font-medium text-zinc-700">
              {isAr ? 'نص رسالة الهدية' : 'Gift Note Message'}
            </label>
            <textarea
              rows={5}
              value={isAr ? config.letterBodyAr : config.letterBody}
              onChange={(e) =>
                updateField(isAr ? 'letterBodyAr' : 'letterBody', e.target.value)
              }
              className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-sm text-zinc-900 focus:border-rose-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700">
              {isAr ? 'التوقيع' : 'Signed By'}
            </label>
            <input
              type="text"
              value={isAr ? config.letterSenderAr : config.letterSender}
              onChange={(e) =>
                updateField(isAr ? 'letterSenderAr' : 'letterSender', e.target.value)
              }
              className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-sm text-zinc-900 focus:border-rose-700 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-zinc-200 bg-zinc-50 px-6 py-4">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isAr ? 'إعادة ضبط' : 'Reset'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-rose-700 px-4 text-xs font-semibold text-white transition-colors hover:bg-rose-800 whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>{isAr ? 'تم نسخ رابط الهدية' : 'Gift Link Copied'}</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>{isAr ? 'نسخ رابط المشاركة' : 'Copy Gift Link'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
