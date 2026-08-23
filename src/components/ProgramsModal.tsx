import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, Star, Clock, Calendar, ArrowRight, UserCheck, ShieldCheck } from 'lucide-react';
import { Program } from '../types';
import { wellnessPrograms } from '../data/programsData';

interface ProgramsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProgram?: (program: Program) => void;
}

export const ProgramsModal: React.FC<ProgramsModalProps> = ({ isOpen, onClose }) => {
  const [selectedProgram, setSelectedProgram] = useState<Program>(wellnessPrograms[0]);
  const [enrolledProgramId, setEnrolledProgramId] = useState<string | null>(null);
  const [filterDays, setFilterDays] = useState<number | 'all'>('all');
  const [isSuccessNotification, setIsSuccessNotification] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
      setIsSuccessNotification(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredPrograms = filterDays === 'all' 
    ? wellnessPrograms 
    : wellnessPrograms.filter(p => p.days === filterDays);

  const handleEnroll = (program: Program) => {
    setEnrolledProgramId(program.id);
    setIsSuccessNotification(true);
  };

  return (
    <div
      id="programs-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        id="programs-modal-container"
        className="relative w-full max-w-5xl bg-[#FAF8F5] text-[#202920] rounded-3xl shadow-2xl border border-stone-200/80 overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between px-6 sm:px-8 py-5 border-b border-[#2C392D]/10 bg-white/70">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold tracking-widest uppercase text-[#39493A]">
                Mindful Curriculum
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#2C392D]/10 text-[#2C392D] text-[10px] font-medium">
                Live & Guided
              </span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#202920] font-normal mt-0.5">
              Explore Guided Wellness Programs
            </h2>
          </div>

          <button
            id="close-programs-modal-btn"
            onClick={onClose}
            className="p-2 rounded-full text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-colors"
            aria-label="Close Programs Explorer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Pills */}
        <div className="px-6 sm:px-8 py-3 bg-stone-100/60 border-b border-[#2C392D]/5 flex items-center gap-2 overflow-x-auto">
          <span className="text-xs font-medium text-stone-500 mr-2 shrink-0">Duration:</span>
          {(['all', 7, 14, 21] as const).map((days) => (
            <button
              key={String(days)}
              onClick={() => setFilterDays(days)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all shrink-0 ${
                filterDays === days
                  ? 'bg-[#2C392D] text-white shadow-xs'
                  : 'bg-white text-stone-600 hover:bg-white/80 border border-stone-200'
              }`}
            >
              {days === 'all' ? 'All Journeys' : `${days}-Day Immersion`}
            </button>
          ))}
        </div>

        {/* Success Confirmation Toast */}
        {isSuccessNotification && (
          <div className="px-6 py-3 bg-[#39493A] text-white flex items-center justify-between text-xs sm:text-sm animate-slideDown">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-300" />
              <span>
                You have been reserved for <strong>{selectedProgram.title}</strong>! Check your inbox for orientation materials.
              </span>
            </div>
            <button
              onClick={() => setIsSuccessNotification(false)}
              className="text-white/80 hover:text-white text-xs underline ml-4"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Main 2-Column Split: Program Selector (Left) + Detailed Syllabus (Right) */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-stone-200">
          {/* Programs List Column */}
          <div className="md:col-span-5 p-4 sm:p-6 space-y-3 bg-[#F5F2EC]/60 overflow-y-auto">
            {filteredPrograms.map((prog) => {
              const isSelected = selectedProgram.id === prog.id;
              const isEnrolled = enrolledProgramId === prog.id;

              return (
                <div
                  key={prog.id}
                  id={`program-card-${prog.id}`}
                  onClick={() => setSelectedProgram(prog)}
                  className={`p-4 rounded-2xl cursor-pointer transition-all duration-200 border ${
                    isSelected
                      ? 'bg-white border-[#2C392D] shadow-md ring-1 ring-[#2C392D]/20 -translate-y-0.5'
                      : 'bg-white/70 border-stone-200/80 hover:bg-white hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold px-2.5 py-0.5 rounded-full bg-[#2C392D]/10 text-[#2C392D]">
                      {prog.duration}
                    </span>
                    <span className="text-stone-500 flex items-center gap-1 font-medium">
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                      {prog.rating} ({prog.reviewsCount})
                    </span>
                  </div>

                  <h3 className="font-serif text-lg font-medium text-[#202920] mt-1 leading-snug">
                    {prog.title}
                  </h3>

                  <p className="text-xs text-stone-600 font-sans mt-1.5 line-clamp-2">
                    {prog.description}
                  </p>

                  <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-stone-100 text-xs text-stone-500">
                    <div className="flex items-center gap-1.5">
                      <img
                        src={prog.instructor.avatar}
                        alt={prog.instructor.name}
                        className="w-5 h-5 rounded-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <span className="truncate max-w-[130px]">{prog.instructor.name}</span>
                    </div>
                    {isEnrolled ? (
                      <span className="text-emerald-700 font-medium flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Enrolled
                      </span>
                    ) : (
                      <span className="text-[#2C392D] font-medium flex items-center gap-0.5">
                        View <ArrowRight className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Program Detail Column */}
          <div className="md:col-span-7 p-6 sm:p-8 bg-[#FAF8F5] overflow-y-auto space-y-6">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#39493A] font-semibold tracking-wider uppercase">
                <span>{selectedProgram.category}</span>
                <span>•</span>
                <span>{selectedProgram.level}</span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl text-[#202920] font-normal mt-1 leading-tight">
                {selectedProgram.title}
              </h3>
              <p className="text-sm text-stone-700 font-sans mt-3 leading-relaxed">
                {selectedProgram.description}
              </p>
            </div>

            {/* Instructor Box */}
            <div className="p-4 rounded-2xl bg-white border border-stone-200/80 flex items-center gap-4">
              <img
                src={selectedProgram.instructor.avatar}
                alt={selectedProgram.instructor.name}
                className="w-12 h-12 rounded-full object-cover border border-[#2C392D]/20 shadow-xs"
                referrerPolicy="no-referrer"
              />
              <div>
                <div className="text-xs text-stone-500 uppercase tracking-wider font-semibold">
                  Lead Guide & Mentor
                </div>
                <div className="font-serif text-base font-semibold text-[#202920]">
                  {selectedProgram.instructor.name}
                </div>
                <div className="text-xs text-stone-600 font-sans">
                  {selectedProgram.instructor.role}
                </div>
              </div>
            </div>

            {/* Curriculum Highlights */}
            <div className="space-y-3">
              <h4 className="font-serif text-lg font-medium text-[#202920] flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#2C392D]" />
                <span>Daily Practice Breakdown</span>
              </h4>

              <div className="space-y-2">
                {selectedProgram.curriculum.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white/70 border border-stone-100 text-xs text-stone-800"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#39493A] shrink-0 mt-0.5" />
                    <span className="leading-snug">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Bar */}
            <div className="pt-4 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-stone-500 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#39493A]" />
                <span>Lifetime access + Community Sangha circles included</span>
              </div>

              <button
                id="enroll-selected-program-btn"
                onClick={() => handleEnroll(selectedProgram)}
                className="w-full sm:w-auto px-7 py-3 rounded-full bg-[#2C392D] hover:bg-[#1E281F] text-white text-sm font-medium tracking-wide shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
              >
                <UserCheck className="w-4 h-4" />
                <span>
                  {enrolledProgramId === selectedProgram.id ? 'Already Enrolled' : 'Begin This Journey →'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
