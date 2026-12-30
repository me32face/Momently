'use client';

import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { SmartPhoto } from '@/components/ui/SmartPhoto';
import { PARTY_COLORS, STICKER_CARD_STYLE } from '@/components/templates/party/PartyStickers';

export function PartyPhotoLightbox({ photos, index, onClose, onNavigate }) {
  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') onNavigate(1);
      if (event.key === 'ArrowLeft') onNavigate(-1);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, onNavigate]);

  const photo = photos[index];
  if (!photo) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${index + 1} of ${photos.length}`}
      onClick={onClose}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#251B2E]/90 p-4"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close photo view"
        className="absolute right-4 top-4 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full"
        style={{
          backgroundColor: PARTY_COLORS.coral,
          color: PARTY_COLORS.plum,
          ...STICKER_CARD_STYLE,
        }}
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </button>

      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[84dvh] w-full max-w-lg flex-col gap-3 rounded-2xl p-3"
        style={{ backgroundColor: PARTY_COLORS.cream, ...STICKER_CARD_STYLE }}
      >
        <SmartPhoto
          key={photo.id || index}
          src={photo.url || photo.previewUrl}
          alt={photo.caption || `Party photo ${index + 1}`}
          className="h-[58dvh] w-full rounded-xl border-2 border-[#251B2E] bg-[#fffaf2]"
          eager
        />

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onNavigate(-1)}
            aria-label="Previous photo"
            className="inline-flex min-h-[44px] items-center gap-1 rounded-full px-3.5 text-xs font-extrabold transition-transform active:translate-x-[2px] active:translate-y-[2px]"
            style={{
              backgroundColor: PARTY_COLORS.marigold,
              color: PARTY_COLORS.plum,
              border: `3px solid ${PARTY_COLORS.plum}`,
              boxShadow: `3px 3px 0 ${PARTY_COLORS.plum}`,
            }}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Prev
          </button>

          <div className="min-w-0 flex-1 text-center">
            {photo.caption ? (
              <p className="truncate font-script text-2xl font-semibold text-[#251B2E]">
                {photo.caption}
              </p>
            ) : null}
            <p className="text-[11px] font-bold text-[#251B2E]/70">
              {index + 1} / {photos.length}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate(1)}
            aria-label="Next photo"
            className="inline-flex min-h-[44px] items-center gap-1 rounded-full px-3.5 text-xs font-extrabold transition-transform active:translate-x-[2px] active:translate-y-[2px]"
            style={{
              backgroundColor: PARTY_COLORS.teal,
              color: PARTY_COLORS.plum,
              border: `3px solid ${PARTY_COLORS.plum}`,
              boxShadow: `3px 3px 0 ${PARTY_COLORS.plum}`,
            }}
          >
            Next
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
