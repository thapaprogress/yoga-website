import 'dotenv/config';
import crypto from 'crypto';
import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { happyYogaPackages as defaultPackages, dailyAshramSchedule as defaultSchedule } from './src/data/happyYogaData';
import { 
  BookingRecord, 
  BookingSubmission, 
  InquirySubmission, 
  YogaPackage, 
  ScheduleItem,
  AdminStats,
  AdminUser
} from './src/types';

// ==========================================
// IN-MEMORY LIVE DATABASES (CRUD Enabled)
// ==========================================

let packagesDatabase: YogaPackage[] = JSON.parse(JSON.stringify(defaultPackages));
let scheduleDatabase: ScheduleItem[] = JSON.parse(JSON.stringify(defaultSchedule));

let bookingsDatabase: BookingRecord[] = [
  {
    id: 'HYN-BK-1001',
    bookingRef: 'HYN-89214',
    packageId: 'ttc-200hr',
    packageName: '200-Hour Yoga Teacher Training Course (TTC)',
    fullName: 'Sophia Martinez',
    email: 'sophia.m@wellnessjourney.com',
    whatsappPhone: '+1 (415) 890-3412',
    country: 'United States',
    arrivalDate: '2026-09-01',
    participants: 1,
    roomType: 'Private Himalayan Room',
    dietaryPreference: 'Sattvic Vegetarian',
    experienceLevel: 'Intermediate',
    airportPickup: true,
    specialNotes: 'Looking forward to the sacred fire ceremony and learning Hatha from Guru Atma.',
    totalPriceUSD: 1668,
    status: 'confirmed',
    adminNotes: 'Airport pickup arranged with driver Tenzing (Vehicle: Scorpio BA 2 JA 4412)',
    createdAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
  },
  {
    id: 'HYN-BK-1002',
    bookingRef: 'HYN-77341',
    packageId: 'retreat-7day-raniban',
    packageName: '7-Day Meditation, Yoga & Healing Retreat in Raniban',
    fullName: 'Liam Chen',
    email: 'liam.chen@singapore.sg',
    whatsappPhone: '+65 9123 4567',
    country: 'Singapore',
    arrivalDate: '2026-09-15',
    participants: 2,
    roomType: 'Deluxe Mountain Cottage',
    dietaryPreference: 'Vegan',
    experienceLevel: 'Beginner',
    airportPickup: true,
    specialNotes: 'Interested in singing bowl therapy and guided hikes in Shivapuri forest.',
    totalPriceUSD: 1404,
    status: 'confirmed',
    adminNotes: 'Assigned Cottage #3 with private balcony overlooking the forest.',
    createdAt: new Date(Date.now() - 3600000 * 18).toISOString(),
  },
  {
    id: 'HYN-BK-1003',
    bookingRef: 'HYN-44219',
    packageId: 'trek-7day-poonhill',
    packageName: '7-Day Annapurna Poonhill Sunrise Yoga Trek',
    fullName: 'Elena Rostova',
    email: 'elena.rostova@prague.cz',
    whatsappPhone: '+420 776 123 456',
    country: 'Czech Republic',
    arrivalDate: '2026-10-05',
    participants: 1,
    roomType: 'Shared Sangha Room',
    dietaryPreference: 'Gluten-Free',
    experienceLevel: 'Advanced',
    airportPickup: false,
    specialNotes: 'Bringing own lightweight yoga mat and trekking poles.',
    totalPriceUSD: 850,
    status: 'pending',
    adminNotes: 'Waiting for international flight arrival schedule.',
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
];

let inquiriesDatabase: InquirySubmission[] = [
  {
    id: 'INQ-501',
    name: 'Emma Watson',
    email: 'emma@mindfultraveler.co.uk',
    phone: '+44 7700 900077',
    interest: '200-Hour YTT & Mardi Himal Trek combination',
    dates: 'October 2026',
    message: 'Can I combine the 21-day 200h YTT with the Mardi Himal yoga trek directly afterwards?',
    status: 'unread',
    adminNotes: 'Needs combo discount quote (10% off trek).',
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
  },
  {
    id: 'INQ-502',
    name: 'Marcus Aurel',
    email: 'marcus.yoga@berlin.de',
    phone: '+49 170 555 4321',
    interest: 'Tibetan Singing Bowl Master Class',
    dates: 'November 2026',
    message: 'Are sound healing practitioner certificates recognized for sound therapy studios in Germany?',
    status: 'responded',
    adminNotes: 'Emailed certification syllabus and syllabus accreditation brochure.',
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
  }
];

let newsletterSubscribers: { email: string; subscribedAt: string }[] = [
  { email: 'yogi.namaste@happyyoganepal.com', subscribedAt: new Date(Date.now() - 86400000 * 10).toISOString() },
  { email: 'thapaprogress15@gmail.com', subscribedAt: new Date(Date.now() - 86400000 * 2).toISOString() },
  { email: 'sarah.wanderer@gmail.com', subscribedAt: new Date(Date.now() - 86400000).toISOString() },
];

// ==========================================
// ADMIN AUTHENTICATION
// ==========================================

const SESSION_TTL_MS = 8 * 3600 * 1000;

type AdminSession = { user: AdminUser; expiresAt: number };
const activeAdminSessions = new Map<string, AdminSession>();

interface AdminAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  role: AdminUser['role'];
}

// Admin credentials are supplied through the environment, never committed to source.
const ADMIN_ACCOUNTS: AdminAccount[] = [
  {
    id: 'adm-001',
    name: process.env.ADMIN_NAME || 'Ashram Administrator',
    email: (process.env.ADMIN_EMAIL || '').trim().toLowerCase(),
    password: process.env.ADMIN_PASSWORD || '',
    role: 'superadmin' as const,
  },
  {
    id: 'adm-002',
    name: process.env.MANAGER_NAME || 'Ashram Coordinator',
    email: (process.env.MANAGER_EMAIL || '').trim().toLowerCase(),
    password: process.env.MANAGER_PASSWORD || '',
    role: 'ashram-manager' as const,
  },
].filter((acc) => acc.email.length > 0 && acc.password.length > 0);

function constantTimeEquals(a: string, b: string) {
  const aHash = crypto.createHash('sha256').update(a).digest();
  const bHash = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(aHash, bHash);
}

function extractToken(req: Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) return authHeader.substring(7);
  const headerToken = req.headers['x-admin-token'];
  return typeof headerToken === 'string' ? headerToken : undefined;
}

function resolveSession(req: Request): AdminUser | null {
  const token = extractToken(req);
  if (!token) return null;

  const session = activeAdminSessions.get(token);
  if (!session) return null;

  if (session.expiresAt < Date.now()) {
    activeAdminSessions.delete(token);
    return null;
  }

  return session.user;
}

function authenticateAdmin(req: Request, res: Response, next: NextFunction) {
  if (!resolveSession(req)) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized. Admin credentials required to access this endpoint.',
      code: 'AUTH_REQUIRED'
    });
  }

  next();
}

// ==========================================
// INPUT VALIDATION & RATE LIMITING HELPERS
// ==========================================

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function cleanString(value: unknown, maxLength = 500): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim().replace(/[\u0000-\u001f\u007f]/g, '');
  return trimmed.length > 0 ? trimmed.slice(0, maxLength) : undefined;
}

function isValidEmail(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 254 && EMAIL_PATTERN.test(value.trim());
}

function isValidDate(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
}

/** Copies only the whitelisted keys of `body`, so clients cannot overwrite server-owned fields. */
function pickFields<T extends object>(body: unknown, allowed: readonly (keyof T & string)[]): Partial<T> {
  const result: Partial<T> = {};
  if (!body || typeof body !== 'object') return result;

  for (const key of allowed) {
    const value = (body as Record<string, unknown>)[key];
    if (value !== undefined) {
      (result as Record<string, unknown>)[key] = value;
    }
  }

  return result;
}

function rateLimiter(maxRequests: number, windowMs: number) {
  const hits = new Map<string, { count: number; resetAt: number }>();

  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip || 'unknown';
    const now = Date.now();
    const entry = hits.get(key);

    if (!entry || entry.resetAt < now) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    entry.count += 1;
    if (entry.count > maxRequests) {
      return res.status(429).json({ success: false, error: 'Too many requests. Please try again later.' });
    }

    next();
  };
}

const BOOKING_STATUSES: BookingRecord['status'][] = ['confirmed', 'pending', 'cancelled', 'completed'];
const ROOM_TYPES: BookingSubmission['roomType'][] = ['Shared Sangha Room', 'Private Himalayan Room', 'Deluxe Mountain Cottage'];
const DIETARY_PREFERENCES: BookingSubmission['dietaryPreference'][] = ['Sattvic Vegetarian', 'Vegan', 'Gluten-Free', 'Standard'];
const EXPERIENCE_LEVELS: BookingSubmission['experienceLevel'][] = ['Beginner', 'Intermediate', 'Advanced', 'Yoga Teacher'];

/** Returns `value` when it is one of `allowed`, otherwise `fallback`. */
function pickEnum<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

const PACKAGE_EDITABLE_FIELDS = [
  'slug', 'title', 'nepaliTitle', 'category', 'duration', 'days', 'location', 'altitude',
  'priceUSD', 'priceNPR', 'badge', 'rating', 'reviewsCount', 'image', 'summary', 'description',
  'highlights', 'inclusions', 'exclusions', 'itinerary', 'leadInstructor', 'suitableFor', 'certification',
] as const;

const BOOKING_SUBMISSION_FIELDS = [
  'packageId', 'fullName', 'email', 'whatsappPhone', 'country', 'arrivalDate', 'participants',
  'roomType', 'dietaryPreference', 'experienceLevel', 'airportPickup', 'specialNotes',
] as const;

const BOOKING_EDITABLE_FIELDS = [
  'status', 'adminNotes', 'arrivalDate', 'participants', 'roomType', 'dietaryPreference',
  'experienceLevel', 'airportPickup', 'specialNotes', 'totalPriceUSD',
] as const;

const SCHEDULE_EDITABLE_FIELDS = [
  'time', 'period', 'sessionName', 'nepaliName', 'instructor', 'description', 'focus', 'tag',
] as const;

const INQUIRY_EDITABLE_FIELDS = ['status', 'adminNotes'] as const;

const loginRateLimiter = rateLimiter(10, 15 * 60 * 1000);
const publicWriteRateLimiter = rateLimiter(30, 15 * 60 * 1000);

function serverError(res: Response, context: string, err: unknown) {
  console.error(`[ERROR] ${context}:`, err);
  return res.status(500).json({ success: false, error: 'An unexpected server error occurred.' });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '100kb' }));

  app.disable('x-powered-by');

  // Request logger
  app.use((req, res, next) => {
    if (req.path.startsWith('/api')) {
      console.log(`[API] ${req.method} ${req.path} - ${new Date().toLocaleTimeString()}`);
    }
    next();
  });

  // ==========================================
  // 1. HEALTH & METADATA
  // ==========================================
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'Happy Yoga Nepal Full-Stack CRUD Engine',
      sanctuary: {
        location: 'Raniban Sanctuary, Shivapuri Foothills, Kathmandu, Nepal',
        altitude: '1,550m above sea level',
        founder: 'Guru Atma Swami (E-RYT 500)',
        accreditation: 'Yoga Alliance USA Certified School (RYS 200/500)',
      },
      timestamp: new Date().toISOString(),
    });
  });

  // Endpoint catalogue (admin only: reveals the private management surface)
  app.get('/api/admin/endpoints', authenticateAdmin, (req, res) => {
    res.json({
      success: true,
      endpoints: [
        'POST /api/admin/login',
        'GET /api/admin/verify',
        'POST /api/admin/logout',
        'GET /api/admin/stats',
        'GET /api/packages',
        'POST /api/packages (CRUD Create)',
        'PUT /api/packages/:id (CRUD Update)',
        'DELETE /api/packages/:id (CRUD Delete)',
        'GET /api/bookings',
        'POST /api/bookings (CRUD Create)',
        'PUT /api/bookings/:id (CRUD Update Status)',
        'DELETE /api/bookings/:id (CRUD Delete)',
        'GET /api/schedule',
        'POST /api/schedule (CRUD Create)',
        'PUT /api/schedule/:id (CRUD Update)',
        'DELETE /api/schedule/:id (CRUD Delete)',
        'GET /api/inquiries',
        'POST /api/inquiries (CRUD Create)',
        'PUT /api/inquiries/:id (CRUD Update)',
        'DELETE /api/inquiries/:id (CRUD Delete)',
      ],
    });
  });

  // ==========================================
  // 2. ADMIN AUTHENTICATION & STATS
  // ==========================================

  // POST Admin Login
  app.post('/api/admin/login', loginRateLimiter, (req, res) => {
    try {
      const { email, username, password } = req.body ?? {};
      const userIdentifier = String(email || username || '').trim().toLowerCase();
      const inputPassword = String(password || '');

      if (!userIdentifier || !inputPassword) {
        return res.status(400).json({
          success: false,
          error: 'Please provide admin username/email and password.',
        });
      }

      if (ADMIN_ACCOUNTS.length === 0) {
        console.error('[AUTH] No admin accounts configured. Set ADMIN_EMAIL and ADMIN_PASSWORD.');
        return res.status(503).json({
          success: false,
          error: 'Admin authentication is not configured on this server.',
        });
      }

      const account = ADMIN_ACCOUNTS.find((acc) => acc.email === userIdentifier);
      if (!account || !constantTimeEquals(account.password, inputPassword)) {
        console.warn(`[AUTH] Failed admin login attempt for '${userIdentifier}' from ${req.ip}`);
        return res.status(401).json({ success: false, error: 'Invalid credentials.' });
      }

      const token = crypto.randomBytes(32).toString('hex');
      const userObj: AdminUser = {
        id: account.id,
        name: account.name,
        email: account.email,
        role: account.role,
        token,
      };

      activeAdminSessions.set(token, { user: userObj, expiresAt: Date.now() + SESSION_TTL_MS });

      console.log(`[AUTH] Admin login successful: ${userObj.email}`);

      res.json({
        success: true,
        message: `Welcome, ${userObj.name}! Logged in to Happy Yoga Nepal Admin Control.`,
        token,
        user: userObj,
      });
    } catch (err) {
      return serverError(res, 'POST /api/admin/login', err);
    }
  });

  // GET Verify Token
  app.get('/api/admin/verify', (req, res) => {
    const user = resolveSession(req);
    if (user) {
      return res.json({ success: true, valid: true, user });
    }

    res.status(401).json({ success: false, valid: false, error: 'Session expired or invalid.' });
  });

  // POST Admin Logout
  app.post('/api/admin/logout', (req, res) => {
    const token = extractToken(req);
    if (token) {
      activeAdminSessions.delete(token);
    }
    res.json({ success: true, message: 'Logged out successfully.' });
  });

  // GET Admin Overview Stats
  app.get('/api/admin/stats', authenticateAdmin, (req, res) => {
    const totalRev = bookingsDatabase
      .filter((b) => b.status === 'confirmed' || b.status === 'completed')
      .reduce((sum, b) => sum + (b.totalPriceUSD || 0), 0);

    const confirmedCount = bookingsDatabase.filter((b) => b.status === 'confirmed').length;
    const pendingCount = bookingsDatabase.filter((b) => b.status === 'pending').length;
    const unreadInq = inquiriesDatabase.filter((i) => i.status === 'unread').length;

    const stats: AdminStats = {
      totalRevenueUSD: totalRev,
      totalBookings: bookingsDatabase.length,
      confirmedBookings: confirmedCount,
      pendingBookings: pendingCount,
      totalPackages: packagesDatabase.length,
      totalInquiries: inquiriesDatabase.length,
      unreadInquiries: unreadInq,
      scheduleSessions: scheduleDatabase.length,
      newsletterSubscribers: newsletterSubscribers.length + 1240,
    };

    res.json({ success: true, stats });
  });

  // ==========================================
  // 3. PACKAGES CRUD (Create, Read, Update, Delete)
  // ==========================================

  // READ All Packages
  app.get('/api/packages', (req, res) => {
    const { category, search } = req.query;
    let results = [...packagesDatabase];

    if (category && category !== 'all') {
      results = results.filter((pkg) => pkg.category === category);
    }

    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      results = results.filter(
        (pkg) =>
          pkg.title.toLowerCase().includes(q) ||
          pkg.description.toLowerCase().includes(q) ||
          pkg.location.toLowerCase().includes(q) ||
          (pkg.nepaliTitle && pkg.nepaliTitle.toLowerCase().includes(q)) ||
          pkg.highlights.some((h) => h.toLowerCase().includes(q))
      );
    }

    res.json({
      success: true,
      count: results.length,
      categoryFilter: category || 'all',
      packages: results,
    });
  });

  // READ Single Package
  app.get('/api/packages/:id', (req, res) => {
    const { id } = req.params;
    const pkg = packagesDatabase.find((p) => p.id === id || p.slug === id);

    if (!pkg) {
      return res.status(404).json({
        success: false,
        error: `Package '${id}' not found at Happy Yoga Nepal.`,
      });
    }

    res.json({ success: true, package: pkg });
  });

  // CREATE New Package (CRUD: Create)
  app.post('/api/packages', authenticateAdmin, (req, res) => {
    try {
      const body = req.body;
      if (!body.title || !body.priceUSD) {
        return res.status(400).json({ success: false, error: 'Package title and priceUSD are required.' });
      }

      const slug = body.slug || body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const newId = body.id || `pkg-${Date.now()}`;

      const newPackage: YogaPackage = {
        id: newId,
        slug,
        title: body.title,
        nepaliTitle: body.nepaliTitle || 'प्रामाणिक ध्यान तथा योग',
        category: body.category || 'retreat',
        duration: body.duration || `${body.days || 7} Days`,
        days: Number(body.days) || 7,
        location: body.location || 'Raniban Sanctuary, Kathmandu (1,550m)',
        altitude: body.altitude || '1,550m',
        priceUSD: Number(body.priceUSD) || 750,
        priceNPR: Number(body.priceNPR) || Math.round(Number(body.priceUSD || 750) * 134),
        badge: body.badge || 'New Ashram Offering',
        rating: Number(body.rating) || 5.0,
        reviewsCount: Number(body.reviewsCount) || 1,
        image: body.image || 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=1200&q=80',
        summary: body.summary || 'Transformative Himalayan yogic experience led by Himalayan masters.',
        description: body.description || body.summary || 'Traditional Hatha, Pranayama, and Shivapuri forest walks.',
        highlights: Array.isArray(body.highlights) && body.highlights.length > 0 ? body.highlights : [
          'Daily Shatkarma & classical Hatha sessions',
          'Organic vegetarian sattvic meals with mountain herbal teas',
          'Shivapuri National Park meditation hikes',
          'Tibetan singing bowl sound immersion'
        ],
        inclusions: Array.isArray(body.inclusions) && body.inclusions.length > 0 ? body.inclusions : [
          'Eco-cottage accommodation at Raniban',
          '3 daily sattvic meals & herbal teas',
          'All yoga, pranayama, and sound meditation classes',
          'Kathmandu airport private pickup'
        ],
        exclusions: Array.isArray(body.exclusions) && body.exclusions.length > 0 ? body.exclusions : [
          'International airfare',
          'Personal travel insurance',
          'Personal laundry and boutique expenses'
        ],
        itinerary: Array.isArray(body.itinerary) && body.itinerary.length > 0 ? body.itinerary : [
          { day: 'Day 1', title: 'Arrival & Welcome Puja', description: 'Check-in, sanctuary tour, evening singing bowl bath.' },
          { day: 'Day 2-6', title: 'Ashram Sadhana & Forest Walks', description: 'Full daily routine with philosophy and silent walks.' },
          { day: 'Day 7', title: 'Closing Havan & Blessings', description: 'Sacred fire ceremony, certificate, and departure.' }
        ],
        leadInstructor: body.leadInstructor || {
          name: 'Guru Atma Swami',
          title: 'Founder & Senior Acharya (E-RYT 500)',
          bio: 'Born in the Himalayan foothills with over 25 years of monastic practice.',
          avatar: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=600&q=80'
        },
        suitableFor: body.suitableFor || 'All seekers, beginners, and seasoned practitioners.',
        certification: body.certification || 'Happy Yoga Nepal Certificate of Completion'
      };

      packagesDatabase.unshift(newPackage);
      console.log(`[CRUD: Packages] Created package: ${newPackage.title} (${newPackage.id})`);

      res.status(201).json({
        success: true,
        message: `Package '${newPackage.title}' created successfully!`,
        package: newPackage,
      });
    } catch (err) {
      return serverError(res, 'POST /api/packages', err);
    }
  });

  // UPDATE Package (CRUD: Update)
  app.put('/api/packages/:id', authenticateAdmin, (req, res) => {
    try {
      const { id } = req.params;
      const index = packagesDatabase.findIndex((p) => p.id === id || p.slug === id);

      if (index === -1) {
        return res.status(404).json({ success: false, error: `Package '${id}' not found.` });
      }

      const existing = packagesDatabase[index];
      const patch = pickFields<YogaPackage>(req.body, PACKAGE_EDITABLE_FIELDS);
      const updated: YogaPackage = {
        ...existing,
        ...patch,
        id: existing.id, // Preserve ID
        priceUSD: patch.priceUSD !== undefined ? Number(patch.priceUSD) : existing.priceUSD,
        priceNPR: patch.priceNPR !== undefined ? Number(patch.priceNPR) : Math.round((Number(patch.priceUSD) || existing.priceUSD) * 134),
        days: patch.days !== undefined ? Number(patch.days) : existing.days,
      };

      packagesDatabase[index] = updated;
      console.log(`[CRUD: Packages] Updated package: ${updated.title}`);

      res.json({
        success: true,
        message: `Package '${updated.title}' updated successfully.`,
        package: updated,
      });
    } catch (err) {
      return serverError(res, 'PUT /api/packages/:id', err);
    }
  });

  // DELETE Package (CRUD: Delete)
  app.delete('/api/packages/:id', authenticateAdmin, (req, res) => {
    try {
      const { id } = req.params;
      const index = packagesDatabase.findIndex((p) => p.id === id || p.slug === id);

      if (index === -1) {
        return res.status(404).json({ success: false, error: `Package '${id}' not found.` });
      }

      const deleted = packagesDatabase.splice(index, 1)[0];
      console.log(`[CRUD: Packages] Deleted package: ${deleted.title}`);

      res.json({
        success: true,
        message: `Package '${deleted.title}' deleted from Happy Yoga Nepal catalogue.`,
        package: deleted,
      });
    } catch (err) {
      return serverError(res, 'DELETE /api/packages/:id', err);
    }
  });

  // RESET Packages to default seed
  app.post('/api/packages/reset', authenticateAdmin, (req, res) => {
    packagesDatabase = JSON.parse(JSON.stringify(defaultPackages));
    res.json({ success: true, message: 'Packages reset to default Himalayan catalog.', count: packagesDatabase.length });
  });

  // ==========================================
  // 4. BOOKINGS CRUD (Create, Read, Update, Delete)
  // ==========================================

  // READ All Bookings (with filter) — guest PII, admin only
  app.get('/api/bookings', authenticateAdmin, (req, res) => {
    const { email, ref, status, search } = req.query;
    let list = [...bookingsDatabase];

    if (email) {
      list = list.filter((b) => b.email.toLowerCase() === String(email).toLowerCase());
    }
    if (ref) {
      list = list.filter((b) => b.bookingRef.toLowerCase().includes(String(ref).toLowerCase()));
    }
    if (status && status !== 'all') {
      list = list.filter((b) => b.status === status);
    }
    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      list = list.filter(
        (b) =>
          b.fullName.toLowerCase().includes(q) ||
          b.email.toLowerCase().includes(q) ||
          b.packageName.toLowerCase().includes(q) ||
          b.bookingRef.toLowerCase().includes(q) ||
          b.country.toLowerCase().includes(q)
      );
    }

    res.json({
      success: true,
      count: list.length,
      bookings: list,
    });
  });

  // READ Single Booking — guest PII, admin only
  app.get('/api/bookings/:id', authenticateAdmin, (req, res) => {
    const { id } = req.params;
    const booking = bookingsDatabase.find((b) => b.id === id || b.bookingRef === id);

    if (!booking) {
      return res.status(404).json({ success: false, error: `Booking '${id}' not found.` });
    }

    res.json({ success: true, booking });
  });

  // CREATE New Booking (CRUD: Create)
  app.post('/api/bookings', publicWriteRateLimiter, (req, res) => {
    try {
      const data = pickFields<BookingSubmission>(req.body, BOOKING_SUBMISSION_FIELDS);

      const packageId = cleanString(data.packageId, 100);
      const fullName = cleanString(data.fullName, 120);
      const email = isValidEmail(data.email) ? String(data.email).trim().toLowerCase() : undefined;

      if (!packageId || !fullName || !email || !isValidDate(data.arrivalDate)) {
        return res.status(400).json({
          success: false,
          error: 'Missing or invalid fields (packageId, fullName, email, arrivalDate as YYYY-MM-DD).',
        });
      }

      const pkg = packagesDatabase.find((p) => p.id === packageId || p.slug === packageId);
      if (!pkg) {
        return res.status(400).json({ success: false, error: `Package '${packageId}' does not exist.` });
      }

      const basePrice = pkg.priceUSD;
      const participants = Math.min(Math.max(Math.floor(Number(data.participants) || 1), 1), 20);

      // Calculate room price multiplier
      let roomMultiplier = 1;
      if (data.roomType === 'Private Himalayan Room') roomMultiplier = 1.15;
      if (data.roomType === 'Deluxe Mountain Cottage') roomMultiplier = 1.35;

      const totalPriceUSD = Math.round(basePrice * participants * roomMultiplier);
      const refRandom = Math.floor(10000 + Math.random() * 90000);

      const newBooking: BookingRecord = {
        id: `HYN-BK-${Date.now()}`,
        bookingRef: `HYN-${refRandom}`,
        packageId,
        packageName: pkg.title,
        fullName,
        email,
        whatsappPhone: cleanString(data.whatsappPhone, 40) || '',
        country: cleanString(data.country, 80) || '',
        arrivalDate: data.arrivalDate,
        roomType: pickEnum(data.roomType, ROOM_TYPES, 'Shared Sangha Room'),
        dietaryPreference: pickEnum(data.dietaryPreference, DIETARY_PREFERENCES, 'Standard'),
        experienceLevel: pickEnum(data.experienceLevel, EXPERIENCE_LEVELS, 'Beginner'),
        airportPickup: Boolean(data.airportPickup),
        specialNotes: cleanString(data.specialNotes, 1000) || '',
        participants,
        totalPriceUSD,
        status: 'confirmed',
        createdAt: new Date().toISOString(),
      };

      bookingsDatabase.unshift(newBooking);
      console.log(`[CRUD: Bookings] New reservation created: #${newBooking.bookingRef} for ${newBooking.fullName} ($${newBooking.totalPriceUSD})`);

      res.status(201).json({
        success: true,
        message: `Namaste ${newBooking.fullName}! Your reservation for '${newBooking.packageName}' has been securely confirmed at Raniban Sanctuary.`,
        booking: newBooking,
      });
    } catch (err) {
      return serverError(res, 'POST /api/bookings', err);
    }
  });

  // UPDATE Booking (CRUD: Update status, details, notes)
  app.put('/api/bookings/:id', authenticateAdmin, (req, res) => {
    try {
      const { id } = req.params;
      const index = bookingsDatabase.findIndex((b) => b.id === id || b.bookingRef === id);

      if (index === -1) {
        return res.status(404).json({ success: false, error: `Booking '${id}' not found.` });
      }

      const existing = bookingsDatabase[index];
      const patch = pickFields<BookingRecord>(req.body, BOOKING_EDITABLE_FIELDS);

      if (patch.status !== undefined && !BOOKING_STATUSES.includes(patch.status)) {
        return res.status(400).json({ success: false, error: `Invalid status. Allowed: ${BOOKING_STATUSES.join(', ')}.` });
      }
      if (patch.roomType !== undefined) patch.roomType = pickEnum(patch.roomType, ROOM_TYPES, existing.roomType);
      if (patch.dietaryPreference !== undefined) patch.dietaryPreference = pickEnum(patch.dietaryPreference, DIETARY_PREFERENCES, existing.dietaryPreference);
      if (patch.experienceLevel !== undefined) patch.experienceLevel = pickEnum(patch.experienceLevel, EXPERIENCE_LEVELS, existing.experienceLevel);

      const updated: BookingRecord = {
        ...existing,
        ...patch,
        id: existing.id,
        bookingRef: existing.bookingRef, // Keep reference immutable
        totalPriceUSD: patch.totalPriceUSD !== undefined ? Number(patch.totalPriceUSD) : existing.totalPriceUSD,
      };

      bookingsDatabase[index] = updated;
      console.log(`[CRUD: Bookings] Updated booking #${updated.bookingRef} (Status: ${updated.status})`);

      res.json({
        success: true,
        message: `Booking #${updated.bookingRef} updated successfully.`,
        booking: updated,
      });
    } catch (err) {
      return serverError(res, 'PUT /api/bookings/:id', err);
    }
  });

  // DELETE Booking (CRUD: Delete)
  app.delete('/api/bookings/:id', authenticateAdmin, (req, res) => {
    try {
      const { id } = req.params;
      const index = bookingsDatabase.findIndex((b) => b.id === id || b.bookingRef === id);

      if (index === -1) {
        return res.status(404).json({ success: false, error: `Booking '${id}' not found.` });
      }

      const deleted = bookingsDatabase.splice(index, 1)[0];
      console.log(`[CRUD: Bookings] Deleted booking #${deleted.bookingRef} (${deleted.fullName})`);

      res.json({
        success: true,
        message: `Booking #${deleted.bookingRef} for ${deleted.fullName} has been removed.`,
        booking: deleted,
      });
    } catch (err) {
      return serverError(res, 'DELETE /api/bookings/:id', err);
    }
  });

  // ==========================================
  // 5. ASHRAM SCHEDULE CRUD
  // ==========================================

  // READ Schedule
  app.get('/api/schedule', (req, res) => {
    const { period } = req.query;
    let list = [...scheduleDatabase];

    if (period && period !== 'All') {
      list = list.filter((s) => s.period.toLowerCase() === String(period).toLowerCase());
    }

    res.json({
      success: true,
      ashramLocation: 'Raniban Sanctuary Wooden Shala, Kathmandu (Altitude 1,550m)',
      count: list.length,
      schedule: list,
    });
  });

  // CREATE Schedule Session (CRUD: Create)
  app.post('/api/schedule', authenticateAdmin, (req, res) => {
    try {
      const { time, period, sessionName, instructor, description, focus, tag, nepaliName } =
        pickFields<ScheduleItem>(req.body, SCHEDULE_EDITABLE_FIELDS);
      if (!time || !sessionName) {
        return res.status(400).json({ success: false, error: 'Session time and sessionName are required.' });
      }

      const newSession: ScheduleItem = {
        id: `sch-${Date.now()}`,
        time,
        period: period || 'Morning',
        sessionName,
        nepaliName: nepaliName || '',
        instructor: instructor || 'Guru Atma Swami',
        description: description || 'Sacred Himalayan yoga practice.',
        focus: focus || 'Prana & Meditation',
        tag: tag || 'Sanctuary Sadhana',
      };

      scheduleDatabase.push(newSession);
      res.status(201).json({
        success: true,
        message: `Schedule session '${newSession.sessionName}' added.`,
        session: newSession,
      });
    } catch (err) {
      return serverError(res, 'POST /api/schedule', err);
    }
  });

  // UPDATE Schedule Session (CRUD: Update)
  app.put('/api/schedule/:id', authenticateAdmin, (req, res) => {
    try {
      const { id } = req.params;
      const index = scheduleDatabase.findIndex((s) => s.id === id);

      if (index === -1) {
        return res.status(404).json({ success: false, error: `Session '${id}' not found.` });
      }

      const updated: ScheduleItem = {
        ...scheduleDatabase[index],
        ...pickFields<ScheduleItem>(req.body, SCHEDULE_EDITABLE_FIELDS),
        id: scheduleDatabase[index].id,
      };

      scheduleDatabase[index] = updated;
      res.json({
        success: true,
        message: `Session '${updated.sessionName}' updated.`,
        session: updated,
      });
    } catch (err) {
      return serverError(res, 'PUT /api/schedule/:id', err);
    }
  });

  // DELETE Schedule Session (CRUD: Delete)
  app.delete('/api/schedule/:id', authenticateAdmin, (req, res) => {
    try {
      const { id } = req.params;
      const index = scheduleDatabase.findIndex((s) => s.id === id);

      if (index === -1) {
        return res.status(404).json({ success: false, error: `Session '${id}' not found.` });
      }

      const deleted = scheduleDatabase.splice(index, 1)[0];
      res.json({
        success: true,
        message: `Session '${deleted.sessionName}' removed from timetable.`,
        session: deleted,
      });
    } catch (err) {
      return serverError(res, 'DELETE /api/schedule/:id', err);
    }
  });

  // RESET Schedule to default
  app.post('/api/schedule/reset', authenticateAdmin, (req, res) => {
    scheduleDatabase = JSON.parse(JSON.stringify(defaultSchedule));
    res.json({ success: true, message: 'Ashram schedule restored to authentic Raniban routine.' });
  });

  // ==========================================
  // 6. INQUIRIES CRUD (Create, Read, Update, Delete)
  // ==========================================

  // READ All Inquiries — guest PII, admin only
  app.get('/api/inquiries', authenticateAdmin, (req, res) => {
    const { status } = req.query;
    let list = [...inquiriesDatabase];

    if (status && status !== 'all') {
      list = list.filter((i) => (i.status || 'unread') === status);
    }

    res.json({
      success: true,
      count: list.length,
      inquiries: list,
    });
  });

  // CREATE Inquiry (CRUD: Create)
  app.post('/api/inquiries', publicWriteRateLimiter, (req, res) => {
    try {
      const body = req.body ?? {};
      const name = cleanString(body.name, 120);
      const email = isValidEmail(body.email) ? String(body.email).trim().toLowerCase() : undefined;
      const message = cleanString(body.message, 2000);

      if (!name || !email || !message) {
        return res.status(400).json({
          success: false,
          error: 'Please provide a name, a valid email, and a message.',
        });
      }

      const newInquiry: InquirySubmission = {
        id: `INQ-${Date.now()}`,
        name,
        email,
        phone: cleanString(body.phone, 40),
        interest: cleanString(body.interest, 200) || 'General Sanctuary Inquiry',
        dates: cleanString(body.dates, 100),
        message,
        status: 'unread',
        createdAt: new Date().toISOString(),
      };

      inquiriesDatabase.unshift(newInquiry);
      console.log(`[CRUD: Inquiries] New inquiry from ${name} (${email})`);

      res.status(201).json({
        success: true,
        message: 'Your inquiry has been received with reverence. Guru Atma Swami or our ashram coordinator will connect with you via WhatsApp/Email shortly.',
        inquiry: newInquiry,
      });
    } catch (err) {
      return serverError(res, 'POST /api/inquiries', err);
    }
  });

  // UPDATE Inquiry status / notes (CRUD: Update)
  app.put('/api/inquiries/:id', authenticateAdmin, (req, res) => {
    try {
      const { id } = req.params;
      const index = inquiriesDatabase.findIndex((i) => i.id === id);

      if (index === -1) {
        return res.status(404).json({ success: false, error: `Inquiry '${id}' not found.` });
      }

      const updated = {
        ...inquiriesDatabase[index],
        ...pickFields<InquirySubmission>(req.body, INQUIRY_EDITABLE_FIELDS),
        id: inquiriesDatabase[index].id,
      };

      inquiriesDatabase[index] = updated;
      res.json({
        success: true,
        message: 'Inquiry updated successfully.',
        inquiry: updated,
      });
    } catch (err) {
      return serverError(res, 'PUT /api/inquiries/:id', err);
    }
  });

  // DELETE Inquiry (CRUD: Delete)
  app.delete('/api/inquiries/:id', authenticateAdmin, (req, res) => {
    try {
      const { id } = req.params;
      const index = inquiriesDatabase.findIndex((i) => i.id === id);

      if (index === -1) {
        return res.status(404).json({ success: false, error: `Inquiry '${id}' not found.` });
      }

      const deleted = inquiriesDatabase.splice(index, 1)[0];
      res.json({
        success: true,
        message: `Inquiry from ${deleted.name} deleted.`,
        inquiry: deleted,
      });
    } catch (err) {
      return serverError(res, 'DELETE /api/inquiries/:id', err);
    }
  });

  // ==========================================
  // 7. NEWSLETTER SANGHA CRUD
  // ==========================================

  // READ Subscribers — email list, admin only
  app.get('/api/newsletter', authenticateAdmin, (req, res) => {
    res.json({
      success: true,
      count: newsletterSubscribers.length,
      totalSanghaCount: newsletterSubscribers.length + 1240,
      subscribers: newsletterSubscribers,
    });
  });

  // CREATE Subscriber (CRUD: Create)
  app.post('/api/newsletter', publicWriteRateLimiter, (req, res) => {
    const { email } = req.body ?? {};
    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, error: 'Valid email is required.' });
    }

    const emailClean = email.toLowerCase().trim();
    if (!newsletterSubscribers.some((s) => s.email === emailClean)) {
      newsletterSubscribers.unshift({
        email: emailClean,
        subscribedAt: new Date().toISOString(),
      });
    }

    res.json({
      success: true,
      message: 'Welcome to the Happy Yoga Nepal Sangha! Your complimentary 7-Day Himalayan Breath & Mantra guide has been sent to your email.',
      subscribersCount: newsletterSubscribers.length + 1240,
    });
  });

  // DELETE Subscriber (CRUD: Delete)
  app.delete('/api/newsletter', authenticateAdmin, (req, res) => {
    const { email } = req.body ?? {};
    if (typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({ success: false, error: 'Email parameter required.' });
    }

    const index = newsletterSubscribers.findIndex((s) => s.email === email.toLowerCase().trim());
    if (index !== -1) {
      newsletterSubscribers.splice(index, 1);
    }

    res.json({ success: true, message: `Subscriber ${email} unsubscribed.` });
  });

  // ==========================================
  // 8. VITE MIDDLEWARE (Development) vs STATIC (Production)
  // ==========================================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`====================================================`);
    console.log(`🧘 Happy Yoga Nepal Full-Stack CRUD Engine Running`);
    console.log(`📍 Bind: http://0.0.0.0:${PORT}`);
    console.log(`🌿 Sanctuary: Raniban, Shivapuri Foothills, Kathmandu`);
    console.log(`🔐 Admin: POST /api/admin/login (${ADMIN_ACCOUNTS.length} account(s) configured via environment)`);
    console.log(`⚡ Full CRUD APIs: /api/packages, /api/bookings, /api/schedule, /api/inquiries`);
    console.log(`====================================================`);
  });
}

startServer();
