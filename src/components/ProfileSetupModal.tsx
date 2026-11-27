import React, { useEffect, useState } from 'react';
import { Smartphone, X } from 'lucide-react';
import { UserProfile } from '../types';

interface ProfileSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile | null;
  onSave: (profile: UserProfile) => void;
  onRemove: () => void;
}

/**
 * Profile on this device. There is no account system yet, so the copy says plainly
 * that progress stays in this browser; real sign-in can replace this later.
 */
export const ProfileSetupModal: React.FC<ProfileSetupModalProps> = ({ isOpen, onClose, userProfile, onSave, onRemove }) => {
  const [name, setName] = useState('');
  const [confirmRemove, setConfirmRemove] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setName(userProfile?.name || '');
      setConfirmRemove(false);
    }
  }, [isOpen, userProfile]);

  if (!isOpen) return null;

  const trimmed = name.trim();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmed) return;
    onSave({
      id: userProfile?.id || `local-${Math.random().toString(36).slice(2, 10)}`,
      name: trimmed.slice(0, 40),
      email: '',
      provider: 'guest',
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-setup-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-sm bg-neutral-950 border border-white/10 rounded-t-3xl sm:rounded-3xl p-5 pb-[max(20px,env(safe-area-inset-bottom))] shadow-2xl animate-rise-in"
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2 id="profile-setup-title" className="text-lg font-extrabold text-white">
              {userProfile ? 'Your profile' : 'Set up your profile'}
            </h2>
            <p className="text-[13px] text-white/60 mt-0.5">Shown on your profile page. You can change it any time.</p>
          </div>
          <button aria-label="Close" type="button" onClick={onClose} className="p-1.5 -mr-1.5 rounded-full text-white/70 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <label htmlFor="profile-name" className="block text-[13px] font-semibold text-white/80">
            Your name
          </label>
          <input
            id="profile-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            autoComplete="given-name"
            autoFocus
            placeholder="e.g. Hasan"
            className="w-full h-11 px-3.5 rounded-xl bg-white/10 text-white placeholder:text-white/40 outline-none focus:bg-white/15 focus:ring-2 focus:ring-gold/70"
          />

          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-white/5 text-[13px] text-white/70">
            <Smartphone className="w-4 h-4 mt-0.5 shrink-0 text-gold" />
            <p>Your likes, saves, streak and quiz results are stored on this device only. Clearing your browser data removes them.</p>
          </div>

          <button
            type="submit"
            disabled={!trimmed}
            className="w-full h-11 rounded-xl bg-white text-neutral-950 text-sm font-bold disabled:opacity-40 hover:bg-neutral-200 transition-colors"
          >
            {userProfile ? 'Save' : 'Create profile'}
          </button>
        </form>

        {userProfile && (
          <div className="mt-3 pt-3 border-t border-white/10">
            {confirmRemove ? (
              <div className="flex items-center justify-between gap-3">
                <p className="text-[13px] text-white/70">Remove your name from this device? Your saved reels stay.</p>
                <button
                  type="button"
                  onClick={() => {
                    onRemove();
                    onClose();
                  }}
                  className="shrink-0 h-9 px-3 rounded-lg bg-rose-500/20 text-rose-300 text-[13px] font-semibold hover:bg-rose-500/30"
                >
                  Remove
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => setConfirmRemove(true)} className="text-[13px] text-white/60 hover:text-white">
                Remove profile from this device
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
