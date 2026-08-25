import React, { useState, useEffect } from 'react';
import { Clock, Calendar } from 'lucide-react';
import { ScheduleItem } from '../types';
import { dailyAshramSchedule } from '../data/happyYogaData';
import { fetchScheduleWithFallback } from '../utils/api';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { ModalIconHeader, ModalShell } from './ui/Modal';
import { SchedulePeriodIcon } from './ui/SchedulePeriodIcon';

interface ScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBookMat: () => void;
}

export const ScheduleModal: React.FC<ScheduleModalProps> = ({
  isOpen,
  onClose,
  onBookMat,
}) => {
  const [filterPeriod, setFilterPeriod] = useState<string>('All');
  const [scheduleData, setScheduleData] = useState<ScheduleItem[]>(dailyAshramSchedule);
  const [loading, setLoading] = useState(false);

  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;
    setLoading(true);
    fetchScheduleWithFallback(filterPeriod).then((items) => {
      if (!cancelled) {
        setScheduleData(items);
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [isOpen, filterPeriod]);

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      backdropId="schedule-modal-backdrop"
      containerId="schedule-modal-container"
      backdropClassName="p-3 sm:p-6 bg-black/80 backdrop-blur-md"
      containerClassName="max-w-5xl bg-[#FAF8F5] text-[#202920] rounded-3xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[92vh]"
    >
      <ModalIconHeader
        icon={<Clock className="w-5 h-5" />}
        title="Daily Ashram Sadhana Timetable"
        subtitle="Raniban Wooden Shala • Shivapuri Forest Foothills, Kathmandu (1,550m)"
        onClose={onClose}
      />

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
          {/* Period Filter Buttons */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2 overflow-x-auto">
              {['All', 'Morning', 'Midday', 'Afternoon', 'Evening'].map((p) => (
                <button
                  key={p}
                  onClick={() => setFilterPeriod(p)}
                  className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
                    filterPeriod === p
                      ? 'bg-[#2C392D] text-white shadow-xs'
                      : 'bg-white hover:bg-stone-100 text-stone-700 border border-stone-200'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            <div className="text-xs text-stone-500 font-mono">
              Live from <span className="font-semibold text-emerald-700">GET /api/schedule</span>
            </div>
          </div>

          {/* Schedule Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {scheduleData.map((item) => (
              <div
                key={item.id}
                className="p-5 rounded-2xl bg-white border border-stone-200/90 shadow-xs hover:shadow-md transition-all flex items-start gap-4"
              >
                <div className="p-3 rounded-xl bg-stone-100 shrink-0 mt-0.5">
                  <SchedulePeriodIcon period={item.period} />
                </div>

                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-[#2C392D] text-sm">
                      {item.time}
                    </span>
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700 font-medium border border-stone-200">
                      {item.tag}
                    </span>
                  </div>

                  <h4 className="font-serif text-base font-bold text-[#202920]">
                    {item.sessionName}
                  </h4>

                  {item.nepaliName && (
                    <p className="text-xs text-stone-400 font-serif">
                      {item.nepaliName}
                    </p>
                  )}

                  <p className="text-xs text-stone-600 font-sans leading-relaxed">
                    {item.description}
                  </p>

                  <div className="flex items-center justify-between text-[11px] text-stone-500 pt-1 border-t border-stone-100">
                    <span>Focus: <strong className="text-stone-700">{item.focus}</strong></span>
                    <span>Instructor: <strong className="text-[#2C392D]">{item.instructor}</strong></span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Ashram Guidelines Notice & Book Mat CTA */}
          <div className="p-6 rounded-2xl bg-[#2C392D] text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
            <div className="space-y-1">
              <h4 className="font-serif text-lg font-bold">
                Drop-in Sadhana & Ashram Mat Reservations
              </h4>
              <p className="text-xs text-stone-300">
                All retreat guests enjoy full access to daily morning Shatkarma, classical Hatha, herbal tea, and Tibetan singing bowl meditation.
              </p>
            </div>

            <button
              onClick={() => {
                onClose();
                onBookMat();
              }}
              className="w-full sm:w-auto px-6 py-3 rounded-full bg-white hover:bg-stone-100 text-[#2C392D] font-medium text-xs tracking-wide shadow-md whitespace-nowrap flex items-center justify-center gap-2"
            >
              <Calendar className="w-4 h-4" />
              <span>Reserve Sanctuary Spot</span>
            </button>
          </div>
        </div>
    </ModalShell>
  );
};
