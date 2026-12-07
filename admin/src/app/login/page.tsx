'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Lock, Mail, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { apiFetch, setTokens } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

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

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@bhumione.com');
  const [password, setPassword] = useState('Admin@123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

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
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F5F7FB] dark:bg-background">
      {/* Left Brand Showcase Panel (#142746 Navy Blue) */}
      <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 relative overflow-hidden bg-[#142746] text-white flex-col justify-between p-10 xl:p-14">
        <img
          src="/promo-villa.jpg"
          alt="BhumiOne Architecture"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#142746]/95 via-[#142746]/85 to-[#24569A]/70" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="rounded-md bg-white px-3 py-1.5 shadow-sm">
            <img src="/bhumi-one.png" alt="BhumiOne" className="h-8 w-auto object-contain" />
          </div>
          <div>
            <p className="text-xs font-bold tracking-widest uppercase text-[#F28C00]">
              Enterprise Suite
            </p>
            <p className="text-[11px] text-slate-300">Real Estate Management Software</p>
          </div>
        </div>

        <div className="relative z-10 max-w-lg space-y-5">
          <div className="inline-flex items-center gap-2 rounded-md border border-[#F28C00]/40 bg-[#F28C00]/15 px-3 py-1 text-xs font-semibold text-[#F28C00]">
            <ShieldCheck className="h-3.5 w-3.5" />
            RERA-Ready Real Estate CRM
          </div>
          <h1 className="text-4xl xl:text-5xl font-extrabold tracking-tight leading-[1.15]">
            Manage Projects, Units & Bookings with{' '}
            <span className="text-[#F28C00]">Precision.</span>
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            From tower & floor inventory to bulk flat generation, channel partner onboarding, and
            construction-linked payment plans — everything runs in one unified command center.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-slate-200">
            {[
              '7-Tab Project & Tower Control',
              'Instant Flat / Plot Status Grid',
              'Bulk Leads CSV Import & Tracking',
              'Automated Payment Plan Schedules',
            ].map((feat) => (
              <div key={feat} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#F28C00] shrink-0" />
                <span>{feat}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-slate-400 border-t border-white/10 pt-5">
          <span>© 2026 BhumiOne Real Estate CRM</span>
          <span>Secure JWT + Redis Session</span>
        </div>
      </div>

      {/* Right Sign-In Form Panel */}
      <div className="lg:col-span-6 xl:col-span-5 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md rounded-lg border border-border bg-card p-7 shadow-sm space-y-6">
          <div className="space-y-1.5">
            <div className="lg:hidden mb-4">
              <img src="/bhumi-one.png" alt="BhumiOne" className="h-10 w-auto object-contain" />
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#142746] dark:text-white">
              Sign in to BhumiOne
            </h2>
            <p className="text-xs text-muted-foreground">
              Enter your administrator credentials to access the CRM
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-md bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9 h-10 rounded-md"
                  placeholder="admin@bhumione.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9 pr-9 h-10 rounded-md"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" className="w-full h-10 rounded-md text-sm font-bold" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </Button>
          </form>

          <div className="rounded-md border border-border bg-[#F5F7FB] dark:bg-muted/30 p-3.5 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Quick Demo Access
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setEmail('admin@bhumione.com');
                  setPassword('Admin@123');
                }}
                className="rounded-md border border-border bg-card p-2 text-left hover:border-[#24569A] transition-colors"
              >
                <p className="text-xs font-bold text-[#142746] dark:text-white">Super Admin</p>
                <p className="text-[10px] text-muted-foreground truncate">admin@bhumione.com</p>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail('user@bhumione.com');
                  setPassword('User@123');
                }}
                className="rounded-md border border-border bg-card p-2 text-left hover:border-[#24569A] transition-colors"
              >
                <p className="text-xs font-bold text-[#142746] dark:text-white">CRM User</p>
                <p className="text-[10px] text-muted-foreground truncate">user@bhumione.com</p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
