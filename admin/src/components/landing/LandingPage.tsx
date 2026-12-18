'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BellRing,
  Building2,
  Calculator,
  Check,
  CheckCircle2,
  ChevronDown,
  FileText,
  Filter,
  Grid3X3,
  IndianRupee,
  Lock,
  Mail,
  MapPin,
  Menu,
  Phone,
  ShieldCheck,
  Sliders,
  Sparkles,
  TrendingUp,
  Users,
  X,
  Zap,
  Search,
  BarChart3,
  CloudUpload,
  Plus,
  BookOpenCheck,
  Flame,
  LayoutDashboard,
  UserCheck,
  Layers,
  Settings,
  UserCog,
  MessageSquareMore,
  FileBarChart2,
  LogOut,
} from 'lucide-react';
import { getTokens } from '@/lib/api';
import { cn } from '@/lib/utils';

const DASHBOARD_TABS = ['Dashboard', 'Unit Stacking', 'Lead Automation', 'GST & Tax Rules', 'PDF Quotations'] as const;

const UNIT_TILES = [
  { code: '601', type: '1 BHK', status: 'Available', color: '#15803D', price: '₹42.5 L' },
  { code: '602', type: '2 BHK', status: 'Hold', color: '#D97706', price: '₹64.0 L' },
  { code: '603', type: '2 BHK', status: 'Available', color: '#15803D', price: '₹64.0 L' },
  { code: '604', type: '1 BHK', status: 'Available', color: '#15803D', price: '₹42.5 L' },
  { code: '501', type: '1 BHK', status: 'Available', color: '#15803D', price: '₹41.5 L' },
  { code: '502', type: '2 BHK', status: 'Booked', color: '#1D4ED8', price: '₹63.0 L' },
  { code: '503', type: '2 BHK', status: 'Agreement', color: '#6D28D9', price: '₹63.0 L' },
  { code: '504', type: '1 BHK', status: 'Possession', color: '#0F766E', price: '₹41.5 L' },
] as const;

const FEATURE_LIST = [
  {
    icon: Building2,
    tag: 'Projects & Towers',
    title: '7-Tab Project & Bulk Unit Control',
    desc: 'Set up projects, towers/wings, unit categories, floors, parking, and media in one place — generate 100+ flats in 30 seconds.',
  },
  {
    icon: Grid3X3,
    tag: 'Live Inventory',
    title: 'Building, Wing, Floor & Table Views',
    desc: 'Color-coded stacking grid synced with Flat Status Master (Available, Hold, Blocked, Booked, Agreement, Registered, Possession).',
  },
  {
    icon: Zap,
    tag: 'Lead Automation',
    title: 'Smart Auto-Distribution & Alerts',
    desc: 'Assign incoming leads via Round-Robin or Workload & Performance, with instant Hostinger/SMTP emails and Dashboard Bell alerts.',
  },
  {
    icon: IndianRupee,
    tag: 'Tax & Billing',
    title: 'Indian Real Estate GST & Cost Sheets',
    desc: 'Configure global CGST/SGST slabs (1% Affordable, 5% Standard, 12% Commercial) and auto-pull Project Amenities into PDF quotes.',
  },
  {
    icon: Users,
    tag: 'Customer & Brokers',
    title: 'Booking Lifecycle & Channel Partners',
    desc: 'Manage customer KYC, demand letters, payment receipts, construction-linked schedules, and RERA broker commissions.',
  },
  {
    icon: Lock,
    tag: 'Enterprise Security',
    title: 'Hierarchical Roles & Permissions',
    desc: 'Super Admin creates custom roles & assigns Admin rights; Sales Executives see only their own assigned leads & pipeline.',
  },
] as const;

const PLANS = [
  {
    name: 'Starter Builder',
    tag: 'Single Project',
    monthly: 4999,
    annual: 3999,
    desc: 'Ideal for boutique residential & plotting developers launching 1–2 projects.',
    features: [
      'Up to 2 Active Projects & 300 Units',
      '5 Staff Logins (Admin + Sales)',
      'Live Unit Stacking & Status Grid',
      'Lead Pipeline & CSV Bulk Import',
      'PDF Cost-Sheet Quotations',
    ],
    highlighted: false,
  },
  {
    name: 'Growth Developer',
    tag: 'Most Popular',
    monthly: 9999,
    annual: 7999,
    desc: 'Built for multi-tower builders needing smart lead automation & GST billing.',
    features: [
      'Up to 10 Projects & 2,500 Units',
      '25 Staff Logins + Custom Roles',
      'Smart Lead Auto-Distribution & SMTP Alerts',
      'Missed Follow-up Manager Escalation',
      'Construction-Linked Payment Plans & GST',
      'Channel Partner / Broker Portal',
    ],
    highlighted: true,
  },
  {
    name: 'Enterprise Township',
    tag: 'Unlimited Scale',
    monthly: 19999,
    annual: 15999,
    desc: 'For large real estate groups across multiple cities, wings & dedicated teams.',
    features: [
      'Unlimited Projects, Towers & Units',
      'Unlimited Staff & Hierarchical RBAC',
      'Dedicated Cloud / On-Premises Hosting',
      'Custom Branded Domain & White-Labeling',
      'Priority Onboarding & Excel Migration',
    ],
    highlighted: false,
  },
] as const;

const FAQS = [
  {
    q: 'How fast can our sales team go live on BhumiOne?',
    a: 'Within 48 hours. Our onboarding team imports your existing Excel/CSV leads, sets up your towers, floors, and unit pricing in bulk, and configures GST & staff roles live.',
  },
  {
    q: 'Does BhumiOne support Indian Real Estate GST (1%, 5%, 12%)?',
    a: 'Yes. You can configure global CGST/SGST rates for Affordable Housing (1% without ITC), Standard Residential (5%), and Commercial Shops/Offices (12%) directly from Settings.',
  },
  {
    q: 'Can we restrict Sales Executives so they only see their own leads?',
    a: 'Yes. Using our Hierarchical RBAC Matrix, Super Admin and Admin can set any role to "Own / Assigned Data Only" and toggle 30+ module and action switches.',
  },
  {
    q: 'Do executives get instant notifications when a lead is assigned?',
    a: 'Yes. Every auto-assigned or manually transferred lead triggers both an in-app dashboard Bell alert and a branded mobile-friendly email via your SMTP.',
  },
] as const;

const ROLE_VIEWS = [
  {
    id: 'Super Admin',
    badge: 'Owner / MD',
    headline: 'Complete Portfolio Command & RBAC Control',
    desc: 'Monitor total inventory valuation across all projects, configure global GST slabs, create custom roles, and audit every lead & booking.',
    points: [
      'Live ₹ Cr portfolio valuation across all towers & projects',
      'Create custom roles & toggle 30+ module permission switches',
      'Configure Smart Lead Auto-Distribution & SMTP escalation rules',
    ],
    metricLabel: 'Portfolio Visibility',
    metricVal: '100% Multi-Project',
  },
  {
    id: 'Sales Manager',
    badge: 'Team Lead',
    headline: 'Zero Missed Follow-Ups & Live Team Leaderboard',
    desc: 'Track executive response times, get instant escalation alerts when a follow-up is overdue, and bulk-transfer leads in one click.',
    points: [
      'Instant manager alert if any executive misses a scheduled follow-up',
      'Reassign or bulk-transfer leads when staff is unavailable',
      'Compare executive-wise site visits, bookings & conversion rate',
    ],
    metricLabel: 'Escalation Protection',
    metricVal: '0% Lead Leakage',
  },
  {
    id: 'Sales Executive',
    badge: 'Frontline Sales',
    headline: 'Instant Lead Alerts & 1-Click PDF Cost Sheets',
    desc: 'Receive assigned leads via email & dashboard bell in 0.4s, inspect live Wing/Floor availability, and send branded GST quotes in 30 seconds.',
    points: [
      'Focused "My Leads Only" workspace with Hot/Warm/Cold priority',
      'Live flat color-grid so you never pitch an already booked unit',
      'Auto-generate branded PDF quotations with amenities & bank details',
    ],
    metricLabel: 'Quote Generation',
    metricVal: '30 Sec / PDF',
  },
  {
    id: 'Channel Partner',
    badge: 'RERA Broker',
    headline: 'Transparent Deal Registration & Commission Tracking',
    desc: 'Register client leads without conflict, check live unit availability, and track brokerage milestones from booking to possession.',
    points: [
      'Conflict-free lead tagging with timestamped ownership',
      'Real-time visibility into flat status (Available / Hold / Booked)',
      'Automated RERA brokerage calculation & payout tracking',
    ],
    metricLabel: 'Partner Trust',
    metricVal: '100% Transparent',
  },
] as const;

export function LandingPage() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dashTab, setDashTab] = useState<(typeof DASHBOARD_TABS)[number]>('Dashboard');
  const [gstSlab, setGstSlab] = useState<1 | 5 | 12>(5);
  const [activeUnit, setActiveUnit] = useState<(typeof UNIT_TILES)[number]>(UNIT_TILES[0]);
  const [monthlyLeads, setMonthlyLeads] = useState(250);
  const [ticketLakhs, setTicketLakhs] = useState(65);
  const [annualBilling, setAnnualBilling] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState('Growth Developer');
  const [activeRole, setActiveRole] = useState<(typeof ROLE_VIEWS)[number]['id']>('Super Admin');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [demoForm, setDemoForm] = useState({
    name: '',
    company: '',
    phone: '',
    email: '',
    unitsCount: '100 - 500 Units',
  });
  const [submitted, setSubmitted] = useState(false);
  const [footerPhone, setFooterPhone] = useState('');
  const [footerCallbackSent, setFooterCallbackSent] = useState(false);
  const [heroNightMode, setHeroNightMode] = useState(false);
  const [heroContact, setHeroContact] = useState('');
  const [heroDemoSent, setHeroDemoSent] = useState(false);

  useEffect(() => {
    const tokens = getTokens();
    setLoggedIn(Boolean(tokens?.accessToken));
  }, []);

  const roi = useMemo(() => {
    const extraDeals = Math.max(1, Math.round(monthlyLeads * 0.025));
    const extraRevenueCr = ((extraDeals * ticketLakhs) / 100).toFixed(2);
    return { extraDeals, extraRevenueCr };
  }, [monthlyLeads, ticketLakhs]);

  function handleDemoSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#0B2545] selection:bg-[#0B2545] selection:text-white">
      {/* Sticky Real-Estate Enterprise Navbar */}
      <header className="fixed top-0 inset-x-0 z-50 pt-3 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="h-[68px] rounded-xl border border-slate-200/95 border-b-2 border-b-[#D49B2A] bg-white/95 backdrop-blur-xl px-5 flex items-center justify-between gap-4 shadow-[0_12px_32px_-8px_rgba(11,37,69,0.22)]">
            <Link href="/" className="flex items-center gap-3.5 shrink-0">
              <img
                src="/bhumi-one.png"
                alt="BhumiOne"
                className="h-10 sm:h-11 w-auto object-contain"
              />
              <span className="hidden sm:inline-block text-[11px] font-extrabold tracking-[0.16em] uppercase text-[#0B2545]/70 border-l border-slate-300 pl-3.5">
                Real Estate OS
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-1.5 text-[13.5px] font-bold text-[#0B2545]">
              <a
                href="#features"
                className="px-3.5 py-2 rounded-lg hover:bg-[#0B2545]/6 hover:text-[#0B2545] transition-colors"
              >
                Features
              </a>
              <a
                href="#roi"
                className="px-3.5 py-2 rounded-lg hover:bg-[#0B2545]/6 hover:text-[#0B2545] transition-colors"
              >
                ROI Calculator
              </a>
              <a
                href="#pricing"
                className="px-3.5 py-2 rounded-lg hover:bg-[#0B2545]/6 hover:text-[#0B2545] transition-colors"
              >
                Pricing
              </a>
              <a
                href="#faq"
                className="px-3.5 py-2 rounded-lg hover:bg-[#0B2545]/6 hover:text-[#0B2545] transition-colors"
              >
                FAQ
              </a>
            </nav>

            <div className="hidden md:flex items-center">
              <a
                href="#demo"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0B2545] via-[#133B6D] to-[#0B2545] border border-[#D49B2A]/80 px-6 py-2.5 text-sm font-extrabold tracking-wide text-white shadow-[0_6px_20px_-4px_rgba(11,37,69,0.5)] hover:from-[#133B6D] hover:to-[#1B4E8C] hover:border-[#F5C451] hover:-translate-y-0.5 transition-all"
              >
                Enquire Now
                <ArrowRight className="h-4 w-4 text-[#F5C451]" />
              </a>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              className="md:hidden p-2 rounded-lg border border-slate-200 bg-slate-50 text-[#0B2545]"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {mobileMenuOpen && (
            <div className="md:hidden mt-2 rounded-xl border border-slate-200 bg-white p-4 space-y-2.5 text-sm font-bold text-[#0B2545] shadow-xl">
              <a href="#features" onClick={() => setMobileMenuOpen(false)} className="block py-1.5">
                Features
              </a>
              <a href="#roi" onClick={() => setMobileMenuOpen(false)} className="block py-1.5">
                ROI Calculator
              </a>
              <a href="#pricing" onClick={() => setMobileMenuOpen(false)} className="block py-1.5">
                Pricing
              </a>
              <a href="#faq" onClick={() => setMobileMenuOpen(false)} className="block py-1.5">
                FAQ
              </a>
              <div className="pt-2">
                <a
                  href="#demo"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0B2545] to-[#133B6D] border border-[#D49B2A]/80 py-2.5 text-sm font-extrabold text-white shadow-md"
                >
                  Enquire Now
                  <ArrowRight className="h-4 w-4 text-[#F5C451]" />
                </a>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* High-Converting Software-Sales Hero */}
      <div className="relative overflow-hidden bg-gradient-to-b from-[#E7F0FA] via-[#F5F8FD] to-[#FFFFFF]">
        {/* Subtle Architectural Building Silhouette + Soft Radial Glow */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_22%,rgba(29,112,214,0.12),transparent_48%),radial-gradient(circle_at_15%_30%,rgba(245,158,11,0.10),transparent_45%)]" />
          <img
            src="/login-building-day.jpg"
            alt=""
            aria-hidden="true"
            className="hero-building-emerge hidden lg:block absolute right-0 bottom-0 w-[52%] h-[420px] object-cover object-top opacity-[0.14] mix-blend-multiply"
            style={{
              maskImage: 'linear-gradient(to top left, rgba(0,0,0,0.85) 10%, transparent 80%)',
              WebkitMaskImage: 'linear-gradient(to top left, rgba(0,0,0,0.85) 10%, transparent 80%)',
            }}
          />
        </div>

        <section className="relative z-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-28 sm:pt-32 pb-14 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
            {/* Left Column: Direct Builder Pain-Killer + Inline Lead Capture */}
            <div className="lg:col-span-6 text-center lg:text-left space-y-5">
              <div
                className="hero-stagger inline-flex items-center gap-2 rounded-full border border-[#C7DCF4] bg-[#E8F1FB] px-4 py-1.5 text-xs font-extrabold text-[#0B2545]"
                style={{ '--delay': '220ms' } as React.CSSProperties}
              >
                <span className="h-2 w-2 rounded-full bg-[#24A148] animate-pulse" />
                Built for Builders, Colonizers &amp; Real Estate Teams
              </div>

              <h1
                className="hero-stagger font-display text-4xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight text-[#0B2545] leading-[1.08]"
                style={{ '--delay': '340ms' } as React.CSSProperties}
              >
                Turn Every Inquiry Into
                <br />
                <span className="text-[#F59E0B]">A Booked Flat.</span>
              </h1>

              <p
                className="hero-stagger mx-auto lg:mx-0 max-w-xl text-sm sm:text-[15.5px] text-slate-600 font-medium leading-relaxed"
                style={{ '--delay': '440ms' } as React.CSSProperties}
              >
                Stop losing leads in Excel &amp; WhatsApp. Auto-assign portal inquiries in{' '}
                <strong className="text-[#0B2545]">0.4s</strong>, lock live tower inventory, and
                send <strong className="text-[#0B2545]">1-click GST PDF cost sheets</strong>.
              </p>

              {/* Inline Instant Demo Capture (Converts Above the Fold!) */}
              <div
                className="hero-stagger max-w-lg mx-auto lg:mx-0 pt-1"
                style={{ '--delay': '540ms' } as React.CSSProperties}
              >
                {heroDemoSent ? (
                  <div className="rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3.5 flex items-center justify-between gap-3 text-xs font-extrabold text-[#0D6E52] shadow-sm">
                    <span className="inline-flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      Demo booked! Our specialist will reach out on {heroContact} within 15 mins.
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setHeroDemoSent(false);
                        setHeroContact('');
                      }}
                      className="underline text-[#0B2545] shrink-0 cursor-pointer"
                    >
                      Change
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (heroContact.trim().length >= 5) setHeroDemoSent(true);
                    }}
                    className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-[0_14px_34px_-10px_rgba(11,37,69,0.16)]"
                  >
                    <input
                      required
                      type="text"
                      placeholder="Mobile / WhatsApp or Work Email"
                      value={heroContact}
                      onChange={(e) => setHeroContact(e.target.value)}
                      className="flex-1 min-w-0 h-11 px-3.5 text-xs sm:text-sm font-semibold text-[#0B2545] placeholder:text-slate-400 bg-transparent focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="h-11 shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0B2545] to-[#133B6D] border border-[#D49B2A]/60 px-6 text-xs sm:text-sm font-extrabold text-white shadow-md hover:from-[#133B6D] hover:to-[#1B4E8C] transition-all cursor-pointer"
                    >
                      Get Free Live Demo
                      <ArrowRight className="h-4 w-4 text-[#F5C451]" />
                    </button>
                  </form>
                )}

                <div className="mt-3 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-1.5 text-[11.5px] font-bold text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#0D6E52]" />
                    Go Live in 48 Hours
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#0D6E52]" />
                    Free Excel / CSV Import
                  </span>
                  <Link
                    href={loggedIn ? '/dashboard' : '/login'}
                    className="inline-flex items-center gap-1 text-[#0B2545] font-extrabold underline underline-offset-4 hover:text-[#1D70D6]"
                  >
                    Or Try Live CRM &rarr;
                  </Link>
                </div>
              </div>

              {/* Real Estate Software Trust Strip */}
              <div
                className="hero-stagger pt-3 border-t border-slate-200/80 flex flex-wrap items-center justify-center lg:justify-start gap-2 text-[11.5px] font-semibold text-slate-600"
                style={{ '--delay': '660ms' } as React.CSSProperties}
              >
                <span className="text-[#0B2545] font-extrabold">Powering 200+ Builders:</span>
                <span>Pune &bull; Patna &bull; Lucknow &bull; Jaipur &bull; Noida &bull; Indore</span>
              </div>
            </div>

            {/* Right Column: Live Software Engine Preview (3D-Tilted, Straightens on Hover) */}
            <div className="lg:col-span-6 relative">
              <div className="hidden lg:block absolute -inset-4 rounded-[36px] bg-gradient-to-tr from-[#1D70D6]/15 via-[#F5C451]/20 to-[#0D6E52]/15 blur-2xl pointer-events-none" />
              <div
                className="hero-building-emerge relative rounded-3xl border border-slate-200/95 bg-white shadow-[0_35px_85px_-18px_rgba(11,37,69,0.28)] overflow-hidden lg:[transform:perspective(1100px)_rotateY(-8deg)_rotateX(2deg)_rotate(-1deg)] lg:hover:[transform:perspective(1100px)_rotateY(0deg)_rotateX(0deg)_rotate(0deg)] transition-transform duration-500"
                style={{ animationDelay: '100ms' }}
              >
                {/* Software Header Bar */}
                <div className="bg-[#0B2545] px-4 sm:px-5 py-3 flex items-center justify-between text-white">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#24A148] animate-pulse" />
                    <span className="text-xs font-extrabold tracking-wide">
                      BhumiOne CRM &mdash; Live Automation Engine
                    </span>
                  </div>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-extrabold text-[#F5C451]">
                    ₹4,200 Cr+ Tracked
                  </span>
                </div>

                <div className="p-4 sm:p-5 space-y-4 bg-[#F8FAFC]">
                  {/* Module 1: Smart Lead Auto-Distribution Card */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#1D70D6]">
                        <Zap className="h-3.5 w-3.5" />
                        1. Smart Lead Auto-Assignment
                      </span>
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[9.5px] font-extrabold text-[#0D6E52]">
                        Assigned in 0.4s
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 rounded-xl bg-[#F4F8FD] border border-[#DCEAFB] px-3 py-2 text-xs">
                      <div className="min-w-0">
                        <p className="font-extrabold text-[#0B2545] truncate">
                          99acres Lead: Amit Verma (3 BHK)
                        </p>
                        <p className="text-[10.5px] font-semibold text-slate-500 truncate">
                          Routed to Rahul Sharma &bull; SMTP Email + Bell Alert Sent
                        </p>
                      </div>
                      <CheckCircle2 className="h-5 w-5 text-[#24A148] shrink-0" />
                    </div>
                  </div>

                  {/* Module 2: Live Tower Unit Stacking Preview */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#0B2545]">
                        <Grid3X3 className="h-3.5 w-3.5 text-[#F59E0B]" />
                        2. Live Tower Stacking (Click Any Flat)
                      </span>
                      <span className="text-[10.5px] font-extrabold text-[#0D6E52]">
                        0% Double-Booking
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-2">
                      {UNIT_TILES.slice(0, 4).map((u) => {
                        const isSel = activeUnit.code === u.code;
                        return (
                          <button
                            key={u.code}
                            type="button"
                            onClick={() => setActiveUnit(u)}
                            style={{ backgroundColor: u.color }}
                            className={cn(
                              'rounded-xl p-2 text-left text-white transition-all cursor-pointer',
                              isSel
                                ? 'ring-2 ring-[#0B2545] ring-offset-2 scale-[1.03]'
                                : 'opacity-90 hover:opacity-100'
                            )}
                          >
                            <p className="text-xs font-extrabold">{u.code}</p>
                            <p className="text-[9.5px] font-bold text-white/95">{u.price}</p>
                            <p className="text-[8.5px] font-extrabold uppercase tracking-wider text-white/85">
                              {u.status}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Module 3: 1-Click GST Cost Sheet Bar */}
                  <div className="rounded-2xl border border-[#0B2545]/15 bg-[#0B2545] px-4 py-3 text-white flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#F5C451]">
                        3. 1-Click PDF Cost Sheet &bull; Flat {activeUnit.code}
                      </p>
                      <p className="text-xs font-extrabold mt-0.5">
                        {activeUnit.price} + 5% GST &bull; Amenities &amp; Payment Plan Included
                      </p>
                    </div>
                    <a
                      href="#demo"
                      className="rounded-lg bg-[#F5C451] px-3 py-1.5 text-[10.5px] font-extrabold text-[#0B2545] hover:bg-amber-300 transition-colors"
                    >
                      See Demo &rarr;
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

      </div>

      {/* Impact Metrics Strip */}
      <section className="bg-[#0B2545] text-white border-y border-[#1B4980]/50 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          {[
            { val: '₹4,200 Cr+', label: 'Builder Inventory Managed' },
            { val: '12,400+', label: 'Flats, Plots & Shops Tracked' },
            { val: '0.4 Sec', label: 'Smart Lead Auto-Assignment' },
            { val: '48 Hours', label: 'Complete Team Onboarding' },
          ].map((stat, idx) => (
            <div
              key={stat.label}
              data-reveal=""
              style={{ '--reveal-delay': `${idx * 60}ms` } as React.CSSProperties}
              className="scroll-reveal space-y-1"
            >
              <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#F5C451] tabular-nums">
                {stat.val}
              </p>
              <p className="text-xs font-semibold text-slate-300">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Product Tour Section — Side-by-Side Features + Live Display */}
      <section className="relative overflow-hidden py-16 lg:py-24 bg-[#F7F5F0] border-b border-slate-200">
        <div className="mx-auto max-w-3xl px-4 text-center mb-12">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9A6A12] mb-3">
            Product Tour
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B2545] leading-tight">
            Everything about your project, in one place
          </h2>
          <div className="mx-auto mt-4 h-1 w-14 rounded-full bg-[#D49B2A]" />
          <p className="mt-3 text-sm sm:text-base text-slate-600">
            Inventory, leads, GST quotes and your team. Pick a module to see how it works.
          </p>
        </div>
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 grid grid-cols-1 xl:grid-cols-12 gap-8 xl:gap-10 items-start">
          {/* Left Side: Interactive Feature List */}
          <div className="xl:col-span-3 space-y-4 xl:sticky xl:top-28">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-500">
                Choose a module
              </p>
              <span className="text-[11px] font-bold text-[#9A6A12]">5 Core Modules</span>
            </div>

            <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
              {(
                [
                  { id: 'Dashboard', icon: LayoutDashboard, desc: 'Portfolio value and sales funnel' },
                  { id: 'Unit Stacking', icon: Grid3X3, desc: 'Live flat grid by wing and floor' },
                  { id: 'Lead Automation', icon: Zap, desc: 'Leads assigned to executives automatically' },
                  { id: 'GST & Tax Rules', icon: IndianRupee, desc: '1%, 5% and 12% GST slabs' },
                  { id: 'PDF Quotations', icon: FileText, desc: 'Branded cost sheet in one click' },
                ] as const
              ).map((item, idx) => {
                const active = dashTab === item.id;
                const ItemIcon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setDashTab(item.id)}
                    className={cn(
                      'w-full text-left px-4 py-3.5 flex items-center gap-3 transition-all cursor-pointer border-l-4',
                      active
                        ? 'bg-[#0B2545] border-l-[#F5C451]'
                        : 'border-l-transparent hover:bg-slate-50'
                    )}
                  >
                    <ItemIcon className={cn('h-5 w-5 shrink-0', active ? 'text-[#F5C451]' : 'text-slate-400')} />
                    <div className="min-w-0 flex-1">
                      <p className={cn('text-sm font-semibold', active ? 'text-white' : 'text-[#0B2545]')}>
                        {item.id}
                      </p>
                      <p className={cn('text-xs leading-snug', active ? 'text-slate-300' : 'text-slate-500')}>
                        {item.desc}
                      </p>
                    </div>
                    {active ? (
                      <ArrowRight className="h-4 w-4 text-[#F5C451] shrink-0" />
                    ) : (
                      <span className="text-[10.5px] font-bold text-slate-300 tabular-nums shrink-0">
                        0{idx + 1}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <a
              href="#demo"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0B2545] to-[#133B6D] border border-[#D49B2A]/70 px-5 py-3 text-xs font-extrabold text-white shadow-md hover:from-[#133B6D] hover:to-[#1B4E8C] transition-all"
            >
              Book Live Walkthrough
              <ArrowRight className="h-3.5 w-3.5 text-[#F5C451]" />
            </a>

            <div className="flex items-center justify-between px-1 text-[11px] font-bold text-slate-500">
              <span>48-Hr Live Setup</span>
              <span>&bull;</span>
              <span>Free Data Import</span>
            </div>
          </div>

          {/* Right Side: Live Interactive Display */}
          <div className="xl:col-span-9 relative">
            <div className="hidden xl:block absolute -top-7 -right-7 w-[64%] h-[80%] rounded-2xl overflow-hidden border border-[#D49B2A]/40 shadow-lg">
              <img src="/login-building-day.jpg" alt="" aria-hidden="true" className="h-full w-full object-cover object-top" />
              <div className="absolute inset-0 bg-[#0B2545]/35" />
            </div>
            <div className="hidden xl:block absolute -bottom-5 -left-5 w-44 h-44 rounded-2xl border border-[#D49B2A]/35 bg-[#D49B2A]/20" />
            <div
              className="scroll-reveal relative rounded-xl border border-[#0B2545]/15 bg-white shadow-[0_28px_65px_-18px_rgba(7,26,48,0.32)] overflow-hidden"
              data-reveal=""
            >
            {/* OS Window Chrome + Live Indicator */}
            <div className="bg-[#0B2545] px-4 sm:px-6 py-2.5 flex items-center justify-between text-white border-b border-white/10">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400/90" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/90" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
                <span className="ml-2 text-[11px] font-bold tracking-wide text-slate-300 hidden sm:inline">
                  BhumiOne Real Estate OS &mdash; Interactive Product Tour
                </span>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-0.5 text-[10px] font-extrabold text-[#FCD34D]">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                100% RERA &amp; GST Ready
              </div>
            </div>

            {/* Interactive Tab Views */}
            {dashTab === 'Dashboard' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 bg-[#FAF8F4] text-left">
                {/* Crisp Vector Sidebar */}
                <aside className="hidden lg:flex lg:col-span-2 bg-[#0B2545] text-white flex-col justify-between p-3.5 border-r border-slate-800">
                  <div className="space-y-4">
                    <div className="rounded-lg bg-white px-2.5 py-1.5 flex items-center justify-center">
                      <img src="/bhumi-one.png" alt="BhumiOne" className="h-6 w-auto object-contain" />
                    </div>
                    <p className="text-[8.5px] font-bold tracking-[0.18em] text-slate-300 uppercase text-center border-b border-white/10 pb-2">
                      Build &bull; Sell &bull; Grow
                    </p>
                    <div className="space-y-2.5 text-[10.5px]">
                      <div>
                        <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-md font-semibold bg-[#1B4980]/80 text-white border-l-2 border-[#F5C451]">
                          <LayoutDashboard className="h-3.5 w-3.5 shrink-0 text-[#F5C451]" />
                          <span>Dashboard</span>
                        </div>
                      </div>

                      {[
                        {
                          title: 'SALES FEATURES',
                          items: [
                            { label: 'Customers', icon: UserCheck, tab: 'PDF Quotations' as const },
                            { label: 'Booking', icon: BookOpenCheck, tab: 'Unit Stacking' as const },
                            { label: 'Flats & Plots', icon: Grid3X3, tab: 'Unit Stacking' as const },
                          ],
                        },
                        {
                          title: 'CRM FEATURES',
                          items: [
                            { label: 'Leads', icon: MessageSquareMore, tab: 'Lead Automation' as const },
                            { label: 'Projects', icon: Building2, tab: 'Unit Stacking' as const },
                            { label: 'Channel Partners', icon: Users, tab: 'Lead Automation' as const },
                          ],
                        },
                        {
                          title: 'MASTERS',
                          items: [{ label: 'Masters', icon: Layers, tab: 'Unit Stacking' as const }],
                        },
                        {
                          title: 'ADMINISTRATOR',
                          items: [
                            { label: 'Settings', icon: Settings, tab: 'GST & Tax Rules' as const },
                            { label: 'Users & Roles', icon: UserCog, tab: 'PDF Quotations' as const },
                            { label: 'Reports', icon: FileBarChart2, tab: 'Dashboard' as const },
                          ],
                        },
                      ].map((grp) => (
                        <div key={grp.title} className="space-y-0.5">
                          <p className="px-2.5 pt-1 text-[8px] font-bold uppercase tracking-widest text-slate-400">
                            {grp.title}
                          </p>
                          {grp.items.map((nav) => {
                            const NavIcon = nav.icon;
                            return (
                              <button
                                key={nav.label}
                                type="button"
                                onClick={() => setDashTab(nav.tab)}
                                className="w-full flex items-center gap-2 px-2.5 py-1 rounded-md font-medium text-left text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                              >
                                <NavIcon className="h-3 w-3 shrink-0 text-slate-400" />
                                <span className="truncate">{nav.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="pt-2.5 border-t border-white/10 space-y-1">
                    <div className="flex items-center gap-2 px-2.5 py-1 text-[10px] font-semibold text-rose-400">
                      <LogOut className="h-3 w-3 shrink-0" />
                      <span>Logout</span>
                    </div>
                    <p className="px-2.5 text-[8.5px] text-slate-400">&copy; 2026 BhumiOne CRM v2.0</p>
                  </div>
                </aside>

                {/* Main Crisp Vector Dashboard Area (Super Admin) */}
                <div className="lg:col-span-10 flex flex-col">
                  {/* Top Bar */}
                  <div className="bg-white border-b border-slate-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 text-slate-500 font-semibold text-[11px]">
                      <span className="text-[#0B2545] font-bold">BhumiOne</span>
                      <span>/</span>
                      <span>Dashboard</span>
                    </div>
                    <div className="hidden sm:flex items-center gap-2 rounded-lg border border-slate-200 bg-[#FAF8F4] px-3 py-1 text-[11px] text-slate-400 w-64">
                      <Search className="h-3.5 w-3.5" />
                      <span>Search projects, leads, or customers...</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="relative rounded-md bg-slate-100 p-1.5 text-slate-600">
                        <BellRing className="h-3.5 w-3.5" />
                        <span className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full bg-[#D97706] text-[8px] font-extrabold text-white flex items-center justify-center">
                          3
                        </span>
                      </span>
                      <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-2 py-1 bg-white">
                        <span className="h-5 w-5 rounded bg-[#0B2545] text-[#F5C451] text-[10px] font-extrabold flex items-center justify-center">
                          S
                        </span>
                        <div className="leading-none">
                          <p className="text-[10px] font-extrabold text-[#0B2545]">Super Admin</p>
                          <p className="text-[8.5px] text-slate-500">Full Access</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-4 sm:p-5 space-y-4">
                    {/* Header Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base sm:text-lg font-extrabold text-[#0B2545]">
                            Executive Overview
                          </h3>
                          <span className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[9.5px] font-bold text-amber-800">
                            Super Admin &bull; Full Portfolio
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          Real-time portfolio valuation, unit stacking inventory, and sales funnel.
                        </p>
                      </div>
                      <div className="hidden sm:flex items-center gap-1.5 text-[10.5px] font-bold">
                        <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[#0B2545]">
                          <BarChart3 className="h-3 w-3" /> Reports
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[#0B2545]">
                          <CloudUpload className="h-3 w-3" /> Import Leads
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#0F766E] px-2.5 py-1 text-white">
                          <Building2 className="h-3 w-3" /> Add Project
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#0B2545] px-2.5 py-1 text-white">
                          <Plus className="h-3 w-3 text-[#F5C451]" /> New Booking
                        </span>
                      </div>
                    </div>

                    {/* 4 Rich Real-Estate KPI Cards */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                      <div className="rounded-xl bg-gradient-to-br from-[#0B2545] to-[#133B6D] text-white p-3.5 space-y-2 shadow-xs">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-[9.5px] font-bold uppercase tracking-wider text-white/85">
                              Portfolio Valuation
                            </p>
                            <p className="text-lg sm:text-xl font-extrabold tabular-nums mt-0.5">
                              ₹35.3 Cr
                            </p>
                          </div>
                          <span className="h-7 w-7 rounded-md bg-white text-[#0B2545] flex items-center justify-center">
                            <IndianRupee className="h-3.5 w-3.5" />
                          </span>
                        </div>
                        <div className="pt-1.5 border-t border-white/15 flex items-center justify-between text-[9.5px]">
                          <span className="text-white/85">13 Active Towers</span>
                          <span className="rounded bg-white/20 px-1.5 py-0.5 font-bold">10 Projects</span>
                        </div>
                      </div>

                      <div className="rounded-xl bg-gradient-to-br from-[#0D6E52] to-[#0A5740] text-white p-3.5 space-y-2 shadow-xs">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-[9.5px] font-bold uppercase tracking-wider text-white/85">
                              Available Inventory
                            </p>
                            <p className="text-lg sm:text-xl font-extrabold tabular-nums mt-0.5">
                              36 <span className="text-xs font-medium text-white/85">/ 61</span>
                            </p>
                          </div>
                          <span className="h-7 w-7 rounded-md bg-white text-[#0D6E52] flex items-center justify-center">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          </span>
                        </div>
                        <div className="pt-1.5 border-t border-white/20 flex items-center justify-between text-[9.5px]">
                          <span className="text-white/85">Ready for allotment</span>
                          <span className="rounded bg-white/20 px-1.5 py-0.5 font-bold">59% Open</span>
                        </div>
                      </div>

                      <div className="rounded-xl bg-gradient-to-br from-[#C47E19] to-[#A6650D] text-white p-3.5 space-y-2 shadow-xs">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-[9.5px] font-bold uppercase tracking-wider text-white/90">
                              Booked &amp; Allotted
                            </p>
                            <p className="text-lg sm:text-xl font-extrabold tabular-nums mt-0.5">
                              7 Units
                            </p>
                          </div>
                          <span className="h-7 w-7 rounded-md bg-white text-[#A6650D] flex items-center justify-center">
                            <BookOpenCheck className="h-3.5 w-3.5" />
                          </span>
                        </div>
                        <div className="pt-1.5 border-t border-white/20 flex items-center justify-between text-[9.5px]">
                          <span className="text-white/90">11 customers &bull; 18 hold</span>
                          <span className="rounded bg-white/20 px-1.5 py-0.5 font-bold">11% Sold</span>
                        </div>
                      </div>

                      <div className="rounded-xl bg-gradient-to-br from-[#1D4ED8] to-[#1E40AF] text-white p-3.5 space-y-2 shadow-xs">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-[9.5px] font-bold uppercase tracking-wider text-white/85">
                              Sales Pipeline
                            </p>
                            <p className="text-lg sm:text-xl font-extrabold tabular-nums mt-0.5">
                              12 Leads
                            </p>
                          </div>
                          <span className="h-7 w-7 rounded-md bg-white text-[#1D4ED8] flex items-center justify-center">
                            <Flame className="h-3.5 w-3.5" />
                          </span>
                        </div>
                        <div className="pt-1.5 border-t border-white/15 flex items-center justify-between text-[9.5px]">
                          <span className="text-white/85">10 RERA Partners</span>
                          <span className="rounded bg-white/20 px-1.5 py-0.5 font-bold">9 Hot</span>
                        </div>
                      </div>
                    </div>

                    {/* Chart + Lead Conversion Funnel */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
                      <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs font-extrabold text-[#0B2545]">
                              Inventory Absorption &amp; Bookings
                            </p>
                            <p className="text-[10px] text-slate-500">
                              Monthly Available vs Booked ratio across 61 total units
                            </p>
                          </div>
                          <div className="flex items-center gap-3 text-[10px] font-semibold text-slate-500">
                            <span className="inline-flex items-center gap-1">
                              <span className="h-2 w-2 rounded-xs bg-[#0B2545]" /> Available
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <span className="h-2 w-2 rounded-xs bg-[#D49B2A]" /> Booked
                            </span>
                          </div>
                        </div>
                        <div className="h-28 flex items-end justify-between gap-3 pt-2 px-2 border-b border-slate-100">
                          {[
                            { m: 'Jan', a: 72, b: 28 },
                            { m: 'Feb', a: 65, b: 35 },
                            { m: 'Mar', a: 58, b: 42 },
                            { m: 'Apr', a: 52, b: 48 },
                            { m: 'May', a: 44, b: 56 },
                            { m: 'Jun', a: 47, b: 53 },
                          ].map((bar) => (
                            <div key={bar.m} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                              <div className="w-full flex items-end justify-center gap-1 h-full">
                                <div className="w-2.5 rounded-t-xs bg-[#0B2545]" style={{ height: `${bar.a}%` }} />
                                <div className="w-2.5 rounded-t-xs bg-[#D49B2A]" style={{ height: `${bar.b}%` }} />
                              </div>
                              <span className="text-[9.5px] font-semibold text-slate-500">{bar.m}</span>
                            </div>
                          ))}
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-[10px]">
                          <div className="rounded-md bg-emerald-50 border border-emerald-200/70 px-2.5 py-1.5">
                            <span className="text-emerald-800 font-semibold">Available</span>
                            <p className="font-extrabold text-[#0B2545]">36 Units (59%)</p>
                          </div>
                          <div className="rounded-md bg-amber-50 border border-amber-200/70 px-2.5 py-1.5">
                            <span className="text-amber-800 font-semibold">Booked</span>
                            <p className="font-extrabold text-[#0B2545]">7 Units (11%)</p>
                          </div>
                          <div className="rounded-md bg-slate-100 px-2.5 py-1.5">
                            <span className="text-slate-600 font-semibold">Hold / Reg.</span>
                            <p className="font-extrabold text-[#0B2545]">18 Units (30%)</p>
                          </div>
                        </div>
                      </div>

                      <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-4 flex flex-col justify-between space-y-3">
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                            <div>
                              <p className="text-xs font-extrabold text-[#0B2545]">Lead Conversion Funnel</p>
                              <p className="text-[10px] text-slate-500">Enquiry to unit allotment</p>
                            </div>
                            <span className="text-[10px] font-bold text-[#1D4ED8]">Live CRM</span>
                          </div>
                          {[
                            { label: 'Total Enquiries', count: 12, pct: '100%', bar: 'bg-[#0B2545]' },
                            { label: 'Hot / Priority Leads', count: 9, pct: '75%', bar: 'bg-[#D49B2A]' },
                            { label: 'Site Visited', count: 5, pct: '42%', bar: 'bg-[#1D4ED8]' },
                            { label: 'Booked / Closed', count: 4, pct: '33%', bar: 'bg-emerald-600' },
                          ].map((st) => (
                            <div key={st.label} className="space-y-1 text-[10.5px]">
                              <div className="flex justify-between font-bold text-slate-700">
                                <span>{st.label}</span>
                                <span>{st.count}</span>
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                                <div className={cn('h-full rounded-full', st.bar)} style={{ width: st.pct }} />
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="rounded-lg bg-[#0B2545] text-white px-3 py-2 flex items-center justify-between">
                          <div>
                            <p className="text-[9px] text-slate-300 uppercase font-bold">Conversion Rate</p>
                            <p className="text-sm font-extrabold">33.3%</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setDashTab('Unit Stacking')}
                            className="rounded-md bg-[#EAB308] text-[#0B2545] px-2.5 py-1 text-[10px] font-extrabold cursor-pointer hover:bg-amber-300"
                          >
                            View Unit Grid &rarr;
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {dashTab === 'Unit Stacking' && (
              <div className="p-5 sm:p-7 bg-[#FAF8F4] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-extrabold text-[#0B2545]">
                      Live Unit Stacking Plan — BhumiOne Greens (Wing A)
                    </h3>
                    <p className="text-xs text-slate-600">
                      Each color shows real-time flat status. Click any flat below to inspect price &amp; availability.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-bold">
                    {[
                      { label: 'Available (4)', color: '#15803D' },
                      { label: 'Hold (1)', color: '#D97706' },
                      { label: 'Booked (1)', color: '#1D4ED8' },
                      { label: 'Agreement (1)', color: '#6D28D9' },
                      { label: 'Possession (1)', color: '#0F766E' },
                    ].map((leg) => (
                      <span
                        key={leg.label}
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2 py-1 text-slate-700"
                      >
                        <span className="h-2.5 w-2.5 rounded-xs" style={{ backgroundColor: leg.color }} />
                        {leg.label}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Tower / Floor Stacking Grid */}
                <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                  <div className="bg-[#0B2545] text-white px-4 py-2 flex items-center justify-between text-xs font-bold">
                    <span>Wing A — Tower Stacking View</span>
                    <span className="text-[#F5C451]">2 Floors &bull; 8 Units</span>
                  </div>
                  <div className="p-4 space-y-3">
                    {[
                      { floor: 'F6', units: UNIT_TILES.slice(0, 4) },
                      { floor: 'F5', units: UNIT_TILES.slice(4, 8) },
                    ].map((row) => (
                      <div key={row.floor} className="flex items-stretch gap-3">
                        <div className="w-10 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-extrabold text-[#0B2545] shrink-0">
                          {row.floor}
                        </div>
                        <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          {row.units.map((u) => {
                            const isSel = activeUnit.code === u.code;
                            return (
                              <button
                                key={u.code}
                                type="button"
                                onClick={() => setActiveUnit(u)}
                                style={{ backgroundColor: u.color }}
                                className={cn(
                                  'rounded-lg p-3 text-left text-white transition-all cursor-pointer shadow-xs',
                                  isSel
                                    ? 'ring-2 ring-[#0B2545] ring-offset-2 scale-[1.02]'
                                    : 'hover:opacity-95'
                                )}
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-sm font-extrabold">{u.code}</span>
                                  <span className="text-[10px] font-bold bg-black/25 px-1.5 py-0.5 rounded">
                                    {u.type}
                                  </span>
                                </div>
                                <p className="text-[11px] font-bold text-white/95 mt-1">{u.price}</p>
                                <p className="text-[9px] uppercase tracking-wider bg-black/20 inline-block rounded px-1.5 py-0.5 mt-1 font-extrabold">
                                  {u.status}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Selected Unit Inspector */}
                <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <span
                      className="h-10 w-10 rounded-lg flex items-center justify-center text-sm font-extrabold text-white shrink-0"
                      style={{ backgroundColor: activeUnit.color }}
                    >
                      {activeUnit.code}
                    </span>
                    <div>
                      <p className="font-extrabold text-[#0B2545] text-sm">
                        Flat {activeUnit.code} &bull; {activeUnit.type} &bull; {activeUnit.price}
                      </p>
                      <p className="text-slate-500">
                        Floor {activeUnit.code.charAt(0)} &bull; Wing A &bull; Status:{' '}
                        <strong className="text-[#0B2545]">{activeUnit.status}</strong>
                      </p>
                    </div>
                  </div>
                  <a
                    href="#demo"
                    className="rounded-lg bg-[#0B2545] text-white px-4 py-2 font-bold hover:bg-[#133B6D] transition-colors"
                  >
                    Book Demo for Inventory &rarr;
                  </a>
                </div>
              </div>
            )}

            {dashTab === 'Lead Automation' && (
              <div className="p-5 sm:p-7 bg-[#FAF8F4] space-y-5">
                <div>
                  <h3 className="text-base font-extrabold text-[#0B2545]">
                    How Smart Lead Automation Works (Zero Missed Leads)
                  </h3>
                  <p className="text-xs text-slate-600">
                    Every new inquiry is automatically routed, notified, and tracked until booking
                  </p>
                </div>

                {/* Visual 3-Step Flow */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="h-7 w-7 rounded-lg bg-[#0B2545] text-[#F5C451] text-xs font-extrabold flex items-center justify-center">
                        01
                      </span>
                      <span className="rounded-md bg-sky-50 text-sky-800 px-2 py-0.5 text-[10px] font-bold">
                        INCOMING LEAD
                      </span>
                    </div>
                    <p className="text-sm font-extrabold text-[#0B2545]">Lead Enters System</p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      From Website, MagicBricks, 99acres, CSV Bulk Upload, or Walk-in desk.
                    </p>
                    <div className="rounded-lg bg-slate-50 border border-slate-200 p-2.5 text-[11px]">
                      <p className="font-bold text-[#0B2545]">Sneha Patel &bull; +91 98XXX XXXXX</p>
                      <p className="text-slate-500">Interested in BhumiOne Orchid (3 BHK)</p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="h-7 w-7 rounded-lg bg-[#0D6E52] text-white text-xs font-extrabold flex items-center justify-center">
                        02
                      </span>
                      <span className="rounded-md bg-emerald-50 text-emerald-800 px-2 py-0.5 text-[10px] font-bold">
                        AUTO-ASSIGNED
                      </span>
                    </div>
                    <p className="text-sm font-extrabold text-[#0B2545]">Smart Executive Match</p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Picks the best executive by Round-Robin, lowest workload &amp; project allocation.
                    </p>
                    <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-2.5 text-[11px] flex items-center justify-between">
                      <div>
                        <p className="font-bold text-emerald-900">Assigned: Rahul Sharma</p>
                        <p className="text-emerald-700">Assigned in 0.4 sec (Balanced)</p>
                      </div>
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="h-7 w-7 rounded-lg bg-[#C47E19] text-white text-xs font-extrabold flex items-center justify-center">
                        03
                      </span>
                      <span className="rounded-md bg-amber-50 text-amber-800 px-2 py-0.5 text-[10px] font-bold">
                        ALERTS + ESCALATION
                      </span>
                    </div>
                    <p className="text-sm font-extrabold text-[#0B2545]">Instant Email &amp; Manager Alert</p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Executive gets Email + Bell alert; Manager is notified if follow-up is missed.
                    </p>
                    <div className="rounded-lg bg-amber-50/80 border border-amber-200 p-2.5 text-[11px] space-y-1">
                      <p className="font-bold text-amber-900 flex items-center gap-1.5">
                        <BellRing className="h-3.5 w-3.5 text-amber-700" />
                        Email + Dashboard Bell Sent
                      </p>
                      <p className="text-amber-800">Auto-escalates if overdue &gt; 30 mins</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {dashTab === 'GST & Tax Rules' && (() => {
              const subtotal = 6400000 + 150000 + 200000;
              const gstAmt = Math.round((subtotal * gstSlab) / 100);
              const grand = subtotal + gstAmt;
              return (
                <div className="p-5 sm:p-7 bg-[#FAF8F4] space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-extrabold text-[#0B2545]">
                        Indian Real Estate GST &amp; 1-Click PDF Cost Sheet
                      </h3>
                      <p className="text-xs text-slate-600">
                        Switch GST slab below to see automatic CGST + SGST calculation &amp; payment milestones
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1 rounded-lg bg-slate-200/80 p-1 text-[11px] font-bold">
                      {(
                        [
                          { rate: 1, label: '1% Affordable' },
                          { rate: 5, label: '5% Standard' },
                          { rate: 12, label: '12% Commercial' },
                        ] as const
                      ).map((s) => (
                        <button
                          key={s.rate}
                          type="button"
                          onClick={() => setGstSlab(s.rate)}
                          className={cn(
                            'px-2.5 py-1 rounded-md transition-all cursor-pointer',
                            gstSlab === s.rate
                              ? 'bg-[#0B2545] text-white shadow-2xs'
                              : 'text-slate-600 hover:text-[#0B2545]'
                          )}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    {/* Left: Branded PDF Cost Sheet */}
                    <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
                      <div className="bg-[#0B2545] text-white px-4 py-2.5 flex items-center justify-between text-xs">
                        <span className="font-extrabold">Quotation #QTN-2026-0042</span>
                        <span className="text-[#F5C451] font-bold">Flat 602 &bull; 2 BHK (1,240 Sq.Ft)</span>
                      </div>
                      <div className="p-4 space-y-2.5 text-xs">
                        <div className="flex justify-between text-slate-600">
                          <span>Basic Unit Cost (Flat 602 • 2 BHK)</span>
                          <span className="font-bold text-[#0B2545] tabular-nums">₹64,00,000</span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>Clubhouse &amp; Master Amenities</span>
                          <span className="font-bold text-[#0B2545] tabular-nums">₹1,50,000</span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>Covered Car Parking</span>
                          <span className="font-bold text-[#0B2545] tabular-nums">₹2,00,000</span>
                        </div>
                        <div className="flex justify-between text-slate-600 pt-2 border-t border-slate-100">
                          <span>
                            CGST ({gstSlab / 2}%) + SGST ({gstSlab / 2}%) — {gstSlab}% Slab
                          </span>
                          <span className="font-bold text-amber-700 tabular-nums">
                            ₹{gstAmt.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm font-extrabold text-[#0B2545] pt-2 border-t border-slate-200">
                          <span>Total Payable Value</span>
                          <span className="text-[#0D6E52] tabular-nums">
                            ₹{grand.toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Payment Plan & Auto-Synced Amenities */}
                    <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-4 space-y-3 shadow-2xs">
                      <p className="text-xs font-extrabold text-[#0B2545] border-b border-slate-100 pb-2">
                        Construction-Linked Payment Stages
                      </p>
                      <div className="space-y-2 text-[11px]">
                        {[
                          { stage: '1. On Booking Allotment', pct: '10%' },
                          { stage: '2. Plinth & Foundation', pct: '20%' },
                          { stage: '3. Top Slab Casting', pct: '40%' },
                          { stage: '4. On Possession & Registry', pct: '30%' },
                        ].map((st) => (
                          <div key={st.stage} className="flex items-center justify-between">
                            <span className="text-slate-600 font-medium">{st.stage}</span>
                            <span className="rounded bg-slate-100 px-2 py-0.5 font-extrabold text-[#0B2545]">
                              {st.pct}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="pt-2 border-t border-slate-100">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                          Auto-Synced Project Amenities
                        </p>
                        <div className="flex flex-wrap gap-1.5 text-[10px] font-semibold text-emerald-800">
                          <span className="rounded bg-emerald-50 px-2 py-0.5">24×7 Security</span>
                          <span className="rounded bg-emerald-50 px-2 py-0.5">Clubhouse</span>
                          <span className="rounded bg-emerald-50 px-2 py-0.5">EV Parking</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {dashTab === 'PDF Quotations' && (
              <div className="p-5 sm:p-7 bg-[#FAF8F4] space-y-4">
                <div>
                  <h3 className="text-base font-extrabold text-[#0B2545]">
                    Branded 1-Click PDF Quotation Preview
                  </h3>
                  <p className="text-xs text-slate-600">
                    Auto-fills buyer info, flat cost sheet, project amenities, payment plan &amp; bank details into a ready-to-send PDF
                  </p>
                </div>

                {/* Visual PDF Sheet Mockup */}
                <div className="rounded-xl border border-slate-300 bg-white shadow-sm overflow-hidden">
                  <div className="bg-[#0B2545] text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 border-b-[3px] border-[#D49B2A]">
                    <div className="flex items-center gap-2.5">
                      <div className="rounded bg-white px-2 py-1">
                        <img src="/bhumi-one.png" alt="BhumiOne" className="h-5 w-auto object-contain" />
                      </div>
                      <div>
                        <p className="text-xs font-extrabold">OFFICIAL COST SHEET &amp; QUOTATION</p>
                        <p className="text-[10px] text-slate-300">RERA Reg: BRERAP00123-1 &bull; BhumiOne Infratech</p>
                      </div>
                    </div>
                    <div className="text-right text-[11px]">
                      <p className="font-extrabold text-[#F5C451]">#QTN-2026-0042</p>
                      <p className="text-slate-300">Valid for 15 Days</p>
                    </div>
                  </div>

                  <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
                    <div className="lg:col-span-7 space-y-3">
                      <div className="grid grid-cols-2 gap-3 rounded-lg bg-[#FAF8F4] border border-slate-200 p-3 text-[11px]">
                        <div>
                          <p className="text-slate-400 font-bold uppercase text-[9.5px]">Prepared For</p>
                          <p className="font-extrabold text-[#0B2545]">Vikram Singh</p>
                          <p className="text-slate-600">+91 98XXX XXXXX</p>
                        </div>
                        <div>
                          <p className="text-slate-400 font-bold uppercase text-[9.5px]">Selected Unit</p>
                          <p className="font-extrabold text-[#0B2545]">Flat 502 (2 BHK) &bull; Wing A</p>
                          <p className="text-slate-600">1,240 Sq.Ft Super Area</p>
                        </div>
                      </div>

                      <div className="rounded-lg border border-slate-200 overflow-hidden">
                        <div className="bg-slate-50 px-3 py-2 font-extrabold text-[#0B2545] border-b border-slate-200 flex justify-between text-[11px]">
                          <span>Particulars</span>
                          <span>Amount (₹)</span>
                        </div>
                        <div className="divide-y divide-slate-100 text-[11px]">
                          <div className="px-3 py-2 flex justify-between">
                            <span>Basic Unit Cost + PLC</span>
                            <span className="font-bold">₹63,00,000</span>
                          </div>
                          <div className="px-3 py-2 flex justify-between">
                            <span>Clubhouse, Parking &amp; IFMS</span>
                            <span className="font-bold">₹2,50,000</span>
                          </div>
                          <div className="px-3 py-2 flex justify-between text-amber-800">
                            <span>CGST (2.5%) + SGST (2.5%)</span>
                            <span className="font-bold">₹3,27,500</span>
                          </div>
                          <div className="px-3 py-2.5 flex justify-between bg-emerald-50/80 font-extrabold text-[#0B2545] text-xs">
                            <span>Net Payable (Sixty-Eight Lakh...)</span>
                            <span className="text-[#0D6E52]">₹68,77,500</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="lg:col-span-5 space-y-3 flex flex-col justify-between">
                      <div className="rounded-lg border border-slate-200 p-3 space-y-2 text-[11px]">
                        <p className="font-extrabold text-[#0B2545]">Included Project Amenities</p>
                        <p className="text-slate-600 leading-relaxed">
                          &bull; 24&times;7 Gated Security &amp; CCTV<br />
                          &bull; Clubhouse, Gym &amp; Swimming Pool<br />
                          &bull; EV Charging &amp; Covered Parking
                        </p>
                      </div>
                      <div className="rounded-lg border border-slate-200 p-3 space-y-1 text-[11px] bg-slate-50">
                        <p className="font-extrabold text-[#0B2545]">Company Bank / UPI Details</p>
                        <p className="text-slate-600">HDFC Bank &bull; A/C: 50200012345678</p>
                        <p className="text-slate-600">IFSC: HDFC0000123 &bull; UPI: bhumione@okaxis</p>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-[10.5px] text-slate-500 font-semibold">
                        <span>1-Click Print / Download PDF</span>
                        <span className="text-[#0D6E52] font-extrabold">Auto-Saved to Customer</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            </div>
          </div>
        </div>
      </section>

      {/* Complete Features Breakdown — Architectural Bento Grid */}
      <section id="features" className="py-16 lg:py-24 bg-white border-y border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2.5">
              <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#B45309]">
                <Sparkles className="h-3.5 w-3.5" />
                What&apos;s Inside BhumiOne
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B2545]">
                Everything a Modern Real Estate Team Needs
              </h2>
              <p className="text-sm sm:text-base text-slate-600">
                Built specifically for Indian builders, colonizers, and multi-tower residential &amp;
                commercial developers.
              </p>
            </div>
            <a
              href="#demo"
              className="inline-flex items-center gap-2 self-start lg:self-auto rounded-xl bg-[#0B2545] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-[#133B6D] transition-colors"
            >
              Explore All Modules
              <ArrowRight className="h-3.5 w-3.5 text-[#F5C451]" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURE_LIST.map((feat, idx) => {
              const Icon = feat.icon;
              const outcomes = [
                '100+ Flats in 30s',
                '0% Double Booking',
                '0.4s Auto-Routing',
                '1% / 5% / 12% GST',
                'RERA Broker Payouts',
                '30+ RBAC Switches',
              ];
              return (
                <div
                  key={feat.title}
                  data-reveal=""
                  style={{ '--reveal-delay': `${idx * 65}ms` } as React.CSSProperties}
                  className="scroll-reveal group relative rounded-2xl border border-slate-200 bg-[#FAF8F4] p-6 space-y-4 hover:bg-white hover:border-[#0B2545]/35 hover:-translate-y-1.5 hover:shadow-[0_20px_45px_-15px_rgba(11,37,69,0.18)] transition-all duration-300 overflow-hidden"
                >
                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0B2545] via-[#D49B2A] to-[#0D6E52] opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="flex items-center justify-between">
                    <div className="h-11 w-11 rounded-xl bg-[#0B2545] text-[#F5C451] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-extrabold text-[#0D6E52]">
                        {outcomes[idx]}
                      </span>
                      <span className="text-[11px] font-extrabold text-slate-400 tabular-nums">
                        0{idx + 1}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#B45309]">
                      {feat.tag}
                    </p>
                    <h3 className="text-base sm:text-lg font-extrabold text-[#0B2545]">
                      {feat.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{feat.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Role-Based Command Strip + Excel vs BhumiOne Comparison */}
      <section className="py-16 lg:py-20 bg-[#F7F5F0] border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
          {/* Interactive Role Switcher */}
          <div
            data-reveal=""
            className="scroll-reveal rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-sm space-y-7"
          >
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-100 pb-6">
              <div className="space-y-1.5">
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#B45309]">
                  Role-Based Access Control
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B2545]">
                  One Platform. Tailored Workspace for Every Role.
                </h2>
              </div>

              <div className="inline-flex flex-wrap items-center gap-1.5 rounded-xl bg-[#F7F5F0] border border-slate-200 p-1.5">
                {ROLE_VIEWS.map((rv) => {
                  const active = activeRole === rv.id;
                  return (
                    <button
                      key={rv.id}
                      type="button"
                      onClick={() => setActiveRole(rv.id)}
                      className={cn(
                        'px-3.5 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer',
                        active
                          ? 'bg-[#0B2545] text-white shadow-sm'
                          : 'text-slate-600 hover:text-[#0B2545] hover:bg-white'
                      )}
                    >
                      {rv.id}
                    </button>
                  );
                })}
              </div>
            </div>

            {(() => {
              const current = ROLE_VIEWS.find((r) => r.id === activeRole) ?? ROLE_VIEWS[0];
              return (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  <div className="lg:col-span-8 space-y-4">
                    <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-extrabold text-amber-900">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#B45309]" />
                      {current.id} ({current.badge})
                    </div>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-[#0B2545]">
                      {current.headline}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{current.desc}</p>
                    <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                      {current.points.map((pt) => (
                        <li
                          key={pt}
                          className="rounded-xl border border-slate-200 bg-[#FAF8F4] p-3 text-xs font-semibold text-[#0B2545] flex items-start gap-2"
                        >
                          <CheckCircle2 className="h-4 w-4 text-[#0D6E52] shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="lg:col-span-4 rounded-2xl bg-gradient-to-br from-[#0B2545] to-[#133B6D] text-white p-6 space-y-4 shadow-lg">
                    <p className="text-[10.5px] font-bold uppercase tracking-widest text-[#F5C451]">
                      {current.metricLabel}
                    </p>
                    <p className="font-display text-3xl font-extrabold">{current.metricVal}</p>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Configured live from Super Admin &rarr; Roles &amp; Permissions Matrix with instant effect.
                    </p>
                    <a
                      href="#demo"
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D99B26] to-[#EAB308] px-4 py-2.5 text-xs font-extrabold text-[#081A31] hover:from-[#E5A82E] hover:to-[#FACC15] transition-all"
                    >
                      See {current.id} Demo
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Excel Chaos vs BhumiOne OS + 48-Hour Launch Steps */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div
              data-reveal=""
              className="scroll-reveal rounded-2xl border border-rose-200/80 bg-white p-6 sm:p-8 space-y-4"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 px-3 py-1 text-[10.5px] font-extrabold uppercase tracking-wider text-rose-700">
                Without BhumiOne (Excel &amp; WhatsApp)
              </span>
              <h3 className="text-xl font-extrabold text-[#0B2545]">
                Why Real Estate Teams Lose 30% of Warm Leads
              </h3>
              <ul className="space-y-3 text-xs sm:text-sm text-slate-600">
                {[
                  'New portal inquiries sit unassigned in WhatsApp groups for hours.',
                  'Sales executives accidentally pitch already booked or hold flats.',
                  'Manual GST & amenity calculations delay quotations by 1–2 days.',
                  'Managers have zero visibility into missed follow-ups or broker payouts.',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <X className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              data-reveal=""
              style={{ '--reveal-delay': '80ms' } as React.CSSProperties}
              className="scroll-reveal rounded-2xl border border-[#0D6E52]/30 bg-white p-6 sm:p-8 space-y-4 shadow-sm"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[10.5px] font-extrabold uppercase tracking-wider text-[#0D6E52]">
                With BhumiOne Real Estate OS
              </span>
              <h3 className="text-xl font-extrabold text-[#0B2545]">
                Go Live in 48 Hours &amp; Close Faster
              </h3>
              <div className="space-y-3 text-xs sm:text-sm">
                {[
                  {
                    step: '01',
                    title: 'Bulk Upload Towers, Floors & Units',
                    sub: 'Generate 100+ color-coded flats with PLC, facing & amenities in 30 seconds.',
                  },
                  {
                    step: '02',
                    title: 'Turn On Smart Lead Auto-Distribution',
                    sub: 'Route leads in 0.4s with instant SMTP email, Bell alerts & manager escalation.',
                  },
                  {
                    step: '03',
                    title: 'Send 1-Click GST PDF Quotations',
                    sub: 'Auto-calculate 1%/5%/12% GST & construction-linked payment stages.',
                  },
                ].map((st) => (
                  <div
                    key={st.step}
                    className="flex items-start gap-3 rounded-xl bg-[#FAF8F4] border border-slate-200 p-3"
                  >
                    <span className="h-7 w-7 rounded-lg bg-[#0B2545] text-[#F5C451] text-xs font-extrabold flex items-center justify-center shrink-0">
                      {st.step}
                    </span>
                    <div>
                      <p className="font-extrabold text-[#0B2545]">{st.title}</p>
                      <p className="text-xs text-slate-600 mt-0.5">{st.sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ROI Calculator */}
      <section id="roi" className="py-16 lg:py-20 bg-[#F7F5F0] border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div
            data-reveal=""
            className="scroll-reveal rounded-3xl border border-[#1B4980]/60 bg-gradient-to-br from-[#071A30] via-[#0B2545] to-[#133B6D] text-white p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-[0_28px_70px_-18px_rgba(7,26,48,0.45)]"
          >
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-[#F5C451]/30 text-[#F5C451] px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider">
                <Calculator className="h-3.5 w-3.5" />
                Sales Impact Calculator
              </div>
              <div className="space-y-2">
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
                  See How Many Extra Flat Bookings BhumiOne Unlocks
                </h2>
                <p className="text-xs sm:text-sm text-slate-300">
                  Adjust your monthly leads and average flat price to estimate revenue recovered from zero lead leakage.
                </p>
              </div>

              <div className="space-y-5">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold mb-2">
                    <span className="text-slate-300">Monthly Inquiries / Leads</span>
                    <div className="flex items-center gap-1.5">
                      {[100, 250, 500, 1000].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setMonthlyLeads(preset)}
                          className={cn(
                            'rounded-md px-2 py-0.5 text-[10px] font-extrabold transition-colors cursor-pointer',
                            monthlyLeads === preset
                              ? 'bg-[#F5C451] text-[#071A30]'
                              : 'bg-white/10 text-slate-300 hover:bg-white/20'
                          )}
                        >
                          {preset}
                        </button>
                      ))}
                      <span className="text-[#F5C451] ml-1.5 tabular-nums">{monthlyLeads} / mo</span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={1000}
                    step={25}
                    value={monthlyLeads}
                    onChange={(e) => setMonthlyLeads(Number(e.target.value))}
                    className="w-full accent-[#EAB308] cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-2">
                    <span className="text-slate-300">Average Unit Ticket Size</span>
                    <span className="text-[#F5C451] tabular-nums">₹{ticketLakhs} Lakhs</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={250}
                    step={5}
                    value={ticketLakhs}
                    onChange={(e) => setTicketLakhs(Number(e.target.value))}
                    className="w-full accent-[#EAB308] cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-[#F5C451]/30 bg-white/10 backdrop-blur-md p-6 space-y-4">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-emerald-300">
                <span className="inline-flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Projected Uplift
                </span>
                <span className="rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-[10px] text-emerald-300">
                  +2.5% Close Rate
                </span>
              </div>
              <div>
                <p className="text-xs text-slate-300">Additional Units Closed (zero missed leads)</p>
                <p className="text-3xl font-extrabold text-white mt-0.5 tabular-nums">
                  +{roi.extraDeals} Extra Bookings / mo
                </p>
              </div>
              <div className="pt-3 border-t border-white/15 flex items-end justify-between gap-2">
                <div>
                  <p className="text-xs text-slate-300">Monthly Sales Unlocked</p>
                  <p className="text-3xl font-extrabold text-[#F5C451] mt-0.5 tabular-nums">
                    ₹{roi.extraRevenueCr} Cr
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 uppercase font-bold">Annual Impact</p>
                  <p className="text-sm font-extrabold text-emerald-300 tabular-nums">
                    ₹{(Number(roi.extraRevenueCr) * 12).toFixed(1)} Cr / yr
                  </p>
                </div>
              </div>
              <a
                href="#demo"
                className="block w-full text-center rounded-xl bg-gradient-to-r from-[#D99B26] to-[#EAB308] py-3.5 text-xs font-extrabold text-[#081A31] shadow-lg hover:from-[#E5A82E] hover:to-[#FACC15] transition-all"
              >
                Unlock This Revenue &mdash; Book Demo &rarr;
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Builder Success Stories */}
      <section className="py-14 lg:py-18 bg-[#FAF8F4] border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-9">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#B45309]">
              Proven Builder Results
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B2545]">
              Why Real Estate Developers Switch to BhumiOne
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                metric: '+22% Faster Bookings',
                quote:
                  'Earlier our sales team pitched sold flats from outdated Excel sheets. With BhumiOne live stacking, double-booking dropped to zero in week one.',
                name: 'Rajesh Verma',
                role: 'Director, Skyline Infratech (4 Towers)',
              },
              {
                metric: '0 Missed Portal Leads',
                quote:
                  '99acres & MagicBricks leads now auto-assign in 0.4 seconds with instant email & bell alerts. If someone misses a follow-up, I get alerted immediately.',
                name: 'Ankit Sharma',
                role: 'VP Sales, Orchid Greens Township',
              },
              {
                metric: '30-Sec GST Cost Sheets',
                quote:
                  'Our executives send branded PDF quotations with 5% GST, amenities & construction-linked payment stages right from site visits.',
                name: 'Vikram Singhania',
                role: 'Managing Partner, Metro Heights',
              },
            ].map((story, idx) => (
              <div
                key={story.name}
                data-reveal=""
                style={{ '--reveal-delay': `${idx * 70}ms` } as React.CSSProperties}
                className="scroll-reveal rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between space-y-4 shadow-xs hover:shadow-md transition-all"
              >
                <div className="space-y-3">
                  <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-extrabold text-[#0D6E52]">
                    {story.metric}
                  </span>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                    &ldquo;{story.quote}&rdquo;
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-100">
                  <p className="text-xs font-extrabold text-[#0B2545]">{story.name}</p>
                  <p className="text-[11px] font-semibold text-slate-500">{story.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-16 lg:py-20 bg-white border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#B45309]">
                Transparent SaaS Pricing
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B2545]">
                One Extra Flat Sale Pays for 10 Years of BhumiOne.
              </h2>
            </div>

            <div className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-[#F7F5F0] p-1 self-start">
              <button
                type="button"
                onClick={() => setAnnualBilling(false)}
                className={cn(
                  'px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors',
                  !annualBilling ? 'bg-[#0B2545] text-white' : 'text-slate-600'
                )}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setAnnualBilling(true)}
                className={cn(
                  'px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors',
                  annualBilling ? 'bg-[#0B2545] text-white' : 'text-slate-600'
                )}
              >
                Annual (Save 20%)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {PLANS.map((plan, idx) => {
              const price = annualBilling ? plan.annual : plan.monthly;
              return (
                <div
                  key={plan.name}
                  data-reveal=""
                  style={{ '--reveal-delay': `${idx * 80}ms` } as React.CSSProperties}
                  className={cn(
                    'scroll-reveal relative rounded-2xl border p-7 flex flex-col justify-between space-y-6 hover:-translate-y-1.5 transition-all duration-300',
                    plan.highlighted
                      ? 'border-[#D49B2A] bg-gradient-to-b from-[#071A30] via-[#0B2545] to-[#133B6D] text-white shadow-[0_24px_60px_-15px_rgba(7,26,48,0.45)] lg:-my-2'
                      : 'border-slate-200 bg-[#FAF8F4] text-[#0F172A] hover:bg-white hover:shadow-xl'
                  )}
                >
                  {plan.highlighted && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#D99B26] to-[#F5C451] px-3.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#071A30] shadow-md whitespace-nowrap">
                      Recommended for Builders
                    </div>
                  )}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-lg font-extrabold">{plan.name}</h3>
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase',
                          plan.highlighted
                            ? 'bg-[#EAB308] text-[#0B2545]'
                            : 'bg-white text-slate-700 border border-slate-200'
                        )}
                      >
                        {plan.tag}
                      </span>
                    </div>
                    <p
                      className={cn(
                        'text-xs leading-relaxed',
                        plan.highlighted ? 'text-slate-300' : 'text-slate-600'
                      )}
                    >
                      {plan.desc}
                    </p>
                    <div>
                      <span className="text-3xl font-extrabold tabular-nums">
                        ₹{price.toLocaleString('en-IN')}
                      </span>
                      <span
                        className={cn(
                          'text-xs ml-1.5',
                          plan.highlighted ? 'text-slate-300' : 'text-slate-500'
                        )}
                      >
                        / month
                      </span>
                    </div>
                    <ul className="space-y-2.5 pt-2 border-t border-current/10 text-xs">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2">
                          <Check
                            className={cn(
                              'h-4 w-4 shrink-0 mt-0.5',
                              plan.highlighted ? 'text-[#F5C451]' : 'text-[#0D6E52]'
                            )}
                          />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <a
                    href="#demo"
                    onClick={() => setSelectedPlan(plan.name)}
                    className={cn(
                      'w-full text-center rounded-xl py-3 text-xs font-extrabold transition-colors',
                      plan.highlighted
                        ? 'bg-gradient-to-r from-[#D99B26] to-[#EAB308] text-[#081A31] hover:from-[#E5A82E] hover:to-[#FACC15]'
                        : 'bg-[#0B2545] text-white hover:bg-[#133B6D]'
                    )}
                  >
                    Start with {plan.name}
                  </a>
                </div>
              );
            })}
          </div>
          <div className="rounded-2xl border border-slate-200 bg-[#FAF8F4] px-5 py-3.5 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-xs font-bold text-[#0B2545]">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#0D6E52]" />
              Free Excel / CSV Lead Migration
            </span>
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#0D6E52]" />
              48-Hour Live Tower &amp; GST Setup
            </span>
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#0D6E52]" />
              Dedicated Onboarding Specialist
            </span>
          </div>
        </div>
      </section>

      {/* FAQ — 2-Column Executive Layout */}
      <section id="faq" className="py-16 lg:py-20 bg-[#F7F5F0] border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#B45309]">
              Got Questions?
            </p>
            <h2 className="font-display text-3xl font-extrabold text-[#0B2545] leading-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Everything builders ask before switching from spreadsheets to BhumiOne Real Estate OS.
            </p>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-xs">
              <p className="text-xs font-extrabold text-[#0B2545]">
                Want to see your own project towers live?
              </p>
              <a
                href="#demo"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0B2545] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#133B6D] transition-colors"
              >
                Talk to Our Real Estate Specialist
                <ArrowRight className="h-3.5 w-3.5 text-[#F5C451]" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className={cn(
                    'rounded-xl border bg-white overflow-hidden transition-all',
                    isOpen ? 'border-[#0B2545]/40 shadow-md' : 'border-slate-200'
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left text-sm font-extrabold text-[#0B2545] cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={cn(
                        'h-4 w-4 shrink-0 transition-transform text-[#B45309]',
                        isOpen && 'rotate-180'
                      )}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Book Demo Conversion Section */}
      <section id="demo" className="py-16 lg:py-20 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-slate-200 bg-[#FAF8F4] p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-sm">
            <div className="lg:col-span-5 space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B2545] text-[#F5C451] px-3 py-1 text-[10.5px] font-extrabold uppercase tracking-wider">
                <Sparkles className="h-3.5 w-3.5" />
                Go Live in 48 Hours
              </span>
              <h2 className="font-display text-3xl font-extrabold text-[#0B2545] leading-tight">
                Book Your Personalized BhumiOne Demo
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                See your own tower layout, sample leads, and GST quotations running live in a
                20-minute walkthrough.
              </p>
              <div className="space-y-2.5 pt-2 text-xs text-slate-700 font-semibold">
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-[#B45309]" />
                  <span>+91 98765 43210 (Sales &amp; Onboarding)</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[#B45309]" />
                  <span>sales@bhumione.com</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#B45309]" />
                  <span>Pan-India Cloud &amp; On-Premises Support</span>
                </div>
              </div>
              <div className="pt-3 border-t border-slate-200 grid grid-cols-3 gap-2 text-[10.5px] font-bold text-[#0B2545]">
                <div className="rounded-lg bg-white border border-slate-200 px-2.5 py-2 text-center">
                  20-Min Live Demo
                </div>
                <div className="rounded-lg bg-white border border-slate-200 px-2.5 py-2 text-center">
                  Free Data Import
                </div>
                <div className="rounded-lg bg-white border border-slate-200 px-2.5 py-2 text-center">
                  Zero Lock-In
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              {submitted ? (
                <div className="rounded-2xl border border-emerald-200 bg-white p-8 text-center space-y-3">
                  <div className="h-12 w-12 rounded-full bg-emerald-100 text-[#0D6E52] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-extrabold text-[#0B2545]">Demo Request Confirmed!</h3>
                  <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                    Thank you, <strong>{demoForm.name}</strong>. Our specialist will call{' '}
                    <strong>{demoForm.phone}</strong> for your <strong>{selectedPlan}</strong>{' '}
                    walkthrough.
                  </p>
                  <div className="pt-2 flex flex-wrap justify-center gap-2">
                    <Link
                      href="/login"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B2545] px-5 py-2.5 text-xs font-bold text-white"
                    >
                      Launch Live CRM Sandbox
                      <ArrowRight className="h-3.5 w-3.5 text-[#F5C451]" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 cursor-pointer"
                    >
                      Submit Another
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleDemoSubmit}
                  className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                    <p className="text-sm font-extrabold text-[#0B2545]">Schedule Free Demo</p>
                    <span className="rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10.5px] font-bold text-amber-900">
                      Plan: {selectedPlan}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Your Name *
                      </label>
                      <input
                        required
                        type="text"
                        placeholder="e.g. Rajesh Verma"
                        value={demoForm.name}
                        onChange={(e) => setDemoForm({ ...demoForm, name: e.target.value })}
                        className="w-full h-9 rounded-lg border border-slate-300 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-[#0B2545]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Builder / Company *
                      </label>
                      <input
                        required
                        type="text"
                        placeholder="e.g. Skyline Infratech"
                        value={demoForm.company}
                        onChange={(e) => setDemoForm({ ...demoForm, company: e.target.value })}
                        className="w-full h-9 rounded-lg border border-slate-300 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-[#0B2545]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Mobile / WhatsApp *
                      </label>
                      <input
                        required
                        type="tel"
                        placeholder="+91 98XXX XXXXX"
                        value={demoForm.phone}
                        onChange={(e) => setDemoForm({ ...demoForm, phone: e.target.value })}
                        className="w-full h-9 rounded-lg border border-slate-300 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-[#0B2545]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Work Email *
                      </label>
                      <input
                        required
                        type="email"
                        placeholder="you@company.com"
                        value={demoForm.email}
                        onChange={(e) => setDemoForm({ ...demoForm, email: e.target.value })}
                        className="w-full h-9 rounded-lg border border-slate-300 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-[#0B2545]"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Portfolio Size
                      </label>
                      <select
                        value={demoForm.unitsCount}
                        onChange={(e) => setDemoForm({ ...demoForm, unitsCount: e.target.value })}
                        className="w-full h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold"
                      >
                        <option>Under 100 Units</option>
                        <option>100 - 500 Units</option>
                        <option>500 - 2,000 Units</option>
                        <option>2,000+ Units (Township)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Selected Plan
                      </label>
                      <select
                        value={selectedPlan}
                        onChange={(e) => setSelectedPlan(e.target.value)}
                        className="w-full h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold"
                      >
                        {PLANS.map((p) => (
                          <option key={p.name} value={p.name}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full h-11 rounded-xl bg-gradient-to-r from-[#0B2545] via-[#133B6D] to-[#0B2545] border border-[#D49B2A]/70 text-white text-xs font-extrabold hover:from-[#133B6D] hover:to-[#1B4E8C] transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    Book Live Demo &amp; Get Pricing
                    <ArrowRight className="h-4 w-4 text-[#F5C451]" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Signature Architectural SaaS Footer */}
      <footer className="relative overflow-hidden bg-[#051224] text-white">
        {/* Sharp Top Multi-Tone Architectural Accent Line */}
        <div className="h-1 w-full bg-gradient-to-r from-[#133B6D] via-[#F5C451] to-[#0D6E52]" />

        {/* Ambient Spotlight Glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_82%_28%,rgba(245,196,81,0.18),transparent_42%),radial-gradient(circle_at_18%_20%,rgba(29,78,216,0.20),transparent_45%)]" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14 pb-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 pb-10 border-b border-white/15 items-center">
            {/* Left: Brand Identity + Highlighted Contact & Compliance */}
            <div className="lg:col-span-4 space-y-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href="/"
                  className="inline-flex items-center gap-2.5 rounded-xl bg-white px-3.5 py-2 shadow-[0_8px_24px_-6px_rgba(255,255,255,0.25)]"
                >
                  <img src="/bhumi-one.png" alt="BhumiOne" className="h-7 w-auto object-contain" />
                  <span className="text-[10px] font-extrabold tracking-[0.16em] uppercase text-[#0B2545] border-l border-slate-300 pl-2.5">
                    Real Estate OS
                  </span>
                </Link>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/55 bg-emerald-500/20 px-3 py-1 text-[10.5px] font-extrabold text-emerald-200">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  99.9% Uptime
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-100 font-medium leading-relaxed">
                India&apos;s RERA &amp; GST-ready Real Estate Operating System &mdash; live tower
                stacking, 0.4s lead auto-assignment, and 1-click PDF cost sheets.
              </p>

              <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-2.5 text-xs pt-1">
                <a
                  href="tel:+919876543210"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/15 hover:border-[#FCD34D] px-3.5 py-2.5 font-extrabold text-white transition-all"
                >
                  <Phone className="h-3.5 w-3.5 text-[#FCD34D] shrink-0" />
                  <span>+91 98765 43210</span>
                </a>
                <a
                  href="mailto:sales@bhumione.com"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/15 hover:border-[#FCD34D] px-3.5 py-2.5 font-extrabold text-white transition-all"
                >
                  <Mail className="h-3.5 w-3.5 text-[#FCD34D] shrink-0" />
                  <span>sales@bhumione.com</span>
                </a>
              </div>
            </div>

            {/* Center: Sharp 2-Column Navigation */}
            <div className="lg:col-span-4 grid grid-cols-2 gap-8 lg:px-4 text-xs">
              <div className="space-y-4">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#FCD34D] border-b border-[#FCD34D]/30 pb-2">
                  Platform
                </p>
                <ul className="space-y-3 text-white font-semibold">
                  {[
                    { label: 'Features', href: '#features' },
                    { label: 'ROI Calculator', href: '#roi' },
                    { label: 'Pricing Plans', href: '#pricing' },
                    { label: 'FAQ', href: '#faq' },
                  ].map((item) => (
                    <li key={item.label}>
                      <a
                        href={item.href}
                        className="inline-flex items-center gap-1.5 hover:text-[#FCD34D] hover:translate-x-1 transition-all"
                      >
                        <span>{item.label}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-4">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#FCD34D] border-b border-[#FCD34D]/30 pb-2">
                  Modules
                </p>
                <ul className="space-y-3 text-white font-semibold">
                  {['Tower Stacking', 'Lead Routing', 'GST Cost Sheet', 'Roles & RBAC'].map((mod) => (
                    <li key={mod}>
                      <a
                        href="#features"
                        className="inline-flex items-center gap-1.5 hover:text-[#FCD34D] hover:translate-x-1 transition-all"
                      >
                        <span>{mod}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right: Two-Tone Architectural Callback Card */}
            <div className="lg:col-span-4">
              <div className="rounded-2xl border border-white/15 bg-white text-[#0B2545] shadow-[0_24px_60px_-14px_rgba(0,0,0,0.55)] overflow-hidden">
                {/* Dark Navy Header Strip */}
                <div className="bg-gradient-to-r from-[#0B2545] to-[#133B6D] px-5 py-3 flex items-center justify-between gap-2 border-b border-[#F5C451]/40">
                  <span className="inline-flex items-center gap-2 text-xs font-extrabold text-white tracking-wide">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    Instant Product Callback
                  </span>
                  <span className="rounded-full bg-[#F5C451] px-2.5 py-0.5 text-[10px] font-extrabold text-[#061325]">
                    15 Min SLA
                  </span>
                </div>

                {/* Crisp White Body */}
                <div className="p-5 space-y-3.5">
                  <p className="text-xs text-slate-600 font-medium leading-relaxed">
                    Enter your mobile number &mdash; our specialist will walk you through your tower layout live.
                  </p>

                  {footerCallbackSent ? (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 flex items-center justify-between text-xs text-[#0D6E52] font-extrabold">
                      <span className="inline-flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#0D6E52] shrink-0" />
                        Callback scheduled for {footerPhone}!
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setFooterCallbackSent(false);
                          setFooterPhone('');
                        }}
                        className="text-[11px] underline text-[#0B2545] cursor-pointer"
                      >
                        Reset
                      </button>
                    </div>
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (footerPhone.trim().length >= 8) setFooterCallbackSent(true);
                      }}
                      className="flex items-center gap-2"
                    >
                      <input
                        required
                        type="tel"
                        placeholder="+91 98XXX XXXXX"
                        value={footerPhone}
                        onChange={(e) => setFooterPhone(e.target.value)}
                        className="flex-1 min-w-0 h-10 rounded-xl border border-slate-300 bg-[#FAF8F4] px-3.5 text-xs font-bold text-[#0B2545] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B2545]"
                      />
                      <button
                        type="submit"
                        className="h-10 shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#E5A024] to-[#F5B932] px-4 text-xs font-extrabold text-[#061325] shadow-md hover:from-[#F0AC2C] hover:to-[#FACC15] transition-all cursor-pointer"
                      >
                        Call Me
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Sharp Architectural Brand Watermark with Gold-to-White Sheen */}
          <div className="pt-5 pb-2 text-center select-none pointer-events-none overflow-hidden">
            <p className="font-display text-[52px] sm:text-[96px] lg:text-[138px] font-extrabold tracking-[0.06em] leading-none bg-gradient-to-b from-[#F5C451]/30 via-white/15 to-transparent bg-clip-text text-transparent">
              BHUMIONE
            </p>
          </div>

          {/* Bottom Legal Row */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-white/15 text-xs text-slate-200">
            <span>&copy; 2026 BhumiOne Real Estate Operating System. All rights reserved.</span>
            <span className="font-extrabold text-[#FCD34D]">
              Built for Indian Builders, Colonizers &amp; Real Estate Teams
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
