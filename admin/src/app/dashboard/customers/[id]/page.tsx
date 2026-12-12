'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  BadgeIndianRupee,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  History,
  Home,
  IndianRupee,
  LayoutDashboard,
  Mail,
  MapPin,
  MessageCircle,
  PhoneCall,
  Plus,
  Printer,
  Receipt,
  Save,
  Send,
  ShieldCheck,
  Trash2,
  User,
  UserCheck,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { QuotationBuilder } from '@/components/customers/QuotationBuilder';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { apiFetch } from '@/lib/api';
import { cn } from '@/lib/utils';

interface PaymentItem {
  id: number;
  customerId: number;
  amount: string | number;
  paymentMode: string;
  referenceNo: string | null;
  stageName: string | null;
  paymentDate: string;
  remarks: string | null;
  createdBy: string | null;
}

interface PaymentPlanStage {
  id: number;
  stageName: string;
  percent: string | number;
  duration: number;
  description: string | null;
}

interface EnquiryHistoryItem {
  id: number;
  actorName: string | null;
  actionType: string;
  title: string;
  description: string | null;
  oldValue: string | null;
  newValue: string | null;
  nextFollowUp: string | null;
  createdAt: string;
}

interface CustomerDetail {
  id: number;
  userId: number;
  plotNumber: number;
  name: string;
  mobile: string;
  email: string;
  address: string;
  state: string;
  city: string;
  pincode: string;
  dob: string;
  agentname: string;
  panno: string;
  createdAt: string;
  plot: {
    id: number;
    plotName: string;
    plotNumber: string;
    costPer: string;
    status: string;
    property: { id: number; projectName: string; address: string; city: { city: string } | string | null } | null;
    tower: { id: number; towerName: string } | null;
    floor: { id: number; floorNumber: string; floorName: string | null } | null;
    unitCategory: {
      id: number;
      name: string;
      type: string;
      superArea: string;
      carpetArea: string;
      totalCost: string;
    } | null;
  } | null;
  paymentPlan: {
    id: number;
    name: string;
    code: string;
    stages: PaymentPlanStage[];
  } | null;
  payments: PaymentItem[];
  quotation?: {
    quotationNo: string;
    issueDate: string;
    validityDays: number;
    preparedBy: string;
    coverNote?: string | null;
    chargesJson?: Array<{ id: string; label: string; amount: number }>;
    discount?: string | number;
    gstPercent?: string | number;
    includePaymentPlan?: boolean;
    amenities?: string | null;
    bankDetails?: string | null;
    terms?: string | null;
  } | null;
  enquiry: {
    id: number;
    sourceOfInquiry: string;
    status: string;
    salesStatus: string;
    budget: string;
    inquiryDate: string;
    remarks: string | null;
    assignee: { id: number; firstName: string; lastName: string } | null;
    histories: EnquiryHistoryItem[];
  } | null;
}

type TabKey =
  | 'overview'
  | 'personal'
  | 'lead_history'
  | 'site_visits'
  | 'quotations'
  | 'booking'
  | 'unit'
  | 'agreement'
  | 'demand'
  | 'payments';

export default function CustomerDetailPage() {
  const params = useParams();
  const customerId = String(params?.id || '');
  const { toast } = useToast();

  const [customer, setCustomer] = useState<CustomerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>('overview');

  const [kycForm, setKycForm] = useState({
    name: '',
    mobile: '',
    email: '',
    panno: '',
    dob: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    agentname: '',
  });
  const [savingKyc, setSavingKyc] = useState(false);

  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    paymentMode: 'UPI',
    referenceNo: '',
    stageName: 'Booking / Token',
    paymentDate: new Date().toISOString().slice(0, 10),
    remarks: '',
  });
  const [savingPayment, setSavingPayment] = useState(false);

  const [noteForm, setNoteForm] = useState({ title: '', description: '' });
  const [savingNote, setSavingNote] = useState(false);

  const [visitForm, setVisitForm] = useState({
    title: 'Site Visit Completed',
    description: '',
    nextFollowUp: '',
  });
  const [savingVisit, setSavingVisit] = useState(false);

  const [quotationExtras, setQuotationExtras] = useState({
    plcCharges: '0',
    clubCharges: '150000',
    gstPercent: '5',
    discount: '0',
    validityDays: '15',
  });

  const [agreementData, setAgreementData] = useState({
    status: 'Draft',
    agreementNo: '',
    agreementDate: '',
    registrationNo: '',
    stampDutyPaid: '',
    subRegistrar: '',
    possessionDate: '',
    notes: '',
  });

  const loadCustomer = useCallback(async () => {
    if (!customerId) return;
    try {
      const data = await apiFetch<CustomerDetail>(`/bookings/${customerId}`);
      setCustomer(data);
      setKycForm({
        name: data.name || '',
        mobile: data.mobile || '',
        email: data.email || '',
        panno: data.panno || '',
        dob: data.dob || '',
        address: data.address || '',
        city: data.city || '',
        state: data.state || '',
        pincode: data.pincode || '',
        agentname: data.agentname || 'Direct',
      });
      const savedAg = localStorage.getItem(`bhumione-agreement-${customerId}`);
      if (savedAg) {
        try {
          setAgreementData((prev) => ({ ...prev, ...JSON.parse(savedAg) }));
        } catch {
          // ignore
        }
      }
      const savedQ = localStorage.getItem(`bhumione-quotation-${customerId}`);
      if (savedQ) {
        try {
          setQuotationExtras((prev) => ({ ...prev, ...JSON.parse(savedQ) }));
        } catch {
          // ignore
        }
      }
    } catch (err) {
      toast({ title: 'Error', description: (err as Error).message, type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [customerId, toast]);

  useEffect(() => {
    loadCustomer();
  }, [loadCustomer]);

  const dealValue = useMemo(
    () => Number(customer?.plot?.unitCategory?.totalCost || customer?.enquiry?.budget || 0),
    [customer]
  );

  const totalPaid = useMemo(
    () => (customer?.payments || []).reduce((sum, p) => sum + Number(p.amount || 0), 0),
    [customer]
  );

  const balanceDue = Math.max(0, dealValue - totalPaid);
  const paidPercent = dealValue > 0 ? Math.min(100, Math.round((totalPaid / dealValue) * 100)) : 0;

  const allHistories = useMemo(() => customer?.enquiry?.histories || [], [customer]);
  const visitHistories = useMemo(
    () => allHistories.filter((h) => h.actionType === 'site_visit'),
    [allHistories]
  );

  async function handleSaveKyc(e: React.FormEvent) {
    e.preventDefault();
    if (!customer) return;
    setSavingKyc(true);
    try {
      await apiFetch(`/bookings/${customer.id}`, {
        method: 'PATCH',
        body: JSON.stringify(kycForm),
      });
      toast({ title: 'Personal & KYC Updated', description: 'Customer details saved.' });
      await loadCustomer();
    } catch (err) {
      toast({ title: 'Error', description: (err as Error).message, type: 'error' });
    } finally {
      setSavingKyc(false);
    }
  }

  async function handleAddPayment(e: React.FormEvent) {
    e.preventDefault();
    if (!customer) return;
    setSavingPayment(true);
    try {
      await apiFetch(`/bookings/${customer.id}/payments`, {
        method: 'POST',
        body: JSON.stringify(paymentForm),
      });
      toast({ title: 'Payment Recorded', description: 'Payment ledger updated.' });
      setPaymentForm((prev) => ({ ...prev, amount: '', referenceNo: '', remarks: '' }));
      await loadCustomer();
    } catch (err) {
      toast({ title: 'Error', description: (err as Error).message, type: 'error' });
    } finally {
      setSavingPayment(false);
    }
  }

  async function handleDeletePayment(paymentId: number) {
    if (!customer) return;
    try {
      await apiFetch(`/bookings/${customer.id}/payments/${paymentId}`, { method: 'DELETE' });
      toast({ title: 'Payment Removed' });
      await loadCustomer();
    } catch (err) {
      toast({ title: 'Error', description: (err as Error).message, type: 'error' });
    }
  }

  async function postEnquiryLog(payload: {
    actionType: string;
    title: string;
    description?: string;
    nextFollowUp?: string;
  }) {
    if (!customer?.enquiry) {
      toast({
        title: 'No Linked Lead',
        description: 'This direct booking has no linked enquiry timeline.',
        type: 'error',
      });
      return false;
    }
    await apiFetch(`/enquiries/${customer.enquiry.id}/history`, {
      method: 'POST',
      body: JSON.stringify({
        actionType: payload.actionType,
        title: payload.title,
        description: payload.description || undefined,
        nextFollowUp: payload.nextFollowUp || null,
      }),
    });
    await loadCustomer();
    return true;
  }

  if (loading) {
    return (
      <AdminShell>
        <div className="py-20 text-center text-sm font-semibold text-black dark:text-white">
          Loading 360° Customer Workspace...
        </div>
      </AdminShell>
    );
  }

  if (!customer) {
    return (
      <AdminShell>
        <div className="py-20 text-center space-y-3">
          <p className="text-sm font-bold text-black dark:text-white">Customer not found.</p>
          <Link href="/dashboard/customers">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4" />
              Back to Customers
            </Button>
          </Link>
        </div>
      </AdminShell>
    );
  }

  const cleanMobile = (customer.mobile || '').replace(/\D/g, '');
  const waNumber = cleanMobile.length === 10 ? `91${cleanMobile}` : cleanMobile;
  const initials =
    customer.name
      .split(' ')
      .map((w) => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'C';

  const kycChecks = [
    { label: 'Mobile Verified', ok: Boolean(customer.mobile) },
    { label: 'Email Provided', ok: Boolean(customer.email) },
    { label: 'PAN Number', ok: Boolean(customer.panno) },
    { label: 'Date of Birth', ok: Boolean(customer.dob) },
    { label: 'Full Address', ok: Boolean(customer.address && customer.city) },
    { label: 'Pincode', ok: Boolean(customer.pincode) },
  ];

  const verifiedCount = kycChecks.filter((k) => k.ok).length;
  const kycPct = Math.round((verifiedCount / kycChecks.length) * 100);
  const panValid = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(kycForm.panno.trim());

  const tabs: Array<{
    key: TabKey;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string | number;
  }> = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'personal', label: 'Personal Details', icon: User, badge: `${verifiedCount}/6` },
    { key: 'lead_history', label: 'Lead History', icon: History, badge: allHistories.length },
    { key: 'site_visits', label: 'Site Visits', icon: MapPin, badge: visitHistories.length },
    { key: 'quotations', label: 'Quotations', icon: FileSpreadsheet },
    { key: 'booking', label: 'Booking', icon: FileText },
    { key: 'unit', label: 'Unit', icon: Home },
    { key: 'agreement', label: 'Agreement', icon: FileCheck2 },
    { key: 'demand', label: 'Demand', icon: Receipt, badge: customer.paymentPlan?.stages.length || 0 },
    { key: 'payments', label: 'Payment', icon: CreditCard, badge: customer.payments.length },
  ];

  const baseCost = dealValue;
  const plcVal = Number(quotationExtras.plcCharges || 0);
  const clubVal = Number(quotationExtras.clubCharges || 0);
  const discVal = Number(quotationExtras.discount || 0);
  const subTotal = Math.max(0, baseCost + plcVal + clubVal - discVal);
  const gstVal = Math.round((subTotal * Number(quotationExtras.gstPercent || 0)) / 100);
  const grandQuoteTotal = subTotal + gstVal;

  return (
    <AdminShell>
      <div className="space-y-4">
        {/* Top Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/dashboard/customers"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-black dark:text-white hover:text-[var(--theme-accent)] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to All Customers
          </Link>
          <span className="text-[11px] font-bold text-black dark:text-slate-300">
            Customer #{customer.id}
            {customer.enquiry ? ` · Converted from Lead #${customer.enquiry.id}` : ' · Direct Booking'}
          </span>
        </div>

        {/* Executive Customer Banner */}
        <div className="rounded-xl border border-border bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
          <div className="p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-[#142746] to-[#24569A] text-white font-extrabold text-base flex items-center justify-center shrink-0 ring-2 ring-emerald-500/30">
                {initials}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-lg font-extrabold text-black dark:text-white truncate">
                    {customer.name}
                  </h1>
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" />
                    Booked Customer
                  </span>
                  {customer.enquiry && (
                    <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-black dark:bg-slate-800 dark:text-white dark:border-slate-700">
                      Lead #{customer.enquiry.id}
                    </span>
                  )}
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold',
                      kycPct === 100
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-amber-200 bg-amber-50 text-amber-800'
                    )}
                  >
                    <ShieldCheck className="h-3 w-3" />
                    KYC {kycPct}%
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-black dark:text-white">
                  <span className="inline-flex items-center gap-1 font-bold tabular-nums">
                    <PhoneCall className="h-3.5 w-3.5 text-emerald-600" />
                    {customer.mobile}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Mail className="h-3.5 w-3.5 text-[#24569A]" />
                    {customer.email || '\u2014'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[var(--theme-accent)]" />
                    {[customer.city, customer.state].filter(Boolean).join(', ') || '\u2014'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <a
                href={`tel:${customer.mobile}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                Call
              </a>
              <a
                href={`https://wa.me/${waNumber}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] hover:bg-[#1EBE5D] px-3 py-1.5 text-xs font-semibold text-white"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </a>
              <a
                href={`mailto:${customer.email}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#24569A] hover:bg-[#1E4882] px-3 py-1.5 text-xs font-semibold text-white"
              >
                <Mail className="h-3.5 w-3.5" />
                Email
              </a>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(customer.mobile);
                  toast({ title: 'Copied', description: `${customer.mobile} copied.` });
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-border bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-black dark:text-white"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('payments')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--theme-accent)] hover:opacity-90 px-3 py-1.5 text-xs font-bold text-white shadow-2xs"
              >
                <Plus className="h-3.5 w-3.5" />
                Record Payment
              </button>
            </div>
          </div>

          {/* 4 KPI Strip */}
          <div className="px-4 py-3 bg-slate-50/90 dark:bg-slate-800/40 border-t border-border grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-black dark:text-slate-300 block">
                Allotted Unit
              </span>
              <span className="text-sm font-extrabold text-[var(--theme-primary)] dark:text-[var(--theme-accent)]">
                {customer.plot?.plotName || `Unit #${customer.plotNumber}`}
              </span>
              <span className="text-[11px] font-semibold text-black dark:text-slate-300 block">
                {customer.plot?.property?.projectName || '\u2014'}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-black dark:text-slate-300 block">
                Total Deal Value
              </span>
              <span className="text-base font-extrabold text-black dark:text-white tabular-nums">
                {'\u20B9'}
                {dealValue.toLocaleString('en-IN')}
              </span>
              <span className="text-[11px] font-semibold text-black dark:text-slate-300 block">
                {customer.plot?.unitCategory?.name || 'Unit Price'}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-black dark:text-slate-300 block">
                Total Paid ({paidPercent}%)
              </span>
              <span className="text-base font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {'\u20B9'}
                {totalPaid.toLocaleString('en-IN')}
              </span>
              <div className="mt-1 h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div
                  className="h-full bg-emerald-600 rounded-full transition-all"
                  style={{ width: `${paidPercent}%` }}
                />
              </div>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-black dark:text-slate-300 block">
                Balance Due
              </span>
              <span className="text-base font-extrabold text-amber-700 dark:text-amber-400 tabular-nums">
                {'\u20B9'}
                {balanceDue.toLocaleString('en-IN')}
              </span>
              <span className="text-[11px] font-semibold text-black dark:text-slate-300 block">
                {customer.payments.length} payment(s) recorded
              </span>
            </div>
          </div>
        </div>

        {/* 11-Tab Enterprise Navigation Bar */}
        <div className="rounded-xl border border-border bg-white dark:bg-slate-900 p-1.5 shadow-2xs flex flex-wrap gap-1">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setActiveTab(t.key)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all',
                  active
                    ? 'bg-[var(--theme-primary)] text-white shadow-xs'
                    : 'text-black hover:bg-slate-100 dark:text-white dark:hover:bg-slate-800'
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{t.label}</span>
                {t.badge !== undefined && (
                  <span
                    className={cn(
                      'rounded-full px-1.5 py-0.2 text-[10px] font-extrabold tabular-nums',
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 text-black dark:bg-slate-800 dark:text-white'
                    )}
                  >
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* 1. OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--theme-primary)] dark:text-[var(--theme-accent)]">
                    Customer Lifecycle Milestones
                  </h3>
                  <span className="text-[11px] font-bold text-black dark:text-slate-300">
                    Booked on{' '}
                    {new Date(customer.createdAt).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {[
                    { label: 'Enquiry Received', done: true, sub: customer.enquiry?.inquiryDate || 'Direct', tab: 'lead_history' as TabKey },
                    { label: 'Site Visit', done: visitHistories.length > 0, sub: `${visitHistories.length} visit(s)`, tab: 'site_visits' as TabKey },
                    { label: 'Unit Booked', done: true, sub: customer.plot?.plotName || 'Allotted', tab: 'booking' as TabKey },
                    { label: 'KYC Verified', done: kycPct === 100, sub: `${verifiedCount}/6 checks`, tab: 'personal' as TabKey },
                    { label: 'Payment Completed', done: dealValue > 0 && balanceDue === 0, sub: `${paidPercent}% received`, tab: 'payments' as TabKey },
                  ].map((m) => (
                    <button
                      key={m.label}
                      type="button"
                      onClick={() => setActiveTab(m.tab)}
                      className={cn(
                        'text-left rounded-lg border p-2.5 flex items-start gap-2 transition-all hover:shadow-xs',
                        m.done
                          ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30'
                          : 'border-slate-200 bg-slate-50/70 dark:border-slate-700 dark:bg-slate-800/40 hover:border-[var(--theme-accent)]'
                      )}
                    >
                      <CheckCircle2
                        className={cn('h-4 w-4 shrink-0 mt-0.5', m.done ? 'text-emerald-600' : 'text-slate-400')}
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-black dark:text-white truncate">{m.label}</p>
                        <p className="text-[10px] font-semibold text-black dark:text-slate-300">{m.sub}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <Card className="lg:col-span-6">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-border pb-2">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--theme-primary)] dark:text-[var(--theme-accent)]">
                      Personal & KYC Snapshot
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('personal')}
                      className="text-[11px] font-bold text-[var(--theme-accent)] hover:underline"
                    >
                      Edit Details →
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <p className="text-[10px] font-bold uppercase text-black dark:text-slate-300">Full Name</p>
                      <p className="font-bold text-black dark:text-white mt-0.5">{customer.name}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase text-black dark:text-slate-300">Mobile</p>
                      <p className="font-bold text-black dark:text-white mt-0.5 tabular-nums">{customer.mobile}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase text-black dark:text-slate-300">PAN Number</p>
                      <p className="font-bold text-black dark:text-white mt-0.5">{customer.panno || 'Pending'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase text-black dark:text-slate-300">Date of Birth</p>
                      <p className="font-semibold text-black dark:text-white mt-0.5">{customer.dob || 'Pending'}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-[10px] font-bold uppercase text-black dark:text-slate-300">Address</p>
                      <p className="font-semibold text-black dark:text-white mt-0.5">
                        {[customer.address, customer.city, customer.state, customer.pincode].filter(Boolean).join(', ') || '\u2014'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="lg:col-span-6">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-border pb-2">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--theme-primary)] dark:text-[var(--theme-accent)]">
                      Unit, Pricing & Sales Attribution
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('unit')}
                      className="text-[11px] font-bold text-[var(--theme-accent)] hover:underline"
                    >
                      View Unit →
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <p className="text-[10px] font-bold uppercase text-black dark:text-slate-300">Project</p>
                      <p className="font-bold text-black dark:text-white mt-0.5 flex items-center gap-1">
                        <Building2 className="h-3.5 w-3.5 text-[var(--theme-accent)]" />
                        {customer.plot?.property?.projectName || '\u2014'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase text-black dark:text-slate-300">Tower & Floor</p>
                      <p className="font-semibold text-black dark:text-white mt-0.5">
                        {customer.plot?.tower?.towerName || '\u2014'}
                        {customer.plot?.floor?.floorNumber ? ` · Floor ${customer.plot.floor.floorNumber}` : ''}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase text-black dark:text-slate-300">Rate / Sq.Ft</p>
                      <p className="font-bold text-black dark:text-white mt-0.5 tabular-nums">
                        {customer.plot?.costPer ? `\u20B9${customer.plot.costPer}/Sq.Ft` : '\u2014'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase text-black dark:text-slate-300">Assigned Executive</p>
                      <p className="font-bold text-black dark:text-white mt-0.5 flex items-center gap-1">
                        <UserCheck className="h-3.5 w-3.5 text-[#24569A]" />
                        {customer.enquiry?.assignee
                          ? `${customer.enquiry.assignee.firstName} ${customer.enquiry.assignee.lastName}`
                          : 'Sales Executive'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Row 3: Recent Payments & Latest Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <Card className="lg:col-span-6">
                <CardContent className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between border-b border-border pb-2">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--theme-primary)] dark:text-[var(--theme-accent)]">
                      Recent Payments ({customer.payments.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('payments')}
                      className="text-[11px] font-bold text-[var(--theme-accent)] hover:underline"
                    >
                      Open Ledger →
                    </button>
                  </div>
                  {customer.payments.length === 0 ? (
                    <p className="py-4 text-center text-xs text-black/75 dark:text-slate-300">
                      No payments recorded yet. Click <strong>Record Payment</strong> above to add one.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {customer.payments.slice(0, 3).map((p) => (
                        <div key={p.id} className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-xs">
                          <div>
                            <p className="font-bold text-black dark:text-white">{p.stageName || 'Installment'}</p>
                            <p className="text-[10px] text-black/75 dark:text-slate-300">
                              {p.paymentMode} · {new Date(p.paymentDate).toLocaleDateString('en-IN')}
                            </p>
                          </div>
                          <span className="font-extrabold text-emerald-700 tabular-nums">
                            {'\u20B9'}{Number(p.amount).toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="lg:col-span-6">
                <CardContent className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between border-b border-border pb-2">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--theme-primary)] dark:text-[var(--theme-accent)]">
                      Latest Lead & Activity ({allHistories.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('lead_history')}
                      className="text-[11px] font-bold text-[var(--theme-accent)] hover:underline"
                    >
                      View All →
                    </button>
                  </div>
                  {allHistories.length === 0 ? (
                    <p className="py-4 text-center text-xs text-black/75 dark:text-slate-300">
                      No activity history linked yet.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {allHistories.slice(0, 3).map((h) => (
                        <div key={h.id} className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-xs gap-2">
                          <div className="min-w-0">
                            <p className="font-bold text-black dark:text-white truncate">{h.title}</p>
                            <p className="text-[10px] text-black/75 dark:text-slate-300 truncate">
                              By {h.actorName || 'Admin'}
                            </p>
                          </div>
                          <span className="text-[10px] font-semibold text-black dark:text-slate-300 shrink-0 tabular-nums">
                            {new Date(h.createdAt).toLocaleDateString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* 2. PERSONAL DETAILS & KYC */}
        {activeTab === 'personal' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <Card className="lg:col-span-4">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-border pb-2">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--theme-primary)] dark:text-[var(--theme-accent)]">
                    KYC Verification Checklist
                  </h3>
                  <span className="text-xs font-extrabold text-black dark:text-white tabular-nums">{kycPct}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div
                    className={cn('h-full rounded-full transition-all', kycPct === 100 ? 'bg-emerald-600' : 'bg-[var(--theme-accent)]')}
                    style={{ width: `${kycPct}%` }}
                  />
                </div>
                <div className="space-y-2">
                  {kycChecks.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-xs"
                    >
                      <span className="font-bold text-black dark:text-white flex items-center gap-1.5">
                        <CheckCircle2 className={cn('h-3.5 w-3.5', item.ok ? 'text-emerald-600' : 'text-slate-300')} />
                        {item.label}
                      </span>
                      <span
                        className={cn(
                          'rounded-full border px-2 py-0.5 text-[10px] font-bold',
                          item.ok
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                            : 'bg-amber-50 border-amber-200 text-amber-800'
                        )}
                      >
                        {item.ok ? 'Verified' : 'Missing'}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-8">
              <CardContent className="p-4">
                <div className="flex items-center justify-between border-b border-border pb-2 mb-3">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--theme-primary)] dark:text-[var(--theme-accent)]">
                    Personal & KYC Information
                  </h3>
                  {kycForm.panno && (
                    <span
                      className={cn(
                        'rounded-full border px-2 py-0.5 text-[10px] font-bold',
                        panValid ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-amber-200 bg-amber-50 text-amber-800'
                      )}
                    >
                      {panValid ? 'Valid PAN Format' : 'Check PAN Format (10 chars)'}
                    </span>
                  )}
                </div>
                <form onSubmit={handleSaveKyc} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Full Name *</label>
                    <Input required value={kycForm.name} onChange={(e) => setKycForm({ ...kycForm, name: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Mobile *</label>
                    <Input required value={kycForm.mobile} onChange={(e) => setKycForm({ ...kycForm, mobile: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Email *</label>
                    <Input type="email" required value={kycForm.email} onChange={(e) => setKycForm({ ...kycForm, email: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">PAN Number</label>
                    <Input className="uppercase" value={kycForm.panno} onChange={(e) => setKycForm({ ...kycForm, panno: e.target.value.toUpperCase() })} placeholder="ABCDE1234F" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Date of Birth</label>
                    <Input type="date" value={kycForm.dob} onChange={(e) => setKycForm({ ...kycForm, dob: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Channel Partner / Source</label>
                    <Input value={kycForm.agentname} onChange={(e) => setKycForm({ ...kycForm, agentname: e.target.value })} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Full Address</label>
                    <Input value={kycForm.address} onChange={(e) => setKycForm({ ...kycForm, address: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">City</label>
                    <Input value={kycForm.city} onChange={(e) => setKycForm({ ...kycForm, city: e.target.value })} />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">State</label>
                      <Input value={kycForm.state} onChange={(e) => setKycForm({ ...kycForm, state: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Pincode</label>
                      <Input value={kycForm.pincode} onChange={(e) => setKycForm({ ...kycForm, pincode: e.target.value })} placeholder="221001" />
                    </div>
                  </div>
                  <div className="sm:col-span-2 flex justify-end pt-1">
                    <Button type="submit" disabled={savingKyc}>
                      <Save className="h-4 w-4" />
                      {savingKyc ? 'Saving...' : 'Save Personal & KYC'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        )}

        {/* 3. LEAD HISTORY */}
        {activeTab === 'lead_history' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {customer.enquiry && (
              <Card className="lg:col-span-4">
                <CardContent className="p-4">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--theme-primary)] dark:text-[var(--theme-accent)] border-b border-border pb-2 mb-3">
                    Add Note to History
                  </h3>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      setSavingNote(true);
                      try {
                        const ok = await postEnquiryLog({
                          actionType: 'note',
                          title: noteForm.title,
                          description: noteForm.description,
                        });
                        if (ok) {
                          toast({ title: 'Note Added' });
                          setNoteForm({ title: '', description: '' });
                        }
                      } finally {
                        setSavingNote(false);
                      }
                    }}
                    className="space-y-3 text-xs"
                  >
                    <Input
                      required
                      placeholder="Summary (e.g. Agreement Sent)"
                      value={noteForm.title}
                      onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })}
                    />
                    <textarea
                      rows={3}
                      placeholder="Detailed note..."
                      value={noteForm.description}
                      onChange={(e) => setNoteForm({ ...noteForm, description: e.target.value })}
                      className="w-full rounded-md border border-input bg-card px-3 py-2 text-xs text-black dark:text-white"
                    />
                    <Button type="submit" className="w-full" disabled={savingNote}>
                      <Send className="h-3.5 w-3.5" />
                      {savingNote ? 'Saving...' : 'Add Note'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}

            <Card className={customer.enquiry ? 'lg:col-span-8' : 'lg:col-span-12'}>
              <CardContent className="p-4 space-y-3">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-black dark:text-white border-b border-border pb-2">
                  Complete Lead-to-Customer Timeline ({allHistories.length})
                </h3>
                {allHistories.length === 0 ? (
                  <div className="py-12 text-center text-xs font-semibold text-black dark:text-slate-300 border border-dashed border-border rounded-lg">
                    No lead history recorded.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {allHistories.map((h) => (
                      <div key={h.id} className="rounded-lg border border-border bg-slate-50/70 dark:bg-slate-900/40 p-3 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-bold text-black dark:text-white">{h.title}</p>
                          <span className="text-[10px] font-semibold text-black dark:text-slate-300 tabular-nums">
                            {new Date(h.createdAt).toLocaleString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        {h.description && <p className="text-xs text-black dark:text-slate-200">{h.description}</p>}
                        <p className="text-[10px] font-semibold text-black dark:text-slate-400">By {h.actorName || 'Admin'}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* 5. SITE VISITS */}
        {activeTab === 'site_visits' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <Card className="lg:col-span-4">
              <CardContent className="p-4">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--theme-primary)] dark:text-[var(--theme-accent)] border-b border-border pb-2 mb-3">
                  Log / Schedule Site Visit
                </h3>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setSavingVisit(true);
                    try {
                      const ok = await postEnquiryLog({
                        actionType: 'site_visit',
                        title: visitForm.title,
                        description: visitForm.description,
                        nextFollowUp: visitForm.nextFollowUp,
                      });
                      if (ok) {
                        toast({ title: 'Site Visit Recorded' });
                        setVisitForm({ title: 'Site Visit Completed', description: '', nextFollowUp: '' });
                      }
                    } finally {
                      setSavingVisit(false);
                    }
                  }}
                  className="space-y-3 text-xs"
                >
                  <Input
                    required
                    value={visitForm.title}
                    onChange={(e) => setVisitForm({ ...visitForm, title: e.target.value })}
                    placeholder="Site Visit Title"
                  />
                  <textarea
                    rows={3}
                    placeholder="Visitor feedback, unit inspected, family remarks..."
                    value={visitForm.description}
                    onChange={(e) => setVisitForm({ ...visitForm, description: e.target.value })}
                    className="w-full rounded-md border border-input bg-card px-3 py-2 text-xs text-black dark:text-white"
                  />
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                      Visit / Follow-Up Date
                    </label>
                    <Input
                      type="datetime-local"
                      value={visitForm.nextFollowUp}
                      onChange={(e) => setVisitForm({ ...visitForm, nextFollowUp: e.target.value })}
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={savingVisit}>
                    <MapPin className="h-3.5 w-3.5" />
                    {savingVisit ? 'Saving...' : 'Save Site Visit'}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card className="lg:col-span-8">
              <CardContent className="p-4 space-y-3">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-black dark:text-white border-b border-border pb-2">
                  Site Visit History ({visitHistories.length})
                </h3>
                {visitHistories.length === 0 ? (
                  <div className="py-12 text-center text-xs font-semibold text-black dark:text-slate-300 border border-dashed border-border rounded-lg">
                    No site visits recorded yet.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {visitHistories.map((h) => (
                      <div key={h.id} className="rounded-lg border border-border bg-slate-50/70 dark:bg-slate-900/40 p-3 space-y-1">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-bold text-black dark:text-white">{h.title}</p>
                          <span className="text-[10px] font-semibold text-black dark:text-slate-300 tabular-nums">
                            {new Date(h.createdAt).toLocaleString('en-IN')}
                          </span>
                        </div>
                        {h.description && <p className="text-xs text-black dark:text-slate-200">{h.description}</p>}
                        <p className="text-[10px] font-semibold text-black dark:text-slate-400">Escorted by {h.actorName || 'Executive'}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* 6. QUOTATIONS */}
        {activeTab === 'quotations' && (
          <QuotationBuilder
            customer={customer}
            onSaveLog={
              customer.enquiry
                ? async ({ total, quotationNo, details }) => {
                    await postEnquiryLog({
                      actionType: 'note',
                      title: `Quotation ${quotationNo} Saved: ₹${total.toLocaleString('en-IN')}`,
                      description: details,
                    }).catch(() => null);
                  }
                : undefined
            }
          />
        )}

        {/* 7. BOOKING */}
        {activeTab === 'booking' && (
          <Card>
            <CardContent className="p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div>
                  <h3 className="text-base font-extrabold text-black dark:text-white">
                    Booking Confirmation & Allotment Summary
                  </h3>
                  <p className="text-xs text-black dark:text-slate-300">
                    Booking ID #{customer.id} · Booked on{' '}
                    {new Date(customer.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => window.print()}>
                  <Printer className="h-4 w-4" />
                  Print Booking Sheet
                </Button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="rounded-lg border border-border p-3.5 space-y-1.5">
                  <p className="text-[10px] font-extrabold uppercase text-[var(--theme-accent)]">Buyer Details</p>
                  <p className="font-bold text-black dark:text-white">{customer.name}</p>
                  <p className="text-black dark:text-slate-200">Mobile: {customer.mobile}</p>
                  <p className="text-black dark:text-slate-200">Email: {customer.email}</p>
                  <p className="text-black dark:text-slate-200">PAN: {customer.panno || 'Pending'}</p>
                </div>
                <div className="rounded-lg border border-border p-3.5 space-y-1.5">
                  <p className="text-[10px] font-extrabold uppercase text-[var(--theme-accent)]">Allotted Property</p>
                  <p className="font-bold text-black dark:text-white">{customer.plot?.property?.projectName || '\u2014'}</p>
                  <p className="text-black dark:text-slate-200">Unit: {customer.plot?.plotName || `#${customer.plotNumber}`}</p>
                  <p className="text-black dark:text-slate-200">Tower: {customer.plot?.tower?.towerName || '\u2014'}</p>
                  <p className="text-black dark:text-slate-200">Area: {customer.plot?.unitCategory?.superArea || '\u2014'} Sq.Ft</p>
                </div>
                <div className="rounded-lg border border-border p-3.5 space-y-1.5">
                  <p className="text-[10px] font-extrabold uppercase text-[var(--theme-accent)]">Financial Summary</p>
                  <p className="font-bold text-black dark:text-white tabular-nums">Deal Value: {'\u20B9'}{dealValue.toLocaleString('en-IN')}</p>
                  <p className="font-bold text-emerald-700 tabular-nums">Total Paid: {'\u20B9'}{totalPaid.toLocaleString('en-IN')}</p>
                  <p className="font-bold text-amber-700 tabular-nums">Balance Due: {'\u20B9'}{balanceDue.toLocaleString('en-IN')}</p>
                  <p className="text-black dark:text-slate-200">Source: {customer.agentname || 'Direct'}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* 8. UNIT */}
        {activeTab === 'unit' && (
          <Card>
            <CardContent className="p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h3 className="text-sm font-extrabold text-black dark:text-white flex items-center gap-2">
                  <Home className="h-4 w-4 text-[var(--theme-accent)]" />
                  Allotted Unit Specifications
                </h3>
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                  {customer.plot?.status || 'Booked'}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                {[
                  { label: 'Project Name', value: customer.plot?.property?.projectName || '\u2014' },
                  { label: 'Unit Name', value: customer.plot?.plotName || `Unit #${customer.plotNumber}` },
                  { label: 'Tower / Block', value: customer.plot?.tower?.towerName || '\u2014' },
                  { label: 'Floor', value: customer.plot?.floor?.floorNumber ? `Floor ${customer.plot.floor.floorNumber}` : '\u2014' },
                  { label: 'Unit Category', value: customer.plot?.unitCategory?.name || '\u2014' },
                  { label: 'Unit Type', value: customer.plot?.unitCategory?.type || '\u2014' },
                  { label: 'Super Area', value: customer.plot?.unitCategory?.superArea ? `${customer.plot.unitCategory.superArea} Sq.Ft` : '\u2014' },
                  { label: 'Carpet Area', value: customer.plot?.unitCategory?.carpetArea ? `${customer.plot.unitCategory.carpetArea} Sq.Ft` : '\u2014' },
                  { label: 'Rate / Sq.Ft', value: customer.plot?.costPer ? `\u20B9${customer.plot.costPer}` : '\u2014' },
                  { label: 'Base Unit Cost', value: `\u20B9${dealValue.toLocaleString('en-IN')}` },
                  {
                    label: 'Project City',
                    value:
                      (typeof customer.plot?.property?.city === 'object'
                        ? customer.plot?.property?.city?.city
                        : customer.plot?.property?.city) ||
                      customer.city ||
                      '\u2014',
                  },
                  { label: 'Project Address', value: customer.plot?.property?.address || '\u2014' },
                ].map((spec) => (
                  <div key={spec.label} className="rounded-lg border border-border bg-slate-50/70 dark:bg-slate-900/40 p-3">
                    <p className="text-[10px] font-bold uppercase text-black dark:text-slate-300">{spec.label}</p>
                    <p className="font-bold text-black dark:text-white mt-1">{spec.value}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 9. AGREEMENT */}
        {activeTab === 'agreement' && (
          <Card>
            <CardContent className="p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h3 className="text-sm font-extrabold text-black dark:text-white flex items-center gap-2">
                  <FileCheck2 className="h-4 w-4 text-[var(--theme-accent)]" />
                  Sale Agreement & Registration Tracker
                </h3>
                <span className="rounded-full border border-border bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-black">
                  Status: {agreementData.status}
                </span>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  localStorage.setItem(`bhumione-agreement-${customer.id}`, JSON.stringify(agreementData));
                  toast({ title: 'Agreement Details Saved' });
                }}
                className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs"
              >
                <div>
                  <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Agreement Status</label>
                  <select
                    value={agreementData.status}
                    onChange={(e) => setAgreementData({ ...agreementData, status: e.target.value })}
                    className="h-9 w-full rounded-md border border-input bg-card px-2.5 text-xs font-semibold text-black dark:text-white"
                  >
                    <option value="Draft">Draft</option>
                    <option value="Sent for Signature">Sent for Signature</option>
                    <option value="Executed">Executed</option>
                    <option value="Registered">Registered</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Agreement No.</label>
                  <Input
                    value={agreementData.agreementNo}
                    onChange={(e) => setAgreementData({ ...agreementData, agreementNo: e.target.value })}
                    placeholder={`BHUMI-AGR-${customer.id}`}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Agreement Date</label>
                  <Input
                    type="date"
                    value={agreementData.agreementDate}
                    onChange={(e) => setAgreementData({ ...agreementData, agreementDate: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Registration / Deed No.</label>
                  <Input
                    value={agreementData.registrationNo}
                    onChange={(e) => setAgreementData({ ...agreementData, registrationNo: e.target.value })}
                    placeholder="REG-2026-..."
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Stamp Duty Paid (₹)</label>
                  <Input
                    type="number"
                    value={agreementData.stampDutyPaid}
                    onChange={(e) => setAgreementData({ ...agreementData, stampDutyPaid: e.target.value })}
                    placeholder="350000"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Target Possession Date</label>
                  <Input
                    type="date"
                    value={agreementData.possessionDate}
                    onChange={(e) => setAgreementData({ ...agreementData, possessionDate: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Sub-Registrar Office / Legal Notes</label>
                  <Input
                    value={agreementData.notes}
                    onChange={(e) => setAgreementData({ ...agreementData, notes: e.target.value })}
                    placeholder="SRO Varanasi, witness details, special clauses..."
                  />
                </div>
                <div className="sm:col-span-3 flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => window.print()}>
                    <Printer className="h-3.5 w-3.5" />
                    Print Agreement Summary
                  </Button>
                  <Button type="submit">
                    <Save className="h-3.5 w-3.5" />
                    Save Agreement
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* 10. DEMAND */}
        {activeTab === 'demand' && (
          <Card>
            <CardContent className="p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                <div>
                  <h3 className="text-sm font-extrabold text-black dark:text-white flex items-center gap-2">
                    <BadgeIndianRupee className="h-4 w-4 text-[var(--theme-accent)]" />
                    Milestone Demand Letters & Billing Schedule
                  </h3>
                  <p className="text-[11px] text-black dark:text-slate-300">
                    {customer.paymentPlan
                      ? `Plan: ${customer.paymentPlan.name} (${customer.paymentPlan.code})`
                      : 'Standard Milestone Demand Schedule'}
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => window.print()}>
                  <Printer className="h-3.5 w-3.5" />
                  Print Demand Schedule
                </Button>
              </div>

              {!customer.paymentPlan || customer.paymentPlan.stages.length === 0 ? (
                <div className="py-12 text-center text-xs font-semibold text-black dark:text-slate-300 border border-dashed border-border rounded-lg">
                  No Payment Plan stages configured for {customer.plot?.property?.projectName || 'this project'}.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-border text-left text-[10px] font-bold uppercase text-black dark:text-slate-300">
                        <th className="py-2 pr-3">Milestone Stage</th>
                        <th className="py-2 pr-3">Share (%)</th>
                        <th className="py-2 pr-3">Due Timeline</th>
                        <th className="py-2 pr-3 text-right">Demand Amount</th>
                        <th className="py-2 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {(() => {
                        let cumulative = 0;
                        return customer.paymentPlan.stages.map((st) => {
                          const pct = Number(st.percent || 0);
                          const stageAmount = Math.round((dealValue * pct) / 100);
                          cumulative += stageAmount;
                          const isPaid = totalPaid >= cumulative && stageAmount > 0;
                          return (
                            <tr key={st.id}>
                              <td className="py-2.5 pr-3 font-bold text-black dark:text-white">{st.stageName}</td>
                              <td className="py-2.5 pr-3 font-semibold text-black dark:text-slate-200 tabular-nums">{pct}%</td>
                              <td className="py-2.5 pr-3 font-medium text-black dark:text-slate-300">Within {st.duration} days</td>
                              <td className="py-2.5 pr-3 text-right font-extrabold text-black dark:text-white tabular-nums">
                                {'\u20B9'}{stageAmount.toLocaleString('en-IN')}
                              </td>
                              <td className="py-2.5 text-right">
                                <div className="inline-flex items-center justify-end gap-1.5">
                                  <span
                                    className={cn(
                                      'rounded-full border px-2 py-0.5 text-[10px] font-bold',
                                      isPaid
                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                        : 'border-amber-200 bg-amber-50 text-amber-800'
                                    )}
                                  >
                                    {isPaid ? 'Cleared' : 'Demand Due'}
                                  </span>
                                  {!isPaid && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setPaymentForm((prev) => ({
                                            ...prev,
                                            amount: String(stageAmount),
                                            stageName: st.stageName,
                                          }));
                                          setActiveTab('payments');
                                        }}
                                        className="rounded bg-[var(--theme-primary)] px-2 py-0.5 text-[10px] font-bold text-white hover:opacity-90"
                                      >
                                        Pay Now
                                      </button>
                                      <a
                                        href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                                          `Dear ${customer.name}, your payment milestone "${st.stageName}" (${pct}%) of ₹${stageAmount.toLocaleString('en-IN')} for ${customer.plot?.property?.projectName || 'Property'} (${customer.plot?.plotName || 'Unit'}) is due within ${st.duration} days.`
                                        )}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="rounded bg-[#25D366] px-2 py-0.5 text-[10px] font-bold text-white hover:bg-[#1EBE5D]"
                                      >
                                        WhatsApp
                                      </a>
                                    </>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        });
                      })()}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* 11. PAYMENTS */}
        {activeTab === 'payments' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <Card className="lg:col-span-4">
              <CardContent className="p-4">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--theme-primary)] dark:text-[var(--theme-accent)] border-b border-border pb-2 mb-3 flex items-center gap-1.5">
                  <Plus className="h-3.5 w-3.5 text-[var(--theme-accent)]" />
                  Record New Payment
                </h3>
                <form onSubmit={handleAddPayment} className="space-y-3 text-xs">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[10px] font-bold uppercase text-black dark:text-white">Amount (₹) *</label>
                      <div className="flex items-center gap-1">
                        {dealValue > 0 && (
                          <button
                            type="button"
                            onClick={() => setPaymentForm({ ...paymentForm, amount: String(Math.round(dealValue * 0.1)) })}
                            className="rounded border border-border bg-slate-50 px-1.5 py-0.5 text-[9px] font-bold text-black hover:bg-slate-100"
                          >
                            10% Token
                          </button>
                        )}
                        {balanceDue > 0 && (
                          <button
                            type="button"
                            onClick={() => setPaymentForm({ ...paymentForm, amount: String(balanceDue) })}
                            className="rounded border border-border bg-slate-50 px-1.5 py-0.5 text-[9px] font-bold text-black hover:bg-slate-100"
                          >
                            Full Due
                          </button>
                        )}
                      </div>
                    </div>
                    <Input
                      type="number"
                      min="1"
                      step="0.01"
                      required
                      placeholder="e.g. 500000"
                      value={paymentForm.amount}
                      onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Payment Mode</label>
                      <select
                        value={paymentForm.paymentMode}
                        onChange={(e) => setPaymentForm({ ...paymentForm, paymentMode: e.target.value })}
                        className="h-9 w-full rounded-md border border-input bg-card px-2 text-xs font-semibold text-black dark:text-white"
                      >
                        <option value="UPI">UPI</option>
                        <option value="NEFT / RTGS">NEFT / RTGS</option>
                        <option value="Cheque">Cheque</option>
                        <option value="Cash">Cash</option>
                        <option value="Card">Card</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Payment Date</label>
                      <Input
                        type="date"
                        value={paymentForm.paymentDate}
                        onChange={(e) => setPaymentForm({ ...paymentForm, paymentDate: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Payment Stage</label>
                    <Input
                      value={paymentForm.stageName}
                      onChange={(e) => setPaymentForm({ ...paymentForm, stageName: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Reference / UTR No.</label>
                    <Input
                      value={paymentForm.referenceNo}
                      onChange={(e) => setPaymentForm({ ...paymentForm, referenceNo: e.target.value })}
                      placeholder="UTR123456789"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Remarks</label>
                    <Input
                      value={paymentForm.remarks}
                      onChange={(e) => setPaymentForm({ ...paymentForm, remarks: e.target.value })}
                      placeholder="Optional note..."
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={savingPayment}>
                    <IndianRupee className="h-4 w-4" />
                    {savingPayment ? 'Recording...' : 'Record Payment'}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card className="lg:col-span-8">
              <CardContent className="p-4">
                <div className="flex items-center justify-between border-b border-border pb-2 mb-3">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-black dark:text-white">
                    Payment History ({customer.payments.length})
                  </h3>
                  <span className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    Total Paid: {'\u20B9'}{totalPaid.toLocaleString('en-IN')}
                  </span>
                </div>

                {customer.payments.length === 0 ? (
                  <div className="py-10 text-center text-xs font-semibold text-black dark:text-slate-300 border border-dashed border-border rounded-lg">
                    No payments recorded yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-border text-left text-[10px] font-bold uppercase text-black dark:text-slate-300">
                          <th className="py-2 pr-3">Date</th>
                          <th className="py-2 pr-3">Stage</th>
                          <th className="py-2 pr-3">Mode</th>
                          <th className="py-2 pr-3">Reference</th>
                          <th className="py-2 pr-3 text-right">Amount</th>
                          <th className="py-2 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/60">
                        {customer.payments.map((p) => (
                          <tr key={p.id}>
                            <td className="py-2.5 pr-3 font-semibold text-black dark:text-white tabular-nums">
                              {new Date(p.paymentDate).toLocaleDateString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </td>
                            <td className="py-2.5 pr-3 font-bold text-black dark:text-white">{p.stageName || 'Installment'}</td>
                            <td className="py-2.5 pr-3 font-semibold text-black dark:text-slate-200">{p.paymentMode}</td>
                            <td className="py-2.5 pr-3 font-medium text-black dark:text-slate-300 tabular-nums">{p.referenceNo || '\u2014'}</td>
                            <td className="py-2.5 pr-3 text-right font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                              {'\u20B9'}{Number(p.amount).toLocaleString('en-IN')}
                            </td>
                            <td className="py-2.5 text-right">
                              <button
                                type="button"
                                onClick={() => handleDeletePayment(p.id)}
                                className="rounded p-1 text-red-600 hover:bg-red-50"
                                title="Delete payment"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
