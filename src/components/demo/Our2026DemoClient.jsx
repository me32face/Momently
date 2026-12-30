'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { RECIPIENT_RELATIONS, RECIPIENT_TYPES } from '@/lib/constants';
import { buildDemoMemoriesByMode } from '@/components/templates/journal/journalThemes';
import { Our2026Journal } from '@/components/templates/journal/Our2026Journal';

/**
 * Interactive standalone demo for "Our 2026" Memory Journal.
 * Switches live between Partner (red leather), Friend (stickered kraft),
 * and Family (cloth-bound + relations), plus a compact photo-count tester (0, 1, sample, 30).
 */
export function Our2026DemoClient() {
  const [recipientType, setRecipientType] = useState('partner');
  const [recipientRelation, setRecipientRelation] = useState('');
  const [photoMode, setPhotoMode] = useState('sample'); // 'sample' | '0' | '1' | '30'

  const memories = buildDemoMemoriesByMode(photoMode);

  return (
    <div className="min-h-dvh">
      {/* Compact sticky demo switcher bar */}
      <div className="sticky top-0 z-50 border-b border-[#d5c3ad]/40 bg-[#2b1f16]/95 px-3 py-2 text-[#fdf6ea] backdrop-blur-sm">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2">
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
                      ? 'bg-[#f4e4c7] text-[#2b1f16]'
                      : 'border border-white/25 text-white/85 hover:bg-white/10'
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
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        active
                          ? 'bg-[#e6cfa3] text-[#2b1f16]'
                          : 'border border-white/20 text-white/75 hover:bg-white/10'
                      }`}
                    >
                      {rel.label}
                    </button>
                  );
                })
              : null}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-white/60">Photos:</span>
            {['sample', '0', '1', '30'].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setPhotoMode(m)}
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  photoMode === m
                    ? 'bg-white text-[#2b1f16]'
                    : 'border border-white/20 text-white/75 hover:bg-white/10'
                }`}
              >
                {m === 'sample' ? 'All moods' : m}
              </button>
            ))}

            <Link
              href="/designs"
              className="ml-1 hidden items-center gap-1 rounded-full border border-white/25 px-3 py-1 text-[11px] text-white/90 hover:bg-white/10 sm:inline-flex"
            >
              Designs
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      <Our2026Journal
        key={`${recipientType}-${recipientRelation}-${photoMode}`}
        recipientType={recipientType}
        recipientRelation={recipientRelation}
        memories={memories}
      />
    </div>
  );
}