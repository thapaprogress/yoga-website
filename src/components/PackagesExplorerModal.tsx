import React, { useState, useEffect } from 'react';
import { 
  X, 
  Search, 
  Filter, 
  Star, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  Calendar, 
  Award, 
  ArrowRight, 
  Mountain, 
  Sparkles, 
  Volume2, 
  BookOpen,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { YogaPackage, PackageCategory } from '../types';
import { happyYogaPackages } from '../data/happyYogaData';

interface PackagesExplorerModalProps {
  isOpen: boolean;
  initialCategory?: PackageCategory;
  onClose: () => void;
  onSelectPackageForBooking: (pkg: YogaPackage) => void;
}

export const PackagesExplorerModal: React.FC<PackagesExplorerModalProps> = ({
  isOpen,
  initialCategory = 'all',
  onClose,
  onSelectPackageForBooking,
}) => {
  const [category, setCategory] = useState<PackageCategory>(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPackage, setSelectedPackage] = useState<YogaPackage | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'itinerary' | 'inclusions' | 'instructor'>('overview');

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setCategory(initialCategory);
      setSelectedPackage(null);
    } else {
      document.body.style.overflow = 'auto';
    }
  }, [isOpen, initialCategory]);

  if (!isOpen) return null;

  const filteredPackages = happyYogaPackages.filter((pkg) => {
    const matchesCategory = category === 'all' || pkg.category === category;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      pkg.title.toLowerCase().includes(q) ||
      pkg.description.toLowerCase().includes(q) ||
      pkg.location.toLowerCase().includes(q) ||
      pkg.highlights.some((h) => h.toLowerCase().includes(q));
    return matchesCategory && matchesSearch;
  });

  return (
    <div
      id="packages-explorer-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        id="packages-explorer-container"
        className="relative w-full max-w-6xl bg-[#FAF8F5] text-[#202920] rounded-3xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 sm:px-8 py-5 border-b border-stone-200 bg-white/80">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#2C392D]/10 text-[#2C392D]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#202920]">
                Happy Yoga Nepal • Certified Offerings
              </h2>
              <p className="text-xs text-stone-500 font-sans">
                Authentic Classical Hatha, 200h/500h Teacher Trainings, Sacred Pharping & Himalayan Treks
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

        {/* Content Area: Split View if Detail Selected, or Full Grid */}
        {selectedPackage ? (
          /* Single Package Deep Dive */
          <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
            <button
              onClick={() => setSelectedPackage(null)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2C392D] hover:underline"
            >
              ← Back to All Packages
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column: Image & Instructor Bio */}
              <div className="lg:col-span-5 space-y-5">
                <div className="relative rounded-2xl overflow-hidden h-72 shadow-md">
                  <img
                    src={selectedPackage.image}
                    alt={selectedPackage.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#2C392D] text-white text-xs font-medium">
                    {selectedPackage.badge}
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs px-3 py-2 rounded-xl bg-black/60 backdrop-blur-xs">
                    <span>{selectedPackage.location}</span>
                    <span className="font-bold text-amber-300">★ {selectedPackage.rating} ({selectedPackage.reviewsCount})</span>
                  </div>
                </div>

                {/* Master Instructor Card */}
                <div className="p-5 rounded-2xl bg-white border border-stone-200 space-y-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                    Lead Guru & Master
                  </span>
                  <div className="flex items-center gap-3.5">
                    <img
                      src={selectedPackage.leadInstructor.avatar}
                      alt={selectedPackage.leadInstructor.name}
                      className="w-12 h-12 rounded-full object-cover border border-[#2C392D]"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <h4 className="font-serif text-base font-bold text-[#202920]">
                        {selectedPackage.leadInstructor.name}
                      </h4>
                      <p className="text-xs text-[#2C392D] font-medium">
                        {selectedPackage.leadInstructor.title}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed font-sans">
                    {selectedPackage.leadInstructor.bio}
                  </p>
                </div>

                {/* Price & Reserve CTA Box */}
                <div className="p-6 rounded-2xl bg-[#2C392D] text-white space-y-4 shadow-lg">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs uppercase tracking-wider text-stone-300">
                      All-Inclusive Package
                    </span>
                    <div className="flex items-baseline gap-1">
                      <span className="font-serif text-3xl font-bold">
                        ${selectedPackage.priceUSD}
                      </span>
                      <span className="text-xs text-stone-300 font-mono">USD</span>
                    </div>
                  </div>
                  <p className="text-xs text-stone-300">
                    Includes meals, private/shared accommodation, airport transfers, course manual, and certification.
                  </p>
                  <button
                    onClick={() => {
                      onSelectPackageForBooking(selectedPackage);
                      onClose();
                    }}
                    className="w-full py-3.5 rounded-full bg-white hover:bg-stone-100 text-[#2C392D] font-medium text-xs tracking-wide shadow-md flex items-center justify-center gap-2 transition-transform hover:scale-102"
                  >
                    <span>Reserve This Sanctuary Spot</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Right Column: Detailed Tabs (Overview, Itinerary, Inclusions) */}
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#202920]">
                    {selectedPackage.title}
                  </h3>
                  {selectedPackage.nepaliTitle && (
                    <p className="text-xs text-stone-500 font-serif mt-1">
                      {selectedPackage.nepaliTitle}
                    </p>
                  )}
                  <div className="flex items-center gap-4 text-xs text-stone-600 mt-3 flex-wrap">
                    <span className="flex items-center gap-1 font-semibold text-[#2C392D]">
                      <Clock className="w-4 h-4" /> {selectedPackage.duration}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4 text-stone-400" /> {selectedPackage.location}
                    </span>
                    {selectedPackage.certification && (
                      <span className="flex items-center gap-1 text-emerald-700 font-medium">
                        <Award className="w-4 h-4" /> {selectedPackage.certification}
                      </span>
                    )}
                  </div>
                </div>

                {/* Sub Tabs */}
                <div className="flex border-b border-stone-200 gap-6 text-xs font-semibold">
                  {[
                    { id: 'overview', label: 'Program Overview' },
                    { id: 'itinerary', label: `Itinerary (${selectedPackage.itinerary.length} Phases)` },
                    { id: 'inclusions', label: 'Inclusions & Meals' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setActiveTab(t.id as any)}
                      className={`pb-3 transition-colors ${
                        activeTab === t.id
                          ? 'border-b-2 border-[#2C392D] text-[#2C392D]'
                          : 'text-stone-400 hover:text-stone-700'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {/* Tab 1: Overview */}
                {activeTab === 'overview' && (
                  <div className="space-y-4 animate-fadeIn">
                    <p className="text-xs sm:text-sm text-stone-700 font-sans leading-relaxed">
                      {selectedPackage.description}
                    </p>

                    <div className="space-y-2 pt-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                        Core Highlights
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {selectedPackage.highlights.map((h, idx) => (
                          <div key={idx} className="p-3 rounded-xl bg-white border border-stone-200 flex items-start gap-2 text-xs text-stone-700">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{h}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200/80 text-xs text-amber-900 space-y-1">
                      <strong>Suitable for:</strong> {selectedPackage.suitableFor}
                    </div>
                  </div>
                )}

                {/* Tab 2: Itinerary */}
                {activeTab === 'itinerary' && (
                  <div className="space-y-3 animate-fadeIn">
                    {selectedPackage.itinerary.map((step, idx) => (
                      <div key={idx} className="p-4 rounded-2xl bg-white border border-stone-200 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-[#2C392D]/10 text-[#2C392D] text-[11px] font-mono font-bold">
                            {step.day}
                          </span>
                          <h5 className="font-serif text-sm font-bold text-[#202920]">
                            {step.title}
                          </h5>
                        </div>
                        <p className="text-xs text-stone-600 pl-1 leading-relaxed pt-1">
                          {step.description}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tab 3: Inclusions */}
                {activeTab === 'inclusions' && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                        What's Included
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {selectedPackage.inclusions.map((inc, i) => (
                          <div key={i} className="flex items-start gap-2 text-xs text-stone-700">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{inc}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2 pt-3 border-t border-stone-200">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400">
                        Exclusions
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-stone-500">
                        {selectedPackage.exclusions.map((exc, i) => (
                          <div key={i} className="flex items-start gap-2">
                            <span className="text-stone-400">•</span>
                            <span>{exc}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Package Grid & Filters */
          <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1">
                {[
                  { id: 'all', label: 'All Offerings' },
                  { id: 'ttc', label: 'Teacher Training (TTC)' },
                  { id: 'retreat', label: 'Retreats' },
                  { id: 'trek', label: 'Yoga Treks' },
                  { id: 'sound-healing', label: 'Sound Healing' },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setCategory(cat.id as any)}
                    className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                      category === cat.id
                        ? 'bg-[#2C392D] text-white shadow-xs'
                        : 'bg-white hover:bg-stone-100 text-stone-700 border border-stone-200'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search package, trek, shala..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-full bg-white border border-stone-200 text-xs text-stone-800 outline-none focus:border-[#2C392D]"
                />
              </div>
            </div>

            {/* Packages Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPackages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="bg-white rounded-3xl border border-stone-200/90 shadow-xs hover:shadow-lg transition-all overflow-hidden flex flex-col justify-between group"
                >
                  <div>
                    <div className="relative h-48 overflow-hidden bg-stone-100">
                      <img
                        src={pkg.image}
                        alt={pkg.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                      <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#2C392D]/90 text-white text-[11px] font-medium backdrop-blur-xs">
                        {pkg.badge}
                      </span>
                      <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white text-xs px-2.5 py-1 rounded-lg bg-black/50 backdrop-blur-xs">
                        <span>{pkg.duration}</span>
                        <span className="font-semibold text-amber-300">★ {pkg.rating}</span>
                      </div>
                    </div>

                    <div className="p-5 space-y-2">
                      <span className="text-[11px] text-stone-400 uppercase tracking-wider block font-semibold">
                        {pkg.location}
                      </span>
                      <h4 className="font-serif text-lg font-bold text-[#202920] leading-snug">
                        {pkg.title}
                      </h4>
                      <p className="text-xs text-stone-600 line-clamp-2">
                        {pkg.summary}
                      </p>
                    </div>
                  </div>

                  <div className="p-5 pt-0 border-t border-stone-100 flex items-center justify-between gap-2 mt-2">
                    <div>
                      <span className="text-[10px] text-stone-400 uppercase tracking-wider block">Price</span>
                      <span className="font-serif text-xl font-bold text-[#202920]">${pkg.priceUSD} USD</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setSelectedPackage(pkg)}
                        className="px-3.5 py-2 rounded-full border border-stone-200 text-stone-700 text-xs font-medium hover:bg-stone-50 transition-colors"
                      >
                        Syllabus
                      </button>
                      <button
                        onClick={() => {
                          onSelectPackageForBooking(pkg);
                          onClose();
                        }}
                        className="px-3.5 py-2 rounded-full bg-[#2C392D] text-white text-xs font-medium hover:bg-[#1E281F] transition-colors"
                      >
                        Reserve
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
