import React, { useState, useEffect } from 'react';
import { BackgroundVideo } from './components/BackgroundVideo';
import { Navbar } from './components/Navbar';
import { HeroContent } from './components/HeroContent';
import { OnPageSections } from './components/OnPageSections';
import { VideoModal } from './components/VideoModal';
import { ProgramsModal } from './components/ProgramsModal';
import { CommunityModal } from './components/CommunityModal';
import { RetreatsModal } from './components/RetreatsModal';
import { JournalModal } from './components/JournalModal';
import { AboutModal } from './components/AboutModal';
import { PackagesExplorerModal } from './components/PackagesExplorerModal';
import { BookingModal } from './components/BookingModal';
import { ScheduleModal } from './components/ScheduleModal';
import { ApiConsoleModal } from './components/ApiConsoleModal';
import { AdminDashboardModal } from './components/AdminDashboardModal';
import { ModalType, YogaPackage } from './types';

export default function App() {
  const [activeModal, setActiveModal] = useState<ModalType>('none');
  const [selectedPackageForBooking, setSelectedPackageForBooking] = useState<YogaPackage | null>(null);
  const [refreshKey, setRefreshKey] = useState<number>(0);

  // Close modals on ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveModal('none');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleOpenBooking = (pkg?: YogaPackage) => {
    if (pkg) {
      setSelectedPackageForBooking(pkg);
    }
    setActiveModal('booking');
  };

  const handleRefreshGlobalData = () => {
    setRefreshKey((k) => k + 1);
  };

  return (
    <div className="relative min-h-[100dvh] w-full bg-[#182019] text-[#202920] selection:bg-[#2C392D] selection:text-white">
      {/* 1. Dual-Video Background Cross-fade Engine */}
      <BackgroundVideo />

      {/* 2. Top Navigation Bar with Happy Yoga Nepal Branding */}
      <Navbar 
        onOpenModal={(modal) => setActiveModal(modal)} 
        activeModal={activeModal}
      />

      {/* 3. Center Hero Section with Luxury Video Background */}
      <main id="main-content" className="relative z-10 w-full min-h-[100dvh] flex items-center justify-center">
        <HeroContent onOpenModal={(modal) => setActiveModal(modal)} />
      </main>

      {/* 4. On-Page Full-Stack Showcase Sections (Packages, Ashram Timetable, In-Page Booking Calculator, API status) */}
      <OnPageSections
        key={refreshKey}
        onOpenBooking={handleOpenBooking}
        onOpenModal={(modal) => setActiveModal(modal)}
      />

      {/* ========================================== */}
      {/* 5. INTERACTIVE FULL-STACK MODALS */}
      {/* ========================================== */}

      {/* Ashram Administration & Full CRUD Portal (Login & Management) */}
      <AdminDashboardModal
        isOpen={activeModal === 'admin'}
        onClose={() => setActiveModal('none')}
        onRefreshGlobalData={handleRefreshGlobalData}
      />

      {/* Happy Yoga Nepal Full Packages & Itineraries Explorer Modal */}
      <PackagesExplorerModal
        key={`pkg-exp-${refreshKey}`}
        isOpen={
          activeModal === 'packages' ||
          activeModal === 'ttc' ||
          activeModal === 'treks' ||
          activeModal === 'sound-healing' ||
          activeModal === 'programs' ||
          activeModal === 'retreats'
        }
        initialCategory={
          activeModal === 'ttc'
            ? 'ttc'
            : activeModal === 'treks'
            ? 'trek'
            : activeModal === 'sound-healing'
            ? 'sound-healing'
            : activeModal === 'retreats'
            ? 'retreat'
            : 'all'
        }
        onClose={() => setActiveModal('none')}
        onSelectPackageForBooking={(pkg) => handleOpenBooking(pkg)}
      />

      {/* Live Direct Ashram Booking Modal (Connected to Express POST /api/bookings) */}
      <BookingModal
        isOpen={activeModal === 'booking'}
        preSelectedPackage={selectedPackageForBooking}
        onClose={() => {
          setActiveModal('none');
          setSelectedPackageForBooking(null);
        }}
      />

      {/* Live Daily Ashram Sadhana Schedule Modal (Connected to Express GET /api/schedule) */}
      <ScheduleModal
        key={`sch-${refreshKey}`}
        isOpen={activeModal === 'schedule'}
        onClose={() => setActiveModal('none')}
        onBookMat={() => handleOpenBooking()}
      />

      {/* Live Full-Stack Express REST API Console Playground */}
      <ApiConsoleModal
        isOpen={activeModal === 'api-console'}
        onClose={() => setActiveModal('none')}
      />

      {/* Video Preview Modal */}
      <VideoModal
        isOpen={activeModal === 'video'}
        onClose={() => setActiveModal('none')}
      />

      {/* Community / Newsletter Modal */}
      <CommunityModal
        isOpen={activeModal === 'community'}
        onClose={() => setActiveModal('none')}
      />

      {/* Journal Modal */}
      <JournalModal
        isOpen={activeModal === 'journal'}
        onClose={() => setActiveModal('none')}
      />

      {/* About Raniban & Contact Modal (Connected to POST /api/inquiries) */}
      <AboutModal
        isOpen={activeModal === 'about' || activeModal === 'contact'}
        initialTab={activeModal === 'contact' ? 'contact' : 'about'}
        onClose={() => setActiveModal('none')}
      />
    </div>
  );
}
