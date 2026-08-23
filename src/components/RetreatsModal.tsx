import React, { useState, useEffect } from 'react';
import { X, MapPin, Calendar, Users, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Retreat } from '../types';

interface RetreatsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const retreatsList: Retreat[] = [
  {
    id: 'retreat-bali',
    title: 'Sacred Valley Silent Vipassana Immersion',
    location: 'Ubud Highlands, Bali',
    dates: 'October 12 – 19, 2026',
    duration: '7 Nights / 8 Days',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600&auto=format&fit=crop&q=80',
    description: 'Surround yourself with verdant rice terraces, natural hot springs, and sacred bamboo pavilions for 7 days of noble silence and heart renewal.',
    highlights: ['Organic Farm-to-Table Ayurvedic Meals', 'Daily Guided Meditation & Sound Baths', 'Private Waterfall Walking Meditation'],
    price: '$2,850',
    spotsLeft: 4,
  },
  {
    id: 'retreat-swiss',
    title: 'Alpine Stillness & Breath Alchemy',
    location: 'Engadin Valley, Switzerland',
    dates: 'November 4 – 11, 2026',
    duration: '7 Nights / 8 Days',
    image: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?w=600&auto=format&fit=crop&q=80',
    description: 'Crisp mountain air, heated cedar saunas, and panoramic views of snow-capped peaks. An intimate retreat focused on cold immersion and deep pranayama.',
    highlights: ['Alpine Breathwork & Cryo-Wellness', 'Thermal Mineral Spa Access', 'Zen Fireplace Discourses'],
    price: '$3,400',
    spotsLeft: 2,
  },
  {
    id: 'retreat-kyoto',
    title: 'Zen Temple Gardens & Tea Mind Practice',
    location: 'Arashiyama, Kyoto, Japan',
    dates: 'December 1 – 8, 2026',
    duration: '7 Nights / 8 Days',
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=600&auto=format&fit=crop&q=80',
    description: 'Step into an ancient 400-year-old Rinzai Zen temple. Learn the intricate art of walking meditation, stone garden contemplation, and tea mind awareness.',
    highlights: ['Exclusive Temple Living Quarters', 'Traditional Shojin Ryori Temple Cuisine', 'Calligraphy & Meditation Masterclasses'],
    price: '$3,950',
    spotsLeft: 5,
  },
];

export const RetreatsModal: React.FC<RetreatsModalProps> = ({ isOpen, onClose }) => {
  const [reservedId, setReservedId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
      setReservedId(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      id="retreats-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        id="retreats-modal-container"
        className="relative w-full max-w-5xl bg-[#FAF8F5] text-[#202920] rounded-3xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 sm:px-8 py-5 border-b border-[#2C392D]/10 bg-white/70">
          <div>
            <span className="text-xs font-semibold tracking-widest uppercase text-[#39493A]">
              Sacred Sanctuaries Worldwide
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#202920] font-normal mt-0.5">
              Transformative Meditation Retreats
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
          <p className="text-sm text-stone-600 font-sans max-w-2xl">
            Step away from the demands of everyday noise. Our retreats are curated in secluded natural sanctuaries to provide uninterrupted space for profound spiritual restoration.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {retreatsList.map((retreat) => {
              const isReserved = reservedId === retreat.id;

              return (
                <div
                  key={retreat.id}
                  className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col group"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={retreat.image}
                      alt={retreat.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[11px] font-medium flex items-center gap-1">
                      <Users className="w-3 h-3 text-[#889F8A]" />
                      <span>{retreat.spotsLeft} spots left</span>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5 text-xs text-[#39493A] font-semibold">
                        <MapPin className="w-3.5 h-3.5" />
                        <span>{retreat.location}</span>
                      </div>

                      <h3 className="font-serif text-lg font-medium text-[#202920] leading-snug">
                        {retreat.title}
                      </h3>

                      <div className="flex items-center gap-1.5 text-xs text-stone-500">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{retreat.dates}</span>
                      </div>

                      <p className="text-xs text-stone-600 line-clamp-2">
                        {retreat.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                      <div>
                        <div className="text-[10px] text-stone-400 uppercase tracking-wider font-semibold">All-Inclusive</div>
                        <div className="font-serif text-lg font-semibold text-[#202920]">{retreat.price}</div>
                      </div>

                      <button
                        onClick={() => setReservedId(retreat.id)}
                        className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
                          isReserved
                            ? 'bg-emerald-700 text-white'
                            : 'bg-[#2C392D] hover:bg-[#1E281F] text-white shadow-xs'
                        }`}
                      >
                        {isReserved ? (
                          <span className="flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Reserved
                          </span>
                        ) : (
                          'Request Spot'
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
