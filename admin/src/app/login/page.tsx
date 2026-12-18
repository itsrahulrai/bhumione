'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Building2,
  Sparkles,
  Loader2,
  UserCheck,
  Sun,
  Moon,
  Lightbulb,
} from 'lucide-react';
import { apiFetch, setTokens } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    designation: string;
  };
}

const DEMO_ACCOUNTS = [
  {
    label: 'Super Admin',
    roleTag: 'Full Control',
    email: 'superadmin@bhumione.com',
    pass: 'Super@123',
    badgeCls: 'bg-amber-100 text-amber-800 border-amber-200',
  },
  {
    label: 'Admin',
    roleTag: 'Operations',
    email: 'admin@bhumione.com',
    pass: 'Admin@123',
    badgeCls: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  },
  {
    label: 'Sales Executive',
    roleTag: 'Own Leads',
    email: 'codersvox@gmail.com',
    pass: 'Password@123',
    badgeCls: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
  {
    label: 'CRM User',
    roleTag: 'Telecalling',
    email: 'user@bhumione.com',
    pass: 'User@123',
    badgeCls: 'bg-sky-100 text-sky-800 border-sky-200',
  },
] as const;

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('superadmin@bhumione.com');
  const [password, setPassword] = useState('Super@123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [lightsOn, setLightsOn] = useState(true);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiFetch<LoginResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
      localStorage.setItem('bhumione_user', JSON.stringify(data.user));
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F1F5F9] dark:bg-background">
      {/* Left SaaS Showcase Panel */}
      <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 relative overflow-hidden bg-[#0F1E38] text-white flex-col justify-between p-10 xl:p-14">
        {/* Daytime (Lights Off) & Twilight (Lights On) crossfade */}
        <img
          src="/login-building-day.jpg"
          alt="BhumiOne Architecture Daytime"
          className={cn(
            'absolute inset-0 h-full w-full object-cover object-center brightness-105 transition-opacity duration-700 ease-in-out',
            lightsOn ? 'opacity-0' : 'opacity-90'
          )}
        />
        <img
          src="/login-building.jpg"
          alt="BhumiOne Luxury Architecture"
          className={cn(
            'absolute inset-0 h-full w-full object-cover object-center brightness-110 transition-opacity duration-700 ease-in-out',
            lightsOn ? 'opacity-90' : 'opacity-0'
          )}
        />
        <div
          className={cn(
            'absolute inset-0 transition-colors duration-700',
            lightsOn
              ? 'bg-gradient-to-r from-[#081224]/92 via-[#0B172B]/70 to-[#142746]/15'
              : 'bg-gradient-to-r from-[#081224]/90 via-[#0B172B]/65 to-[#142746]/10'
          )}
        />

        {/* Top Brand + Building Light Toggle */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white px-3.5 py-2 shadow-md">
              <img src="/bhumi-one.png" alt="BhumiOne" className="h-8 w-auto object-contain" />
            </div>
            <div>
              <p className="text-xs font-extrabold tracking-[0.18em] uppercase text-[#FCD34D]">
                Enterprise PropTech SaaS
              </p>
              <p className="text-[11px] text-slate-200">Real Estate Inventory, CRM &amp; Billing</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLightsOn((v) => !v)}
            className={cn(
              'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold backdrop-blur-md transition-all cursor-pointer shadow-sm',
              lightsOn
                ? 'border-[#FCD34D]/50 bg-[#0F1E38]/75 text-[#FCD34D] hover:bg-[#0F1E38]/90'
                : 'border-white/40 bg-white/20 text-white hover:bg-white/30'
            )}
            title="Toggle building lights (Day / Night)"
          >
            {lightsOn ? (
              <>
                <Lightbulb className="h-3.5 w-3.5 text-[#FCD34D]" />
                <span>Lights On</span>
                <Moon className="h-3 w-3 opacity-80" />
              </>
            ) : (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-200" />
                <span>Lights Off</span>
              </>
            )}
          </button>
        </div>

        {/* Center Hero + Glassmorphic SaaS Metrics */}
        <div className="relative z-10 max-w-xl space-y-5 my-auto py-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#FCD34D]/50 bg-[#0B172B]/80 backdrop-blur-md px-3.5 py-1 text-xs font-bold text-[#FCD34D] shadow-sm">
            <ShieldCheck className="h-3.5 w-3.5" />
            RERA-Ready &amp; Role-Based Real Estate Suite
          </div>
          <h1 className="text-4xl xl:text-[44px] font-extrabold tracking-tight leading-[1.12] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
            Manage Projects, Units &amp; Bookings with{' '}
            <span className="text-[#FCD34D]">Precision.</span>
          </h1>
          <p className="text-sm text-white/95 leading-relaxed max-w-lg drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)]">
            From tower &amp; floor stacking plans to smart lead automation, GST cost-sheet
            quotations, and role-based team permissions — everything runs in one unified command center.
          </p>

          {/* Glassmorphic SaaS Metric Strip */}
          <div className="grid grid-cols-3 gap-3 pt-1">
            {[
              { label: 'Unit Stacking', value: 'Live Grid', sub: 'Tower & Floor View', icon: Building2 },
              { label: 'Lead Engine', value: 'Smart AI', sub: 'Auto-Assign & Alerts', icon: Sparkles },
              { label: 'Access Control', value: 'RBAC', sub: 'Hierarchical Roles', icon: UserCheck },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="rounded-xl border border-white/20 bg-[#0B172B]/80 backdrop-blur-md p-3.5 space-y-1 shadow-md"
                >
                  <div className="flex items-center justify-between text-[#FCD34D]">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-200">
                      {stat.label}
                    </span>
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <p className="text-base font-extrabold text-white">{stat.value}</p>
                  <p className="text-[10.5px] text-slate-200">{stat.sub}</p>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-xl border border-white/15 bg-[#0B172B]/70 backdrop-blur-md px-4 py-3 text-xs text-white font-medium shadow-sm">
            {[
              '7-Tab Project & Tower Control',
              'Instant Flat / Plot Status Grid',
              'Dynamic PDF Quotations & GST Rules',
              'Role-Scoped Executive Dashboards',
            ].map((feat) => (
              <div key={feat} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#FCD34D] shrink-0" />
                <span>{feat}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 flex items-center justify-between text-xs text-slate-200 border-t border-white/15 pt-5 drop-shadow-xs">
          <span>&copy; 2026 BhumiOne Real Estate CRM</span>
        </div>
      </div>

      {/* Right Sign-In Form Panel */}
      <div className="lg:col-span-6 xl:col-span-5 flex items-center justify-center p-5 sm:p-8">
        <div className="w-full max-w-[440px] rounded-2xl border border-slate-200/90 dark:border-border bg-card p-6 sm:p-8 shadow-xl space-y-5">
          <div className="space-y-1.5">
            <div className="lg:hidden mb-3">
              <img src="/bhumi-one.png" alt="BhumiOne" className="h-9 w-auto object-contain" />
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-[10.5px] font-bold text-[#142746] dark:text-sky-300">
              <Lock className="h-3 w-3 text-[#F28C00]" />
              Secure Workspace Login
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#142746] dark:text-white">
              Sign in to BhumiOne
            </h2>
            <p className="text-xs text-muted-foreground">
              Enter your credentials or pick a role below to preview its workspace
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9 h-10 rounded-lg"
                  placeholder="superadmin@bhumione.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9 pr-9 h-10 rounded-lg"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" className="w-full h-10 text-sm font-bold" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In to Workspace
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          {/* All Role Logins */}
          <div className="rounded-xl border border-border bg-slate-50/90 dark:bg-muted/30 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Quick Role Access ({DEMO_ACCOUNTS.length} Logins)
              </p>
              <span className="text-[10px] font-medium text-muted-foreground">Click to fill</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((acc) => {
                const selected = email.toLowerCase() === acc.email.toLowerCase();
                return (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword(acc.pass);
                      setError('');
                    }}
                    className={cn(
                      'rounded-lg border p-2.5 text-left transition-all cursor-pointer',
                      selected
                        ? 'border-[#142746] bg-[#142746]/5 ring-1 ring-[#142746]/20 dark:border-amber-400 dark:bg-amber-950/20'
                        : 'border-border bg-card hover:border-[#142746]/40 hover:shadow-2xs'
                    )}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <p className="text-xs font-extrabold text-[#142746] dark:text-white truncate">
                        {acc.label}
                      </p>
                      <span
                        className={cn(
                          'rounded border px-1.5 py-0.2 text-[9px] font-bold shrink-0',
                          acc.badgeCls
                        )}
                      >
                        {acc.roleTag}
                      </span>
                    </div>
                    <p className="text-[10px] text-muted-foreground truncate mt-0.5">{acc.email}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
