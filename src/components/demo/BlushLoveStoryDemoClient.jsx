'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { BlushLoveStory } from '@/components/templates/BlushLoveStory';

function makeIllustratedPortrait({ bg, accent, hair, skin, shirt, label, sub, aspect = '4:3' }) {
  const isTall = aspect === '3:4';
  const w = isTall ? 420 : 560;
  const h = isTall ? 560 : 420;
  const cx = w / 2;
  const headY = isTall ? 210 : 165;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">
    <rect width="${w}" height="${h}" fill="${bg}"/>
    <circle cx="${cx}" cy="${headY + 10}" r="${isTall ? 130 : 110}" fill="${accent}" fill-opacity="0.16"/>
    <ellipse cx="${cx}" cy="${headY + (isTall ? 155 : 132)}" rx="${isTall ? 92 : 84}" ry="68" fill="${shirt}"/>
    <circle cx="${cx}" cy="${headY - 8}" r="60" fill="${hair}"/>
    <circle cx="${cx}" cy="${headY}" r="48" fill="${skin}"/>
    <circle cx="${cx - 16}" cy="${headY - 4}" r="4" fill="#3b2428"/>
    <circle cx="${cx + 16}" cy="${headY - 4}" r="4" fill="#3b2428"/>
    <circle cx="${cx - 24}" cy="${headY + 8}" r="7" fill="#e898a8" fill-opacity="0.45"/>
    <circle cx="${cx + 24}" cy="${headY + 8}" r="7" fill="#e898a8" fill-opacity="0.45"/>
    <path d="M${cx - 14} ${headY + 16} Q ${cx} ${headY + 28} ${cx + 14} ${headY + 16}" stroke="#b8324f" stroke-width="3" fill="none" stroke-linecap="round"/>
    <text x="${cx}" y="${h - 46}" text-anchor="middle" fill="#3b2428" font-family="Georgia, serif" font-size="22" font-weight="600">${label}</text>
    <text x="${cx}" y="${h - 20}" text-anchor="middle" fill="#7a585e" font-family="Arial, sans-serif" font-size="13">${sub}</text>
  </svg>`;

  return {
    previewUrl: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
    width: w,
    height: h,
  };
}

const SAMPLE_PHOTOS = [
  {
    id: 'b1',
    ...makeIllustratedPortrait({
      bg: '#f8e6e2',
      accent: '#d96b85',
      hair: '#3f2826',
      skin: '#f4cfb9',
      shirt: '#b8324f',
      label: 'First café morning',
      sub: 'Portrait (3:4)',
      aspect: '3:4',
    }),
    caption: 'You laughed so hard you nearly spilled your chai.',
    milestoneDate: 'May 2023',
  },
  {
    id: 'b2',
    ...makeIllustratedPortrait({
      bg: '#f4e3ea',
      accent: '#b8324f',
      hair: '#2b1f1e',
      skin: '#eabfa7',
      shirt: '#5d7c6a',
      label: 'Beach sunset walk',
      sub: 'Landscape (4:3)',
      aspect: '4:3',
    }),
    caption: 'Sandy shoes, golden sky, and nowhere else to be.',
    milestoneDate: 'Oct 2023',
  },
  {
    id: 'b3',
    ...makeIllustratedPortrait({
      bg: '#f9ece2',
      accent: '#e08ba0',
      hair: '#4a2d24',
      skin: '#f2ccb4',
      shirt: '#c96f84',
      label: 'Rainy bus stop',
      sub: 'Portrait (3:4)',
      aspect: '3:4',
    }),
    caption: 'One tiny umbrella for two very soggy humans.',
    milestoneDate: 'Jul 2024',
  },
  {
    id: 'b4',
    ...makeIllustratedPortrait({
      bg: '#f6e1e6',
      accent: '#b8324f',
      hair: '#35221f',
      skin: '#ecc1a8',
      shirt: '#8f4758',
      label: 'Late night noodles',
      sub: 'Landscape (4:3)',
      aspect: '4:3',
    }),
    caption: 'Still our undefeated midnight tradition.',
    milestoneDate: 'Nov 2024',
  },
  {
    id: 'b5',
    ...makeIllustratedPortrait({
      bg: '#faf0e8',
      accent: '#d96b85',
      hair: '#3b2621',
      skin: '#f0c8af',
      shirt: '#6f8574',
      label: 'Morning hike',
      sub: 'Landscape (4:3)',
      aspect: '4:3',
    }),
    caption: 'Worth every sleepy minute before sunrise.',
    milestoneDate: 'Feb 2025',
  },
  {
    id: 'b6',
    ...makeIllustratedPortrait({
      bg: '#f5dfe6',
      accent: '#b8324f',
      hair: '#2d1f1d',
      skin: '#f4cfb9',
      shirt: '#b8324f',
      label: 'Festival lights',
      sub: 'Portrait (3:4)',
      aspect: '3:4',
    }),
    caption: 'Everyone else watched the sky — I watched you smile.',
    milestoneDate: 'Oct 2025',
  },
  {
    id: 'b7',
    ...makeIllustratedPortrait({
      bg: '#f7e9e4',
      accent: '#c95c78',
      hair: '#442b23',
      skin: '#e9bda4',
      shirt: '#7a585e',
      label: 'Bookshop Sunday',
      sub: 'Landscape (4:3)',
      aspect: '4:3',
    }),
    caption: 'We came for one book and left with six.',
    milestoneDate: 'Jan 2026',
  },
  {
    id: 'b8',
    ...makeIllustratedPortrait({
      bg: '#f8e2e8',
      accent: '#b8324f',
      hair: '#35221f',
      skin: '#f1cab2',
      shirt: '#c96f84',
      label: 'Ice cream bench',
      sub: 'Portrait (3:4)',
      aspect: '3:4',
    }),
    caption: 'Half vanilla, half strawberry, completely happy.',
    milestoneDate: 'Apr 2026',
  },
  {
    id: 'b9',
    ...makeIllustratedPortrait({
      bg: '#f4e7e1',
      accent: '#d96b85',
      hair: '#2f201e',
      skin: '#ecc1a8',
      shirt: '#5d7c6a',
      label: 'Monsoon balcony',
      sub: 'Landscape (4:3)',
      aspect: '4:3',
    }),
    caption: 'Cardamom tea and rain tapping the window.',
    milestoneDate: 'Aug 2026',
  },
  {
    id: 'b10',
    ...makeIllustratedPortrait({
      bg: '#f8e6ec',
      accent: '#b8324f',
      hair: '#3b2621',
      skin: '#f4cfb9',
      shirt: '#b8324f',
      label: 'Right here, today',
      sub: 'Portrait (3:4)',
      aspect: '3:4',
    }),
    caption: 'My favorite chapter is always the one we are in.',
    milestoneDate: 'Today',
  },
];

const SAMPLE_REASONS = [
  'You remember the tiny details I forget I even mentioned.',
  'Your laugh makes even the longest Mondays feel light.',
  'You always save me the last bite without making a big deal of it.',
  'You make ordinary errands feel like mini adventures.',
  'The way you calm down a room just by walking into it.',
  'You cheer for me louder than anyone else.',
];

export function BlushLoveStoryDemoClient() {
  const [occasion, setOccasion] = useState('birthday');
  const [recipientType, setRecipientType] = useState('partner');

  const data = {
    occasion,
    recipientType,
    recipientName: 'Maya',
    senderName: 'Rohan',
    headline: 'A tiny scrapbook of us',
    message:
      'I put this together slowly, thinking about all the little moments that quietly became my favorite ones.\n\nThank you for your warmth, your stubborn kindness, and the way you make home feel like a person instead of a place.\n\nHere is to another year of crooked Polaroids, shared earphones, and coming back to each other at the end of every day.',
    finalRevealText:
      'Check the red ribbon envelope by the window tonight — I saved one real photo and a surprise dinner note inside.',
  };

  return (
    <div className="min-h-dvh">
      <div className="sticky top-0 z-50 flex flex-wrap items-center justify-between gap-2 border-b border-[#e7cbd0] bg-[#fdf6ef]/95 px-4 py-2 text-xs text-[#3b2428] backdrop-blur-sm">
        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            className="inline-flex items-center gap-1 font-medium text-[#7a585e] hover:text-[#3b2428]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Home
          </Link>
          <span className="rounded-full bg-[#f8dde3] px-2.5 py-0.5 text-[11px] font-medium text-[#b8324f]">
            Demo preview (10 photos)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Preview options">
          {['birthday', 'anniversary'].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setOccasion(key)}
              className={`rounded-full px-3 py-1 text-[11px] font-medium capitalize transition-colors ${
                occasion === key
                  ? 'bg-[#b8324f] text-[#fffaf5]'
                  : 'border border-[#e7cbd0] bg-[#fffaf5] text-[#7a585e]'
              }`}
            >
              {key}
            </button>
          ))}
          <span className="mx-1 text-[#d9a4b1]" aria-hidden="true">|</span>
          {['partner', 'friend', 'family'].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setRecipientType(key)}
              className={`rounded-full px-3 py-1 text-[11px] font-medium capitalize transition-colors ${
                recipientType === key
                  ? 'bg-[#7a585e] text-[#fffaf5]'
                  : 'border border-[#e7cbd0] bg-[#fffaf5] text-[#7a585e]'
              }`}
            >
              {key}
            </button>
          ))}
        </div>
      </div>

      <BlushLoveStory
        key={`${occasion}-${recipientType}`}
        data={data}
        photos={SAMPLE_PHOTOS}
        reasons={SAMPLE_REASONS}
      />
    </div>
  );
}
