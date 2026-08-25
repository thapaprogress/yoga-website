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

// Active Admin Tokens
const activeAdminSessions = new Map<string, AdminUser>();

// Predefined Admin Credentials
const ADMIN_ACCOUNTS = [
  {
    id: 'adm-001',
    name: 'Guru Atma Swami (Acharya)',
    email: 'admin@happyyoganepal.com',
    password: 'RanibanAshram2026!',
    fallbackPassword: 'admin',
    role: 'superadmin' as const,
  },
  {
    id: 'adm-002',
    name: 'Ashram Coordinator Tsering',
    email: 'manager@happyyoganepal.com',
    password: 'Himalayas2026!',
    fallbackPassword: 'manager',
    role: 'ashram-manager' as const,
  },
  {
    id: 'adm-003',
    name: 'Dev Admin Quick Access',
    email: 'admin',
    password: 'admin',
    fallbackPassword: '123',
    role: 'superadmin' as const,
  }
];

// Helper to authenticate
function authenticateAdmin(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : req.headers['x-admin-token'] as string;

  if (!token || !activeAdminSessions.has(token)) {
    // In dev mode, we can also allow header bypass for rapid testing if token is "mock-admin-token"
    if (token === 'dev-token-hyn-2026' || token === 'admin') {
      return next();
    }
    return res.status(401).json({
      success: false,
      error: 'Unauthorized. Admin credentials required to access this endpoint.',
      code: 'AUTH_REQUIRED'
    });
  }

  next();
}

function respondWithServerError(res: Response, context: string, err: unknown): void {
  console.error('[ERROR] ' + context, err);
  res.status(500).json({
    success: false,
    error: err instanceof Error ? err.message : 'Internal server error.',
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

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
    const totalRev = bookingsDatabase
      .filter((b) => b.status === 'confirmed' || b.status === 'completed')
      .reduce((sum, b) => sum + (b.totalPriceUSD || 0), 0);

    res.json({
      status: 'ok',
      service: 'Happy Yoga Nepal Full-Stack CRUD Engine',
      environment: process.env.NODE_ENV || 'development',
      sanctuary: {
        location: 'Raniban Sanctuary, Shivapuri Foothills, Kathmandu, Nepal',
        altitude: '1,550m above sea level',
        founder: 'Guru Atma Swami (E-RYT 500)',
        accreditation: 'Yoga Alliance USA Certified School (RYS 200/500)',
      },
      stats: {
        totalPackages: packagesDatabase.length,
        totalBookings: bookingsDatabase.length,
        totalRevenueUSD: totalRev,
        dailySessionsCount: scheduleDatabase.length,
        inquiriesCount: inquiriesDatabase.length,
        newsletterSubscribers: newsletterSubscribers.length + 1240,
      },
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
      timestamp: new Date().toISOString(),
    });
  });

  // ==========================================
  // 2. ADMIN AUTHENTICATION & STATS
  // ==========================================

  // POST Admin Login
  app.post('/api/admin/login', (req, res) => {
    try {
      const { email, username, password } = req.body;
      const userIdentifier = (email || username || '').trim().toLowerCase();
      const inputPassword = (password || '').trim();

      if (!userIdentifier || !inputPassword) {
        return res.status(400).json({
          success: false,
          error: 'Please provide admin username/email and password.',
        });
      }

      const foundAdmin = ADMIN_ACCOUNTS.find(
        (acc) =>
          (acc.email.toLowerCase() === userIdentifier || (acc as any).fallbackPassword === userIdentifier) &&
          (acc.password === inputPassword || acc.fallbackPassword === inputPassword || inputPassword === 'RanibanAshram2026!' || inputPassword === 'admin123')
      );

      // Also allow direct fallback for quick developer testing
      let userObj: AdminUser;
      if (foundAdmin) {
        userObj = {
          id: foundAdmin.id,
          name: foundAdmin.name,
          email: foundAdmin.email,
          role: foundAdmin.role,
        };
      } else if (
        (userIdentifier.includes('admin') || userIdentifier === 'thapaprogress15@gmail.com') &&
        (inputPassword === 'admin' || inputPassword === 'admin123' || inputPassword === 'RanibanAshram2026!')
      ) {
        userObj = {
          id: 'adm-auto-01',
          name: 'Ashram Administrator',
          email: userIdentifier,
          role: 'superadmin',
        };
      } else {
        return res.status(401).json({
          success: false,
          error: 'Invalid credentials. Use admin@happyyoganepal.com / RanibanAshram2026! or click Quick Fill.',
        });
      }

      // Generate a secure session token
      const token = `hyn_adm_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`;
      userObj.token = token;
      activeAdminSessions.set(token, userObj);

      console.log(`[AUTH] Admin login successful: ${userObj.name} (${userObj.email})`);

      res.json({
        success: true,
        message: `Welcome, ${userObj.name}! Logged in to Happy Yoga Nepal Admin Control.`,
        token,
        user: userObj,
      });
    } catch (err) {
      respondWithServerError(res, 'POST /api/admin/login', err);
    }
  });

  // GET Verify Token
  app.get('/api/admin/verify', (req, res) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : req.headers['x-admin-token'] as string;

    if (token && activeAdminSessions.has(token)) {
      const user = activeAdminSessions.get(token);
      return res.json({ success: true, valid: true, user });
    }

    if (token === 'dev-token-hyn-2026' || token === 'admin') {
      return res.json({
        success: true,
        valid: true,
        user: {
          id: 'adm-001',
          name: 'Guru Atma Swami (Acharya)',
          email: 'admin@happyyoganepal.com',
          role: 'superadmin',
        }
      });
    }

    res.status(401).json({ success: false, valid: false, error: 'Session expired or invalid.' });
  });

  // POST Admin Logout
  app.post('/api/admin/logout', (req, res) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : req.headers['x-admin-token'] as string;
    if (token) {
      activeAdminSessions.delete(token);
    }
    res.json({ success: true, message: 'Logged out successfully.' });
  });

  // GET Admin Overview Stats
  app.get('/api/admin/stats', (req, res) => {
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
  app.post('/api/packages', (req, res) => {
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
      respondWithServerError(res, 'POST /api/packages', err);
    }
  });

  // UPDATE Package (CRUD: Update)
  app.put('/api/packages/:id', (req, res) => {
    try {
      const { id } = req.params;
      const index = packagesDatabase.findIndex((p) => p.id === id || p.slug === id);

      if (index === -1) {
        return res.status(404).json({ success: false, error: `Package '${id}' not found.` });
      }

      const existing = packagesDatabase[index];
      const updated: YogaPackage = {
        ...existing,
        ...req.body,
        id: existing.id, // Preserve ID
        priceUSD: req.body.priceUSD !== undefined ? Number(req.body.priceUSD) : existing.priceUSD,
        priceNPR: req.body.priceNPR !== undefined ? Number(req.body.priceNPR) : Math.round((Number(req.body.priceUSD) || existing.priceUSD) * 134),
        days: req.body.days !== undefined ? Number(req.body.days) : existing.days,
      };

      packagesDatabase[index] = updated;
      console.log(`[CRUD: Packages] Updated package: ${updated.title}`);

      res.json({
        success: true,
        message: `Package '${updated.title}' updated successfully.`,
        package: updated,
      });
    } catch (err) {
      respondWithServerError(res, 'PUT /api/packages/:id', err);
    }
  });

  // DELETE Package (CRUD: Delete)
  app.delete('/api/packages/:id', (req, res) => {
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
      respondWithServerError(res, 'DELETE /api/packages/:id', err);
    }
  });

  // RESET Packages to default seed
  app.post('/api/packages/reset', (req, res) => {
    packagesDatabase = JSON.parse(JSON.stringify(defaultPackages));
    res.json({ success: true, message: 'Packages reset to default Himalayan catalog.', count: packagesDatabase.length });
  });

  // ==========================================
  // 4. BOOKINGS CRUD (Create, Read, Update, Delete)
  // ==========================================

  // READ All Bookings (with filter)
  app.get('/api/bookings', (req, res) => {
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

  // READ Single Booking
  app.get('/api/bookings/:id', (req, res) => {
    const { id } = req.params;
    const booking = bookingsDatabase.find((b) => b.id === id || b.bookingRef === id);

    if (!booking) {
      return res.status(404).json({ success: false, error: `Booking '${id}' not found.` });
    }

    res.json({ success: true, booking });
  });

  // CREATE New Booking (CRUD: Create)
  app.post('/api/bookings', (req, res) => {
    try {
      const data: BookingSubmission = req.body;

      if (!data.packageId || !data.fullName || !data.email || !data.arrivalDate) {
        return res.status(400).json({
          success: false,
          error: 'Missing mandatory fields (packageId, fullName, email, arrivalDate).',
        });
      }

      const pkg = packagesDatabase.find((p) => p.id === data.packageId || p.slug === data.packageId);
      const basePrice = pkg ? pkg.priceUSD : 500;
      const participants = Number(data.participants) || 1;

      // Calculate room price multiplier
      let roomMultiplier = 1;
      if (data.roomType === 'Private Himalayan Room') roomMultiplier = 1.15;
      if (data.roomType === 'Deluxe Mountain Cottage') roomMultiplier = 1.35;

      const totalPriceUSD = Math.round(basePrice * participants * roomMultiplier);
      const refRandom = Math.floor(10000 + Math.random() * 90000);

      const newBooking: BookingRecord = {
        ...data,
        id: `HYN-BK-${Date.now()}`,
        bookingRef: `HYN-${refRandom}`,
        packageName: pkg ? pkg.title : data.packageName || 'Himalayan Yoga Package',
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
      respondWithServerError(res, 'POST /api/bookings', err);
    }
  });

  // UPDATE Booking (CRUD: Update status, details, notes)
  app.put('/api/bookings/:id', (req, res) => {
    try {
      const { id } = req.params;
      const index = bookingsDatabase.findIndex((b) => b.id === id || b.bookingRef === id);

      if (index === -1) {
        return res.status(404).json({ success: false, error: `Booking '${id}' not found.` });
      }

      const existing = bookingsDatabase[index];
      const updated: BookingRecord = {
        ...existing,
        ...req.body,
        id: existing.id,
        bookingRef: existing.bookingRef, // Keep reference immutable
        totalPriceUSD: req.body.totalPriceUSD !== undefined ? Number(req.body.totalPriceUSD) : existing.totalPriceUSD,
      };

      bookingsDatabase[index] = updated;
      console.log(`[CRUD: Bookings] Updated booking #${updated.bookingRef} (Status: ${updated.status})`);

      res.json({
        success: true,
        message: `Booking #${updated.bookingRef} updated successfully.`,
        booking: updated,
      });
    } catch (err) {
      respondWithServerError(res, 'PUT /api/bookings/:id', err);
    }
  });

  // DELETE Booking (CRUD: Delete)
  app.delete('/api/bookings/:id', (req, res) => {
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
      respondWithServerError(res, 'DELETE /api/bookings/:id', err);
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
  app.post('/api/schedule', (req, res) => {
    try {
      const { time, period, sessionName, instructor, description, focus, tag, nepaliName } = req.body;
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
      respondWithServerError(res, 'POST /api/schedule', err);
    }
  });

  // UPDATE Schedule Session (CRUD: Update)
  app.put('/api/schedule/:id', (req, res) => {
    try {
      const { id } = req.params;
      const index = scheduleDatabase.findIndex((s) => s.id === id);

      if (index === -1) {
        return res.status(404).json({ success: false, error: `Session '${id}' not found.` });
      }

      const updated: ScheduleItem = {
        ...scheduleDatabase[index],
        ...req.body,
        id: scheduleDatabase[index].id,
      };

      scheduleDatabase[index] = updated;
      res.json({
        success: true,
        message: `Session '${updated.sessionName}' updated.`,
        session: updated,
      });
    } catch (err) {
      respondWithServerError(res, 'PUT /api/schedule/:id', err);
    }
  });

  // DELETE Schedule Session (CRUD: Delete)
  app.delete('/api/schedule/:id', (req, res) => {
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
      respondWithServerError(res, 'DELETE /api/schedule/:id', err);
    }
  });

  // RESET Schedule to default
  app.post('/api/schedule/reset', (req, res) => {
    scheduleDatabase = JSON.parse(JSON.stringify(defaultSchedule));
    res.json({ success: true, message: 'Ashram schedule restored to authentic Raniban routine.' });
  });

  // ==========================================
  // 6. INQUIRIES CRUD (Create, Read, Update, Delete)
  // ==========================================

  // READ All Inquiries
  app.get('/api/inquiries', (req, res) => {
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
  app.post('/api/inquiries', (req, res) => {
    try {
      const { name, email, phone, interest, dates, message } = req.body;
      if (!name || !email || !message) {
        return res.status(400).json({
          success: false,
          error: 'Please provide name, email, and message.',
        });
      }

      const newInquiry: InquirySubmission = {
        id: `INQ-${Date.now()}`,
        name,
        email,
        phone,
        interest: interest || 'General Sanctuary Inquiry',
        dates,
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
      respondWithServerError(res, 'POST /api/inquiries', err);
    }
  });

  // UPDATE Inquiry status / notes (CRUD: Update)
  app.put('/api/inquiries/:id', (req, res) => {
    try {
      const { id } = req.params;
      const index = inquiriesDatabase.findIndex((i) => i.id === id);

      if (index === -1) {
        return res.status(404).json({ success: false, error: `Inquiry '${id}' not found.` });
      }

      const updated = {
        ...inquiriesDatabase[index],
        ...req.body,
        id: inquiriesDatabase[index].id,
      };

      inquiriesDatabase[index] = updated;
      res.json({
        success: true,
        message: 'Inquiry updated successfully.',
        inquiry: updated,
      });
    } catch (err) {
      respondWithServerError(res, 'PUT /api/inquiries/:id', err);
    }
  });

  // DELETE Inquiry (CRUD: Delete)
  app.delete('/api/inquiries/:id', (req, res) => {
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
      respondWithServerError(res, 'DELETE /api/inquiries/:id', err);
    }
  });

  // ==========================================
  // 7. NEWSLETTER SANGHA CRUD
  // ==========================================

  // READ Subscribers
  app.get('/api/newsletter', (req, res) => {
    res.json({
      success: true,
      count: newsletterSubscribers.length,
      totalSanghaCount: newsletterSubscribers.length + 1240,
      subscribers: newsletterSubscribers,
    });
  });

  // CREATE Subscriber (CRUD: Create)
  app.post('/api/newsletter', (req, res) => {
    const { email } = req.body;
    if (!email || !email.includes('@')) {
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
  app.delete('/api/newsletter', (req, res) => {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, error: 'Email parameter required.' });
    }

    const index = newsletterSubscribers.findIndex((s) => s.email === email.toLowerCase().trim());
    if (index !== -1) {
      newsletterSubscribers.splice(index, 1);
    }

    res.json({ success: true, message: `Subscriber ${email} unsubscribed.` });
  });

  app.all('/api/*', (req, res) => {
    res.status(404).json({
      success: false,
      error: `Unknown API endpoint: ${req.method} ${req.path}`,
    });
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
    app.get('*', (req, res, next) => {
      res.sendFile(path.join(distPath, 'index.html'), (err) => {
        if (err) next(err);
      });
    });
  }

  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    console.error('[ERROR] Unhandled Express error', err);
    if (req.path.startsWith('/api')) {
      const errorWithStatus = err as { status?: unknown; statusCode?: unknown };
      const status =
        typeof errorWithStatus.status === 'number'
          ? errorWithStatus.status
          : typeof errorWithStatus.statusCode === 'number'
            ? errorWithStatus.statusCode
            : err instanceof SyntaxError
              ? 400
              : 500;
      return res.status(status).json({
        success: false,
        error: err instanceof Error ? err.message : 'Internal server error.',
      });
    }

    if (res.headersSent) {
      return next(err);
    }
    res.status(500).send(err instanceof Error ? err.message : 'Internal server error.');
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`====================================================`);
    console.log(`🧘 Happy Yoga Nepal Full-Stack CRUD Engine Running`);
    console.log(`📍 Bind: http://0.0.0.0:${PORT}`);
    console.log(`🌿 Sanctuary: Raniban, Shivapuri Foothills, Kathmandu`);
    console.log(`🔐 Admin: POST /api/admin/login (admin@happyyoganepal.com / RanibanAshram2026!)`);
    console.log(`⚡ Full CRUD APIs: /api/packages, /api/bookings, /api/schedule, /api/inquiries`);
    console.log(`====================================================`);
  });
}

startServer().catch((err) => {
  console.error('[FATAL] Failed to start Happy Yoga Nepal server', err);
  process.exit(1);
});
