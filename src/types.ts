export type PackageCategory = 
  | 'all'
  | 'ttc'
  | 'retreat'
  | 'trek'
  | 'sound-healing'
  | 'daily-classes';

export interface YogaPackage {
  id: string;
  slug: string;
  title: string;
  nepaliTitle?: string;
  category: 'ttc' | 'retreat' | 'trek' | 'sound-healing' | 'daily-classes';
  duration: string;
  days: number;
  location: string;
  altitude?: string;
  priceUSD: number;
  priceNPR: number;
  badge: string;
  rating: number;
  reviewsCount: number;
  image: string;
  summary: string;
  description: string;
  highlights: string[];
  inclusions: string[];
  exclusions: string[];
  itinerary: {
    day: string;
    title: string;
    description: string;
  }[];
  leadInstructor: {
    name: string;
    title: string;
    bio: string;
    avatar: string;
  };
  suitableFor: string;
  certification?: string;
}

export type RoomType = 'Shared Sangha Room' | 'Private Himalayan Room' | 'Deluxe Mountain Cottage';

export interface BookingSubmission {
  packageId: string;
  packageName: string;
  fullName: string;
  email: string;
  whatsappPhone: string;
  country: string;
  arrivalDate: string;
  participants: number;
  roomType: RoomType;
  dietaryPreference: 'Sattvic Vegetarian' | 'Vegan' | 'Gluten-Free' | 'Standard';
  experienceLevel: 'Beginner' | 'Intermediate' | 'Advanced' | 'Yoga Teacher';
  specialNotes?: string;
  airportPickup: boolean;
}

export interface BookingRecord extends BookingSubmission {
  id: string;
  bookingRef: string;
  totalPriceUSD: number;
  status: 'confirmed' | 'pending' | 'cancelled' | 'completed';
  createdAt: string;
  adminNotes?: string;
}

export interface ScheduleItem {
  id: string;
  time: string;
  period: 'Morning' | 'Midday' | 'Afternoon' | 'Evening';
  sessionName: string;
  nepaliName?: string;
  instructor: string;
  description: string;
  focus: string;
  tag: string;
}

export interface InquirySubmission {
  id?: string;
  name: string;
  email: string;
  phone?: string;
  interest: string;
  dates?: string;
  message: string;
  status?: 'unread' | 'responded' | 'archived';
  adminNotes?: string;
  createdAt?: string;
}

export interface AdminStats {
  totalRevenueUSD: number;
  totalBookings: number;
  confirmedBookings: number;
  pendingBookings: number;
  totalPackages: number;
  totalInquiries: number;
  unreadInquiries: number;
  scheduleSessions: number;
  newsletterSubscribers: number;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'superadmin' | 'ashram-manager' | 'receptionist';
  token?: string;
}

export type ModalType = 
  | 'none' 
  | 'video' 
  | 'packages' 
  | 'booking' 
  | 'schedule' 
  | 'ttc' 
  | 'retreats' 
  | 'treks' 
  | 'sound-healing' 
  | 'api-console' 
  | 'community' 
  | 'about' 
  | 'programs' 
  | 'journal' 
  | 'contact'
  | 'admin';

export interface Program {
  id: string;
  title: string;
  duration: string;
  days?: number;
  level: string;
  category: string;
  description: string;
  instructor: {
    name: string;
    role: string;
    avatar: string;
  };
  rating?: number;
  reviewsCount?: number;
  curriculum?: string[];
  schedule?: { day: string; topic: string; duration: string }[];
  benefits?: string[];
  image?: string;
}

export interface Retreat {
  id: string;
  title: string;
  location: string;
  dates: string;
  duration: string;
  price: string;
  description: string;
  highlights: string[];
  image: string;
  spotsLeft: number;
}

export interface JournalArticle {
  id: string;
  title: string;
  author: string;
  readTime: string;
  date: string;
  category: string;
  excerpt: string;
  content: string | string[];
  image?: string;
}

export type AppViewMode = 'full' | 'hero' | 'api-docs';
