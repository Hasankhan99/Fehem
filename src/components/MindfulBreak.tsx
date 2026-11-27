import React, { useState } from 'react';
import { Bookmark, CheckCircle2, Moon, Play } from 'lucide-react';

interface MindfulBreakProps {
  /** 'break' after every few reels; 'end' when the feed runs out. */
  variant: 'break' | 'end';
  reelsViewed: number;
  minutes: number;
  savedCount: number;
  onContinue: () => void;
  onReviewSaved: () => void;
  onRestart: () => void;
}

/**
 * A pause card for people who came here to scroll less: it counts what was learned,
 * shows the time spent and makes stopping as easy as continuing.
 */
export const MindfulBreak: React.FC<MindfulBreakProps> = ({
  variant,
  reelsViewed,
  minutes,
  savedCount,
  onContinue,
  onReviewSaved,
  onRestart,
}) => {
  const [doneForNow, setDoneForNow] = useState(false);
  const timeText = minutes < 1 ? 'less than a minute' : minutes === 1 ? '1 minute' : `${minutes} minutes`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mindful-break-title"
      onClick={(e) => e.stopPropagation()}
      className="absolute inset-0 z-40 flex items-center justify-center bg-[#05070a]/95 backdrop-blur-md md:rounded-lg overflow-hidden"
    >
      <div aria-hidden="true" className="absolute inset-0 pattern-khatam opacity-[0.05] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]" />
      <div className="relative w-full max-w-sm px-6 flex flex-col items-center text-center gap-5 animate-rise-in">
        {doneForNow ? (
          <>
            <Moon className="w-10 h-10 text-gold" />
            <h2 id="mindful-break-title" className="text-2xl font-extrabold text-white text-balance">
              Good place to stop
            </h2>
            <p dir="rtl" lang="ar" className="font-arabic text-[24px] text-ivory leading-[1.9]">
              أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ
            </p>
            <p className="font-quote text-[18px] text-white/85 leading-snug">
              “Unquestionably, by the remembrance of Allah hearts are assured.”
              <span className="block mt-1 font-sans text-[12px] text-white/50">Surah Ar-Ra’d 13:28</span>
            </p>
            <p className="text-[14px] text-white/65">Put the phone down, take a breath, and try one thing you learned today.</p>
            <button type="button" onClick={onContinue} className="text-[13px] text-white/50 hover:text-white/80 underline underline-offset-4">
              Back to the feed
            </button>
          </>
        ) : (
          <>
            <div className="w-16 h-16 rounded-full border border-gold/50 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-gold" />
            </div>
            <div className="space-y-1.5">
              <h2 id="mindful-break-title" className="text-2xl font-extrabold text-white text-balance">
                {variant === 'end' ? 'You’re all caught up' : `You’ve learned ${reelsViewed} things`}
              </h2>
              <p className="text-[15px] text-white/70">
                {variant === 'end'
                  ? `That’s every reel in this feed. You spent ${timeText} learning.`
                  : `You’ve been here ${timeText}. A short pause helps it stick.`}
              </p>
            </div>

            <dl className="w-full grid grid-cols-3 gap-2 text-center">
              {[
                { label: 'Reels', value: reelsViewed },
                { label: 'Minutes', value: Math.max(minutes, 0) },
                { label: 'Saved', value: savedCount },
              ].map((s) => (
                <div key={s.label} className="py-3 rounded-xl bg-white/5">
                  <dt className="text-[11px] uppercase tracking-wider text-white/50">{s.label}</dt>
                  <dd className="text-xl font-extrabold text-white tabular-nums">{s.value}</dd>
                </div>
              ))}
            </dl>

            <div className="w-full flex flex-col gap-2">
              <button
                id="btn-break-stop"
                type="button"
                onClick={() => setDoneForNow(true)}
                className="h-11 rounded-xl bg-white text-neutral-950 text-sm font-bold hover:bg-neutral-200 flex items-center justify-center gap-2"
              >
                <Moon className="w-4 h-4" />
                I’m done for now
              </button>
              {savedCount > 0 && (
                <button
                  type="button"
                  onClick={onReviewSaved}
                  className="h-11 rounded-xl bg-white/10 text-white text-sm font-semibold hover:bg-white/15 flex items-center justify-center gap-2"
                >
                  <Bookmark className="w-4 h-4" />
                  Review what I saved
                </button>
              )}
              <button
                id="btn-break-continue"
                type="button"
                onClick={variant === 'end' ? onRestart : onContinue}
                className="h-11 rounded-xl text-white/70 text-sm font-semibold hover:text-white flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4" />
                {variant === 'end' ? 'Start again from the top' : 'Keep learning'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
