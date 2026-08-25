import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Award, 
  Mountain, 
  Clock, 
  MapPin, 
  Calendar, 
  CheckCircle2, 
  ArrowRight, 
  Star, 
  ShieldCheck, 
  Send, 
  Terminal, 
  Volume2, 
  Compass, 
  UserCheck,
  Coffee,
  Sun,
  Sunset,
  Moon,
  Lock
} from 'lucide-react';
import { YogaPackage, ScheduleItem, ModalType } from '../types';
import { happyYogaPackages, dailyAshramSchedule } from '../data/happyYogaData';
import { apiRequest, errorMessage } from '../utils/api';

interface OnPageSectionsProps {
  onOpenBooking: (pkg?: YogaPackage) => void;
  onOpenModal: (modal: ModalType) => void;
}

export const OnPageSections: React.FC<OnPageSectionsProps> = ({
  onOpenBooking,
  onOpenModal,
}) => {
  const [packages, setPackages] = useState<YogaPackage[]>(happyYogaPackages);
  const [schedule, setSchedule] = useState<ScheduleItem[]>(dailyAshramSchedule);
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'ttc' | 'retreat' | 'trek' | 'sound-healing'>('all');
  const [emailSub, setEmailSub] = useState('');
  const [subStatus, setSubStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Fetch live packages & schedule from backend API
  useEffect(() => {
    apiRequest<{ packages: YogaPackage[] }>('/api/packages')
      .then((data) => {
        if (data.packages.length > 0) {
          setPackages(data.packages);
        }
      })
      .catch((err) => console.error('Failed to load live packages; using static fallback', err));

    apiRequest<{ schedule: ScheduleItem[] }>('/api/schedule')
      .then((data) => {
        if (data.schedule.length > 0) {
          setSchedule(data.schedule);
        }
      })
      .catch((err) => console.error('Failed to load live schedule; using static fallback', err));
  }, []);

  // Quick In-Page Booking Calculator
  const [calcPackageId, setCalcPackageId] = useState('ttc-200hr');
  const [calcGuests, setCalcGuests] = useState(1);
  const [calcRoom, setCalcRoom] = useState<'Shared Sangha Room' | 'Private Himalayan Room' | 'Deluxe Mountain Cottage'>('Private Himalayan Room');
  const [calcPickup, setCalcPickup] = useState(true);

  const selectedPkg = packages.find((p) => p.id === calcPackageId) || packages[0] || happyYogaPackages[0];
  let roomMult = 1;
  if (calcRoom === 'Private Himalayan Room') roomMult = 1.15;
  if (calcRoom === 'Deluxe Mountain Cottage') roomMult = 1.35;
  const estimatedTotal = Math.round((selectedPkg?.priceUSD || 1450) * calcGuests * roomMult);

  const filteredPackages = selectedCategory === 'all'
    ? packages
    : packages.filter((p) => p.category === selectedCategory);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailSub) return;
    try {
      const data = await apiRequest<{ message?: string }>('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailSub }),
      });
      setSubStatus({ type: 'success', text: data.message || 'Subscribed successfully!' });
      setEmailSub('');
    } catch (err) {
      console.error('Failed to subscribe to the Sangha newsletter', err);
      setSubStatus({ type: 'error', text: errorMessage(err) });
    }
  };

  const getScheduleIcon = (period: string) => {
    switch (period) {
      case 'Morning': return <Sun className="w-4 h-4 text-amber-600" />;
      case 'Midday': return <Coffee className="w-4 h-4 text-stone-600" />;
      case 'Afternoon': return <Sunset className="w-4 h-4 text-orange-600" />;
      case 'Evening': return <Moon className="w-4 h-4 text-indigo-500" />;
      default: return <Clock className="w-4 h-4 text-[#2C392D]" />;
    }
  };

  return (
    <div id="on-page-content-wrapper" className="relative z-20 w-full bg-[#FAF8F5] text-[#202920]">
      {/* 1. Full-Stack API Status Bar & Direct Explorer Trigger */}
      <section className="bg-[#1A231C] text-stone-300 py-3.5 px-4 sm:px-8 border-y border-stone-800">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-mono text-white font-medium">
              Happy Yoga Nepal Express REST API & CRUD Engine Active
            </span>
            <span className="hidden md:inline text-stone-500">|</span>
            <span className="hidden lg:inline text-stone-400 font-mono">
              GET /api/packages • POST /api/bookings • GET/POST /api/schedule • /api/admin/login
            </span>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap justify-center">
            {/* Admin Portal Quick Button */}
            <button
              onClick={() => onOpenModal('admin')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-stone-800 hover:bg-stone-700 text-amber-300 font-mono text-[11px] font-medium border border-amber-500/40 shadow-xs transition-all"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Admin CRUD Portal</span>
            </button>

            {/* REST API Console */}
            <button
              onClick={() => onOpenModal('api-console')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#2C392D] hover:bg-[#39493A] text-emerald-300 font-mono text-[11px] font-semibold border border-emerald-500/30 shadow-xs transition-all"
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>API Playground</span>
            </button>

            <button
              onClick={() => onOpenBooking(packages[0] || happyYogaPackages[0])}
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-stone-100 hover:bg-white text-stone-900 font-medium text-[11px] transition-all"
            >
              <span>Instant Reserve</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </section>

      {/* 2. Authentic Himalayan Packages Grid */}
      <section id="packages-showcase-section" className="py-16 sm:py-24 px-4 sm:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#2C392D]/10 text-[#2C392D] text-xs font-semibold uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Sacred Himalayan Offerings</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl text-[#202920] font-normal">
            Certified Teacher Trainings, Treks & Healing
          </h2>
          <p className="text-stone-600 text-sm sm:text-base leading-relaxed font-sans">
            Under the guidance of Guru Atma Swami in the sacred foothills of Raniban, Shivapuri National Park. All programs integrate authentic classical Hatha with modern anatomical wisdom.
          </p>

          {/* Category Filter Pills */}
          <div className="flex items-center justify-center gap-2 flex-wrap pt-4">
            {[
              { id: 'all', label: 'All Packages' },
              { id: 'ttc', label: 'Teacher Training (200h/500h)' },
              { id: 'retreat', label: 'Spiritual Retreats' },
              { id: 'trek', label: 'Himalayan Yoga Treks' },
              { id: 'sound-healing', label: 'Tibetan Sound Healing' },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id as any)}
                className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-[#2C392D] text-white shadow-sm'
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Packages Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredPackages.map((pkg) => (
            <div
              key={pkg.id}
              className="bg-white rounded-3xl border border-stone-200/90 shadow-xs hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between group"
            >
              <div>
                {/* Image & Badges Header */}
                <div className="relative h-56 overflow-hidden bg-stone-100">
                  <img
                    src={pkg.image}
                    alt={pkg.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  
                  <div className="absolute top-3 left-3">
                    <span className="px-3 py-1 rounded-full bg-[#2C392D]/90 text-white text-[11px] font-medium backdrop-blur-xs">
                      {pkg.badge}
                    </span>
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs">
                    <span className="flex items-center gap-1 font-medium">
                      <Clock className="w-3.5 h-3.5" />
                      {pkg.duration}
                    </span>
                    <span className="flex items-center gap-1 font-semibold text-amber-300">
                      <Star className="w-3.5 h-3.5 fill-amber-300" />
                      {pkg.rating} ({pkg.reviewsCount})
                    </span>
                  </div>
                </div>

                {/* Body Content */}
                <div className="p-6 space-y-3">
                  <div className="flex items-center gap-1.5 text-xs text-stone-500">
                    <MapPin className="w-3.5 h-3.5 text-[#39493A] shrink-0" />
                    <span className="truncate">{pkg.location}</span>
                  </div>

                  <h3 className="font-serif text-xl font-medium text-[#202920] leading-snug group-hover:text-[#2C392D] transition-colors">
                    {pkg.title}
                  </h3>

                  {pkg.nepaliTitle && (
                    <p className="text-xs text-stone-400 font-serif">
                      {pkg.nepaliTitle}
                    </p>
                  )}

                  <p className="text-xs text-stone-600 line-clamp-3 leading-relaxed">
                    {pkg.summary}
                  </p>

                  {/* Highlights Bullet points */}
                  <div className="pt-2 space-y-1.5">
                    {pkg.highlights.slice(0, 2).map((h, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-stone-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#39493A] shrink-0 mt-0.5" />
                        <span className="line-clamp-1">{h}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Card Footer: Pricing & Action */}
              <div className="p-6 pt-0 border-t border-stone-100 mt-4 flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] text-stone-400 uppercase tracking-wider block font-semibold">
                    All-Inclusive
                  </span>
                  <div className="flex items-baseline gap-1">
                    <span className="font-serif text-2xl font-bold text-[#202920]">
                      ${pkg.priceUSD}
                    </span>
                    <span className="text-xs text-stone-500 font-mono">USD</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onOpenModal('packages')}
                    className="px-3.5 py-2.5 rounded-full border border-stone-200 hover:bg-stone-50 text-stone-700 text-xs font-medium transition-colors"
                  >
                    Details
                  </button>

                  <button
                    onClick={() => onOpenBooking(pkg)}
                    className="px-4 py-2.5 rounded-full bg-[#2C392D] hover:bg-[#1E281F] text-white text-xs font-medium shadow-xs hover:shadow-md transition-all flex items-center gap-1"
                  >
                    <span>Reserve</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Interactive In-Page Booking & Room Price Calculator */}
      <section className="py-16 bg-[#F3EFEA] border-y border-stone-200/80 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto bg-white rounded-3xl p-6 sm:p-10 shadow-lg border border-stone-200">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Col: Explainer & Guarantees */}
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2C392D]/10 text-[#2C392D] text-xs font-semibold uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5" /> Direct Ashram Booking
              </div>
              <h3 className="font-serif text-3xl sm:text-4xl text-[#202920]">
                Plan Your Himalayan Journey
              </h3>
              <p className="text-sm text-stone-600 font-sans leading-relaxed">
                Estimate your package investment based on room preference, guest count, and complimentary airport pickup directly to Raniban Sanctuary.
              </p>

              <div className="space-y-2.5 pt-2 text-xs text-stone-700">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Yoga Alliance certified certificates (RYT-200 / RYT-500)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>3 Organic Sattvic vegetarian/vegan meals daily</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Free airport pickup from Tribhuvan International (KTM)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Pay comfortably on arrival at Raniban Sanctuary</span>
                </div>
              </div>
            </div>

            {/* Right Col: Live Interactive Controls */}
            <div className="lg:col-span-7 bg-[#FAF8F5] p-6 sm:p-8 rounded-2xl border border-stone-200 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Select Package
                  </label>
                  <select
                    value={calcPackageId}
                    onChange={(e) => setCalcPackageId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-xs sm:text-sm bg-white font-medium outline-none focus:border-[#2C392D]"
                  >
                    {packages.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title} (${p.priceUSD})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Room Tier (Raniban Ashram)
                  </label>
                  <select
                    value={calcRoom}
                    onChange={(e) => setCalcRoom(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-xs sm:text-sm bg-white font-medium outline-none focus:border-[#2C392D]"
                  >
                    <option value="Shared Sangha Room">Shared Sangha Room (Standard)</option>
                    <option value="Private Himalayan Room">Private Himalayan Room (+15%)</option>
                    <option value="Deluxe Mountain Cottage">Deluxe Mountain Cottage (+35%)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Number of Yogis / Guests
                  </label>
                  <select
                    value={calcGuests}
                    onChange={(e) => setCalcGuests(parseInt(e.target.value) || 1)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-xs sm:text-sm bg-white font-medium outline-none focus:border-[#2C392D]"
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col justify-end">
                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-stone-200 bg-white cursor-pointer hover:border-[#2C392D]">
                    <input
                      type="checkbox"
                      checked={calcPickup}
                      onChange={(e) => setCalcPickup(e.target.checked)}
                      className="w-4 h-4 text-[#2C392D] accent-[#2C392D] rounded"
                    />
                    <span className="text-xs text-stone-800 font-medium">
                      Complimentary KTM Airport Pickup
                    </span>
                  </label>
                </div>
              </div>

              {/* Total Calculation & CTA */}
              <div className="pt-4 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] text-stone-400 uppercase tracking-wider font-semibold">
                    Estimated Total Investment
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="font-serif text-3xl font-bold text-[#202920]">
                      ${estimatedTotal} USD
                    </span>
                    <span className="text-xs text-stone-500 font-mono">
                      (~NPR {(estimatedTotal * 134).toLocaleString()})
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => onOpenBooking(selectedPkg)}
                  className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#2C392D] hover:bg-[#1E281F] text-white text-sm font-medium tracking-wide shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Reserve Sanctuary Spot →</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Daily Ashram Sadhana Timetable */}
      <section className="py-16 sm:py-24 px-4 sm:px-8 max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2C392D]/10 text-[#2C392D] text-xs font-semibold uppercase tracking-widest">
              <Clock className="w-3.5 h-3.5" />
              <span>Ashram Sadhana Timetable</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#202920]">
              A Day in the Life at Raniban
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 max-w-xl font-sans">
              From early morning herbal cleansing overlooking misty Kathmandu valley to candlelit Tibetan singing bowl meditation at dusk.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => onOpenModal('admin')}
              className="px-4 py-2 rounded-full border border-amber-600/30 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-medium flex items-center gap-1.5 transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
              <span>Manage Schedule (Admin)</span>
            </button>

            <button
              onClick={() => onOpenModal('schedule')}
              className="px-5 py-2.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-medium transition-colors"
            >
              View Full Timetable Modal →
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {schedule.slice(0, 6).map((item) => (
            <div
              key={item.id}
              className="p-5 rounded-2xl bg-white border border-stone-200/90 shadow-xs hover:shadow-md transition-all flex items-start gap-4"
            >
              <div className="p-2.5 rounded-xl bg-stone-100 text-[#2C392D] shrink-0 mt-0.5">
                {getScheduleIcon(item.period)}
              </div>

              <div className="space-y-1 flex-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-[#2C392D]">
                    {item.time}
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 font-medium">
                    {item.tag}
                  </span>
                </div>

                <h4 className="font-serif text-base font-semibold text-[#202920]">
                  {item.sessionName}
                </h4>

                <p className="text-xs text-stone-600 font-sans leading-relaxed">
                  {item.description}
                </p>

                <div className="text-[11px] text-stone-400 pt-1">
                  Master: <strong className="text-stone-700">{item.instructor}</strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Guru Atma Swami & Raniban Sanctuary Story */}
      <section className="py-16 bg-[#202920] text-stone-200 px-4 sm:px-8 border-t border-stone-800">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-5 relative">
            <img
              src="https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=800&auto=format&fit=crop&q=80"
              alt="Raniban Sanctuary Kathmandu"
              className="w-full h-80 sm:h-96 object-cover rounded-3xl border border-stone-700 shadow-2xl"
              referrerPolicy="no-referrer"
            />
            <div className="absolute -bottom-4 -right-4 p-4 rounded-2xl bg-[#2C392D] text-white shadow-xl border border-emerald-700/40 text-xs max-w-[200px]">
              <span className="font-bold block text-sm">Raniban Sanctuary</span>
              <span className="text-stone-300">Shivapuri National Park, Kathmandu (1,550m)</span>
            </div>
          </div>

          <div className="md:col-span-7 space-y-4 md:pl-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-800 text-emerald-400 text-xs font-semibold uppercase tracking-widest font-mono">
              Guru Atma Swami • E-RYT 500
            </div>
            <h3 className="font-serif text-3xl sm:text-4xl text-white">
              Rooted in Himalayan Lineage, Open to the World
            </h3>
            <p className="text-sm text-stone-300 leading-relaxed font-sans">
              Happy Yoga Nepal was founded by Guru Atma Swami with a singular mission: to provide authentic, unadulterated Himalayan yogic sadhana free from commercial hype. Perched high on the Raniban ridge above Kathmandu, our sanctuary offers the quietude of Shivapuri pine forests, clean mountain spring water, and direct transmission of Hatha and Tibetan sound healing arts.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-stone-900/80 border border-stone-800 text-center">
                <div className="font-serif text-2xl font-bold text-emerald-400">24+</div>
                <div className="text-[11px] text-stone-400">Years of Himalayan Sadhana</div>
              </div>
              <div className="p-3 rounded-xl bg-stone-900/80 border border-stone-800 text-center">
                <div className="font-serif text-2xl font-bold text-emerald-400">1,200+</div>
                <div className="text-[11px] text-stone-400">YTT Graduates Worldwide</div>
              </div>
              <div className="col-span-2 sm:col-span-1 p-3 rounded-xl bg-stone-900/80 border border-stone-800 text-center">
                <div className="font-serif text-2xl font-bold text-emerald-400">RYS-500</div>
                <div className="text-[11px] text-stone-400">Yoga Alliance USA School</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Sangha Newsletter & Community Circle */}
      <section className="py-14 bg-[#FAF8F5] border-t border-stone-200 px-4 sm:px-8 text-center">
        <div className="max-w-2xl mx-auto space-y-4">
          <span className="text-xs uppercase font-bold tracking-widest text-[#39493A]">
            Join the Happy Yoga Nepal Sangha
          </span>
          <h3 className="font-serif text-2xl sm:text-3xl text-[#202920]">
            Receive Our Complimentary 7-Day Breath & Mantra Guide
          </h3>
          <p className="text-xs sm:text-sm text-stone-600">
            Delivered directly from Raniban Sanctuary with daily video guidance from Guru Atma Swami.
          </p>

          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row items-center justify-center gap-2 max-w-md mx-auto pt-2">
            <input
              type="email"
              required
              placeholder="Enter your email address..."
              value={emailSub}
              onChange={(e) => setEmailSub(e.target.value)}
              className="w-full px-4 py-3 rounded-full border border-stone-300 text-xs sm:text-sm bg-white outline-none focus:border-[#2C392D]"
            />
            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#2C392D] hover:bg-[#1E281F] text-white text-xs font-semibold whitespace-nowrap shadow-xs"
            >
              Join Sangha
            </button>
          </form>

          {subStatus && (
            <p className={`text-xs font-semibold animate-fadeIn ${
              subStatus.type === 'success' ? 'text-emerald-700' : 'text-rose-700'
            }`}>
              {subStatus.text}
            </p>
          )}

          <div className="pt-8 flex items-center justify-center gap-4 text-xs text-stone-500">
            <button
              onClick={() => onOpenModal('admin')}
              className="hover:text-stone-900 underline flex items-center gap-1 font-medium text-stone-700"
            >
              <Lock className="w-3 h-3 text-amber-700" />
              <span>Ashram Administration Portal & CRUD Login</span>
            </button>
            <span>•</span>
            <button
              onClick={() => onOpenModal('api-console')}
              className="hover:text-stone-900 underline"
            >
              Express REST API Playground
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
