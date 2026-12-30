'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { RECIPIENT_RELATIONS, RECIPIENT_TYPES } from '@/lib/constants';
import { getYearRewindSuggestions } from '@/lib/designs/yearRewindCopy';
import { YearRewind } from '@/components/templates/YearRewind';
import { YEAR_REWIND_DEMO_PHOTOS } from '@/components/demo/yearRewindDemoData';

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

export function YearRewindDemoClient({ showUseLink = true }) {
  const [recipientType, setRecipientType] = useState('partner');
  const [recipientRelation, setRecipientRelation] = useState('');

  const suggested = getYearRewindSuggestions(recipientType, recipientRelation);
  const recipientName =
    recipientType === 'family'
      ? SAMPLE_NAMES.family[recipientRelation] || SAMPLE_NAMES.family['']
      : SAMPLE_NAMES[recipientType];

  return (
    <div className="min-h-full bg-[#1c1026]">
      {/* Sticky interactive look switcher */}
      <div className="sticky top-0 z-40 border-b border-white/15 bg-[#120f0d]/95 px-3 py-2.5 text-white backdrop-blur-sm">
        <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-2">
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
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#f0c874] text-[#1b140d]'
                      : 'border border-white/25 text-white/85 hover:bg-white/10'
                  }`}
                >
                  {person.label}
                </button>
              );
            })}

            {recipientType === 'family' ? (
              <div className="flex flex-wrap items-center gap-1 pl-1">
                {RECIPIENT_RELATIONS.map((rel) => {
                  const active = recipientRelation === rel.id;
                  return (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => setRecipientRelation(active ? '' : rel.id)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        active
                          ? 'bg-white text-[#1b140d]'
                          : 'border border-white/20 text-white/75 hover:bg-white/10'
                      }`}
                    >
                      {rel.label}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          {showUseLink ? (
            <Link
              href="/create?design=year-rewind"
              className="inline-flex items-center gap-1 rounded-full bg-[#e6b3bd] px-3.5 py-1.5 text-xs font-semibold text-[#1c1026] hover:opacity-90"
            >
              Use this
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : null}
        </div>
      </div>

      <YearRewind
        data={{
          recipientType,
          recipientRelation,
          recipientName,
          senderName: 'Akshay',
          headline: suggested.headline,
          message: suggested.message,
          finalRevealText: suggested.finalRevealText,
        }}
        photos={YEAR_REWIND_DEMO_PHOTOS}
        reasons={suggested.reasons}
        mode="full"
      />
    </div>
  );
}