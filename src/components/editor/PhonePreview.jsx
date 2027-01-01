'use client';

import { CalendarClock, Lock, Sparkles } from 'lucide-react';
import { getThemeStyle } from '@/lib/themes/applyTheme';
import { OCCASIONS } from '@/lib/constants';
import { MidnightEnvelope } from '@/components/templates/MidnightEnvelope';
import { BlushLoveStory } from '@/components/templates/BlushLoveStory';
import { PartyPop } from '@/components/templates/PartyPop';
import { LastNightOf2026 } from '@/components/templates/LastNightOf2026';
import { HerNightTemplate } from '@/components/templates/HerNightTemplate';
import { SmartPhoto } from '@/components/ui/SmartPhoto';

const OCCASION_LABELS = new Map(OCCASIONS.map((o) => [o.id, o.label]));

/**
 * Live 360px phone preview.
 * Uses the exact same template component (MidnightEnvelope) and SmartPhoto loading
 * handling as the real surprise page.
 */
export function PhonePreview({ draft, theme, photos = [] }) {
  const isMidnight = draft.templateId === 'midnight_envelope';
  const isBlush = draft.templateId === 'blush_love_story';
  const isPartyPop = draft.templateId === 'party_pop';
  const isYearRewind = draft.templateId === 'year_rewind';
  const isHerNight = draft.templateId === 'her_night';
  const themeVars = theme ? getThemeStyle(theme) : {};
  const occasionLabel = OCCASION_LABELS.get(draft.occasion) || 'Celebration';
  const recipient = draft.recipientName?.trim() || 'Someone special';
  const sender = draft.senderName?.trim();
  const headline = draft.headline?.trim() || `A little surprise for ${recipient}`;
  const message =
    draft.message?.trim() ||
    'Write a note that feels like you. It will unfold softly inside your surprise page.';

  return (
    <div className="mx-auto w-full max-w-[360px]">
      <div className="mb-2 flex items-center justify-between px-1 text-[11px] font-medium text-[var(--muted)]">
        <span>Live phone preview</span>
        <span>360px</span>
      </div>

      <div className="overflow-hidden rounded-[28px] border border-[var(--border)] shadow-sm">
        {isMidnight ? (
          <MidnightEnvelope data={draft} theme={theme} photos={photos} mode="embedded" />
        ) : isBlush ? (
          <BlushLoveStory
            data={draft}
            photos={photos}
            reasons={(draft.reasons || []).filter((r) => r && r.trim())}
            mode="embedded"
          />
        ) : isPartyPop ? (
          <PartyPop
            recipientName={recipient}
            senderName={sender || ''}
            headline={headline}
            message={message}
            finalRevealText={
              draft.finalRevealText?.trim() ||
              'May your cake stay tall and your Wi-Fi stay fast.'
            }
            photos={photos}
            mode="embedded"
          />
        ) : isHerNight ? (
          <HerNightTemplate
            data={draft}
            photos={photos}
            reasons={(draft.reasons || []).filter((r) => r && r.trim())}
            mode="embedded"
          />
        ) : isYearRewind ? (
          <LastNightOf2026
            data={draft}
            photos={photos}
            reasons={(draft.reasons || []).filter((r) => r && r.trim())}
            mode="embedded"
          />
        ) : (
          <div
            style={{
              ...themeVars,
              backgroundColor: 'var(--theme-bg, #f7f1e6)',
              backgroundImage: 'var(--theme-bg-layer, none)',
              color: 'var(--theme-text, #2c221b)',
            }}
          >
            <div
              className="flex items-center justify-between border-b px-4 py-2.5 text-[10px]"
              style={{
                borderColor: 'var(--theme-border, #d9cab6)',
                color: 'var(--theme-muted, #6e5c4e)',
              }}
            >
              <span className="inline-flex items-center gap-1">
                <Lock className="h-3 w-3" aria-hidden="true" />
                Private page
              </span>
              <span>{occasionLabel}</span>
            </div>

            <div className="max-h-[540px] space-y-5 overflow-y-auto px-5 py-6">
              {draft.showCountdown && draft.revealAtLocal ? (
                <div
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px]"
                  style={{
                    borderColor: 'var(--theme-border, #d9cab6)',
                    backgroundColor: 'var(--theme-surface, #fffaf2)',
                    color: 'var(--theme-accent, #9c5236)',
                  }}
                >
                  <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                  Opens at your chosen time
                </div>
              ) : null}

              <div className="text-left">
                <p
                  className="text-xs uppercase tracking-[0.18em]"
                  style={{
                    color: 'var(--theme-accent, #9c5236)',
                    fontFamily: 'var(--theme-font-body)',
                  }}
                >
                  For {recipient}
                </p>
                <h3
                  className="mt-2 text-2xl font-semibold leading-tight"
                  style={{ fontFamily: 'var(--theme-font-display)' }}
                >
                  {headline}
                </h3>
              </div>

              <div
                className="rounded-2xl border p-4 text-sm leading-relaxed"
                style={{
                  backgroundColor: 'var(--theme-surface, #fffaf2)',
                  borderColor: 'var(--theme-border, #d9cab6)',
                  fontFamily: 'var(--theme-font-body)',
                }}
              >
                <p className="whitespace-pre-line">{message}</p>
                {sender ? (
                  <p
                    className="mt-4 text-lg"
                    style={{
                      color: 'var(--theme-accent, #9c5236)',
                      fontFamily: 'var(--theme-font-script)',
                    }}
                  >
                    — {sender}
                  </p>
                ) : null}
              </div>

              {photos.length > 0 ? (
                <div className="space-y-3">
                  {photos.slice(0, 4).map((photo, index) => (
                    <figure
                      key={photo.id}
                      className="overflow-hidden rounded-xl border p-1.5"
                      style={{
                        borderColor: 'var(--theme-border, #d9cab6)',
                        backgroundColor: 'var(--theme-surface, #fffaf2)',
                      }}
                    >
                      <SmartPhoto
                        src={photo.previewUrl}
                        alt={photo.caption || `Memory photo ${index + 1}`}
                        className="h-52 w-full rounded-lg"
                        placeholderStyle={{ backgroundColor: 'var(--theme-bg, #f7f1e6)' }}
                        eager={index < 3}
                      />
                      {photo.caption || photo.milestoneDate ? (
                        <figcaption className="px-2 pb-1 pt-2 text-xs">
                          {photo.milestoneDate ? (
                            <span
                              className="mr-1.5 font-semibold"
                              style={{ color: 'var(--theme-accent, #9c5236)' }}
                            >
                              {photo.milestoneDate}
                            </span>
                          ) : null}
                          <span style={{ color: 'var(--theme-muted, #6e5c4e)' }}>
                            {photo.caption}
                          </span>
                        </figcaption>
                      ) : null}
                    </figure>
                  ))}
                </div>
              ) : isHerNight ? (
          <HerNightTemplate
            data={draft}
            photos={photos}
            reasons={(draft.reasons || []).filter((r) => r && r.trim())}
            mode="embedded"
          />
        ) : isYearRewind ? (
          <LastNightOf2026
            data={draft}
            photos={photos}
            reasons={(draft.reasons || []).filter((r) => r && r.trim())}
            mode="embedded"
          />
        ) : (
                <div
                  className="rounded-xl border border-dashed px-4 py-6 text-center text-xs"
                  style={{
                    borderColor: 'var(--theme-border, #d9cab6)',
                    color: 'var(--theme-muted, #6e5c4e)',
                  }}
                >
                  Added photos will appear right here
                </div>
              )}

              {draft.finalRevealText?.trim() ? (
                <div
                  className="rounded-2xl border p-4 text-center"
                  style={{
                    borderColor: 'var(--theme-accent, #9c5236)',
                    backgroundColor: 'var(--theme-accent-soft, #e7d2c4)',
                  }}
                >
                  <Sparkles
                    className="mx-auto h-4 w-4"
                    style={{ color: 'var(--theme-accent, #9c5236)' }}
                    aria-hidden="true"
                  />
                  <p
                    className="mt-2 text-sm leading-relaxed"
                    style={{ fontFamily: 'var(--theme-font-display)' }}
                  >
                    {draft.finalRevealText}
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
