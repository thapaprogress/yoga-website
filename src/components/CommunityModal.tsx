import React, { useState, useEffect } from 'react';
import { X, Sparkles, CheckCircle2, Heart, Shield, Mail, User, Send } from 'lucide-react';

interface CommunityModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CommunityModal: React.FC<CommunityModalProps> = ({ isOpen, onClose }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [focusArea, setFocusArea] = useState<string>('Inner Calm & Anxiety Relief');
  const [experience, setExperience] = useState<string>('Curious Beginner');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
      setIsSubmitted(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setIsSubmitted(true);
    }, 600);
  };

  const focusOptions = [
    'Inner Calm & Anxiety Relief',
    'Deep Restorative Sleep',
    'Daily Focus & Clarity',
    'Spiritual Awakening & Vipassana',
  ];

  const experienceLevels = ['Curious Beginner', 'Occasional Meditator', 'Daily Practitioner', 'Teacher / Guide'];

  return (
    <div
      id="community-signup-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        id="community-signup-modal-container"
        className="relative w-full max-w-lg bg-[#FAF8F5] text-[#202920] rounded-3xl shadow-2xl border border-stone-200/90 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative px-6 sm:px-8 pt-8 pb-4 text-center border-b border-[#2C392D]/10 bg-gradient-to-b from-[#2C392D]/5 to-transparent">
          <button
            id="close-community-modal-btn"
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full text-stone-400 hover:text-stone-800 hover:bg-stone-100 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#2C392D]/10 text-[#2C392D] mb-3">
            <Heart className="w-6 h-6 fill-[#2C392D]/20 text-[#2C392D]" />
          </div>

          <h2 className="font-serif text-2xl sm:text-3xl text-[#202920] font-normal">
            Join the Harmony Sanctuary
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 font-sans mt-1.5 max-w-sm mx-auto">
            Receive weekly guided audio reflections, live full-moon meditation invitations, and early retreat openings.
          </p>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8">
          {isSubmitted ? (
            <div className="text-center py-6 space-y-4 animate-scaleUp">
              <div className="w-14 h-14 bg-[#2C392D]/10 rounded-full flex items-center justify-center mx-auto text-[#2C392D]">
                <CheckCircle2 className="w-8 h-8 text-[#2C392D]" />
              </div>

              <h3 className="font-serif text-2xl text-[#202920]">
                Welcome to Our Circle, {name || 'Seeker'}
              </h3>

              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed max-w-sm mx-auto">
                We have dispatched your complimentary <strong>7-Day Serenity Audio Pack</strong> and sacred morning mantras to <span className="font-medium text-[#202920]">{email}</span>.
              </p>

              <div className="p-4 rounded-2xl bg-stone-100 border border-stone-200 text-left text-xs space-y-1">
                <div className="font-semibold text-[#2C392D] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Next Steps:
                </div>
                <p className="text-stone-600">
                  1. Check your email to confirm your mindful subscription.
                </p>
                <p className="text-stone-600">
                  2. Bookmark Sundays 8:00 AM PST for our live silent meditation circle.
                </p>
              </div>

              <button
                onClick={onClose}
                className="w-full py-3 rounded-full bg-[#2C392D] hover:bg-[#1E281F] text-white text-sm font-medium transition-colors"
              >
                Close & Return to Sanctuary
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                  Your Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Maya Lin"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 focus:border-[#2C392D] focus:ring-1 focus:ring-[#2C392D] outline-none text-sm bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    placeholder="maya@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 focus:border-[#2C392D] focus:ring-1 focus:ring-[#2C392D] outline-none text-sm bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                  Primary Mindfulness Goal
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {focusOptions.map((opt) => (
                    <button
                      type="button"
                      key={opt}
                      onClick={() => setFocusArea(opt)}
                      className={`px-3 py-2 rounded-xl text-xs text-left transition-all border ${
                        focusArea === opt
                          ? 'bg-[#2C392D] text-white border-[#2C392D] shadow-xs'
                          : 'bg-white text-stone-700 border-stone-200 hover:border-stone-300'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                  Meditation Experience
                </label>
                <div className="flex flex-wrap gap-2">
                  {experienceLevels.map((lvl) => (
                    <button
                      type="button"
                      key={lvl}
                      onClick={() => setExperience(lvl)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                        experience === lvl
                          ? 'bg-[#39493A] text-white'
                          : 'bg-stone-200/70 text-stone-700 hover:bg-stone-200'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-full bg-[#2C392D] hover:bg-[#1E281F] text-white font-medium text-sm tracking-wide shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 transform hover:-translate-y-0.5 disabled:opacity-75"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Join Our Circle & Receive Starter Kit</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-stone-500 pt-1">
                <Shield className="w-3.5 h-3.5 text-[#39493A]" />
                <span>Zero spam. Unsubscribe with 1-click anytime.</span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
