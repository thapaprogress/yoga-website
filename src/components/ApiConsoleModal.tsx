import React, { useState, useEffect } from 'react';
import { X, Play, RefreshCw, Terminal, CheckCircle2, AlertCircle, Copy, Database, Server, Code } from 'lucide-react';
import { errorMessage } from '../utils/api';

interface ApiConsoleModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ApiConsoleModal: React.FC<ApiConsoleModalProps> = ({ isOpen, onClose }) => {
  const [activeEndpoint, setActiveEndpoint] = useState<string>('GET /api/health');
  const [responseStatus, setResponseStatus] = useState<number | null>(null);
  const [responseHeaders, setResponseHeaders] = useState<Record<string, string>>({});
  const [responseData, setResponseData] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  // Custom request inputs
  const [customCategory, setCustomCategory] = useState('all');
  const [customSearch, setCustomSearch] = useState('');
  const [bookingName, setBookingName] = useState('Tara Devkota');
  const [bookingEmail, setBookingEmail] = useState('tara.dev@himalayas.org');
  const [bookingPackageId, setBookingPackageId] = useState('ttc-200hr');

  const endpoints = [
    { method: 'GET', path: '/api/health', title: 'Sanctuary Health & Status', desc: 'Returns system health, location coords, stats' },
    { method: 'GET', path: '/api/packages', title: 'All Yoga Packages', desc: 'Retrieve certified TTCs, retreats, treks with query filters' },
    { method: 'GET', path: '/api/packages/ttc-200hr', title: 'Single Package Details', desc: 'Get 200h YTT syllabus, inclusions & lead master bio' },
    { method: 'GET', path: '/api/schedule', title: 'Daily Ashram Timetable', desc: 'Fetch morning-to-night sadhana schedule' },
    { method: 'GET', path: '/api/bookings', title: 'List Active Bookings', desc: 'Retrieve guest reservations and references' },
    { method: 'POST', path: '/api/bookings', title: 'Create Sanctuary Booking', desc: 'Submit new reservation with real-time price calc' },
    { method: 'POST', path: '/api/inquiries', title: 'Submit Custom Inquiry', desc: 'Send bespoke pilgrimage/trek message to ashram' },
    { method: 'POST', path: '/api/newsletter', title: 'Subscribe to Sangha', desc: 'Register email for breath & mantra guide' },
  ];

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      executeRequest('GET /api/health');
    } else {
      document.body.style.overflow = 'auto';
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const executeRequest = async (endpointKey: string) => {
    setActiveEndpoint(endpointKey);
    setLoading(true);
    setResponseData(null);
    setResponseStatus(null);
    const startTime = performance.now();

    try {
      let url = '';
      let options: RequestInit = {};

      if (endpointKey === 'GET /api/health') {
        url = '/api/health';
      } else if (endpointKey === 'GET /api/packages') {
        const params = new URLSearchParams();
        if (customCategory !== 'all') params.append('category', customCategory);
        if (customSearch) params.append('search', customSearch);
        url = `/api/packages${params.toString() ? `?${params.toString()}` : ''}`;
      } else if (endpointKey === 'GET /api/packages/ttc-200hr') {
        url = '/api/packages/ttc-200hr';
      } else if (endpointKey === 'GET /api/schedule') {
        url = '/api/schedule';
      } else if (endpointKey === 'GET /api/bookings') {
        url = '/api/bookings';
      } else if (endpointKey === 'POST /api/bookings') {
        url = '/api/bookings';
        options = {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            packageId: bookingPackageId,
            fullName: bookingName,
            email: bookingEmail,
            whatsappPhone: '+977 9841000000',
            country: 'Nepal',
            arrivalDate: '2026-10-01',
            participants: 1,
            roomType: 'Private Himalayan Room',
            dietaryPreference: 'Sattvic Vegetarian',
            experienceLevel: 'Intermediate',
            airportPickup: true,
            specialNotes: 'Direct API Test Reservation from Happy Yoga Console',
          }),
        };
      } else if (endpointKey === 'POST /api/inquiries') {
        url = '/api/inquiries';
        options = {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'Prajwal Thapa',
            email: 'thapaprogress15@gmail.com',
            phone: '+977 9812345678',
            interest: '500-Hour Advanced YTT & Sound Healing Certification',
            dates: 'November 2026',
            message: 'Inquiring about master teacher training accommodations at Raniban shala.',
          }),
        };
      } else if (endpointKey === 'POST /api/newsletter') {
        url = '/api/newsletter';
        options = {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: 'sangha.seeker@happyyoganepal.com' }),
        };
      }

      const res = await fetch(url, options);
      const endTime = performance.now();
      setLatencyMs(Math.round(endTime - startTime));
      setResponseStatus(res.status);

      const text = await res.text();
      try {
        setResponseData(JSON.parse(text));
      } catch {
        setResponseData({ raw: text });
      }
    } catch (err) {
      setResponseStatus(0);
      setResponseData({ error: errorMessage(err) });
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (responseData) {
      navigator.clipboard.writeText(JSON.stringify(responseData, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      id="api-console-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        id="api-console-modal-container"
        className="relative w-full max-w-5xl bg-[#131914] text-stone-200 rounded-3xl shadow-2xl border border-stone-800 overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-800 bg-[#1A221C]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#2C392D] text-emerald-400">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-mono text-base font-bold text-white">
                  Happy Yoga Nepal • Backend REST API Engine
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800/60 text-[10px] font-mono">
                  LIVE PORT 3000
                </span>
              </div>
              <p className="text-xs text-stone-400 font-sans">
                Interactive full-stack API explorer & payload testing playground
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full text-stone-400 hover:text-white hover:bg-stone-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 2-Column Split: Endpoints Selector & Response Viewer */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-stone-800">
          {/* Left Column: API Endpoints List & Parameter Form */}
          <div className="md:col-span-5 p-4 overflow-y-auto max-h-[600px] space-y-3 bg-[#161D17]">
            <div className="text-[11px] font-mono uppercase tracking-wider text-stone-400 font-semibold px-1">
              Select REST Endpoint
            </div>

            <div className="space-y-2">
              {endpoints.map((ep) => {
                const key = `${ep.method} ${ep.path}`;
                const isActive = activeEndpoint === key;

                return (
                  <button
                    key={key}
                    onClick={() => executeRequest(key)}
                    className={`w-full p-3 rounded-2xl text-left border transition-all flex flex-col justify-between ${
                      isActive
                        ? 'bg-[#2C392D] border-emerald-600/50 shadow-md ring-1 ring-emerald-500/30 text-white'
                        : 'bg-[#1D261E] border-stone-800/80 hover:border-stone-700 text-stone-300'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${
                        ep.method === 'GET' ? 'bg-emerald-900/60 text-emerald-300' : 'bg-amber-900/60 text-amber-300'
                      }`}>
                        {ep.method}
                      </span>
                      <span className="font-mono text-xs text-stone-400 truncate max-w-[160px]">
                        {ep.path}
                      </span>
                    </div>

                    <div className="font-semibold text-xs mt-1.5 text-white">
                      {ep.title}
                    </div>
                    <div className="text-[11px] text-stone-400 line-clamp-1 mt-0.5">
                      {ep.desc}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Parameter Tweaks for GET /api/packages */}
            {activeEndpoint === 'GET /api/packages' && (
              <div className="p-3.5 rounded-2xl bg-[#1C251D] border border-stone-800 space-y-2.5 text-xs">
                <div className="font-mono text-emerald-400 font-semibold text-[11px]">
                  Query Parameters
                </div>
                <div>
                  <label className="block text-stone-400 mb-1">category=</label>
                  <select
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-stone-900 border border-stone-700 text-xs text-white"
                  >
                    <option value="all">all</option>
                    <option value="ttc">ttc (Teacher Training)</option>
                    <option value="retreat">retreat (Raniban/Pharping)</option>
                    <option value="trek">trek (Poonhill/Mardi Himal)</option>
                    <option value="sound-healing">sound-healing</option>
                  </select>
                </div>
                <div>
                  <label className="block text-stone-400 mb-1">search=</label>
                  <input
                    type="text"
                    placeholder="e.g. Kathmandu, Poonhill, 200"
                    value={customSearch}
                    onChange={(e) => setCustomSearch(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-stone-900 border border-stone-700 text-xs text-white"
                  />
                </div>
                <button
                  onClick={() => executeRequest('GET /api/packages')}
                  className="w-full py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-mono text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Play className="w-3 h-3" /> Re-Execute Query
                </button>
              </div>
            )}

            {/* Parameter Tweaks for POST /api/bookings */}
            {activeEndpoint === 'POST /api/bookings' && (
              <div className="p-3.5 rounded-2xl bg-[#1C251D] border border-stone-800 space-y-2.5 text-xs">
                <div className="font-mono text-amber-400 font-semibold text-[11px]">
                  JSON Request Body
                </div>
                <div>
                  <label className="block text-stone-400 mb-1">fullName:</label>
                  <input
                    type="text"
                    value={bookingName}
                    onChange={(e) => setBookingName(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-stone-900 border border-stone-700 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-stone-400 mb-1">email:</label>
                  <input
                    type="email"
                    value={bookingEmail}
                    onChange={(e) => setBookingEmail(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-stone-900 border border-stone-700 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-stone-400 mb-1">packageId:</label>
                  <select
                    value={bookingPackageId}
                    onChange={(e) => setBookingPackageId(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-stone-900 border border-stone-700 text-xs text-white"
                  >
                    <option value="ttc-200hr">ttc-200hr (200-Hour TTC $1450)</option>
                    <option value="ttc-500hr">ttc-500hr (500-Hour Master $2450)</option>
                    <option value="retreat-7day-raniban">retreat-7day-raniban ($520)</option>
                    <option value="trek-7day-poonhill">trek-7day-poonhill ($780)</option>
                    <option value="sound-healing-tibetan">sound-healing-tibetan ($290)</option>
                  </select>
                </div>
                <button
                  onClick={() => executeRequest('POST /api/bookings')}
                  className="w-full py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-mono text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Play className="w-3 h-3" /> Send POST /api/bookings
                </button>
              </div>
            )}
          </div>

          {/* Right Column: Live Server Response Output */}
          <div className="md:col-span-7 p-4 sm:p-6 bg-[#0E130F] flex flex-col justify-between overflow-hidden">
            <div>
              {/* Response Header Status Bar */}
              <div className="flex items-center justify-between pb-3 border-b border-stone-800 text-xs font-mono">
                <div className="flex items-center gap-3">
                  <span className="text-stone-400">Endpoint:</span>
                  <span className="text-emerald-400 font-bold">{activeEndpoint}</span>
                </div>

                <div className="flex items-center gap-2">
                  {responseStatus && (
                    <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold ${
                      responseStatus >= 200 && responseStatus < 300
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                        : 'bg-red-950 text-red-400 border border-red-800'
                    }`}>
                      HTTP {responseStatus}
                    </span>
                  )}
                  {latencyMs !== null && (
                    <span className="text-stone-400 text-[11px]">
                      {latencyMs} ms
                    </span>
                  )}
                  <button
                    onClick={() => executeRequest(activeEndpoint)}
                    className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 transition-colors"
                    title="Re-fetch"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>

              {/* JSON Pre Output */}
              <div className="mt-3 relative">
                <button
                  onClick={handleCopy}
                  className="absolute top-2 right-2 px-2.5 py-1 rounded-md bg-stone-800/80 hover:bg-stone-700 text-stone-300 text-[10px] font-mono flex items-center gap-1 transition-colors z-10"
                >
                  {copied ? <CheckCircle2 className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Copied' : 'Copy JSON'}</span>
                </button>

                <pre className="p-4 rounded-2xl bg-[#141A15] border border-stone-800 font-mono text-xs text-emerald-300/90 overflow-x-auto overflow-y-auto max-h-[460px] leading-relaxed shadow-inner">
                  {loading ? (
                    <div className="flex items-center gap-2 text-stone-400 py-8 justify-center">
                      <div className="w-4 h-4 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
                      <span>Communicating with Express backend on port 3000...</span>
                    </div>
                  ) : responseData ? (
                    JSON.stringify(responseData, null, 2)
                  ) : (
                    'Click any endpoint to view live server output.'
                  )}
                </pre>
              </div>
            </div>

            {/* Bottom Status Notes */}
            <div className="pt-3 border-t border-stone-800/80 flex items-center justify-between text-[11px] text-stone-500 font-sans">
              <span>Backed by Node.js, Express & in-memory state engine.</span>
              <span className="font-mono text-emerald-500">200 OK • Production Ready</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
