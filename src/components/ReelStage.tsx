import React, { lazy, Suspense } from 'react';
import { MicroReel } from '../types';
import { AVAILABLE_ANIMATION_TYPES } from './conceptTypes';

// The animated diagrams are the largest component; load them when a book reel first needs one.
const ConceptVisualizer = lazy(() => import('./ConceptVisualizer').then((m) => ({ default: m.ConceptVisualizer })));
import { getReelCreator } from '../utils/reelMeta';

interface ReelStageProps {
  reel: MicroReel;
  autoPlayProgress: number;
  isAutoPlay: boolean;
  viewMode: 'visual' | 'quote';
  onChangeViewMode: (mode: 'visual' | 'quote') => void;
}

/** Text sizes step down as passages get longer, so short verses feel monumental and long ones still fit. */
const arabicSize = (n: number) =>
  n <= 60 ? 'text-[32px] sm:text-[36px]' : n <= 120 ? 'text-[25px] sm:text-[29px]' : n <= 180 ? 'text-[22px] sm:text-[25px]' : 'text-[20px] sm:text-[22px]';
const translationSize = (n: number) =>
  n <= 110 ? 'text-[19px] sm:text-[21px]' : n <= 190 ? 'text-[17px] sm:text-[19px]' : 'text-[16px] sm:text-[17px]';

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
    <div className="w-full max-w-[30rem] flex flex-col items-center gap-2">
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
    <div key={reel.id} className="w-full max-w-[34rem] mx-auto flex flex-col items-center text-center gap-4 animate-rise-in">
      <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-gold">
        <Star8 className="w-3.5 h-3.5" />
        {isQuran ? `Surah ${reference}` : reference}
      </p>

      <p dir="rtl" lang="ar" className={`font-arabic text-ivory leading-[1.95] ${arabicSize(arabic.length)}`}>
        {arabic}
      </p>

      <div className="verse-divider" aria-hidden="true">
        <Star8 className="w-3 h-3" />
      </div>

      <blockquote lang="en" className={`font-quote text-white/90 leading-[1.5] text-balance ${translationSize(reel.coreIdea.length)}`}>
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

/** Book lesson: a headline, then the diagram or a large editorial quote. */
const BookStage: React.FC<ReelStageProps> = ({ reel, autoPlayProgress, isAutoPlay, viewMode, onChangeViewMode }) => {
  const hasDiagram = Boolean(
    reel.visualConceptType && reel.visualConceptType !== 'none' && AVAILABLE_ANIMATION_TYPES.includes(reel.visualConceptType)
  );
  const showDiagram = hasDiagram && viewMode === 'visual';

  return (
    <div key={reel.id} className="w-full max-w-[34rem] mx-auto flex flex-col items-center text-center gap-4 animate-rise-in">
      <p className="flex items-center gap-2.5 text-left">
        <BookSpine reel={reel} />
        <span className="min-w-0">
          <span className="block text-[13px] font-bold text-white leading-tight truncate">{reel.source.name}</span>
          <span className="block text-[12px] text-white/60 leading-tight truncate">{reel.source.authorOrTopic}</span>
        </span>
      </p>

      <h2 className="text-[26px] sm:text-[30px] font-extrabold text-white leading-[1.15] tracking-tight text-balance drop-shadow">
        {reel.title}
      </h2>

      {showDiagram ? (
        <div className="w-full">
          <Suspense fallback={<div className="w-full h-[260px] sm:h-[290px] rounded-2xl bg-white/5 animate-pulse" />}>
          <ConceptVisualizer
            type={reel.visualConceptType}
            title={reel.conceptAnimationLabel || reel.title}
            category={reel.category}
            accentColor={reel.accentColor}
            quote={reel.coreIdea}
            quoteAuthor={reel.quoteAuthor || reel.source.authorOrTopic}
            quotePhases={reel.quotePhases}
            isAutoPlay={isAutoPlay}
            autoPlayProgress={autoPlayProgress}
          />
          </Suspense>
        </div>
      ) : (
        <figure className="w-full flex flex-col items-center gap-3">
          <span aria-hidden="true" className="font-quote text-[64px] leading-[0.6] h-7" style={{ color: reel.accentColor || '#e6c27a' }}>
            “
          </span>
          <blockquote className="font-quote text-[20px] sm:text-[22px] leading-[1.45] text-white/95 text-balance">{reel.coreIdea}</blockquote>
          <figcaption className="text-[13px] text-white/60">— {reel.quoteAuthor || reel.source.authorOrTopic}</figcaption>
          {reel.mentalModel && (
            <p className="mt-1 text-[13px] text-white/75">
              <span className="font-semibold text-gold">{reel.mentalModel.name}</span>
              {reel.mentalModel.formulaOrRule && <span className="text-white/60"> · {reel.mentalModel.formulaOrRule}</span>}
            </p>
          )}
        </figure>
      )}

      {hasDiagram && (
        <div role="tablist" aria-label="Show as" className="flex items-center gap-1 p-0.5 rounded-full bg-black/35 backdrop-blur-sm">
          {(['visual', 'quote'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              role="tab"
              aria-selected={viewMode === mode}
              onClick={(e) => {
                e.stopPropagation();
                onChangeViewMode(mode);
              }}
              className={`h-7 px-3.5 rounded-full text-[12px] font-semibold transition-colors ${
                viewMode === mode ? 'bg-white text-neutral-950' : 'text-white/70 hover:text-white'
              }`}
            >
              {mode === 'visual' ? 'Diagram' : 'Quote'}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const ReelStage: React.FC<ReelStageProps> = (props) =>
  props.reel.arabicText ? <ScriptureStage reel={props.reel} progress={props.autoPlayProgress} /> : <BookStage {...props} />;
