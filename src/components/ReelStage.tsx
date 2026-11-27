import React from 'react';
import { MicroReel } from '../types';
import { getReelCreator } from '../utils/reelMeta';

interface ReelStageProps {
  reel: MicroReel;
  autoPlayProgress: number;
}

/** Text sizes step down as passages get longer, so short verses feel monumental and long ones still fit. */
const arabicSize = (n: number) =>
  n <= 60
    ? 'text-[32px] sm:text-[36px] max-[359px]:text-[26px]'
    : n <= 120
      ? 'text-[25px] sm:text-[29px] max-[359px]:text-[21px] [@media(max-height:700px)]:text-[22px]'
      : n <= 180
        ? 'text-[22px] sm:text-[25px] max-[359px]:text-[19px] [@media(max-height:700px)]:text-[19px]'
        : 'text-[20px] sm:text-[22px] max-[359px]:text-[17px] [@media(max-height:700px)]:text-[17px]';
const translationSize = (n: number) =>
  n <= 110
    ? 'text-[19px] sm:text-[21px] max-[359px]:text-[17px]'
    : n <= 190
      ? 'text-[17px] sm:text-[19px] max-[359px]:text-[15.5px] [@media(max-height:700px)]:text-[16px]'
      : 'text-[16px] sm:text-[17px] max-[359px]:text-[15px] [@media(max-height:700px)]:text-[15px]';

/** Which of the three reflection lines is showing, following the reel's progress line. */
const phaseIndex = (progress: number) => (progress < 34 ? 0 : progress < 67 ? 1 : 2);

const Star8: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
    <path
      fill="currentColor"
      d="M12 1.5 14.6 5.4 19.4 4.6 18.6 9.4 22.5 12 18.6 14.6 19.4 19.4 14.6 18.6 12 22.5 9.4 18.6 4.6 19.4 5.4 14.6 1.5 12 5.4 9.4 4.6 4.6 9.4 5.4Z"
    />
  </svg>
);

const ReflectionLine: React.FC<{ reel: MicroReel; progress: number }> = ({ reel, progress }) => {
  const phases = reel.quotePhases;
  if (!phases || phases.length < 3) return null;
  const i = phaseIndex(progress);
  const phase = phases[i];
  return (
    <div className="w-full max-w-[30rem] flex flex-col items-center gap-2 [@media(max-height:700px)]:hidden max-[359px]:hidden">
      <div className="flex items-center gap-1.5" aria-hidden="true">
        {[0, 1, 2].map((d) => (
          <span key={d} className={`h-1 rounded-full transition-all duration-300 ${d === i ? 'w-5 bg-gold' : 'w-1.5 bg-white/25'}`} />
        ))}
      </div>
      <p key={`${reel.id}-${i}`} className="text-[14px] leading-snug text-white/80 animate-rise-in">
        <span className="font-semibold text-gold">{phase.stepLabel}</span>
        <span className="text-white/40"> · </span>
        {phase.text}
      </p>
    </div>
  );
};

/** Quran verse or Hadith: the text itself is the hero, like a page of a mushaf at night. */
const ScriptureStage: React.FC<{ reel: MicroReel; progress: number }> = ({ reel, progress }) => {
  const isQuran = reel.category === 'quran';
  const reference = isQuran
    ? (reel.quranReference || reel.subtitle).replace(/^Surah\s+/i, '')
    : (reel.hadithReference || reel.source.tag).replace(/\s*\(.*\)$/, '');
  const arabic = reel.arabicText || '';

  return (
    <div
      key={reel.id}
      className="w-full max-w-[34rem] mx-auto flex flex-col items-center text-center gap-4 max-[359px]:gap-2.5 [@media(max-height:700px)]:gap-2.5 animate-rise-in"
    >
      <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-gold">
        <Star8 className="w-3.5 h-3.5" />
        {isQuran ? `Surah ${reference}` : reference}
      </p>

      <p dir="rtl" lang="ar" className={`font-arabic text-ivory leading-[1.95] [@media(max-height:700px)]:leading-[1.75] max-[359px]:leading-[1.75] ${arabicSize(arabic.length)}`}>
        {arabic}
      </p>

      <div className="verse-divider" aria-hidden="true">
        <Star8 className="w-3 h-3" />
      </div>

      <blockquote lang="en" className={`font-quote text-white/90 leading-[1.5] max-[359px]:leading-[1.42] text-balance ${translationSize(reel.coreIdea.length)}`}>
        “{reel.coreIdea}”
      </blockquote>

      <p className="text-[12px] text-white/50">
        {isQuran ? 'Translation adapted from Sahih International' : reel.narrator ? `Narrated by ${reel.narrator}` : reel.source.name}
      </p>

      <ReflectionLine reel={reel} progress={progress} />
    </div>
  );
};

/** A small book "spine" in the reel's accent colour, with the title's initials. */
const BookSpine: React.FC<{ reel: MicroReel }> = ({ reel }) => {
  const initials = reel.source.name
    .replace(/^(the|a)\s+/i, '')
    .split(/\s+/)
    .filter((w) => /^[A-Za-z0-9]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
  return (
    <span
      aria-hidden="true"
      className="w-6 h-8 rounded-[3px] flex items-center justify-center text-[9px] font-extrabold text-white shadow-md shrink-0"
      style={{ background: `linear-gradient(90deg, rgba(0,0,0,.35) 0 3px, transparent 3px), ${reel.accentColor || getReelCreator(reel).accent}` }}
    >
      {initials}
    </span>
  );
};

/** Headline and quote sizes step down with length so every book reel fits on one phone screen. */
const headlineSize = (n: number) => (n <= 32 ? 'text-[28px] sm:text-[32px]' : n <= 48 ? 'text-[24px] sm:text-[28px]' : 'text-[22px] sm:text-[26px]');
const quoteSize = (n: number) => (n <= 160 ? 'text-[20px] sm:text-[22px]' : n <= 200 ? 'text-[18.5px] sm:text-[20px]' : 'text-[17.5px] sm:text-[19px]');

/** Book lesson: left-aligned like a page, so longer quotes are easy to read. */
const BookStage: React.FC<{ reel: MicroReel }> = ({ reel }) => {
  const accent = reel.accentColor || getReelCreator(reel).accent;
  return (
    <article key={reel.id} className="w-full max-w-[32rem] mx-auto flex flex-col items-start text-left gap-4 max-[359px]:gap-3 animate-rise-in">
      <p className="flex items-center gap-2.5">
        <BookSpine reel={reel} />
        <span className="min-w-0">
          <span className="block text-[14px] font-bold text-white leading-tight">{reel.source.name}</span>
          <span className="block text-[13px] text-white/65 leading-tight">{reel.source.authorOrTopic}</span>
        </span>
      </p>

      <h2 className={`font-extrabold text-white leading-[1.12] tracking-tight text-balance ${headlineSize(reel.title.length)} max-[359px]:text-[21px]`}>
        {reel.title}
      </h2>

      <figure className="w-full flex flex-col gap-2">
        <blockquote className={`font-quote leading-[1.48] text-white/95 text-pretty ${quoteSize(reel.coreIdea.length)} max-[359px]:text-[16.5px] max-[359px]:leading-[1.42]`}>
          {/* Opening mark hangs into the margin so the text block stays aligned */}
          <span aria-hidden="true" className="font-semibold -ml-[0.42em] mr-[0.04em]" style={{ color: accent }}>
            “
          </span>
          {reel.coreIdea}
          <span aria-hidden="true" style={{ color: accent }}>”</span>
        </blockquote>
        <figcaption className="text-[13px] text-white/60">— {reel.quoteAuthor || reel.source.authorOrTopic}</figcaption>
      </figure>

      {reel.mentalModel && (
        <p className="hidden [@media(min-height:740px)]:block text-[14px] leading-snug text-white/80">
          <span className="font-semibold text-gold">Key idea · </span>
          {reel.mentalModel.name}
        </p>
      )}
    </article>
  );
};

export const ReelStage: React.FC<ReelStageProps> = ({ reel, autoPlayProgress }) =>
  reel.arabicText ? <ScriptureStage reel={reel} progress={autoPlayProgress} /> : <BookStage reel={reel} />;
