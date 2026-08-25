import React, { useState, useEffect } from 'react';
import { X, Heart, Shield, Mail, MapPin, Phone, Send, CheckCircle2, Award, Sparkles, Mountain, Compass, AlertCircle } from 'lucide-react';
import { apiRequest, errorMessage } from '../utils/api';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'about' | 'contact';
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose, initialTab = 'about' }) => {
  const [tab, setTab] = useState<'about' | 'contact'>(initialTab);
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverMsg, setServerMsg] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [formData, setFormData] = useState({ 
    name: '', 
    email: '', 
    phone: '', 
    interest: '200-Hour YTT & Raniban Retreats', 
    dates: 'Autumn 2026', 
    message: '' 
  });

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setTab(initialTab);
    } else {
      document.body.style.overflow = 'auto';
      setContactSubmitted(false);
      setSubmitError(null);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSubmitError(null);
    try {
      const data = await apiRequest<{ message?: string }>('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      setServerMsg(data.message || 'Your inquiry has been received by Raniban Sanctuary.');
      setContactSubmitted(true);
    } catch (err) {
      console.error('Failed to submit inquiry', err);
      setSubmitError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      id="about-contact-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        id="about-contact-modal-container"
        className="relative w-full max-w-4xl bg-[#FAF8F5] text-[#202920] rounded-3xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 sm:px-8 py-5 border-b border-[#2C392D]/10 bg-white/70">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setTab('about')}
              className={`font-serif text-xl sm:text-2xl transition-all pb-1 ${
                tab === 'about'
                  ? 'text-[#202920] border-b-2 border-[#2C392D] font-semibold'
                  : 'text-stone-400 hover:text-stone-700'
              }`}
            >
              About Raniban Sanctuary
            </button>
            <span className="text-stone-300">/</span>
            <button
              onClick={() => setTab('contact')}
              className={`font-serif text-xl sm:text-2xl transition-all pb-1 ${
                tab === 'contact'
                  ? 'text-[#202920] border-b-2 border-[#2C392D] font-semibold'
                  : 'text-stone-400 hover:text-stone-700'
              }`}
            >
              Connect & WhatsApp
            </button>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
          {tab === 'about' ? (
            <div className="space-y-6 animate-fadeIn">
              <div className="space-y-3">
                <span className="text-xs font-semibold tracking-widest uppercase text-[#39493A]">
                  The Living Heritage of Happy Yoga Nepal
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl text-[#202920]">
                  Authentic Himalayan Sadhana, Free from Commercial Hype.
                </h3>
                <p className="text-sm sm:text-base text-stone-700 font-sans leading-relaxed">
                  Perched high on the Raniban ridge inside the Shivapuri National Park buffer zone in Kathmandu, Happy Yoga Nepal is an internationally accredited (RYS 200/500) yogic school. Under the lineage guidance of Guru Atma Swami, we provide immersive Yoga Teacher Trainings, sacred Himalayan pilgrimages to Poonhill and Mardi Himal, and restorative sound healing retreats.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-white border border-stone-200">
                  <div className="w-9 h-9 rounded-full bg-[#2C392D]/10 text-[#2C392D] flex items-center justify-center mb-3">
                    <Mountain className="w-5 h-5" />
                  </div>
                  <h4 className="font-serif text-base font-semibold text-[#202920]">Sacred Forest Ridge</h4>
                  <p className="text-xs text-stone-600 mt-1">Located in Raniban at 1,550m with pristine Himalayan pine air, birdsong, and valley panoramas.</p>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-stone-200">
                  <div className="w-9 h-9 rounded-full bg-[#2C392D]/10 text-[#2C392D] flex items-center justify-center mb-3">
                    <Award className="w-5 h-5" />
                  </div>
                  <h4 className="font-serif text-base font-semibold text-[#202920]">Yoga Alliance USA</h4>
                  <p className="text-xs text-stone-600 mt-1">Globally accredited 200h & 500h Teacher Training Certificates recognized across 130+ nations.</p>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-stone-200">
                  <div className="w-9 h-9 rounded-full bg-[#2C392D]/10 text-[#2C392D] flex items-center justify-center mb-3">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <h4 className="font-serif text-base font-semibold text-[#202920]">Holistic Lineage</h4>
                  <p className="text-xs text-stone-600 mt-1">Classical Hatha, Ashtanga Vinyasa, Shatkarma, Pranayama, and hand-forged 7-Metal Singing Bowls.</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6 animate-fadeIn">
              {contactSubmitted ? (
                <div className="text-center py-8 space-y-4">
                  <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-800">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="font-serif text-2xl text-[#202920]">Namaste & Gratitude</h3>
                  <p className="text-xs sm:text-sm text-stone-600 max-w-sm mx-auto">
                    {serverMsg}
                  </p>
                  <button
                    onClick={() => setContactSubmitted(false)}
                    className="px-6 py-2.5 rounded-full bg-[#2C392D] text-white text-xs font-medium"
                  >
                    Send Another Note
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                  <div className="md:col-span-5 space-y-4 text-xs sm:text-sm text-stone-600">
                    <h4 className="font-serif text-xl text-[#202920]">Raniban Ashram Concierge</h4>
                    <p>Have questions regarding YTT certification dates, visa assistance, or custom trekking pilgrimages?</p>

                    <div className="space-y-2 pt-2 text-stone-700">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-[#2C392D]" />
                        <span>contact@happyyoganepal.com</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-[#2C392D]" />
                        <span>+977 984-1234567 (WhatsApp Direct)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-[#2C392D]" />
                        <span>Raniban Sanctuary, Nagarjun / Shivapuri, Kathmandu, Nepal</span>
                      </div>
                    </div>
                  </div>

                  <form onSubmit={handleContactSubmit} className="md:col-span-7 space-y-3.5">
                    {submitError && (
                      <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                        <span>{submitError}</span>
                      </div>
                    )}
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-700 mb-1">
                        Your Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm bg-white outline-none focus:border-[#2C392D]"
                        placeholder="e.g. Maya Lin"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-700 mb-1">
                          Email Address
                        </label>
                        <input
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm bg-white outline-none focus:border-[#2C392D]"
                          placeholder="maya@example.com"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-700 mb-1">
                          WhatsApp / Phone
                        </label>
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm bg-white outline-none focus:border-[#2C392D]"
                          placeholder="+1 555-0199"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-700 mb-1">
                        Message / Pilgrimage Inquiries
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm bg-white outline-none focus:border-[#2C392D]"
                        placeholder="Tell Guru Atma Swami about your experience level and journey intentions..."
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-3 rounded-full bg-[#2C392D] hover:bg-[#1E281F] text-white text-xs font-medium tracking-wide shadow-xs flex items-center justify-center gap-2"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{loading ? 'Submitting to Ashram Server...' : 'Send Inquiry to Raniban Ashram (POST /api/inquiries)'}</span>
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
