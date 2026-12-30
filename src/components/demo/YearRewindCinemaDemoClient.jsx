'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { RECIPIENT_RELATIONS, RECIPIENT_TYPES } from '@/lib/constants';
import { getYearRewindSuggestions } from '@/lib/designs/yearRewindCopy';
import { getCinemaLook } from '@/components/templates/year-rewind-cinema/cinemaLooks';
import { CoverScene } from '@/components/templates/year-rewind-cinema/CoverScene';
import { MidnightScene } from '@/components/templates/year-rewind-cinema/MidnightScene';

const SAMPLE_NAMES = {
  partner: 'Meera',
  friend: 'Arjun',
  family: {
    '': 'Home',
    mum: 'Amma',
    dad: 'Acha',
    sibling: 'Neha',
    cousin: 'Rohan',
  },
};

/**
 * Interactive review build for Year Rewind Cinematic Night:
 * Milestone 1 — Scene 1 (Cover) and Scene 5 (Midnight) only.
 * Existing pages continue using YearRewind.jsx untouched.
 */
export function YearRewindCinemaDemoClient() {
  const [recipientType, setRecipientType] = useState('partner');
  const [recipientRelation, setRecipientRelation] = useState('');
  const [activeScene, setActiveScene] = useState('cover'); // 'cover' | 'midnight'

  const look = getCinemaLook(recipientType);
  const suggested = getYearRewindSuggestions(recipientType, recipientRelation);
  const recipientName =
    recipientType === 'family'
      ? SAMPLE_NAMES.family[recipientRelation] || SAMPLE_NAMES.family['']
      : SAMPLE_NAMES[recipientType];

  return (
    <div className="min-h-dvh" style={{ backgroundColor: look.silFront }}>
      {/* Sticky review switcher bar */}
      <div className="sticky top-0 z-50 border-b border-white/15 bg-[#0e0a12]/95 px-3 py-2 text-white backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-2">
          {/* Scene selector */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveScene('cover')}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                activeScene === 'cover'
                  ? 'bg-white text-[#120b18]'
                  : 'border border-white/25 text-white/80 hover:bg-white/10'
              }`}
            >
              1. Cover
            </button>
            <button
              type="button"
              onClick={() => setActiveScene('midnight')}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                activeScene === 'midnight'
                  ? 'bg-white text-[#120b18]'
                  : 'border border-white/25 text-white/80 hover:bg-white/10'
              }`}
            >
              5. Midnight
            </button>
          </div>

          {/* Look selector */}
          <div className="flex flex-wrap items-center gap-1.5">
            {RECIPIENT_TYPES.map((person) => {
              const active = recipientType === person.id;
              return (
                <button
                  key={person.id}
                  type="button"
                  onClick={() => {
                    setRecipientType(person.id);
                    if (person.id !== 'family') setRecipientRelation('');
                  }}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    active
                      ? 'bg-[#f0c46c] text-[#210910]'
                      : 'border border-white/20 text-white/80 hover:bg-white/10'
                  }`}
                >
                  {person.label}
                </button>
              );
            })}

            {recipientType === 'family'
              ? RECIPIENT_RELATIONS.map((rel) => {
                  const active = recipientRelation === rel.id;
                  return (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => setRecipientRelation(active ? '' : rel.id)}
                      className={`rounded-full px-2 py-1 text-[10px] font-medium transition-colors ${
                        active
                          ? 'bg-white text-[#210910]'
                          : 'border border-white/20 text-white/70 hover:bg-white/10'
                      }`}
                    >
                      {rel.label}
                    </button>
                  );
                })
              : null}

            <Link
              href="/designs"
              className="hidden items-center gap-1 rounded-full border border-white/25 px-3 py-1 text-[11px] text-white/85 hover:bg-white/10 sm:inline-flex"
            >
              Designs
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {/* Render active milestone scene */}
      {activeScene === 'cover' ? (
        <CoverScene
          key={`cover-${recipientType}-${recipientRelation}`}
          look={look}
          recipientType={recipientType}
          recipientRelation={recipientRelation}
          recipientName={recipientName}
          onComplete={() => setActiveScene('midnight')}
          onSkip={() => setActiveScene('midnight')}
        />
      ) : (
        <MidnightScene
          key={`midnight-${recipientType}-${recipientRelation}`}
          look={look}
          recipientName={recipientName}
          finalRevealText={suggested.finalRevealText}
        />
      )}
    </div>
  );
}