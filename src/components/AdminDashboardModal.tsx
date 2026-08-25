import React, { useState, useEffect, useCallback } from 'react';
import { 
  X, 
  Lock, 
  ShieldCheck, 
  User, 
  LogOut, 
  TrendingUp, 
  Calendar, 
  Package, 
  MessageSquare, 
  Users, 
  Plus, 
  Edit3, 
  Trash2, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Search, 
  RefreshCw, 
  DollarSign, 
  Mail, 
  Phone, 
  Sparkles, 
  Check, 
  Sliders, 
  Eye, 
  Save, 
  Compass,
  ArrowRight,
  Sun,
  KeyRound
} from 'lucide-react';
import { 
  BookingRecord, 
  YogaPackage, 
  ScheduleItem, 
  InquirySubmission, 
  AdminStats, 
  AdminUser 
} from '../types';
import { ApiError, apiRequest, errorMessage } from '../utils/api';

interface AdminDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRefreshGlobalData?: () => void;
}

type AdminTab = 'overview' | 'bookings' | 'packages' | 'schedule' | 'inquiries' | 'newsletter';

export const AdminDashboardModal: React.FC<AdminDashboardModalProps> = ({
  isOpen,
  onClose,
  onRefreshGlobalData,
}) => {
  // Authentication State
  const [adminUser, setAdminUser] = useState<AdminUser | null>(() => {
    const saved = localStorage.getItem('hyn_admin_user');
    if (!saved) return null;
    try {
      return JSON.parse(saved) as AdminUser;
    } catch (err) {
      console.error('Failed to parse saved admin user; clearing admin session', err);
      localStorage.removeItem('hyn_admin_user');
      localStorage.removeItem('hyn_admin_token');
      return null;
    }
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('hyn_admin_token'));
  const [loginEmail, setLoginEmail] = useState('admin@happyyoganepal.com');
  const [loginPassword, setLoginPassword] = useState('RanibanAshram2026!');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Active Tab
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // Live Data Stores
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [packages, setPackages] = useState<YogaPackage[]>([]);
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [inquiries, setInquiries] = useState<InquirySubmission[]>([]);
  const [subscribers, setSubscribers] = useState<{ email: string; subscribedAt: string }[]>([]);
  
  // UI Search & Filter States
  const [loadingData, setLoadingData] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<string>('all');
  const [notificationMsg, setNotificationMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Modal / Form Sub-States
  const [editingPackage, setEditingPackage] = useState<Partial<YogaPackage> | null>(null);
  const [isNewPackageModalOpen, setIsNewPackageModalOpen] = useState(false);
  const [editingScheduleItem, setEditingScheduleItem] = useState<Partial<ScheduleItem> | null>(null);
  const [isNewScheduleModalOpen, setIsNewScheduleModalOpen] = useState(false);
  const [selectedBookingDetails, setSelectedBookingDetails] = useState<BookingRecord | null>(null);

  const showNotification = (text: string, type: 'success' | 'error' = 'success') => {
    setNotificationMsg({ text, type });
    setTimeout(() => setNotificationMsg(null), 4000);
  };

  // 1. Fetch All Data
  const loadAllDashboardData = useCallback(async () => {
    if (!token) return;
    setLoadingData(true);
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      const [statsRes, bookingsRes, packagesRes, scheduleRes, inquiriesRes, subscribersRes] = await Promise.allSettled([
        apiRequest<{ stats: AdminStats }>('/api/admin/stats', { headers }),
        apiRequest<{ bookings: BookingRecord[] }>('/api/bookings', { headers }),
        apiRequest<{ packages: YogaPackage[] }>('/api/packages'),
        apiRequest<{ schedule: ScheduleItem[] }>('/api/schedule'),
        apiRequest<{ inquiries: InquirySubmission[] }>('/api/inquiries'),
        apiRequest<{ subscribers: { email: string; subscribedAt: string }[] }>('/api/newsletter'),
      ]);

      const failures: { section: string; error: unknown }[] = [];
      let requestSucceeded = false;
      function handleResult<T>(
        result: PromiseSettledResult<T>,
        section: string,
        onSuccess: (value: T) => void
      ): void {
        if (result.status === 'fulfilled') {
          requestSucceeded = true;
          onSuccess(result.value);
        } else {
          failures.push({ section, error: result.reason });
          console.error(`Failed to load dashboard ${section}`, result.reason);
        }
      }

      handleResult(statsRes, 'stats', (data) => setStats(data.stats));
      handleResult(bookingsRes, 'bookings', (data) => setBookings(data.bookings));
      handleResult(packagesRes, 'packages', (data) => setPackages(data.packages));
      handleResult(scheduleRes, 'schedule', (data) => setSchedule(data.schedule));
      handleResult(inquiriesRes, 'inquiries', (data) => setInquiries(data.inquiries));
      handleResult(subscribersRes, 'subscribers', (data) => setSubscribers(data.subscribers));

      if (failures.some(({ error }) => error instanceof ApiError && error.status === 401)) {
        setAdminUser(null);
        setToken(null);
        localStorage.removeItem('hyn_admin_user');
        localStorage.removeItem('hyn_admin_token');
        showNotification('Your admin session expired. Please log in again.', 'error');
      } else if (failures.length > 0) {
        showNotification(
          `Could not load: ${failures.map(({ section }) => section).join(', ')} — ${errorMessage(failures[0].error)}`,
          'error'
        );
      }

      if (requestSucceeded && onRefreshGlobalData) {
        onRefreshGlobalData();
      }
    } finally {
      setLoadingData(false);
    }
  }, [token, onRefreshGlobalData]);

  // Initial load when modal opens
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      if (token) {
        loadAllDashboardData();
      }
    } else {
      document.body.style.overflow = 'auto';
    }
  }, [isOpen, token, loadAllDashboardData]);

  // Handle Login
  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);

    try {
      const data = await apiRequest<{ user: AdminUser; token: string }>('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });

      setAdminUser(data.user);
      setToken(data.token);
      localStorage.setItem('hyn_admin_user', JSON.stringify(data.user));
      localStorage.setItem('hyn_admin_token', data.token);
      showNotification(`Namaste ${data.user.name}, you are logged in.`);
    } catch (err) {
      setAuthError(errorMessage(err));
    } finally {
      setAuthLoading(false);
    }
  };

  // Handle Logout
  const handleLogout = async () => {
    try {
      if (token) {
        await apiRequest<{ message?: string }>('/api/admin/logout', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` },
        });
      }
    } catch (err) {
      console.error('Failed to log out admin session', err);
    } finally {
      setAdminUser(null);
      setToken(null);
      localStorage.removeItem('hyn_admin_user');
      localStorage.removeItem('hyn_admin_token');
      showNotification('Logged out successfully.');
    }
  };

  // Quick Credential Fill
  const fillCredentials = (email: string, pass: string) => {
    setLoginEmail(email);
    setLoginPassword(pass);
  };

  // ==========================================
  // CRUD ACTIONS: BOOKINGS
  // ==========================================
  const handleUpdateBookingStatus = async (id: string, status: 'confirmed' | 'pending' | 'cancelled' | 'completed') => {
    try {
      const data = await apiRequest<{ booking: BookingRecord }>(`/api/bookings/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ status }),
      });
      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
      showNotification(`Booking #${data.booking.bookingRef} status changed to '${status}'.`);
      loadAllDashboardData();
    } catch (err) {
      console.error('Failed to update booking status', err);
      showNotification(errorMessage(err), 'error');
    }
  };

  const handleDeleteBooking = async (id: string, ref: string) => {
    if (!window.confirm(`Are you sure you want to delete Booking #${ref}? This action cannot be undone.`)) return;
    try {
      await apiRequest<{ booking: BookingRecord }>(`/api/bookings/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      setBookings((prev) => prev.filter((b) => b.id !== id));
      showNotification(`Booking #${ref} has been removed.`);
      loadAllDashboardData();
    } catch (err) {
      console.error('Failed to delete booking', err);
      showNotification(errorMessage(err), 'error');
    }
  };

  // ==========================================
  // CRUD ACTIONS: PACKAGES
  // ==========================================
  const handleSavePackage = async (pkgData: Partial<YogaPackage>) => {
    try {
      const isEditing = !!pkgData.id;
      const url = isEditing ? `/api/packages/${pkgData.id}` : '/api/packages';
      const method = isEditing ? 'PUT' : 'POST';

      const data = await apiRequest<{ package: YogaPackage }>(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(pkgData),
      });

      showNotification(isEditing ? `Package '${data.package.title}' updated.` : `New package '${data.package.title}' created!`);
      setEditingPackage(null);
      setIsNewPackageModalOpen(false);
      loadAllDashboardData();
    } catch (err) {
      console.error('Failed to save package', err);
      showNotification(errorMessage(err), 'error');
    }
  };

  const handleDeletePackage = async (id: string, title: string) => {
    if (!window.confirm(`Delete package '${title}' from Happy Yoga Nepal?`)) return;
    try {
      await apiRequest<{ package: YogaPackage }>(`/api/packages/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      setPackages((prev) => prev.filter((p) => p.id !== id));
      showNotification(`Package '${title}' deleted.`);
      loadAllDashboardData();
    } catch (err) {
      console.error('Failed to delete package', err);
      showNotification(errorMessage(err), 'error');
    }
  };

  const handleResetPackages = async () => {
    if (!window.confirm('Reset all packages to authentic Happy Yoga Nepal default catalog?')) return;
    try {
      await apiRequest<{ message?: string }>('/api/packages/reset', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      showNotification('Packages reset to original defaults.');
      loadAllDashboardData();
    } catch (err) {
      console.error('Failed to reset packages', err);
      showNotification(errorMessage(err), 'error');
    }
  };

  // ==========================================
  // CRUD ACTIONS: SCHEDULE
  // ==========================================
  const handleSaveScheduleItem = async (item: Partial<ScheduleItem>) => {
    try {
      const isEditing = !!item.id;
      const url = isEditing ? `/api/schedule/${item.id}` : '/api/schedule';
      const method = isEditing ? 'PUT' : 'POST';

      const data = await apiRequest<{ session: ScheduleItem }>(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(item),
      });

      showNotification(isEditing ? `Session '${data.session.sessionName}' updated.` : `New session added.`);
      setEditingScheduleItem(null);
      setIsNewScheduleModalOpen(false);
      loadAllDashboardData();
    } catch (err) {
      console.error('Failed to save timetable session', err);
      showNotification(errorMessage(err), 'error');
    }
  };

  const handleDeleteScheduleItem = async (id: string, name: string) => {
    if (!window.confirm(`Remove '${name}' from daily timetable?`)) return;
    try {
      await apiRequest<{ session: ScheduleItem }>(`/api/schedule/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      setSchedule((prev) => prev.filter((s) => s.id !== id));
      showNotification(`Session removed from timetable.`);
      loadAllDashboardData();
    } catch (err) {
      console.error('Failed to delete timetable session', err);
      showNotification(errorMessage(err), 'error');
    }
  };

  // ==========================================
  // CRUD ACTIONS: INQUIRIES
  // ==========================================
  const handleUpdateInquiryStatus = async (id: string, status: 'unread' | 'responded' | 'archived') => {
    try {
      await apiRequest<{ inquiry: InquirySubmission }>(`/api/inquiries/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ status }),
      });
      setInquiries((prev) => prev.map((inq) => (inq.id === id ? { ...inq, status } : inq)));
      showNotification(`Inquiry marked as '${status}'.`);
      loadAllDashboardData();
    } catch (err) {
      console.error('Failed to update inquiry status', err);
      showNotification(errorMessage(err), 'error');
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    if (!window.confirm('Delete this inquiry?')) return;
    try {
      await apiRequest<{ inquiry: InquirySubmission }>(`/api/inquiries/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      setInquiries((prev) => prev.filter((i) => i.id !== id));
      showNotification('Inquiry deleted.');
      loadAllDashboardData();
    } catch (err) {
      console.error('Failed to delete inquiry', err);
      showNotification(errorMessage(err), 'error');
    }
  };

  // ==========================================
  // CRUD ACTIONS: SUBSCRIBERS
  // ==========================================
  const handleDeleteSubscriber = async (email: string) => {
    try {
      await apiRequest<{ message?: string }>('/api/newsletter', {
        method: 'DELETE',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ email }),
      });
      setSubscribers((prev) => prev.filter((s) => s.email !== email));
      showNotification(`Subscriber ${email} removed.`);
    } catch (err) {
      console.error('Failed to remove subscriber', err);
      showNotification(errorMessage(err), 'error');
    }
  };

  if (!isOpen) return null;

  return (
    <div
      id="admin-dashboard-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        id="admin-dashboard-container"
        className="relative w-full max-w-7xl bg-[#FAF8F5] text-[#202920] rounded-3xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col h-[94vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Bar */}
        <div className="flex items-center justify-between px-6 sm:px-8 py-4 border-b border-stone-200 bg-white/90 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#2C392D] text-white flex items-center justify-center shadow-xs">
              <ShieldCheck className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-serif text-lg sm:text-xl font-bold text-[#202920]">
                  Ashram Administration & CRUD Control
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-mono font-semibold">
                  REST API Engine Active
                </span>
              </div>
              <p className="text-xs text-stone-500 font-sans">
                Happy Yoga Nepal • Raniban Sanctuary, Shivapuri Foothills (1,550m)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {adminUser && (
              <div className="hidden md:flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-stone-100 border border-stone-200 text-xs">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-medium text-stone-700">{adminUser.name}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-stone-200 font-mono uppercase text-stone-600">
                  {adminUser.role}
                </span>
              </div>
            )}

            {adminUser && (
              <button
                onClick={loadAllDashboardData}
                disabled={loadingData}
                className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-600 transition-colors"
                title="Refresh All Live Data"
              >
                <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin text-[#2C392D]' : ''}`} />
              </button>
            )}

            {adminUser && (
              <button
                onClick={handleLogout}
                className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 transition-colors flex items-center gap-1.5 text-xs font-medium px-3"
                title="Log out"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="p-2 rounded-full text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Global Toast Notification */}
        {notificationMsg && (
          <div
            className={`px-6 py-2.5 text-xs font-medium flex items-center justify-between border-b transition-all ${
              notificationMsg.type === 'success'
                ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                : 'bg-rose-50 text-rose-900 border-rose-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {notificationMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600" />
              )}
              <span>{notificationMsg.text}</span>
            </div>
            <button onClick={() => setNotificationMsg(null)} className="opacity-70 hover:opacity-100">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* ========================================== */}
        {/* VIEW 1: LOGIN FORM (If not authenticated) */}
        {/* ========================================== */}
        {!adminUser ? (
          <div className="flex-1 overflow-y-auto p-6 sm:p-12 flex items-center justify-center bg-stone-50/50">
            <div className="w-full max-w-md bg-white rounded-3xl p-8 border border-stone-200 shadow-xl space-y-6">
              <div className="text-center space-y-2">
                <div className="w-14 h-14 mx-auto rounded-3xl bg-[#2C392D] text-white flex items-center justify-center shadow-lg">
                  <Lock className="w-7 h-7 text-emerald-400" />
                </div>
                <h3 className="font-serif text-2xl font-bold text-[#202920]">
                  Ashram Portal Login
                </h3>
                <p className="text-xs text-stone-500">
                  Authenticate with administrator credentials to manage bookings, create packages, update schedules, and answer guest inquiries.
                </p>
              </div>

              {authError && (
                <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{authError}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-700">Username or Email</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="admin@happyyoganepal.com"
                      className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2C392D] bg-stone-50/50"
                      required
                    />
                    <User className="w-4 h-4 absolute right-3.5 top-3 text-stone-400" />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-700">Admin Secret Password</label>
                  <div className="relative">
                    <input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2C392D] bg-stone-50/50"
                      required
                    />
                    <KeyRound className="w-4 h-4 absolute right-3.5 top-3 text-stone-400" />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3 rounded-xl bg-[#2C392D] hover:bg-[#1E281F] text-white font-medium text-sm tracking-wide shadow-md transition-all flex items-center justify-center gap-2"
                >
                  {authLoading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Lock className="w-4 h-4 text-emerald-300" />
                      <span>Authenticate Session</span>
                    </>
                  )}
                </button>
              </form>

              {/* Quick Fill Credentials Widget */}
              <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-semibold text-amber-900">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>Preset Admin Credentials</span>
                  </span>
                  <span className="text-[10px] text-amber-700">1-Click Access</span>
                </div>

                <div className="space-y-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => fillCredentials('admin@happyyoganepal.com', 'RanibanAshram2026!')}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-amber-200 text-left hover:bg-amber-100/50 transition-colors flex items-center justify-between"
                  >
                    <div>
                      <strong className="text-stone-800">Guru Atma (SuperAdmin):</strong>
                      <div className="text-[11px] text-stone-500 font-mono">admin@happyyoganepal.com / RanibanAshram2026!</div>
                    </div>
                    <span className="text-[11px] font-medium text-[#2C392D] font-mono">Fill</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => fillCredentials('manager@happyyoganepal.com', 'Himalayas2026!')}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-amber-200 text-left hover:bg-amber-100/50 transition-colors flex items-center justify-between"
                  >
                    <div>
                      <strong className="text-stone-800">Ashram Manager:</strong>
                      <div className="text-[11px] text-stone-500 font-mono">manager@happyyoganepal.com / Himalayas2026!</div>
                    </div>
                    <span className="text-[11px] font-medium text-[#2C392D] font-mono">Fill</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ========================================== */
          /* VIEW 2: AUTHENTICATED DASHBOARD PORTAL */
          /* ========================================== */
          <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
            {/* Sidebar Navigation */}
            <div className="w-full md:w-64 bg-white border-r border-stone-200 p-4 space-y-2 shrink-0 overflow-y-auto">
              <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-stone-400 font-mono">
                Management Modules
              </div>

              {[
                { id: 'overview', label: 'Overview & Stats', icon: TrendingUp, count: null },
                { id: 'bookings', label: 'Guest Bookings', icon: Calendar, count: bookings.length },
                { id: 'packages', label: 'Packages & Treks', icon: Package, count: packages.length },
                { id: 'schedule', label: 'Ashram Sadhana', icon: Clock, count: schedule.length },
                { 
                  id: 'inquiries', 
                  label: 'Guest Inquiries', 
                  icon: MessageSquare, 
                  count: inquiries.filter((i) => (i.status || 'unread') === 'unread').length,
                  badgeAlert: inquiries.filter((i) => (i.status || 'unread') === 'unread').length > 0
                },
                { id: 'newsletter', label: 'Sangha Circle', icon: Users, count: subscribers.length + 1240 },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id as AdminTab);
                      setSearchQuery('');
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-medium transition-all ${
                      active
                        ? 'bg-[#2C392D] text-white shadow-xs'
                        : 'text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${active ? 'text-emerald-300' : 'text-stone-500'}`} />
                      <span>{tab.label}</span>
                    </div>

                    {tab.count !== null && (
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded-full font-mono font-semibold ${
                          active
                            ? 'bg-white/20 text-white'
                            : (tab as any).badgeAlert
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-stone-100 text-stone-600'
                        }`}
                      >
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}

              <div className="pt-6 border-t border-stone-200 mt-6 space-y-2">
                <div className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-stone-400 font-mono">
                  Quick CRUD Actions
                </div>
                <button
                  onClick={() => {
                    setEditingPackage({
                      title: '',
                      nepaliTitle: 'नयाँ हिमालयन योग कार्यक्रम',
                      category: 'retreat',
                      duration: '7 Days / 6 Nights',
                      days: 7,
                      priceUSD: 750,
                      priceNPR: 100500,
                      badge: 'New Ashram Retreat',
                      location: 'Raniban Sanctuary, Kathmandu (1,550m)',
                      summary: 'Authentic Himalayan meditation, pranayama, and hatha yoga retreat.',
                      description: 'Experience deep transformation at Raniban Sanctuary in the pristine Shivapuri Foothills.',
                      rating: 5.0,
                      reviewsCount: 1,
                    });
                    setIsNewPackageModalOpen(true);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-xs font-medium text-stone-800 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5 text-[#2C392D]" />
                  <span>New Package</span>
                </button>

                <button
                  onClick={() => {
                    setEditingScheduleItem({
                      time: '06:00 AM - 07:00 AM',
                      period: 'Morning',
                      sessionName: '',
                      nepaliName: '',
                      instructor: 'Guru Atma Swami',
                      focus: 'Shatkarma & Breathwork',
                      tag: 'Sanctuary Routine',
                      description: 'Morning cleansing kriya and classical Himalayan breath activation.',
                    });
                    setIsNewScheduleModalOpen(true);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-xs font-medium text-stone-800 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5 text-[#2C392D]" />
                  <span>Add Timetable Session</span>
                </button>
              </div>
            </div>

            {/* Main Content Workspace */}
            <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
              {/* ========================================== */}
              {/* TAB 1: OVERVIEW & STATS */}
              {/* ========================================== */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* Top Stats Cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-5 rounded-3xl bg-white border border-stone-200/90 shadow-xs space-y-1">
                      <div className="flex items-center justify-between text-xs text-stone-500 font-medium">
                        <span>Total Revenue</span>
                        <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
                          <DollarSign className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="text-2xl font-bold font-serif text-[#202920]">
                        ${stats?.totalRevenueUSD?.toLocaleString() || '3,922'}
                      </div>
                      <p className="text-[11px] text-emerald-700 font-medium">
                        USD from confirmed & active bookings
                      </p>
                    </div>

                    <div className="p-5 rounded-3xl bg-white border border-stone-200/90 shadow-xs space-y-1">
                      <div className="flex items-center justify-between text-xs text-stone-500 font-medium">
                        <span>Sanctuary Bookings</span>
                        <div className="p-2 rounded-xl bg-blue-50 text-blue-700">
                          <Calendar className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="text-2xl font-bold font-serif text-[#202920]">
                        {bookings.length}
                      </div>
                      <p className="text-[11px] text-stone-500">
                        {bookings.filter((b) => b.status === 'confirmed').length} confirmed • {bookings.filter((b) => b.status === 'pending').length} pending
                      </p>
                    </div>

                    <div className="p-5 rounded-3xl bg-white border border-stone-200/90 shadow-xs space-y-1">
                      <div className="flex items-center justify-between text-xs text-stone-500 font-medium">
                        <span>Active Offerings</span>
                        <div className="p-2 rounded-xl bg-amber-50 text-amber-700">
                          <Package className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="text-2xl font-bold font-serif text-[#202920]">
                        {packages.length}
                      </div>
                      <p className="text-[11px] text-stone-500">
                        TTC, Retreats, Treks & Sound Healing
                      </p>
                    </div>

                    <div className="p-5 rounded-3xl bg-white border border-stone-200/90 shadow-xs space-y-1">
                      <div className="flex items-center justify-between text-xs text-stone-500 font-medium">
                        <span>Pending Inquiries</span>
                        <div className="p-2 rounded-xl bg-purple-50 text-purple-700">
                          <MessageSquare className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="text-2xl font-bold font-serif text-[#202920]">
                        {inquiries.filter((i) => (i.status || 'unread') === 'unread').length}
                      </div>
                      <p className="text-[11px] text-stone-500">
                        {inquiries.length} total guest inquiries received
                      </p>
                    </div>
                  </div>

                  {/* Recent Bookings Live Stream */}
                  <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-serif text-lg font-bold text-[#202920]">
                          Recent Sanctuary Reservations
                        </h3>
                        <p className="text-xs text-stone-500">
                          Live bookings stored in backend memory & accessible via REST API
                        </p>
                      </div>
                      <button
                        onClick={() => setActiveTab('bookings')}
                        className="text-xs font-semibold text-[#2C392D] hover:underline flex items-center gap-1"
                      >
                        <span>View All Bookings</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-stone-200 text-stone-400 font-mono uppercase tracking-wider">
                            <th className="pb-3 font-medium">Ref</th>
                            <th className="pb-3 font-medium">Guest</th>
                            <th className="pb-3 font-medium">Package</th>
                            <th className="pb-3 font-medium">Arrival</th>
                            <th className="pb-3 font-medium">Room</th>
                            <th className="pb-3 font-medium">Total</th>
                            <th className="pb-3 font-medium">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                          {bookings.slice(0, 5).map((b) => (
                            <tr key={b.id} className="hover:bg-stone-50/80 transition-colors">
                              <td className="py-3 font-mono font-bold text-[#2C392D]">{b.bookingRef}</td>
                              <td className="py-3">
                                <div className="font-semibold text-stone-900">{b.fullName}</div>
                                <div className="text-[11px] text-stone-400">{b.country}</div>
                              </td>
                              <td className="py-3 text-stone-700 max-w-[220px] truncate">{b.packageName}</td>
                              <td className="py-3 font-mono text-stone-600">{b.arrivalDate}</td>
                              <td className="py-3 text-stone-600">{b.roomType}</td>
                              <td className="py-3 font-bold font-mono text-stone-900">${b.totalPriceUSD}</td>
                              <td className="py-3">
                                <span
                                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium font-mono ${
                                    b.status === 'confirmed'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : b.status === 'pending'
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-stone-100 text-stone-600'
                                  }`}
                                >
                                  {b.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Quick Maintenance & Reset Controls */}
                  <div className="p-6 rounded-3xl bg-[#2C392D] text-white flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div>
                      <h4 className="font-serif text-lg font-bold">Catalog Maintenance</h4>
                      <p className="text-xs text-stone-300">
                        Need to reload authentic defaults for TTC, Retreats, or Daily Sadhana?
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={handleResetPackages}
                        className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition-colors"
                      >
                        Reset Packages
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* ========================================== */}
              {/* TAB 2: BOOKINGS MANAGEMENT (CRUD) */}
              {/* ========================================== */}
              {activeTab === 'bookings' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-serif text-xl font-bold text-[#202920]">
                        Guest Sanctuary Bookings
                      </h3>
                      <p className="text-xs text-stone-500 font-sans">
                        Manage reservations, confirm arrival schedules, and update room allocations.
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Search guest, ref, country..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-8 pr-3 py-1.5 rounded-xl border border-stone-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#2C392D] bg-white w-52"
                        />
                        <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-stone-400" />
                      </div>

                      <select
                        value={bookingStatusFilter}
                        onChange={(e) => setBookingStatusFilter(e.target.value)}
                        className="px-3 py-1.5 rounded-xl border border-stone-200 text-xs bg-white focus:outline-none text-stone-700"
                      >
                        <option value="all">All Statuses</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="pending">Pending</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>

                  {/* Bookings Table */}
                  <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-xs">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-stone-50 border-b border-stone-200 text-stone-500 font-mono uppercase tracking-wider">
                          <tr>
                            <th className="py-3.5 px-4 font-medium">Ref & Created</th>
                            <th className="py-3.5 px-4 font-medium">Guest & Contact</th>
                            <th className="py-3.5 px-4 font-medium">Package</th>
                            <th className="py-3.5 px-4 font-medium">Arrival & Room</th>
                            <th className="py-3.5 px-4 font-medium">Total ($)</th>
                            <th className="py-3.5 px-4 font-medium">Status Control</th>
                            <th className="py-3.5 px-4 font-medium text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                          {bookings
                            .filter((b) => {
                              const matchesStatus = bookingStatusFilter === 'all' || b.status === bookingStatusFilter;
                              const q = searchQuery.toLowerCase();
                              const matchesQuery = !searchQuery ||
                                b.fullName.toLowerCase().includes(q) ||
                                b.email.toLowerCase().includes(q) ||
                                b.bookingRef.toLowerCase().includes(q) ||
                                b.packageName.toLowerCase().includes(q) ||
                                b.country.toLowerCase().includes(q);
                              return matchesStatus && matchesQuery;
                            })
                            .map((b) => (
                              <tr key={b.id} className="hover:bg-stone-50/70 transition-colors">
                                <td className="py-3.5 px-4">
                                  <div className="font-mono font-bold text-[#2C392D] text-sm">
                                    {b.bookingRef}
                                  </div>
                                  <div className="text-[10px] text-stone-400">
                                    {new Date(b.createdAt).toLocaleDateString()}
                                  </div>
                                </td>

                                <td className="py-3.5 px-4">
                                  <div className="font-semibold text-stone-900">{b.fullName}</div>
                                  <div className="text-[11px] text-stone-500 flex items-center gap-1">
                                    <Mail className="w-3 h-3 text-stone-400" />
                                    <span>{b.email}</span>
                                  </div>
                                  <div className="text-[11px] text-stone-400 flex items-center gap-1">
                                    <Phone className="w-3 h-3 text-stone-400" />
                                    <span>{b.whatsappPhone}</span> ({b.country})
                                  </div>
                                </td>

                                <td className="py-3.5 px-4 max-w-[200px]">
                                  <div className="font-medium text-stone-800 line-clamp-1">{b.packageName}</div>
                                  <div className="text-[11px] text-stone-500">
                                    {b.participants} Guest{b.participants > 1 ? 's' : ''} • {b.experienceLevel}
                                  </div>
                                </td>

                                <td className="py-3.5 px-4">
                                  <div className="font-mono font-semibold text-stone-800">{b.arrivalDate}</div>
                                  <div className="text-[11px] text-stone-500">{b.roomType}</div>
                                  {b.airportPickup && (
                                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-medium">
                                      + Airport Pickup
                                    </span>
                                  )}
                                </td>

                                <td className="py-3.5 px-4 font-mono font-bold text-stone-900 text-sm">
                                  ${b.totalPriceUSD}
                                </td>

                                <td className="py-3.5 px-4">
                                  <select
                                    value={b.status}
                                    onChange={(e) => handleUpdateBookingStatus(b.id, e.target.value as any)}
                                    className={`px-2.5 py-1 rounded-xl text-xs font-semibold font-mono border transition-all ${
                                      b.status === 'confirmed'
                                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                        : b.status === 'pending'
                                        ? 'bg-amber-50 text-amber-800 border-amber-300'
                                        : b.status === 'completed'
                                        ? 'bg-blue-50 text-blue-800 border-blue-300'
                                        : 'bg-rose-50 text-rose-800 border-rose-300'
                                    }`}
                                  >
                                    <option value="confirmed">confirmed</option>
                                    <option value="pending">pending</option>
                                    <option value="completed">completed</option>
                                    <option value="cancelled">cancelled</option>
                                  </select>
                                </td>

                                <td className="py-3.5 px-4 text-right">
                                  <div className="flex items-center justify-end gap-1.5">
                                    <button
                                      onClick={() => setSelectedBookingDetails(b)}
                                      className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors"
                                      title="View Detailed Notes"
                                    >
                                      <Eye className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteBooking(b.id, b.bookingRef)}
                                      className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 transition-colors"
                                      title="Delete Booking"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* ========================================== */}
              {/* TAB 3: PACKAGES MANAGEMENT (CRUD) */}
              {/* ========================================== */}
              {activeTab === 'packages' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-serif text-xl font-bold text-[#202920]">
                        Ashram Packages & Himalayan Treks (CRUD)
                      </h3>
                      <p className="text-xs text-stone-500 font-sans">
                        Create, edit pricing, update itineraries, and manage live retreat offerings.
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setEditingPackage({
                            title: '',
                            nepaliTitle: '',
                            category: 'retreat',
                            duration: '7 Days',
                            days: 7,
                            priceUSD: 750,
                            priceNPR: 100500,
                            badge: 'New Ashram Retreat',
                            location: 'Raniban Sanctuary, Kathmandu (1,550m)',
                            summary: 'Himalayan meditation and classical yoga retreat.',
                            description: 'Transformative authentic yogic experience with Guru Atma.',
                            rating: 5.0,
                            reviewsCount: 1,
                          });
                          setIsNewPackageModalOpen(true);
                        }}
                        className="px-4 py-2 rounded-xl bg-[#2C392D] text-white hover:bg-[#1E281F] text-xs font-medium flex items-center gap-2 shadow-xs"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Create New Package</span>
                      </button>
                    </div>
                  </div>

                  {/* Packages Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {packages.map((pkg) => (
                      <div
                        key={pkg.id}
                        className="p-5 rounded-3xl bg-white border border-stone-200/90 shadow-xs space-y-4 flex flex-col justify-between"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700 font-mono font-medium">
                              {pkg.category.toUpperCase()} • {pkg.duration}
                            </span>
                            <span className="font-mono font-bold text-base text-[#2C392D]">
                              ${pkg.priceUSD} USD
                            </span>
                          </div>

                          <h4 className="font-serif text-lg font-bold text-[#202920]">
                            {pkg.title}
                          </h4>

                          {pkg.nepaliTitle && (
                            <p className="text-xs text-stone-400 font-serif">
                              {pkg.nepaliTitle}
                            </p>
                          )}

                          <p className="text-xs text-stone-600 line-clamp-2">
                            {pkg.summary}
                          </p>

                          <div className="text-[11px] text-stone-500 font-sans flex items-center gap-3 pt-1 border-t border-stone-100">
                            <span>📍 {pkg.location}</span>
                            <span>⭐ {pkg.rating} ({pkg.reviewsCount} reviews)</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-stone-100">
                          <span className="text-[10px] text-stone-400 font-mono">ID: {pkg.id}</span>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                setEditingPackage(pkg);
                                setIsNewPackageModalOpen(true);
                              }}
                              className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-medium flex items-center gap-1.5"
                            >
                              <Edit3 className="w-3.5 h-3.5 text-stone-600" />
                              <span>Edit</span>
                            </button>

                            <button
                              onClick={() => handleDeletePackage(pkg.id, pkg.title)}
                              className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-medium flex items-center gap-1.5"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ========================================== */}
              {/* TAB 4: ASHRAM SCHEDULE MANAGEMENT (CRUD) */}
              {/* ========================================== */}
              {activeTab === 'schedule' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-serif text-xl font-bold text-[#202920]">
                        Ashram Sadhana Timetable (CRUD)
                      </h3>
                      <p className="text-xs text-stone-500 font-sans">
                        Configure the daily routine at Raniban Sanctuary Shala.
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setEditingScheduleItem({
                          time: '06:00 AM - 07:00 AM',
                          period: 'Morning',
                          sessionName: '',
                          nepaliName: '',
                          instructor: 'Guru Atma Swami',
                          focus: 'Shatkarma & Cleansing',
                          tag: 'Sanctuary Routine',
                          description: 'Morning cleansing kriya and classical Himalayan breath activation.',
                        });
                        setIsNewScheduleModalOpen(true);
                      }}
                      className="px-4 py-2 rounded-xl bg-[#2C392D] text-white hover:bg-[#1E281F] text-xs font-medium flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Session</span>
                    </button>
                  </div>

                  {/* Schedule Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {schedule.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 rounded-2xl bg-white border border-stone-200/90 shadow-xs flex items-start justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-[#2C392D] text-xs">
                              {item.time}
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 font-medium">
                              {item.period} • {item.tag}
                            </span>
                          </div>
                          <h4 className="font-serif font-bold text-stone-900 text-sm">
                            {item.sessionName}
                          </h4>
                          {item.nepaliName && (
                            <p className="text-[11px] text-stone-400 font-serif">{item.nepaliName}</p>
                          )}
                          <p className="text-xs text-stone-600">{item.description}</p>
                          <div className="text-[11px] text-stone-500 pt-1">
                            Instructor: <strong>{item.instructor}</strong>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => {
                              setEditingScheduleItem(item);
                              setIsNewScheduleModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700"
                            title="Edit Session"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteScheduleItem(item.id, item.sessionName)}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700"
                            title="Delete Session"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ========================================== */}
              {/* TAB 5: GUEST INQUIRIES (CRUD) */}
              {/* ========================================== */}
              {activeTab === 'inquiries' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-serif text-xl font-bold text-[#202920]">
                        Guest Contact & Custom Journey Inquiries (CRUD)
                      </h3>
                      <p className="text-xs text-stone-500 font-sans">
                        Submissions from the website contact forms and WhatsApp inquiry channels.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {inquiries.map((inq) => (
                      <div
                        key={inq.id}
                        className="p-5 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className="font-serif font-bold text-base text-stone-900">
                              {inq.name}
                            </span>
                            <span
                              className={`text-[10px] px-2.5 py-0.5 rounded-full font-mono uppercase font-bold ${
                                (inq.status || 'unread') === 'unread'
                                  ? 'bg-amber-100 text-amber-800'
                                  : inq.status === 'responded'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-stone-100 text-stone-600'
                              }`}
                            >
                              {inq.status || 'unread'}
                            </span>
                          </div>

                          <div className="text-[11px] text-stone-400 font-mono">
                            {inq.createdAt ? new Date(inq.createdAt).toLocaleString() : ''}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-stone-600 bg-stone-50 p-3 rounded-2xl">
                          <div>📧 Email: <strong>{inq.email}</strong></div>
                          <div>📱 Phone: <strong>{inq.phone || 'Not provided'}</strong></div>
                          <div>🧘 Interest: <strong>{inq.interest}</strong></div>
                          <div>📅 Target Dates: <strong>{inq.dates || 'Flexible'}</strong></div>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-stone-100/70 text-xs text-stone-800 font-sans leading-relaxed">
                          "{inq.message}"
                        </div>

                        {inq.adminNotes && (
                          <div className="text-[11px] text-stone-600 italic bg-amber-50/70 p-2.5 rounded-xl border border-amber-200">
                            <strong>Admin Note:</strong> {inq.adminNotes}
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-2 border-t border-stone-100">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-stone-500 font-medium">Status:</span>
                            <select
                              value={inq.status || 'unread'}
                              onChange={(e) => handleUpdateInquiryStatus(inq.id!, e.target.value as any)}
                              className="px-2.5 py-1 rounded-xl text-xs bg-white border border-stone-200 font-medium text-stone-700"
                            >
                              <option value="unread">Unread</option>
                              <option value="responded">Responded</option>
                              <option value="archived">Archived</option>
                            </select>
                          </div>

                          <div className="flex items-center gap-2">
                            <a
                              href={`mailto:${inq.email}?subject=Happy Yoga Nepal - Regarding your inquiry on ${encodeURIComponent(inq.interest)}`}
                              className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-medium flex items-center gap-1.5"
                            >
                              <Mail className="w-3.5 h-3.5 text-[#2C392D]" />
                              <span>Reply Email</span>
                            </a>

                            <button
                              onClick={() => handleDeleteInquiry(inq.id!)}
                              className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700"
                              title="Delete Inquiry"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ========================================== */}
              {/* TAB 6: SANGHA SUBSCRIBERS */}
              {/* ========================================== */}
              {activeTab === 'newsletter' && (
                <div className="space-y-4">
                  <div>
                    <h3 className="font-serif text-xl font-bold text-[#202920]">
                      Sangha Circle Newsletter Subscribers
                    </h3>
                    <p className="text-xs text-stone-500 font-sans">
                      Seekers receiving the monthly Himalayan Sadhana insights and seasonal retreat invitations.
                    </p>
                  </div>

                  <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-xs">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-stone-50 border-b border-stone-200 text-stone-500 font-mono uppercase tracking-wider">
                        <tr>
                          <th className="py-3.5 px-4 font-medium">Subscriber Email</th>
                          <th className="py-3.5 px-4 font-medium">Subscribed Date</th>
                          <th className="py-3.5 px-4 font-medium text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {subscribers.map((sub, idx) => (
                          <tr key={idx} className="hover:bg-stone-50/70">
                            <td className="py-3.5 px-4 font-medium text-stone-800 flex items-center gap-2">
                              <Mail className="w-3.5 h-3.5 text-stone-400" />
                              <span>{sub.email}</span>
                            </td>
                            <td className="py-3.5 px-4 font-mono text-stone-500">
                              {new Date(sub.subscribedAt).toLocaleDateString()}
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <button
                                onClick={() => handleDeleteSubscriber(sub.email)}
                                className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700"
                                title="Unsubscribe"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================== */}
        {/* SUB-MODAL 1: CREATE / EDIT PACKAGE MODAL */}
        {/* ========================================== */}
        {isNewPackageModalOpen && editingPackage && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-2xl w-full border border-stone-200 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4">
              <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                <h3 className="font-serif text-xl font-bold text-[#202920]">
                  {editingPackage.id ? 'Edit Package Offering' : 'Create New Himalayan Offering'}
                </h3>
                <button onClick={() => setIsNewPackageModalOpen(false)} className="p-1 text-stone-400 hover:text-stone-700">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1 sm:col-span-2">
                  <label className="font-semibold text-stone-700">Package Title (English)</label>
                  <input
                    type="text"
                    value={editingPackage.title || ''}
                    onChange={(e) => setEditingPackage({ ...editingPackage, title: e.target.value })}
                    placeholder="e.g. 14-Day Himalayan Kundalini Awakening"
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#2C392D]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">Nepali Title (Script)</label>
                  <input
                    type="text"
                    value={editingPackage.nepaliTitle || ''}
                    onChange={(e) => setEditingPackage({ ...editingPackage, nepaliTitle: e.target.value })}
                    placeholder="e.g. १४ दिने कुण्डलिनी साधना"
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#2C392D]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">Category</label>
                  <select
                    value={editingPackage.category || 'retreat'}
                    onChange={(e) => setEditingPackage({ ...editingPackage, category: e.target.value as any })}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 focus:outline-none bg-white"
                  >
                    <option value="ttc">Yoga Teacher Training (TTC)</option>
                    <option value="retreat">Ashram Meditation Retreat</option>
                    <option value="trek">Himalayan Yoga Trek</option>
                    <option value="sound-healing">Tibetan Sound Healing</option>
                    <option value="daily-classes">Daily Ashram Classes</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">Price (USD)</label>
                  <input
                    type="number"
                    value={editingPackage.priceUSD || ''}
                    onChange={(e) => {
                      const usd = Number(e.target.value);
                      setEditingPackage({ ...editingPackage, priceUSD: usd, priceNPR: Math.round(usd * 134) });
                    }}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#2C392D]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">Duration (Text & Days)</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={editingPackage.duration || ''}
                      onChange={(e) => setEditingPackage({ ...editingPackage, duration: e.target.value })}
                      placeholder="e.g. 10 Days"
                      className="px-3 py-2 rounded-xl border border-stone-200 text-xs"
                    />
                    <input
                      type="number"
                      value={editingPackage.days || ''}
                      onChange={(e) => setEditingPackage({ ...editingPackage, days: Number(e.target.value) })}
                      placeholder="Days (e.g. 10)"
                      className="px-3 py-2 rounded-xl border border-stone-200 text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="font-semibold text-stone-700">Location & Altitude</label>
                  <input
                    type="text"
                    value={editingPackage.location || ''}
                    onChange={(e) => setEditingPackage({ ...editingPackage, location: e.target.value })}
                    placeholder="Raniban Sanctuary, Kathmandu (1,550m)"
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-xs"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="font-semibold text-stone-700">Summary</label>
                  <textarea
                    rows={2}
                    value={editingPackage.summary || ''}
                    onChange={(e) => setEditingPackage({ ...editingPackage, summary: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-xs"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="font-semibold text-stone-700">Image URL</label>
                  <input
                    type="text"
                    value={editingPackage.image || ''}
                    onChange={(e) => setEditingPackage({ ...editingPackage, image: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => setIsNewPackageModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-xs font-medium text-stone-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleSavePackage(editingPackage)}
                  className="px-6 py-2 rounded-xl bg-[#2C392D] hover:bg-[#1E281F] text-white text-xs font-medium flex items-center gap-2 shadow-xs"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Package to API</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================== */}
        {/* SUB-MODAL 2: CREATE / EDIT SCHEDULE MODAL */}
        {/* ========================================== */}
        {isNewScheduleModalOpen && editingScheduleItem && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
            <div className="bg-white rounded-3xl p-6 max-w-lg w-full border border-stone-200 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                <h3 className="font-serif text-lg font-bold text-[#202920]">
                  {editingScheduleItem.id ? 'Edit Daily Sadhana Session' : 'Add Timetable Session'}
                </h3>
                <button onClick={() => setIsNewScheduleModalOpen(false)} className="p-1 text-stone-400 hover:text-stone-700">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-stone-700">Time Range</label>
                    <input
                      type="text"
                      value={editingScheduleItem.time || ''}
                      onChange={(e) => setEditingScheduleItem({ ...editingScheduleItem, time: e.target.value })}
                      placeholder="06:00 AM - 07:30 AM"
                      className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-stone-700">Period</label>
                    <select
                      value={editingScheduleItem.period || 'Morning'}
                      onChange={(e) => setEditingScheduleItem({ ...editingScheduleItem, period: e.target.value as any })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs bg-white"
                    >
                      <option value="Morning">Morning</option>
                      <option value="Midday">Midday</option>
                      <option value="Afternoon">Afternoon</option>
                      <option value="Evening">Evening</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">Session Name (English)</label>
                  <input
                    type="text"
                    value={editingScheduleItem.sessionName || ''}
                    onChange={(e) => setEditingScheduleItem({ ...editingScheduleItem, sessionName: e.target.value })}
                    placeholder="Classical Hatha Yoga & Pranayama"
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">Nepali Name</label>
                  <input
                    type="text"
                    value={editingScheduleItem.nepaliName || ''}
                    onChange={(e) => setEditingScheduleItem({ ...editingScheduleItem, nepaliName: e.target.value })}
                    placeholder="हठ योग तथा प्राणायाम"
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-stone-700">Instructor</label>
                    <input
                      type="text"
                      value={editingScheduleItem.instructor || ''}
                      onChange={(e) => setEditingScheduleItem({ ...editingScheduleItem, instructor: e.target.value })}
                      placeholder="Guru Atma Swami"
                      className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-stone-700">Focus Tag</label>
                    <input
                      type="text"
                      value={editingScheduleItem.focus || ''}
                      onChange={(e) => setEditingScheduleItem({ ...editingScheduleItem, focus: e.target.value })}
                      placeholder="Breath & Alignment"
                      className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">Description</label>
                  <textarea
                    rows={2}
                    value={editingScheduleItem.description || ''}
                    onChange={(e) => setEditingScheduleItem({ ...editingScheduleItem, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-200">
                <button
                  onClick={() => setIsNewScheduleModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-stone-100 text-stone-700 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleSaveScheduleItem(editingScheduleItem)}
                  className="px-5 py-2 rounded-xl bg-[#2C392D] text-white text-xs font-medium flex items-center gap-2"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Session</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================== */}
        {/* SUB-MODAL 3: BOOKING DETAILS MODAL */}
        {/* ========================================== */}
        {selectedBookingDetails && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-stone-200 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                <div>
                  <h3 className="font-serif text-lg font-bold text-[#202920]">
                    Reservation #{selectedBookingDetails.bookingRef}
                  </h3>
                  <p className="text-xs text-stone-500">
                    Created on {new Date(selectedBookingDetails.createdAt).toLocaleString()}
                  </p>
                </div>
                <button onClick={() => setSelectedBookingDetails(null)} className="p-1 text-stone-400 hover:text-stone-700">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-2">
                  <div className="font-bold text-stone-900 text-sm">{selectedBookingDetails.fullName}</div>
                  <div className="text-stone-600">Email: {selectedBookingDetails.email}</div>
                  <div className="text-stone-600">WhatsApp: {selectedBookingDetails.whatsappPhone}</div>
                  <div className="text-stone-600">Country: {selectedBookingDetails.country}</div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-stone-700 bg-stone-50 p-3 rounded-2xl">
                  <div>Package: <strong>{selectedBookingDetails.packageName}</strong></div>
                  <div>Room: <strong>{selectedBookingDetails.roomType}</strong></div>
                  <div>Diet: <strong>{selectedBookingDetails.dietaryPreference}</strong></div>
                  <div>Experience: <strong>{selectedBookingDetails.experienceLevel}</strong></div>
                  <div>Arrival Date: <strong>{selectedBookingDetails.arrivalDate}</strong></div>
                  <div>Total USD: <strong className="text-emerald-700 font-mono">${selectedBookingDetails.totalPriceUSD}</strong></div>
                </div>

                {selectedBookingDetails.specialNotes && (
                  <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200 text-stone-800 text-xs">
                    <span className="font-bold">Guest Special Notes:</span> {selectedBookingDetails.specialNotes}
                  </div>
                )}

                {selectedBookingDetails.adminNotes && (
                  <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-stone-800 text-xs">
                    <span className="font-bold">Admin Internal Notes:</span> {selectedBookingDetails.adminNotes}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-200">
                <button
                  onClick={() => setSelectedBookingDetails(null)}
                  className="px-5 py-2 rounded-xl bg-[#2C392D] text-white text-xs font-medium"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
