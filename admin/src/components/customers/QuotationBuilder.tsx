'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  FileSpreadsheet,
  MessageCircle,
  Plus,
  Printer,
  Save,
  Trash2,
  Download,
  Building2,
  Landmark,
  Sparkles,
  Eye,
  Edit3,
  Columns,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import Link from 'next/link';
import { loadWebSettings, WEB_SETTINGS_EVENT, type WebSettings } from '@/lib/theme';
import { apiFetch } from '@/lib/api';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import { cn } from '@/lib/utils';

export type ChargeTaxCategory = 'property' | 'ancillary' | 'exempt';

export interface QuotationChargeItem {
  id: string;
  label: string;
  amount: number;
  taxCategory?: ChargeTaxCategory;
}

function inferChargeTaxCategory(item: QuotationChargeItem): ChargeTaxCategory {
  if (item.taxCategory) return item.taxCategory;
  const lbl = (item.label || '').toLowerCase();
  if (lbl.includes('stamp duty') || lbl.includes('registration') || lbl.includes('govt')) {
    return 'exempt';
  }
  if (
    lbl.includes('legal') ||
    lbl.includes('documentation') ||
    lbl.includes('maintenance') ||
    lbl.includes('ifms') ||
    lbl.includes('electric') ||
    lbl.includes('water') ||
    lbl.includes('meter') ||
    lbl.includes('society')
  ) {
    return 'ancillary';
  }
  return 'property';
}

export interface DynamicQuotationState {
  quotationNo: string;
  issueDate: string;
  validityDays: number;
  preparedBy: string;
  coverNote: string;
  charges: QuotationChargeItem[];
  discount: number;
  gstPercent: number;
  includePaymentPlan: boolean;
  amenities: string;
  bankDetails: string;
  terms: string;
}

function numberToIndianWords(num: number): string {
  const n = Math.round(Math.abs(num));
  if (n === 0) return 'Zero Rupees Only';
  const ones = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
    'Seventeen', 'Eighteen', 'Nineteen',
  ];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const twoDigits = (x: number) =>
    x < 20 ? ones[x] : `${tens[Math.floor(x / 10)]}${x % 10 ? ` ${ones[x % 10]}` : ''}`;

  const threeDigits = (x: number) => {
    const h = Math.floor(x / 100);
    const r = x % 100;
    return `${h ? `${ones[h]} Hundred${r ? ' ' : ''}` : ''}${r ? twoDigits(r) : ''}`;
  };

  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const rest = n % 1000;

  const parts: string[] = [];
  if (crore) parts.push(`${twoDigits(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (rest) parts.push(threeDigits(rest));

  return `Rupees ${parts.join(' ')} Only`;
}

interface QuotationBuilderProps {
  customer: {
    id: number;
    name: string;
    mobile: string;
    email: string;
    address: string;
    city: string;
    state: string;
    plotNumber: number;
    plot: {
      plotName: string;
      costPer: string;
      property: {
        projectName: string;
        address: string;
        projectAmenities?: string | null;
        projectFeatures?: string | null;
        reraNumber?: string | null;
      } | null;
      tower: { towerName: string } | null;
      floor: { floorNumber: string } | null;
      unitCategory: {
        name: string;
        superArea: string;
        carpetArea: string;
        totalCost: string;
      } | null;
    } | null;
    paymentPlan: {
      name: string;
      code: string;
      stages: Array<{ id: number; stageName: string; percent: string | number; duration: number }>;
    } | null;
    enquiry: {
      budget: string;
      assignee: { firstName: string; lastName: string } | null;
    } | null;
    quotation?: {
      quotationNo: string;
      issueDate: string;
      validityDays: number;
      preparedBy: string;
      coverNote?: string | null;
      chargesJson?: QuotationChargeItem[];
      discount?: string | number;
      gstPercent?: string | number;
      includePaymentPlan?: boolean;
      amenities?: string | null;
      bankDetails?: string | null;
      terms?: string | null;
    } | null;
  };
  onSaveLog?: (summary: { total: number; quotationNo: string; details: string }) => Promise<void>;
}

export function QuotationBuilder({ customer, onSaveLog }: QuotationBuilderProps) {
  const { toast } = useToast();
  const [webSettings, setWebSettings] = useState<WebSettings | null>(null);
  const [viewMode, setViewMode] = useState<'editor' | 'preview' | 'split'>('editor');

  const baseUnitCost = Number(customer.plot?.unitCategory?.totalCost || customer.enquiry?.budget || 0);
  const execName = customer.enquiry?.assignee
    ? `${customer.enquiry.assignee.firstName} ${customer.enquiry.assignee.lastName}`.trim()
    : 'Sales Executive';

  const projectAmenitiesFormatted = customer.plot?.property?.projectAmenities
    ? customer.plot.property.projectAmenities
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => `• ${s}`)
        .join('\n')
    : '';

  const [quote, setQuote] = useState<DynamicQuotationState>({
    quotationNo: `QTN-${new Date().getFullYear()}-${String(customer.id).padStart(4, '0')}`,
    issueDate: new Date().toISOString().slice(0, 10),
    validityDays: 15,
    preparedBy: execName,
    coverNote: `Dear ${customer.name},\n\nThank you for choosing ${
      customer.plot?.property?.projectName || 'our project'
    }. Please find below the comprehensive Cost Sheet & Official Quotation for your selected residential unit, including floor specifications, payment schedule, and booking terms.`,
    charges: [
      { id: 'base', label: `Basic Unit Cost (${customer.plot?.unitCategory?.superArea || '—'} Sq.Ft @ ₹${customer.plot?.costPer || '—'}/Sq.Ft)`, amount: baseUnitCost },
      { id: 'plc', label: 'Preferred Location / Floor Rise Charges (PLC)', amount: 0 },
      { id: 'club', label: 'Clubhouse Membership & Modern Amenities', amount: 150000 },
      { id: 'parking', label: 'Allotted Covered Car Parking', amount: 200000 },
      { id: 'ifms', label: 'Interest-Free Maintenance Security (IFMS)', amount: 75000 },
    ],
    discount: 0,
    gstPercent: 5,
    includePaymentPlan: true,
    amenities:
      projectAmenitiesFormatted ||
      '• 24×7 Gated Security & CCTV Surveillance\n• Landscaped Central Park & Jogging Track\n• Clubhouse, Gym & Indoor Games\n• 100% Power Backup & Rainwater Harvesting\n• High-Speed Elevators & Fire Safety Compliance',
    bankDetails:
      'Account Name: BhumiOne Infratech Pvt. Ltd.\nBank: HDFC Bank | Branch: Varanasi Main\nA/C No: 50200012345678 | IFSC: HDFC0000123\nUPI ID: bhumione@okaxis',
    terms: '',
  });

  useEffect(() => {
    const ws = loadWebSettings();
    setWebSettings(ws);

    const onWsUpdate = (e: Event) => {
      const custom = e as CustomEvent<WebSettings>;
      if (custom.detail) {
        setWebSettings(custom.detail);
        setQuote((prev) => ({ ...prev, gstPercent: custom.detail.defaultGstPercent ?? 5 }));
      }
    };
    window.addEventListener(WEB_SETTINGS_EVENT, onWsUpdate);

    const dbQuote = customer.quotation;
    if (dbQuote) {
      setQuote((prev) => ({
        ...prev,
        quotationNo: dbQuote.quotationNo || prev.quotationNo,
        issueDate: dbQuote.issueDate || prev.issueDate,
        validityDays: dbQuote.validityDays ?? prev.validityDays,
        preparedBy: dbQuote.preparedBy || prev.preparedBy,
        coverNote: dbQuote.coverNote ?? prev.coverNote,
        charges:
          Array.isArray(dbQuote.chargesJson) && dbQuote.chargesJson.length > 0
            ? dbQuote.chargesJson
            : prev.charges,
        discount: Number(dbQuote.discount ?? prev.discount),
        gstPercent: ws.defaultGstPercent ?? 5,
        includePaymentPlan: dbQuote.includePaymentPlan ?? prev.includePaymentPlan,
        amenities: dbQuote.amenities ?? prev.amenities,
        bankDetails: dbQuote.bankDetails ?? prev.bankDetails,
        terms: dbQuote.terms ?? ws.receiptTerms ?? prev.terms,
      }));
      return () => window.removeEventListener(WEB_SETTINGS_EVENT, onWsUpdate);
    }
    const saved = localStorage.getItem(`bhumione-quotation-v2-${customer.id}`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Partial<DynamicQuotationState>;
        setQuote((prev) => ({
          ...prev,
          ...parsed,
          gstPercent: ws.defaultGstPercent ?? 5,
          charges: Array.isArray(parsed.charges) && parsed.charges.length > 0 ? parsed.charges : prev.charges,
          terms: parsed.terms ?? ws.receiptTerms,
        }));
        return () => window.removeEventListener(WEB_SETTINGS_EVENT, onWsUpdate);
      } catch {
        // ignore
      }
    }
    setQuote((prev) => ({
      ...prev,
      gstPercent: ws.defaultGstPercent ?? 5,
      terms:
        ws.receiptTerms ||
        '1. This quotation is valid for the mentioned validity period and subject to unit availability.\n2. Booking token is 10% of the Basic Unit Cost; allotment is confirmed upon realization of payment.\n3. Stamp duty, registration fees, and statutory government levies are payable at actuals.\n4. Cheques / DD / NEFT / RTGS should be drawn strictly in favour of the company account.',
    }));
    return () => window.removeEventListener(WEB_SETTINGS_EVENT, onWsUpdate);
  }, [customer.id]);

  const grossCharges = useMemo(
    () => quote.charges.reduce((sum, c) => sum + Number(c.amount || 0), 0),
    [quote.charges]
  );
  const gstEnabled = webSettings?.gstEnabled ?? true;
  const gstMode = webSettings?.gstMode ?? 'intra';
  const showGstBreakup = webSettings?.showGstBreakupOnPdf ?? true;
  const applySeparateAncillary = webSettings?.applySeparateAncillaryGst ?? true;
  const ancillaryGstPct = gstEnabled ? (webSettings?.ancillaryGstPercent ?? 18) : 0;
  const ancillarySac = webSettings?.ancillarySacCode?.trim() || '997212';
  const exemptGovtLevies = webSettings?.exemptGovtLevies ?? true;
  const showTds194ia = webSettings?.showTds194iaNote ?? true;

  const cgstPct = gstEnabled ? (webSettings?.cgstPercent ?? quote.gstPercent / 2) : 0;
  const sgstPct = gstEnabled ? (webSettings?.sgstPercent ?? quote.gstPercent / 2) : 0;
  const igstPct = gstEnabled ? (webSettings?.igstPercent ?? quote.gstPercent) : 0;
  const sacCode = webSettings?.sacCode?.trim() || '';

  const { propertySubtotal, ancillarySubtotal } = useMemo(() => {
    let prop = 0;
    let anc = 0;
    for (const c of quote.charges) {
      const amt = Number(c.amount || 0);
      const cat = inferChargeTaxCategory(c);
      if (cat === 'exempt' && exemptGovtLevies) continue;
      else if (cat === 'ancillary' && applySeparateAncillary) anc += amt;
      else prop += amt;
    }
    return { propertySubtotal: prop, ancillarySubtotal: anc };
  }, [quote.charges, exemptGovtLevies, applySeparateAncillary]);

  const taxableProperty = Math.max(0, propertySubtotal - Number(quote.discount || 0));
  const netBeforeTax = Math.max(0, grossCharges - Number(quote.discount || 0));

  const propertyGstAmount = gstEnabled ? Math.round((taxableProperty * Number(quote.gstPercent || 0)) / 100) : 0;
  const cgstAmount = gstEnabled && gstMode === 'intra' ? Math.round((taxableProperty * cgstPct) / 100) : 0;
  const sgstAmount = gstEnabled && gstMode === 'intra' ? Math.max(0, propertyGstAmount - cgstAmount) : 0;

  const ancillaryGstAmount =
    gstEnabled && applySeparateAncillary && ancillarySubtotal > 0
      ? Math.round((ancillarySubtotal * ancillaryGstPct) / 100)
      : 0;
  const ancCgstPct = ancillaryGstPct / 2;
  const ancSgstPct = ancillaryGstPct / 2;
  const ancCgstAmount =
    gstEnabled && gstMode === 'intra' && ancillaryGstAmount > 0
      ? Math.round((ancillarySubtotal * ancCgstPct) / 100)
      : 0;
  const ancSgstAmount =
    gstEnabled && gstMode === 'intra' && ancillaryGstAmount > 0
      ? Math.max(0, ancillaryGstAmount - ancCgstAmount)
      : 0;

  const gstAmount = propertyGstAmount + ancillaryGstAmount;
  const grandTotal = netBeforeTax + gstAmount;
  const tds194iaEligible = showTds194ia && taxableProperty >= 5000000;
  const tds194iaAmount = tds194iaEligible ? Math.round(taxableProperty * 0.01) : 0;
  const gstSummaryLabel = !gstEnabled
    ? '0% (GST Exempt)'
    : gstMode === 'intra'
      ? `${quote.gstPercent}% (CGST ${cgstPct}% + SGST ${sgstPct}%)`
      : `${quote.gstPercent}% (IGST ${igstPct}%)`;
  const amountInWords = useMemo(() => numberToIndianWords(grandTotal), [grandTotal]);

  const cleanMobile = (customer.mobile || '').replace(/\D/g, '');
  const waNumber = cleanMobile.length === 10 ? `91${cleanMobile}` : cleanMobile;

  function updateCharge(id: string, patch: Partial<QuotationChargeItem>) {
    setQuote((prev) => ({
      ...prev,
      charges: prev.charges.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  }

  function addPresetCharge(label: string, amount: number) {
    setQuote((prev) => ({
      ...prev,
      charges: [...prev.charges, { id: `preset-${Date.now()}-${Math.random()}`, label, amount }],
    }));
  }

  function removeCharge(id: string) {
    setQuote((prev) => ({
      ...prev,
      charges: prev.charges.filter((c) => c.id !== id),
    }));
  }

  async function persistQuotationToDb() {
    localStorage.setItem(`bhumione-quotation-v2-${customer.id}`, JSON.stringify(quote));
    await apiFetch(`/bookings/${customer.id}/quotation`, {
      method: 'PUT',
      body: JSON.stringify({
        quotationNo: quote.quotationNo,
        issueDate: quote.issueDate,
        validityDays: quote.validityDays,
        preparedBy: quote.preparedBy,
        coverNote: quote.coverNote,
        charges: quote.charges,
        discount: quote.discount,
        gstPercent: quote.gstPercent,
        includePaymentPlan: quote.includePaymentPlan,
        amenities: quote.amenities,
        bankDetails: quote.bankDetails,
        terms: quote.terms,
        grandTotal,
      }),
    });
  }

  async function handleSave() {
    try {
      await persistQuotationToDb();
      if (onSaveLog) {
        await onSaveLog({
          total: grandTotal,
          quotationNo: quote.quotationNo,
          details: `${quote.charges.length} items | Discount: ₹${Number(quote.discount || 0).toLocaleString('en-IN')} | GST: ${quote.gstPercent}%`,
        });
      }
      toast({ title: 'Quotation Saved to Database', description: `${quote.quotationNo} synced across all devices.` });
    } catch (err) {
      toast({ title: 'Save Error', description: (err as Error).message, type: 'error' });
    }
  }

  function handleGeneratePdf() {
    persistQuotationToDb().catch(() => null);
    const brandName = webSettings?.brandName || 'BhumiOne';
    const tagline = webSettings?.tagline || 'Build • Sell • Grow';
    const primary = webSettings?.palette.primary || '#1E2A32';
    const accent = webSettings?.palette.accent || '#8C6B38';
    const logoUrl = webSettings?.logoUrl || '/bhumi-one.png';
    const absLogo =
      logoUrl.startsWith('data:') || logoUrl.startsWith('http')
        ? logoUrl
        : `${window.location.origin}${logoUrl}`;

    const rowsHtml = quote.charges
      .map(
        (c, i) => `
        <tr>
          <td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;color:#4b5563;">${i + 1}</td>
          <td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;font-weight:600;color:#111827;">${c.label}</td>
          <td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;text-align:right;font-weight:700;color:#111827;">₹${Number(c.amount || 0).toLocaleString('en-IN')}</td>
        </tr>`
      )
      .join('');

    const planHtml =
      quote.includePaymentPlan && customer.paymentPlan && customer.paymentPlan.stages.length > 0
        ? `
        <div style="margin-top:16px;">
          <h3 style="margin:0 0 6px;font-size:11px;text-transform:uppercase;letter-spacing:.07em;color:${primary};border-left:3px solid ${accent};padding-left:8px;">Payment Schedule (${customer.paymentPlan.name})</h3>
          <table style="width:100%;border-collapse:collapse;font-size:11px;">
            <thead>
              <tr style="background:#f8fafc;border-bottom:2px solid ${primary};text-align:left;">
                <th style="padding:6px 10px;">Milestone Stage</th>
                <th style="padding:6px 10px;">Share</th>
                <th style="padding:6px 10px;">Due Timeline</th>
                <th style="padding:6px 10px;text-align:right;">Installment (₹)</th>
              </tr>
            </thead>
            <tbody>
              ${customer.paymentPlan.stages
                .map((st) => {
                  const pct = Number(st.percent || 0);
                  const amt = Math.round((grandTotal * pct) / 100);
                  return `<tr>
                    <td style="padding:6px 10px;border-bottom:1px solid #e5e7eb;font-weight:600;">${st.stageName}</td>
                    <td style="padding:6px 10px;border-bottom:1px solid #e5e7eb;">${pct}%</td>
                    <td style="padding:6px 10px;border-bottom:1px solid #e5e7eb;">Within ${st.duration} days</td>
                    <td style="padding:6px 10px;border-bottom:1px solid #e5e7eb;text-align:right;font-weight:700;">₹${amt.toLocaleString('en-IN')}</td>
                  </tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>`
        : '';

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${quote.quotationNo} - ${customer.name}</title>
  <style>
    @page { size: A4; margin: 12mm; }
    body { font-family: 'Segoe UI', Inter, Arial, sans-serif; color: #111827; margin: 0; padding: 0; font-size: 11.5px; line-height: 1.45; }
    .header { display:flex; justify-content:space-between; align-items:flex-start; border-bottom:3px solid ${accent}; padding-bottom:10px; margin-bottom:12px; }
    .brand { display:flex; align-items:center; gap:12px; }
    .brand img { height:46px; max-width:165px; object-fit:contain; }
    .grid2 { display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:12px; }
    .box { border:1px solid #d1d5db; border-radius:6px; padding:9px 11px; background:#fafafa; }
    .box h4 { margin:0 0 5px; font-size:9.5px; text-transform:uppercase; letter-spacing:.08em; color:${accent}; }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand">
      <img src="${absLogo}" alt="${brandName}" />
      <div>
        <div style="font-size:17px;font-weight:800;color:${primary};">${brandName}</div>
        <div style="font-size:10px;color:#4b5563;">${tagline}</div>
        <div style="font-size:9.5px;color:#374151;">${webSettings?.officeAddress || ''}</div>
        <div style="font-size:9.5px;color:#374151;">${webSettings?.reraNumber ? `RERA: ${webSettings.reraNumber}` : ''}${webSettings?.gstNumber ? ` | GSTIN: ${webSettings.gstNumber}` : ''} | ${webSettings?.supportPhone || ''}</div>
      </div>
    </div>
    <div style="text-align:right;font-size:11px;">
      <div style="display:inline-block;background:${primary};color:#fff;padding:3px 10px;border-radius:4px;font-size:11px;font-weight:800;letter-spacing:.05em;margin-bottom:4px;">OFFICIAL QUOTATION</div>
      <div><strong>Quotation No:</strong> ${quote.quotationNo}</div>
      <div><strong>Issue Date:</strong> ${quote.issueDate}</div>
      <div><strong>Valid For:</strong> ${quote.validityDays} Days</div>
    </div>
  </div>

  <p style="margin:0 0 12px;white-space:pre-line;color:#1f2937;">${quote.coverNote}</p>

  <div class="grid2">
    <div class="box">
      <h4>Prepared For (Customer)</h4>
      <div style="font-size:13px;font-weight:800;color:${primary};">${customer.name}</div>
      <div>Mobile: <strong>${customer.mobile}</strong></div>
      <div>Email: ${customer.email || '—'}</div>
      <div>Address: ${[customer.address, customer.city, customer.state].filter(Boolean).join(', ') || '—'}</div>
    </div>
    <div class="box">
      <h4>Property & Unit Specification</h4>
      <div style="font-size:13px;font-weight:800;color:${primary};">${customer.plot?.property?.projectName || '—'}</div>
      <div>Unit: <strong>${customer.plot?.plotName || `#${customer.plotNumber}`}</strong> (${customer.plot?.unitCategory?.name || '—'})</div>
      <div>Tower / Floor: ${customer.plot?.tower?.towerName || '—'}${customer.plot?.floor?.floorNumber ? ` · Floor ${customer.plot.floor.floorNumber}` : ''}</div>
      <div>Super / Carpet Area: <strong>${customer.plot?.unitCategory?.superArea || '—'} / ${customer.plot?.unitCategory?.carpetArea || '—'} Sq.Ft</strong></div>
    </div>
  </div>

  <h3 style="margin:12px 0 6px;font-size:11px;text-transform:uppercase;letter-spacing:.07em;color:${primary};border-left:3px solid ${accent};padding-left:8px;">Cost Sheet Breakdown</h3>
  <table style="width:100%;border-collapse:collapse;font-size:11.5px;">
    <thead>
      <tr style="background:${primary};color:#ffffff;text-align:left;">
        <th style="padding:7px 10px;width:36px;">#</th>
        <th style="padding:7px 10px;">Particulars</th>
        <th style="padding:7px 10px;text-align:right;">Amount (₹)</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
      ${quote.discount > 0 ? `<tr><td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;">-</td><td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;color:#059669;font-weight:600;">Special Discount</td><td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;text-align:right;color:#059669;font-weight:700;">-₹${Number(quote.discount).toLocaleString('en-IN')}</td></tr>` : ''}
      ${!gstEnabled
        ? `<tr><td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;"></td><td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;font-weight:600;">GST (0% · Exempt)</td><td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;text-align:right;font-weight:700;">₹0</td></tr>`
        : showGstBreakup && gstMode === 'intra'
          ? `<tr><td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;"></td><td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;font-weight:600;">Property CGST (${cgstPct}%)${sacCode ? ` <span style="font-size:10px;color:#64748b;font-weight:500;">· SAC ${sacCode}</span>` : ''}</td><td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;text-align:right;font-weight:700;">₹${cgstAmount.toLocaleString('en-IN')}</td></tr>
             <tr><td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;"></td><td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;font-weight:600;">Property SGST (${sgstPct}%)${sacCode ? ` <span style="font-size:10px;color:#64748b;font-weight:500;">· SAC ${sacCode}</span>` : ''}</td><td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;text-align:right;font-weight:700;">₹${sgstAmount.toLocaleString('en-IN')}</td></tr>`
          : showGstBreakup && gstMode === 'inter'
            ? `<tr><td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;"></td><td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;font-weight:600;">Property IGST (${igstPct}%)${sacCode ? ` <span style="font-size:10px;color:#64748b;font-weight:500;">· SAC ${sacCode}</span>` : ''}</td><td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;text-align:right;font-weight:700;">₹${propertyGstAmount.toLocaleString('en-IN')}</td></tr>`
            : `<tr><td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;"></td><td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;font-weight:600;">Property GST (${quote.gstPercent}%)${sacCode ? ` <span style="font-size:10px;color:#64748b;font-weight:500;">· SAC ${sacCode}</span>` : ''}</td><td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;text-align:right;font-weight:700;">₹${propertyGstAmount.toLocaleString('en-IN')}</td></tr>`
      }
      ${ancillaryGstAmount > 0
        ? showGstBreakup && gstMode === 'intra'
          ? `<tr><td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;"></td><td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;font-weight:600;">Ancillary Services CGST (${ancCgstPct}%) <span style="font-size:10px;color:#64748b;font-weight:500;">· SAC ${ancillarySac}</span></td><td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;text-align:right;font-weight:700;">₹${ancCgstAmount.toLocaleString('en-IN')}</td></tr>
             <tr><td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;"></td><td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;font-weight:600;">Ancillary Services SGST (${ancSgstPct}%) <span style="font-size:10px;color:#64748b;font-weight:500;">· SAC ${ancillarySac}</span></td><td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;text-align:right;font-weight:700;">₹${ancSgstAmount.toLocaleString('en-IN')}</td></tr>`
          : `<tr><td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;"></td><td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;font-weight:600;">Ancillary Services GST (${ancillaryGstPct}%) <span style="font-size:10px;color:#64748b;font-weight:500;">· SAC ${ancillarySac}</span></td><td style="padding:7px 10px;border-bottom:1px solid #e5e7eb;text-align:right;font-weight:700;">₹${ancillaryGstAmount.toLocaleString('en-IN')}</td></tr>`
        : ''
      }
      <tr style="background:#f8fafc;border-top:2px solid ${primary};border-bottom:2px solid ${primary};">
        <td colspan="2" style="padding:9px 10px;font-size:12.5px;font-weight:800;color:${primary};">GRAND TOTAL QUOTED PRICE</td>
        <td style="padding:9px 10px;text-align:right;font-size:15px;font-weight:800;color:${accent};">₹${grandTotal.toLocaleString('en-IN')}</td>
      </tr>
    </tbody>
  </table>
  <div style="background:#f8fafc;padding:6px 10px;border-bottom:1px solid #e5e7eb;font-size:10.5px;font-weight:700;color:${primary};">
    In Words: ${amountInWords}
  </div>
  ${tds194iaEligible ? `<div style="background:#fffbeb;border:1px solid #fde68a;border-radius:6px;padding:6px 10px;margin-top:8px;font-size:10px;color:#92400e;"><strong>TDS Advisory (Section 194-IA):</strong> Since property consideration exceeds ₹50,00,000, buyer is required to deduct <strong>1% TDS (₹${tds194iaAmount.toLocaleString('en-IN')})</strong> on property value (excluding GST) and deposit via Form 26QB.</div>` : ''}

  ${planHtml}

  <div class="grid2" style="margin-top:14px;">
    <div class="box">
      <h4>Key Project Amenities Included</h4>
      <div style="white-space:pre-line;font-size:10.5px;color:#1f2937;">${quote.amenities}</div>
    </div>
    <div class="box">
      <h4>Company Bank / RTGS / UPI Details</h4>
      <div style="white-space:pre-line;font-size:10.5px;color:#1f2937;">${quote.bankDetails}</div>
    </div>
  </div>

  <div style="margin-top:10px;border-top:1px solid #e5e7eb;padding-top:8px;font-size:10px;color:#374151;white-space:pre-line;">
    <strong style="display:block;margin-bottom:3px;color:${primary};">Terms & Conditions:</strong>
    ${quote.terms}
  </div>

  <div style="margin-top:26px;display:flex;justify-content:space-between;font-size:10.5px;">
    <div>
      <div style="border-top:1px solid #9ca3af;width:180px;margin-top:28px;padding-top:4px;font-weight:700;">Customer Acceptance Signature</div>
    </div>
    <div style="text-align:right;">
      <div style="font-weight:700;color:${primary};">Prepared By: ${quote.preparedBy}</div>
      <div style="border-top:1px solid #9ca3af;width:190px;margin-left:auto;margin-top:18px;padding-top:4px;font-weight:700;">Authorized Signatory (${brandName})</div>
    </div>
  </div>
  <script>window.onload = () => { setTimeout(() => window.print(), 250); };</script>
</body>
</html>`;

    const win = window.open('', '_blank', 'width=940,height=1100');
    if (!win) {
      toast({ title: 'Popup Blocked', description: 'Please allow popups to generate PDF.', type: 'error' });
      return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
  }

  return (
    <div className="space-y-4">
      {/* Spacious Top Quotation Toolbar */}
      <div className="rounded-xl border border-border bg-white dark:bg-slate-900 px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-slate-100/90 dark:bg-slate-800 p-1">
          {(
            [
              { key: 'editor', label: 'Edit Content & Prices', icon: Edit3 },
              { key: 'preview', label: 'Full A4 PDF Preview', icon: Eye },
              { key: 'split', label: 'Split View', icon: Columns },
            ] as const
          ).map((m) => {
            const Icon = m.icon;
            const active = viewMode === m.key;
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => setViewMode(m.key)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition-all',
                  active
                    ? 'bg-[var(--theme-primary)] text-white shadow-xs'
                    : 'text-black hover:bg-white dark:text-white dark:hover:bg-slate-700'
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {m.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="hidden sm:flex items-center gap-2 mr-2 rounded-lg border border-border bg-slate-50 dark:bg-slate-800 px-3 py-1.5">
            <span className="text-[10px] font-bold uppercase text-black/70 dark:text-slate-300">
              Grand Total:
            </span>
            <span className="text-sm font-extrabold text-[var(--theme-accent)] tabular-nums">
              {'\u20B9'}{grandTotal.toLocaleString('en-IN')}
            </span>
          </div>
          <Button type="button" size="sm" onClick={handleSave}>
            <Save className="h-3.5 w-3.5" />
            Save Quote
          </Button>
          <Button type="button" size="sm" variant="navy" onClick={handleGeneratePdf}>
            <Download className="h-3.5 w-3.5" />
            Download PDF
          </Button>
          <a
            href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
              `Hello ${customer.name}, Quotation ${quote.quotationNo} for ${
                customer.plot?.property?.projectName || 'Property'
              } (${customer.plot?.plotName || 'Unit'}):\n${quote.charges
                .map((c) => `${c.label}: ₹${Number(c.amount).toLocaleString('en-IN')}`)
                .join('\n')}\nDiscount: -₹${Number(quote.discount).toLocaleString('en-IN')}\nGST (${
                quote.gstPercent
              }%): ₹${gstAmount.toLocaleString('en-IN')}\nTotal Quoted Price: ₹${grandTotal.toLocaleString('en-IN')} (${amountInWords})`
            )}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md bg-[#25D366] hover:bg-[#1EBE5D] px-3 py-1.5 text-xs font-bold text-white transition-colors"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp
          </a>
        </div>
      </div>

      <div className={cn('grid grid-cols-1 gap-5 items-start', viewMode === 'split' && 'lg:grid-cols-12')}>
        {/* Modular Clean Editor Cards (Full-Width One by One) */}
        {(viewMode === 'editor' || viewMode === 'split') && (
          <div className={cn('space-y-5', viewMode === 'split' && 'lg:col-span-6')}>
            {/* Card 1: Quotation Details & Rich Text Cover Letter */}
            <Card>
              <CardContent className="p-5 space-y-4 text-xs">
                <div className="flex items-center justify-between border-b border-border pb-2.5">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--theme-primary)] dark:text-[var(--theme-accent)] flex items-center gap-1.5">
                    <FileSpreadsheet className="h-4 w-4 text-[var(--theme-accent)]" />
                    1. Quotation Details & Cover Letter
                  </h3>
                  <span className="rounded bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-black">
                    {quote.quotationNo}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                      Quotation No.
                    </label>
                    <Input
                      value={quote.quotationNo}
                      onChange={(e) => setQuote({ ...quote, quotationNo: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                      Issue Date
                    </label>
                    <Input
                      type="date"
                      value={quote.issueDate}
                      onChange={(e) => setQuote({ ...quote, issueDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                      Valid (Days)
                    </label>
                    <Input
                      type="number"
                      min="1"
                      value={quote.validityDays}
                      onChange={(e) => setQuote({ ...quote, validityDays: Number(e.target.value) || 15 })}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                      Prepared By
                    </label>
                    <Input
                      value={quote.preparedBy}
                      onChange={(e) => setQuote({ ...quote, preparedBy: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1.5">
                    Cover Letter / Intro Message (Rich Text)
                  </label>
                  <RichTextEditor
                    value={quote.coverNote}
                    onChange={(html) => setQuote({ ...quote, coverNote: html })}
                    minHeight="110px"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Card 2: Cost Sheet & Pricing */}
            <Card>
              <CardContent className="p-5 space-y-4 text-xs">
                <div className="flex items-center justify-between border-b border-border pb-2.5">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--theme-primary)] dark:text-[var(--theme-accent)]">
                    2. Cost Sheet & Pricing
                  </h3>
                  <button
                    type="button"
                    onClick={() => addPresetCharge('Additional Charge', 0)}
                    className="inline-flex items-center gap-1 rounded-md bg-[var(--theme-primary)] px-2.5 py-1 text-[10px] font-bold text-white hover:opacity-90"
                  >
                    <Plus className="h-3 w-3" />
                    Add Custom Row
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: 'Stamp Duty (7%)', amt: Math.round(baseUnitCost * 0.07) },
                    { label: 'Registration (1%)', amt: Math.round(baseUnitCost * 0.01) },
                    { label: 'Legal & Documentation', amt: 25000 },
                    { label: 'Electric & Water Meter', amt: 35000 },
                  ].map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => addPresetCharge(p.label, p.amt)}
                      className="rounded-full border border-border bg-slate-50 px-2.5 py-0.5 text-[10px] font-semibold text-black hover:bg-slate-100"
                    >
                      + {p.label}
                    </button>
                  ))}
                </div>

                <div className="rounded-lg border border-border overflow-hidden">
                  <div className="grid grid-cols-12 gap-2 bg-slate-50 dark:bg-slate-800/70 px-3 py-1.5 border-b border-border text-[10px] font-bold uppercase tracking-wider text-black dark:text-slate-300">
                    <span className="col-span-7">Particulars</span>
                    <span className="col-span-4 text-right">Amount (₹)</span>
                    <span className="col-span-1" />
                  </div>
                  <div className="divide-y divide-border/60 p-2 space-y-1.5">
                    {quote.charges.map((ch) => {
                      const cat = inferChargeTaxCategory(ch);
                      const nextCat: ChargeTaxCategory =
                        cat === 'property' ? 'ancillary' : cat === 'ancillary' ? 'exempt' : 'property';
                      const catLabel =
                        cat === 'exempt' && exemptGovtLevies
                          ? 'Govt 0%'
                          : cat === 'ancillary' && applySeparateAncillary
                            ? `Service ${ancillaryGstPct}%`
                            : `Property ${gstEnabled ? quote.gstPercent : 0}%`;
                      const catColor =
                        cat === 'exempt' && exemptGovtLevies
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : cat === 'ancillary' && applySeparateAncillary
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-slate-100 text-slate-700 border-slate-200';
                      return (
                        <div key={ch.id} className="grid grid-cols-12 gap-2 items-center pt-1 first:pt-0">
                          <div className="col-span-7 flex items-center gap-1.5">
                            <Input
                              className="h-8.5 text-xs"
                              value={ch.label}
                              onChange={(e) => updateCharge(ch.id, { label: e.target.value })}
                            />
                            <button
                              type="button"
                              onClick={() => updateCharge(ch.id, { taxCategory: nextCat })}
                              title="Click to switch GST rule (Property / Ancillary Service 18% / Govt Exempt 0%)"
                              className={`shrink-0 rounded-md border px-1.5 py-1 text-[9px] font-bold uppercase tracking-tight ${catColor}`}
                            >
                              {catLabel}
                            </button>
                          </div>
                          <Input
                            type="number"
                            className="col-span-4 h-8.5 text-xs font-bold text-right tabular-nums"
                            value={ch.amount}
                            onChange={(e) => updateCharge(ch.id, { amount: Number(e.target.value) || 0 })}
                          />
                          <button
                            type="button"
                            onClick={() => removeCharge(ch.id)}
                            className="col-span-1 flex justify-center rounded p-1 text-red-600 hover:bg-red-50"
                            title="Remove row"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-1">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                      Discount (₹)
                    </label>
                    <Input
                      type="number"
                      value={quote.discount}
                      onChange={(e) => setQuote({ ...quote, discount: Number(e.target.value) || 0 })}
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[10px] font-bold uppercase text-black dark:text-white">
                        Global GST (%)
                      </label>
                      <Link
                        href="/dashboard/web-settings?section=tax"
                        className="text-[10px] font-bold text-[var(--theme-accent)] hover:underline"
                      >
                        Manage →
                      </Link>
                    </div>
                    <Input
                      readOnly
                      value={gstSummaryLabel}
                      className="bg-slate-50 dark:bg-slate-800 font-bold cursor-not-allowed text-xs"
                      title="Managed globally in Web Settings → GST & Tax Rules"
                    />
                  </div>
                  <div className="rounded-lg bg-[var(--theme-primary)] text-white px-3 py-1.5 flex flex-col justify-center">
                    <span className="text-[9px] font-bold uppercase text-white/75">Grand Total</span>
                    <span className="text-sm font-extrabold tabular-nums">
                      {'\u20B9'}{grandTotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Card 3: Amenities & Bank Details */}
            <Card>
              <CardContent className="p-5 space-y-4 text-xs">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--theme-primary)] dark:text-[var(--theme-accent)] border-b border-border pb-2.5">
                  3. Amenities & Bank / UPI Details
                </h3>
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white">
                      Amenities &amp; Highlights (Rich Text)
                    </label>
                    {projectAmenitiesFormatted && (
                      <button
                        type="button"
                        onClick={() => {
                          setQuote((prev) => ({ ...prev, amenities: projectAmenitiesFormatted }));
                          toast({
                            title: 'Amenities Synced',
                            description: 'Loaded selected amenities from project details.',
                          });
                        }}
                        className="text-[10.5px] font-bold text-[#142746] dark:text-sky-400 hover:underline cursor-pointer"
                      >
                        Sync from Project &rarr;
                      </button>
                    )}
                  </div>
                  <RichTextEditor
                    value={quote.amenities}
                    onChange={(html) => setQuote({ ...quote, amenities: html })}
                    minHeight="95px"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                    Company Bank / RTGS / UPI Details
                  </label>
                  <textarea
                    rows={3}
                    value={quote.bankDetails}
                    onChange={(e) => setQuote({ ...quote, bankDetails: e.target.value })}
                    className="w-full rounded-md border border-input bg-card px-2.5 py-2 text-xs text-black dark:text-white"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Card 4: Terms & Conditions + Schedule Toggle */}
            <Card>
              <CardContent className="p-5 space-y-4 text-xs">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--theme-primary)] dark:text-[var(--theme-accent)] border-b border-border pb-2.5">
                  4. Legal Terms & Payment Schedule
                </h3>
                <div className="flex items-center justify-between rounded-lg border border-border bg-slate-50/70 dark:bg-slate-800/40 px-4 py-3">
                  <div>
                    <p className="font-bold text-black dark:text-white">
                      Include Project Payment Schedule in PDF
                    </p>
                    <p className="text-[11px] text-black/70 dark:text-slate-300">
                      Automatically attach milestone payment stages to the quotation preview & PDF
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={quote.includePaymentPlan}
                    onClick={() =>
                      setQuote({ ...quote, includePaymentPlan: !quote.includePaymentPlan })
                    }
                    className={cn(
                      'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200',
                      quote.includePaymentPlan
                        ? 'bg-[var(--theme-accent)]'
                        : 'bg-slate-300 dark:bg-slate-700'
                    )}
                  >
                    <span
                      className={cn(
                        'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200',
                        quote.includePaymentPlan ? 'translate-x-5' : 'translate-x-0'
                      )}
                    />
                  </button>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1.5">
                    Terms & Conditions (Rich Text)
                  </label>
                  <RichTextEditor
                    value={quote.terms}
                    onChange={(html) => setQuote({ ...quote, terms: html })}
                    minHeight="135px"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

      {/* Full Live A4 Document Preview */}
      {(viewMode === 'preview' || viewMode === 'split') && (
      <Card className={cn(viewMode === 'split' ? 'lg:col-span-6' : 'max-w-3xl mx-auto w-full shadow-md')}>
        <CardContent className="p-7 space-y-5 text-xs bg-white dark:bg-slate-900 rounded-xl">
          {/* Letterhead */}
          <div className="flex items-start justify-between border-b-2 border-[var(--theme-accent)] pb-3">
            <div className="flex items-center gap-3">
              <img
                src={webSettings?.logoUrl || '/bhumi-one.png'}
                alt={webSettings?.brandName || 'BhumiOne'}
                className="h-11 max-w-[130px] object-contain"
              />
              <div>
                <p className="text-sm font-extrabold text-[var(--theme-primary)] dark:text-white">
                  {webSettings?.brandName || 'BhumiOne'}
                </p>
                <p className="text-[10px] text-black dark:text-slate-300">
                  {webSettings?.tagline || 'Build • Sell • Grow'}
                </p>
                {webSettings?.reraNumber && (
                  <p className="text-[9px] font-semibold text-black/80 dark:text-slate-400">
                    RERA: {webSettings.reraNumber}
                  </p>
                )}
              </div>
            </div>
            <div className="text-right">
              <span className="inline-block rounded bg-[var(--theme-primary)] px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                OFFICIAL QUOTATION
              </span>
              <p className="text-[10px] font-bold text-black dark:text-slate-300 mt-1">
                {quote.quotationNo} · {quote.issueDate}
              </p>
              <p className="text-[10px] font-semibold text-[var(--theme-accent)]">
                Valid for {quote.validityDays} Days
              </p>
            </div>
          </div>

          <div
            className="text-[11px] text-black dark:text-slate-200 whitespace-pre-line leading-relaxed [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5"
            dangerouslySetInnerHTML={{ __html: quote.coverNote }}
          />

          {/* Buyer & Unit Box */}
          <div className="grid grid-cols-2 gap-2.5 text-[11px]">
            <div className="rounded-lg border border-border bg-slate-50/70 dark:bg-slate-800/40 p-2.5">
              <p className="text-[9px] font-extrabold uppercase text-[var(--theme-accent)] mb-1">
                Prepared For
              </p>
              <p className="font-bold text-black dark:text-white">{customer.name}</p>
              <p className="text-black dark:text-slate-300 tabular-nums">{customer.mobile}</p>
              <p className="text-black dark:text-slate-300 truncate">{customer.email}</p>
            </div>
            <div className="rounded-lg border border-border bg-slate-50/70 dark:bg-slate-800/40 p-2.5">
              <p className="text-[9px] font-extrabold uppercase text-[var(--theme-accent)] mb-1 flex items-center gap-1">
                <Building2 className="h-3 w-3" /> Unit Details
              </p>
              <p className="font-bold text-black dark:text-white">
                {customer.plot?.property?.projectName || '—'}
              </p>
              <p className="text-black dark:text-slate-300">
                {customer.plot?.plotName || `#${customer.plotNumber}`} · {customer.plot?.unitCategory?.name || '—'}
              </p>
              <p className="text-black dark:text-slate-300">
                Area: {customer.plot?.unitCategory?.superArea || '—'} / {customer.plot?.unitCategory?.carpetArea || '—'} Sq.Ft
              </p>
            </div>
          </div>

          {/* Structured Cost Table */}
          <div className="overflow-hidden rounded-lg border border-border">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[var(--theme-primary)] text-white text-[10px] font-bold uppercase tracking-wider">
                  <th className="py-2 px-3 text-left w-10">#</th>
                  <th className="py-2 px-3 text-left">Particulars</th>
                  <th className="py-2 px-3 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {quote.charges.map((c, idx) => (
                  <tr key={c.id} className="even:bg-slate-50/70 dark:even:bg-slate-800/30">
                    <td className="py-2 px-3 font-semibold text-black/70 dark:text-slate-400 tabular-nums">{idx + 1}</td>
                    <td className="py-2 px-3 font-semibold text-black dark:text-white">{c.label}</td>
                    <td className="py-2 px-3 text-right font-bold text-black dark:text-white tabular-nums">
                      {'\u20B9'}{Number(c.amount || 0).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
                {quote.discount > 0 && (
                  <tr className="bg-emerald-50/60 text-emerald-700">
                    <td className="py-2 px-3 font-semibold">-</td>
                    <td className="py-2 px-3 font-semibold">Special Discount</td>
                    <td className="py-2 px-3 text-right font-bold tabular-nums">
                      -{'\u20B9'}{Number(quote.discount).toLocaleString('en-IN')}
                    </td>
                  </tr>
                )}
                {!gstEnabled ? (
                  <tr>
                    <td className="py-2 px-3" />
                    <td className="py-2 px-3 font-semibold text-black dark:text-white">GST (0% · Exempt)</td>
                    <td className="py-2 px-3 text-right font-bold text-black dark:text-white tabular-nums">
                      {'\u20B9'}0
                    </td>
                  </tr>
                ) : showGstBreakup && gstMode === 'intra' ? (
                  <>
                    <tr>
                      <td className="py-2 px-3" />
                      <td className="py-2 px-3 font-semibold text-black dark:text-white">
                        Property CGST ({cgstPct}%){sacCode && <span className="ml-1.5 text-[10px] font-medium text-slate-500">· SAC {sacCode}</span>}
                      </td>
                      <td className="py-2 px-3 text-right font-bold text-black dark:text-white tabular-nums">
                        {'\u20B9'}{cgstAmount.toLocaleString('en-IN')}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3" />
                      <td className="py-2 px-3 font-semibold text-black dark:text-white">
                        Property SGST ({sgstPct}%){sacCode && <span className="ml-1.5 text-[10px] font-medium text-slate-500">· SAC {sacCode}</span>}
                      </td>
                      <td className="py-2 px-3 text-right font-bold text-black dark:text-white tabular-nums">
                        {'\u20B9'}{sgstAmount.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  </>
                ) : showGstBreakup && gstMode === 'inter' ? (
                  <tr>
                    <td className="py-2 px-3" />
                    <td className="py-2 px-3 font-semibold text-black dark:text-white">
                      Property IGST ({igstPct}%){sacCode && <span className="ml-1.5 text-[10px] font-medium text-slate-500">· SAC {sacCode}</span>}
                    </td>
                    <td className="py-2 px-3 text-right font-bold text-black dark:text-white tabular-nums">
                      {'\u20B9'}{propertyGstAmount.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ) : (
                  <tr>
                    <td className="py-2 px-3" />
                    <td className="py-2 px-3 font-semibold text-black dark:text-white">
                      Property GST ({quote.gstPercent}%){sacCode && <span className="ml-1.5 text-[10px] font-medium text-slate-500">· SAC {sacCode}</span>}
                    </td>
                    <td className="py-2 px-3 text-right font-bold text-black dark:text-white tabular-nums">
                      {'\u20B9'}{propertyGstAmount.toLocaleString('en-IN')}
                    </td>
                  </tr>
                )}
                {ancillaryGstAmount > 0 && (
                  showGstBreakup && gstMode === 'intra' ? (
                    <>
                      <tr>
                        <td className="py-2 px-3" />
                        <td className="py-2 px-3 font-semibold text-black dark:text-white">
                          Ancillary Services CGST ({ancCgstPct}%)
                          <span className="ml-1.5 text-[10px] font-medium text-slate-500">· SAC {ancillarySac}</span>
                        </td>
                        <td className="py-2 px-3 text-right font-bold text-black dark:text-white tabular-nums">
                          {'\u20B9'}{ancCgstAmount.toLocaleString('en-IN')}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3" />
                        <td className="py-2 px-3 font-semibold text-black dark:text-white">
                          Ancillary Services SGST ({ancSgstPct}%)
                          <span className="ml-1.5 text-[10px] font-medium text-slate-500">· SAC {ancillarySac}</span>
                        </td>
                        <td className="py-2 px-3 text-right font-bold text-black dark:text-white tabular-nums">
                          {'\u20B9'}{ancSgstAmount.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    </>
                  ) : (
                    <tr>
                      <td className="py-2 px-3" />
                      <td className="py-2 px-3 font-semibold text-black dark:text-white">
                        Ancillary Services GST ({ancillaryGstPct}%)
                        <span className="ml-1.5 text-[10px] font-medium text-slate-500">· SAC {ancillarySac}</span>
                      </td>
                      <td className="py-2 px-3 text-right font-bold text-black dark:text-white tabular-nums">
                        {'\u20B9'}{ancillaryGstAmount.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
            <div className="bg-[var(--theme-primary)] text-white px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider">GRAND TOTAL QUOTED PRICE</p>
                <p className="text-[10px] text-white/80 font-medium">{amountInWords}</p>
              </div>
              <span className="text-lg font-extrabold text-white tabular-nums">
                {'\u20B9'}{grandTotal.toLocaleString('en-IN')}
              </span>
            </div>
            {tds194iaEligible && (
              <div className="border-t border-amber-200 bg-amber-50/90 px-3.5 py-2 text-[10px] text-amber-900 font-medium">
                <strong>TDS Advisory (Section 194-IA):</strong> Property consideration exceeds ₹50,00,000 — buyer deducts{' '}
                <strong>1% TDS ({'\u20B9'}{tds194iaAmount.toLocaleString('en-IN')})</strong> via Form 26QB.
              </div>
            )}
          </div>

          {/* Payment Schedule Preview */}
          {quote.includePaymentPlan && customer.paymentPlan && customer.paymentPlan.stages.length > 0 && (
            <div className="overflow-hidden rounded-lg border border-border">
              <div className="bg-slate-100 dark:bg-slate-800 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-black dark:text-white border-b border-border">
                Payment Schedule — {customer.paymentPlan.name}
              </div>
              <table className="w-full text-[11px]">
                <tbody className="divide-y divide-border/60">
                  {customer.paymentPlan.stages.map((st) => {
                    const pct = Number(st.percent || 0);
                    const amt = Math.round((grandTotal * pct) / 100);
                    return (
                      <tr key={st.id}>
                        <td className="py-1.5 px-3 font-semibold text-black dark:text-white">{st.stageName}</td>
                        <td className="py-1.5 px-3 text-black/75 dark:text-slate-300 tabular-nums">{pct}%</td>
                        <td className="py-1.5 px-3 text-right font-bold text-black dark:text-white tabular-nums">
                          {'\u20B9'}{amt.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Amenities & Bank Snapshot */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[10px]">
            <div className="rounded-lg border border-border p-2.5">
              <p className="font-extrabold uppercase text-[var(--theme-primary)] dark:text-white mb-1 flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-[var(--theme-accent)]" /> Amenities Included
              </p>
              <div
                className="whitespace-pre-line text-black dark:text-slate-300 [&_ul]:list-disc [&_ul]:pl-4 [&_ol]:list-decimal [&_ol]:pl-4"
                dangerouslySetInnerHTML={{ __html: quote.amenities }}
              />
            </div>
            <div className="rounded-lg border border-border p-2.5">
              <p className="font-extrabold uppercase text-[var(--theme-primary)] dark:text-white mb-1 flex items-center gap-1">
                <Landmark className="h-3 w-3 text-[var(--theme-accent)]" /> Bank / UPI Details
              </p>
              <p className="whitespace-pre-line text-black dark:text-slate-300">{quote.bankDetails}</p>
            </div>
          </div>

          <div className="pt-2 border-t border-border text-[10px] text-black dark:text-slate-300 whitespace-pre-line">
            <strong className="block text-black dark:text-white mb-1">Terms & Conditions:</strong>
            <div
              className="[&_ul]:list-disc [&_ul]:pl-4 [&_ol]:list-decimal [&_ol]:pl-4"
              dangerouslySetInnerHTML={{ __html: quote.terms }}
            />
          </div>

          <div className="pt-5 flex items-end justify-between text-[10px] border-t border-dashed border-border">
            <div className="border-t border-slate-400 w-36 pt-1 font-bold text-black dark:text-white">
              Customer Acceptance
            </div>
            <div className="text-right">
              <p className="font-bold text-black dark:text-white mb-4">Prepared By: {quote.preparedBy}</p>
              <div className="border-t border-slate-400 w-40 ml-auto pt-1 font-bold text-black dark:text-white">
                Authorized Signatory
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <Button type="button" variant="outline" size="sm" onClick={handleGeneratePdf}>
              <Printer className="h-3.5 w-3.5" />
              Preview & Save Full A4 PDF
            </Button>
          </div>
        </CardContent>
      </Card>
      )}
      </div>
    </div>
  );
}
