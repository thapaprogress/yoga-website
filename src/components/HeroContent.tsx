import React from 'react';
import { ArrowRight, Play, Sparkles, Mountain, Award, Calendar, Terminal } from 'lucide-react';
import { ModalType } from '../types';

interface HeroContentProps {
  onOpenModal: (modal: ModalType) => void;
}

export const HeroContent: React.FC<HeroContentProps> = ({ onOpenModal }) => {
  return (
    <div 
      id="hero-content-section"
      className="relative z-20 flex flex-col items-center justify-center min-h-[100dvh] w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-24 sm:pt-28 pb-16 pointer-events-auto"
    >
      {/* Top subtle sanctuary badge */}
      <div 
        id="sanctuary-pill-badge"
        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/50 border border-white/60 backdrop-blur-md shadow-xs mb-6 sm:mb-8 transition-transform hover:scale-102"
      >
        <span className="w-2 h-2 rounded-full bg-[#2C392D] animate-pulse" />
        <span className="text-xs sm:text-[13px] font-medium tracking-widest uppercase text-[#202920]/90 font-sans">
          Happy Yoga Nepal • Raniban Shivapuri Sanctuary
        </span>
      </div>

      {/* Main Luxury Headline */}
      <h1 
        id="hero-main-headline"
        className="font-serif text-4xl sm:text-6xl md:text-7xl lg:text-[5.4rem] leading-[1.08] tracking-[-0.02em] text-[#202920] font-normal max-w-4xl mx-auto"
      >
        <span className="block drop-shadow-xs">
          Reconnect with Your Inner
        </span>
        <span className="font-script text-5xl sm:text-7xl md:text-8xl lg:text-[7rem] text-[#2C392D] inline-block ml-2 sm:ml-4 -mt-2 sm:-mt-4 transform hover:scale-105 transition-transform duration-500 font-normal drop-shadow-xs">
          Peace
        </span>
      </h1>

      {/* Subtitle */}
      <p 
        id="hero-subtitle"
        className="mt-5 sm:mt-7 text-base sm:text-lg md:text-xl text-[#202920]/85 font-sans font-normal max-w-2xl mx-auto leading-relaxed drop-shadow-xs px-2"
      >
        Certified 200h & 500h Teacher Trainings, Himalayan Yoga Treks, Sacred Pharping Retreats & Tibetan 7-Metal Sound Therapy under Guru Atma Swami in Kathmandu.
      </p>

      {/* Call-to-Action Buttons */}
      <div 
        id="hero-cta-group"
        className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4 w-full max-w-md sm:max-w-none flex-wrap"
      >
        {/* Primary CTA: Explore Packages */}
        <button
          id="hero-explore-packages-btn"
          onClick={() => onOpenModal('packages')}
          className="group w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-full bg-[#2C392D] hover:bg-[#1E281F] text-white text-[15px] font-medium tracking-wide shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5"
        >
          <span>Explore Nepal Packages</span>
          <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
        </button>

        {/* Secondary CTA: Reserve Spot */}
        <button
          id="hero-book-now-btn"
          onClick={() => onOpenModal('booking')}
          className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full bg-[#39493A]/85 hover:bg-[#2C392D] text-white text-[15px] font-medium tracking-wide shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-0.5"
        >
          <Calendar className="w-4 h-4" />
          <span>Book Sanctuary</span>
        </button>

        {/* Tertiary CTA: API Console */}
        <button
          id="hero-api-console-btn"
          onClick={() => onOpenModal('api-console')}
          className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-white/50 hover:bg-white/80 text-[#202920] border border-white/60 backdrop-blur-md text-[15px] font-mono text-xs font-semibold shadow-xs hover:shadow-md transition-all duration-300 transform hover:-translate-y-0.5"
        >
          <Terminal className="w-4 h-4 text-emerald-700" />
          <span>REST API Console</span>
        </button>
      </div>

      {/* Bottom Floating Stats & Social Proof Pill */}
      <div 
        id="hero-trust-bar"
        className="mt-12 sm:mt-16 w-full max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 text-left"
      >
        <div 
          onClick={() => onOpenModal('ttc')}
          className="p-3.5 sm:p-4 rounded-2xl bg-white/40 backdrop-blur-md border border-white/50 shadow-xs hover:bg-white/60 transition-all cursor-pointer"
        >
          <div className="flex items-center gap-1.5 text-xs text-[#2C392D] font-medium uppercase tracking-wider">
            <Award className="w-3.5 h-3.5" />
            <span>Yoga Alliance</span>
          </div>
          <div className="text-lg sm:text-xl font-serif font-semibold text-[#202920] mt-0.5">
            RYT 200 & 500
          </div>
          <div className="text-[11px] sm:text-xs text-[#202920]/75">
            Accredited Certification
          </div>
        </div>

        <div 
          onClick={() => onOpenModal('treks')}
          className="p-3.5 sm:p-4 rounded-2xl bg-white/40 backdrop-blur-md border border-white/50 shadow-xs hover:bg-white/60 transition-all cursor-pointer"
        >
          <div className="flex items-center gap-1.5 text-xs text-[#2C392D] font-medium uppercase tracking-wider">
            <Mountain className="w-3.5 h-3.5" />
            <span>Yoga Treks</span>
          </div>
          <div className="text-lg sm:text-xl font-serif font-semibold text-[#202920] mt-0.5">
            Poonhill & Mardi
          </div>
          <div className="text-[11px] sm:text-xs text-[#202920]/75">
            Annapurna Massif Trails
          </div>
        </div>

        <div 
          onClick={() => onOpenModal('sound-healing')}
          className="p-3.5 sm:p-4 rounded-2xl bg-white/40 backdrop-blur-md border border-white/50 shadow-xs hover:bg-white/60 transition-all cursor-pointer"
        >
          <div className="flex items-center gap-1.5 text-xs text-[#2C392D] font-medium uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Sound Healing</span>
          </div>
          <div className="text-lg sm:text-xl font-serif font-semibold text-[#202920] mt-0.5">
            7-Metal Bowls
          </div>
          <div className="text-[11px] sm:text-xs text-[#202920]/75">
            Himalayan Nada Therapy
          </div>
        </div>

        <div 
          onClick={() => onOpenModal('schedule')}
          className="p-3.5 sm:p-4 rounded-2xl bg-white/40 backdrop-blur-md border border-white/50 shadow-xs hover:bg-white/60 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-[#2C392D] font-medium uppercase tracking-wider">
            <span>Raniban Shala</span>
            <span className="text-[#202920] font-bold">★ 4.99</span>
          </div>
          <div className="text-lg sm:text-xl font-serif font-semibold text-[#202920] mt-0.5">
            Daily Sadhana
          </div>
          <div className="text-[11px] sm:text-xs text-[#202920]/75">
            Shivapuri National Park
          </div>
        </div>
      </div>
    </div>
  );
};
