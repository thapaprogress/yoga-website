import React, { useState, useEffect } from 'react';
import { Menu, X, Volume2, VolumeX, Sparkles, Compass, BookOpen, UserPlus, Phone, Terminal, ShieldCheck } from 'lucide-react';
import { ModalType } from '../types';
import { ambientAudio } from '../utils/ambientAudio';

interface NavbarProps {
  onOpenModal: (modal: ModalType) => void;
  activeModal: ModalType;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenModal }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleToggleAudio = async () => {
    try {
      const playing = await ambientAudio.toggle();
      setIsAudioPlaying(playing);
    } catch (err) {
      console.error('Failed to toggle ambient audio', err);
      setIsAudioPlaying(false);
    }
  };

  const navLinks = [
    { label: 'Home', action: () => window.scrollTo({ top: 0, behavior: 'smooth' }) },
    { label: 'Packages & Treks', action: () => onOpenModal('packages') },
    { label: 'Teacher Training (TTC)', action: () => onOpenModal('ttc') },
    { label: 'Ashram Schedule', action: () => onOpenModal('schedule') },
    { label: 'Admin Portal', action: () => onOpenModal('admin') },
    { label: 'API Engine', action: () => onOpenModal('api-console') },
    { label: 'About Raniban', action: () => onOpenModal('about') },
    { label: 'Contact', action: () => onOpenModal('contact') },
  ];

  return (
    <>
      <header
        id="main-navbar"
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-white/40 backdrop-blur-md shadow-xs py-3.5'
            : 'bg-transparent py-5 sm:py-6'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 flex items-center justify-between">
          {/* Brand Logo & Name */}
          <button
            id="brand-logo-btn"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-3 group text-left focus:outline-none"
            aria-label="Harmony Sanctuary Home"
          >
            {/* Custom Lotus SVG Icon in Circle Badge */}
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#2C392D]/10 group-hover:bg-[#2C392D]/20 border border-[#2C392D]/20 flex items-center justify-center transition-transform duration-300 group-hover:scale-105 backdrop-blur-xs">
              <svg
                viewBox="0 0 24 24"
                className="w-5 h-5 sm:w-6 sm:h-6 text-[#202920] transition-colors duration-300"
                fill="currentColor"
              >
                {/* Elegant Lotus Flower Petals */}
                <path d="M12 2C11.5 5 9.5 8 7 10C9 10.5 11 12 12 15C13 12 15 10.5 17 10C14.5 8 12.5 5 12 2Z" opacity="0.9" />
                <path d="M12 15C10.5 13 8 12 5 13C6.5 15.5 9 17 12 18C15 17 17.5 15.5 19 13C16 12 13.5 13 12 15Z" opacity="0.85" />
                <path d="M4 14C3 16 3.5 18.5 6 20C8 19 10 18.5 12 18.5C14 18.5 16 19 18 20C20.5 18.5 21 16 20 14C17.5 16 14.5 16.5 12 16.5C9.5 16.5 6.5 16 4 14Z" opacity="0.7" />
                <circle cx="12" cy="19.5" r="1" />
              </svg>
            </div>
            
            <div className="flex flex-col">
              <span className="font-serif tracking-[0.18em] text-base sm:text-lg font-medium text-[#202920] uppercase transition-colors group-hover:text-[#2C392D]">
                HAPPY YOGA NEPAL
              </span>
              <span className="text-[9px] tracking-[0.24em] uppercase text-[#39493A]/80 font-sans -mt-0.5">
                Raniban Sanctuary • Kathmandu
              </span>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-4 xl:gap-6" aria-label="Main Navigation">
            {navLinks.map((link) => (
              <button
                key={link.label}
                id={`nav-link-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={link.action}
                className={`text-[13.5px] xl:text-[14.5px] font-medium tracking-wide transition-colors relative group py-1 flex items-center gap-1.5 ${
                  link.label === 'Admin Portal'
                    ? 'text-[#2C392D] font-semibold bg-[#2C392D]/10 px-2.5 py-1 rounded-full hover:bg-[#2C392D]/20'
                    : 'text-[#202920] hover:text-[#2C392D]'
                }`}
              >
                {link.label === 'Admin Portal' && <ShieldCheck className="w-3.5 h-3.5 text-[#2C392D]" />}
                <span>{link.label}</span>
                {link.label !== 'Admin Portal' && (
                  <span className="absolute bottom-0 left-0 w-0 h-[1.5px] bg-[#2C392D] transition-all duration-300 group-hover:w-full rounded-full" />
                )}
              </button>
            ))}
          </nav>

          {/* Right Action Controls: Audio Soundscape & Join Community CTA */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Ambient Sound Toggle */}
            <button
              id="ambient-audio-toggle"
              onClick={handleToggleAudio}
              className={`p-2.5 rounded-full border transition-all duration-300 flex items-center justify-center ${
                isAudioPlaying
                  ? 'bg-[#2C392D] text-white border-[#2C392D] shadow-sm animate-pulse'
                  : 'bg-white/40 hover:bg-white/70 text-[#202920] border-white/50 backdrop-blur-xs'
              }`}
              title={isAudioPlaying ? "Mute Ambient Soundscape" : "Play Serene Lake & Singing Bowl Soundscape"}
              aria-label="Toggle serene background meditation soundscape"
            >
              {isAudioPlaying ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4 opacity-80" />
              )}
            </button>

            {/* Admin Quick Button */}
            <button
              onClick={() => onOpenModal('admin')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-stone-900/10 hover:bg-stone-900/20 text-[#202920] border border-[#2C392D]/20 text-xs font-medium transition-all"
              title="Open Admin CRUD Panel"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#2C392D]" />
              <span className="hidden xl:inline">Admin</span>
            </button>

            {/* API Console Pill Button */}
            <button
              onClick={() => onOpenModal('api-console')}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1A221C] text-emerald-400 border border-emerald-700/40 text-xs font-mono font-medium hover:bg-black transition-all shadow-xs"
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>API</span>
            </button>

            {/* Pill CTA Button in Dark Sage */}
            <button
              id="nav-join-community-btn"
              onClick={() => onOpenModal('booking')}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-full bg-[#2C392D] hover:bg-[#1E281F] text-white text-[13px] font-medium tracking-wide shadow-xs hover:shadow-md transition-all duration-300 transform hover:-translate-y-0.5"
            >
              Book Sanctuary
            </button>

            {/* Mobile Hamburger Toggle */}
            <button
              id="mobile-menu-toggle-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2.5 rounded-full bg-white/40 hover:bg-white/70 border border-white/50 text-[#202920] backdrop-blur-xs transition-colors"
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Dropdown */}
      {mobileMenuOpen && (
        <div 
          id="mobile-drawer-menu"
          className="fixed inset-0 z-50 lg:hidden bg-black/40 backdrop-blur-xs flex flex-col justify-start pt-20 px-4 transition-all duration-300"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div 
            className="w-full max-w-sm mx-auto bg-[#FAF8F5]/95 backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-white/60 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#2C392D]/10">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#2C392D]/10 flex items-center justify-center text-[#202920]">
                  <Sparkles className="w-4 h-4 text-[#2C392D]" />
                </div>
                <span className="font-serif tracking-[0.18em] text-base font-semibold text-[#202920] uppercase">
                  HAPPY YOGA NEPAL
                </span>
              </div>
              <button 
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-full text-stone-600 hover:text-stone-900"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col space-y-1.5 pt-1">
              {navLinks.map((link) => (
                <button
                  key={link.label}
                  onClick={() => {
                    link.action();
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center justify-between w-full px-3.5 py-2.5 rounded-xl text-left text-sm font-medium transition-colors ${
                    link.label === 'Admin Portal'
                      ? 'bg-[#2C392D] text-white'
                      : 'text-[#202920] hover:bg-[#2C392D]/10'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {link.label === 'Admin Portal' && <ShieldCheck className="w-4 h-4 text-emerald-300" />}
                    <span>{link.label}</span>
                  </span>
                  <span className="text-xs opacity-60">→</span>
                </button>
              ))}
            </div>

            <div className="pt-3 border-t border-[#2C392D]/10 flex flex-col gap-2.5">
              <button
                onClick={() => {
                  onOpenModal('booking');
                  setMobileMenuOpen(false);
                }}
                className="w-full py-3 rounded-full bg-[#2C392D] hover:bg-[#1E281F] text-white font-medium text-sm text-center shadow-sm"
              >
                Book Sanctuary Mat
              </button>

              <button
                onClick={handleToggleAudio}
                className="w-full py-2.5 rounded-full bg-stone-200/70 hover:bg-stone-200 text-[#202920] font-medium text-xs flex items-center justify-center gap-2"
              >
                {isAudioPlaying ? <Volume2 className="w-4 h-4 text-[#2C392D]" /> : <VolumeX className="w-4 h-4" />}
                <span>{isAudioPlaying ? "Mute Ambient Soundscape" : "Play Soothing Soundscape"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

