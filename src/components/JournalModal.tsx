import React, { useState, useEffect } from 'react';
import { X, BookOpen, Clock, Tag, ArrowRight } from 'lucide-react';
import { JournalArticle } from '../types';

interface JournalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const articles: JournalArticle[] = [
  {
    id: 'journal-1',
    title: 'The Neuroscience of Morning Silence: Why 15 Minutes Rewires Your Stress Response',
    excerpt: 'How intentional sensory rest at dawn decreases baseline cortisol and enhances frontal lobe cognitive flexibility throughout the day.',
    readTime: '6 min read',
    category: 'Neuroscience & Calm',
    author: 'Dr. Elena Rostova',
    date: 'August 18, 2026',
    content: [
      'In our hyper-connected modern ecosystem, the brain rarely experiences true sensory resting state. Upon waking, high dopamine triggers from notifications immediately flood the prefrontal cortex.',
      'By establishing a dedicated 15-minute container of uninterrupted silence before checking devices, you activate the alpha-wave brain state that fosters calm alertness and emotional resilience.',
    ],
  },
  {
    id: 'journal-2',
    title: '432Hz Harmonic Tuning & The Physiology of Sound Healing',
    excerpt: 'Exploring the vibrational physics of Tibetan singing bowls and their documented resonance with human parasympathetic stabilization.',
    readTime: '5 min read',
    category: 'Sound Therapy',
    author: 'Master Tenzin Wangmo',
    date: 'August 12, 2026',
    content: [
      'Sound is not merely perceived through the auditory canal; cellular water structures absorb acoustic vibrations directly.',
      'Singing bowl harmonics create entrainment that gently pulls chaotic beta brainwaves into coherent theta tranquility.',
    ],
  },
  {
    id: 'journal-3',
    title: 'Walking Zen: The Ancient Art of Kinhin in Modern Cities',
    excerpt: 'Transforming your daily commute and urban strolls into deep moving meditation and mindful awareness.',
    readTime: '4 min read',
    category: 'Daily Practice',
    author: 'Sensei Kenji Takahashi',
    date: 'July 29, 2026',
    content: [
      'Zen monks practice Kinhin—the art of mindful walking between seated Zazen sessions. Each step is synchronized precisely with the natural rise and fall of the diaphragm.',
    ],
  },
];

export const JournalModal: React.FC<JournalModalProps> = ({ isOpen, onClose }) => {
  const [selectedArticle, setSelectedArticle] = useState<JournalArticle | null>(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
      setSelectedArticle(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      id="journal-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        id="journal-modal-container"
        className="relative w-full max-w-4xl bg-[#FAF8F5] text-[#202920] rounded-3xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 sm:px-8 py-5 border-b border-[#2C392D]/10 bg-white/70">
          <div>
            <span className="text-xs font-semibold tracking-widest uppercase text-[#39493A]">
              Sanctuary Wisdom & Insights
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#202920] font-normal mt-0.5">
              The Mindful Journal
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
          {selectedArticle ? (
            <div className="space-y-5 animate-fadeIn">
              <button
                onClick={() => setSelectedArticle(null)}
                className="text-xs font-semibold text-[#2C392D] hover:underline flex items-center gap-1 mb-2"
              >
                ← Back to all essays
              </button>

              <div className="flex items-center gap-2 text-xs text-stone-500">
                <span className="px-2.5 py-0.5 rounded-full bg-[#2C392D]/10 text-[#2C392D] font-medium">
                  {selectedArticle.category}
                </span>
                <span>•</span>
                <span>{selectedArticle.readTime}</span>
                <span>•</span>
                <span>By {selectedArticle.author}</span>
              </div>

              <h3 className="font-serif text-2xl sm:text-3xl text-[#202920]">
                {selectedArticle.title}
              </h3>

              <div className="space-y-4 text-sm sm:text-base text-stone-700 font-sans leading-relaxed pt-2 border-t border-stone-200">
                {selectedArticle.content.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {articles.map((art) => (
                <div
                  key={art.id}
                  onClick={() => setSelectedArticle(art)}
                  className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs hover:shadow-md hover:border-[#2C392D]/40 transition-all cursor-pointer flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs text-stone-400">
                      <span className="text-[#39493A] font-semibold text-[11px] uppercase tracking-wider">{art.category}</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {art.readTime}
                      </span>
                    </div>

                    <h4 className="font-serif text-lg font-medium text-[#202920] leading-snug">
                      {art.title}
                    </h4>

                    <p className="text-xs text-stone-600 font-sans line-clamp-3">
                      {art.excerpt}
                    </p>
                  </div>

                  <div className="pt-4 mt-3 border-t border-stone-100 flex items-center justify-between text-xs text-[#2C392D] font-medium">
                    <span>{art.author}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
