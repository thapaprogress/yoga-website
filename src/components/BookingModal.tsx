import React, { useState, useEffect } from 'react';
import { 
  X, 
  CheckCircle2, 
  Calendar, 
  User, 
  Mail, 
  Phone, 
  Globe, 
  Users, 
  Home, 
  Utensils, 
  Sparkles, 
  ShieldCheck, 
  Plane,
  AlertCircle,
  Copy,
  ArrowRight
} from 'lucide-react';
import { YogaPackage, BookingSubmission, BookingRecord } from '../types';
import { happyYogaPackages } from '../data/happyYogaData';

interface BookingModalProps {
  isOpen: boolean;
  preSelectedPackage?: YogaPackage | null;
  onClose: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  preSelectedPackage,
  onClose,
}) => {
  const [selectedPkgId, setSelectedPkgId] = useState<string>('ttc-200hr');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsappPhone, setWhatsappPhone] = useState('');
  const [country, setCountry] = useState('United States');
  const [arrivalDate, setArrivalDate] = useState('2026-10-01');
  const [participants, setParticipants] = useState<number>(1);
  const [roomType, setRoomType] = useState<'Shared Sangha Room' | 'Private Himalayan Room' | 'Deluxe Mountain Cottage'>('Private Himalayan Room');
  const [dietaryPreference, setDietaryPreference] = useState<'Sattvic Vegetarian' | 'Vegan' | 'Gluten-Free' | 'Standard'>('Sattvic Vegetarian');
  const [experienceLevel, setExperienceLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced' | 'Yoga Teacher'>('Intermediate');
  const [airportPickup, setAirportPickup] = useState<boolean>(true);
  const [specialNotes, setSpecialNotes] = useState('');

  const [loading, setLoading] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      if (preSelectedPackage) {
        setSelectedPkgId(preSelectedPackage.id);
      }
      setConfirmedBooking(null);
      setErrorMessage(null);
    } else {
      document.body.style.overflow = 'auto';
    }
  }, [isOpen, preSelectedPackage]);

  if (!isOpen) return null;

  const currentPackage = happyYogaPackages.find((p) => p.id === selectedPkgId) || happyYogaPackages[0];

  // Dynamic price calculation
  let roomMultiplier = 1;
  if (roomType === 'Private Himalayan Room') roomMultiplier = 1.15;
  if (roomType === 'Deluxe Mountain Cottage') roomMultiplier = 1.35;

  const basePrice = currentPackage.priceUSD;
  const estimatedPriceUSD = Math.round(basePrice * participants * roomMultiplier);
  const estimatedPriceNPR = Math.round(estimatedPriceUSD * 134);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    const payload: BookingSubmission = {
      packageId: selectedPkgId,
      packageName: currentPackage.title,
      fullName,
      email,
      whatsappPhone,
      country,
      arrivalDate,
      participants,
      roomType,
      dietaryPreference,
      experienceLevel,
      airportPickup,
      specialNotes,
    };

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to submit sanctuary reservation.');
      }

      setConfirmedBooking(data.booking);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error communicating with backend booking engine.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyRef = () => {
    if (confirmedBooking?.bookingRef) {
      navigator.clipboard.writeText(confirmedBooking.bookingRef);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2000);
    }
  };

  return (
    <div
      id="booking-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        id="booking-modal-container"
        className="relative w-full max-w-4xl bg-[#FAF8F5] text-[#202920] rounded-3xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 sm:px-8 py-5 border-b border-stone-200 bg-white/80">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#2C392D]/10 text-[#2C392D]">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#202920]">
                Reserve Sanctuary Spot • Happy Yoga Nepal
              </h2>
              <p className="text-xs text-stone-500 font-sans">
                Direct Express Backend Integration • Instant Confirmation & Booking Reference
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8">
          {confirmedBooking ? (
            /* Booking Confirmed Screen */
            <div className="text-center py-6 space-y-6 animate-fadeIn max-w-2xl mx-auto">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div className="space-y-2">
                <span className="text-xs uppercase tracking-widest font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                  Confirmed on Raniban Server
                </span>
                <h3 className="font-serif text-3xl font-bold text-[#202920]">
                  Namaste, {confirmedBooking.fullName}!
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 font-sans">
                  Your spot for <strong className="text-stone-900">{confirmedBooking.packageName}</strong> is reserved at Raniban Sanctuary.
                </p>
              </div>

              {/* Reference ID card */}
              <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-sm text-left space-y-3">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <div>
                    <span className="text-[11px] text-stone-400 uppercase font-semibold">Booking Reference</span>
                    <div className="font-mono text-xl font-bold text-[#2C392D]">
                      #{confirmedBooking.bookingRef}
                    </div>
                  </div>
                  <button
                    onClick={handleCopyRef}
                    className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-xs font-mono text-stone-700 flex items-center gap-1.5 transition-colors"
                  >
                    {copiedRef ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedRef ? 'Copied' : 'Copy Ref'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-stone-400 block">Arrival Date:</span>
                    <span className="font-medium text-stone-800">{confirmedBooking.arrivalDate}</span>
                  </div>
                  <div>
                    <span className="text-stone-400 block">Room Category:</span>
                    <span className="font-medium text-stone-800">{confirmedBooking.roomType}</span>
                  </div>
                  <div>
                    <span className="text-stone-400 block">Participants:</span>
                    <span className="font-medium text-stone-800">{confirmedBooking.participants} Yogi(s)</span>
                  </div>
                  <div>
                    <span className="text-stone-400 block">Total Investment:</span>
                    <span className="font-bold text-stone-900 font-serif text-sm">${confirmedBooking.totalPriceUSD} USD</span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-900 text-left space-y-1">
                <strong>Next Steps:</strong> A detailed welcome dossier with packing guidelines, Raniban directions, and Kathmandu airport pickup coordination has been dispatched to <u>{confirmedBooking.email}</u>.
              </div>

              <button
                onClick={onClose}
                className="px-8 py-3 rounded-full bg-[#2C392D] text-white text-xs font-semibold hover:bg-[#1E281F] transition-all"
              >
                Return to Sanctuary
              </button>
            </div>
          ) : (
            /* Booking Form */
            <form onSubmit={handleSubmit} className="space-y-6">
              {errorMessage && (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Package Selection Picker */}
              <div className="p-4 rounded-2xl bg-white border border-stone-200 space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#2C392D]">
                  1. Select Offering / Teacher Training
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {happyYogaPackages.map((pkg) => (
                    <button
                      type="button"
                      key={pkg.id}
                      onClick={() => setSelectedPkgId(pkg.id)}
                      className={`p-3 rounded-xl text-left border transition-all ${
                        selectedPkgId === pkg.id
                          ? 'border-[#2C392D] bg-[#2C392D]/10 text-[#202920] ring-1 ring-[#2C392D]'
                          : 'border-stone-200 bg-stone-50 hover:bg-white text-stone-600'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-white text-stone-700">
                          {pkg.duration}
                        </span>
                        <span className="font-serif font-bold text-xs text-stone-900">${pkg.priceUSD}</span>
                      </div>
                      <div className="font-serif font-semibold text-xs mt-1 text-[#202920] line-clamp-1">
                        {pkg.title}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Personal Details */}
              <div className="p-4 rounded-2xl bg-white border border-stone-200 space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#2C392D]">
                  2. Personal & Contact Information
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-700 mb-1">Full Legal Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Maya Lin"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm bg-stone-50 outline-none focus:border-[#2C392D] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-stone-700 mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="maya@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm bg-stone-50 outline-none focus:border-[#2C392D] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-stone-700 mb-1">WhatsApp / Phone Number</label>
                    <input
                      type="tel"
                      required
                      placeholder="+1 (555) 019-2834"
                      value={whatsappPhone}
                      onChange={(e) => setWhatsappPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm bg-stone-50 outline-none focus:border-[#2C392D] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-stone-700 mb-1">Country of Residence</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. United States, Germany, Australia"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm bg-stone-50 outline-none focus:border-[#2C392D] focus:bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Retreat Details & Room Preference */}
              <div className="p-4 rounded-2xl bg-white border border-stone-200 space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#2C392D]">
                  3. Journey Preferences & Room Tier
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-700 mb-1">Arrival Date (Kathmandu)</label>
                    <input
                      type="date"
                      required
                      value={arrivalDate}
                      onChange={(e) => setArrivalDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm bg-stone-50 outline-none focus:border-[#2C392D] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-stone-700 mb-1">Number of Yogis</label>
                    <select
                      value={participants}
                      onChange={(e) => setParticipants(parseInt(e.target.value) || 1)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm bg-stone-50 outline-none focus:border-[#2C392D] focus:bg-white"
                    >
                      {[1, 2, 3, 4, 5].map((num) => (
                        <option key={num} value={num}>
                          {num} {num === 1 ? 'Yogi' : 'Yogis'}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-stone-700 mb-1">Room Tier</label>
                    <select
                      value={roomType}
                      onChange={(e) => setRoomType(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm bg-stone-50 outline-none focus:border-[#2C392D] focus:bg-white"
                    >
                      <option value="Shared Sangha Room">Shared Sangha Room (Standard)</option>
                      <option value="Private Himalayan Room">Private Himalayan Room (+15%)</option>
                      <option value="Deluxe Mountain Cottage">Deluxe Mountain Cottage (+35%)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-700 mb-1">Dietary Preference</label>
                    <select
                      value={dietaryPreference}
                      onChange={(e) => setDietaryPreference(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm bg-stone-50 outline-none focus:border-[#2C392D] focus:bg-white"
                    >
                      <option value="Sattvic Vegetarian">Sattvic Vegetarian (Organic Ashram)</option>
                      <option value="Vegan">Strict Vegan</option>
                      <option value="Gluten-Free">Gluten-Free</option>
                      <option value="Standard">Standard Vegetarian</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-stone-700 mb-1">Yoga Experience Level</label>
                    <select
                      value={experienceLevel}
                      onChange={(e) => setExperienceLevel(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm bg-stone-50 outline-none focus:border-[#2C392D] focus:bg-white"
                    >
                      <option value="Beginner">Beginner (Curious & Open)</option>
                      <option value="Intermediate">Intermediate (1-3 yrs practice)</option>
                      <option value="Advanced">Advanced (Dedicated Sadhaka)</option>
                      <option value="Yoga Teacher">Certified Yoga Teacher</option>
                    </select>
                  </div>
                </div>

                <div className="pt-2">
                  <label className="flex items-center gap-2 p-3 rounded-xl border border-stone-200 bg-stone-50 cursor-pointer hover:bg-stone-100">
                    <input
                      type="checkbox"
                      checked={airportPickup}
                      onChange={(e) => setAirportPickup(e.target.checked)}
                      className="w-4 h-4 text-[#2C392D] accent-[#2C392D]"
                    />
                    <div className="text-xs text-stone-700">
                      <strong>Complimentary KTM Airport Pickup</strong> (A private driver will meet you with a Happy Yoga Nepal placard at Tribhuvan International Airport).
                    </div>
                  </label>
                </div>
              </div>

              {/* Bottom Price Summary & Submit CTA */}
              <div className="p-6 rounded-2xl bg-[#2C392D] text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
                <div>
                  <span className="text-xs uppercase tracking-wider text-stone-300 block font-semibold">
                    Calculated Package Total
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="font-serif text-3xl font-bold text-white">
                      ${estimatedPriceUSD} USD
                    </span>
                    <span className="text-xs text-stone-300 font-mono">
                      (~NPR {estimatedPriceNPR.toLocaleString()})
                    </span>
                  </div>
                  <span className="text-[11px] text-stone-300">
                    No upfront card required • Pay on arrival at Raniban Sanctuary
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-white hover:bg-stone-100 text-[#2C392D] font-bold text-xs tracking-wide shadow-md transition-transform hover:scale-102 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-[#2C392D] border-t-transparent rounded-full animate-spin" />
                      <span>Confirming on Server...</span>
                    </div>
                  ) : (
                    <>
                      <span>Complete Sanctuary Reservation</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
