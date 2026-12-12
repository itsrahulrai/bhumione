export interface ThemePalette {
  id: string;
  name: string;
  description: string;
  background: string; // 60% Background (e.g. #FAF8F4 Linen)
  primary: string;    // 25% Text, headings & sidebar (e.g. #1E2A32 Charcoal Blue)
  accent: string;     // 10% Accent & buttons (e.g. #8C6B38 Bronze)
  border: string;     // 5% Cards & borders (e.g. #D8D2C4 Stone)
}

export const DEFAULT_THEME: ThemePalette = {
  id: 'luxury-estate',
  name: 'Option 1 – Luxury Estate (Recommended)',
  description: 'Premium · Luxury properties · Professional (#182C4E · #304F75 · #D6B77A · #F5F3EE)',
  background: '#F5F3EE',
  primary: '#182C4E',
  accent: '#D6B77A',
  border: '#E4E0D8',
};

export const THEME_PRESETS: ThemePalette[] = [
  DEFAULT_THEME,
  {
    id: 'modern-corporate',
    name: 'Option 2 – Modern Corporate',
    description: 'Modern · Clean · Trustworthy (#12304A · #2878A5 · #56B4A9 · #F1F5F8)',
    background: '#F1F5F8',
    primary: '#12304A',
    accent: '#2878A5',
    border: '#DCE5EC',
  },
  {
    id: 'earthy-real-estate',
    name: 'Option 3 – Earthy Real Estate',
    description: 'Natural · Elegant · Property focused (#34483B · #75866B · #C49A6C · #F1E9DC)',
    background: '#F1E9DC',
    primary: '#34483B',
    accent: '#C49A6C',
    border: '#E0D5C5',
  },
  {
    id: 'charcoal-gold',
    name: 'Option 4 – Charcoal & Gold',
    description: 'High-end · Premium · Luxury Agency (#242B35 · #46515D · #B38A45 · #E9E5DD)',
    background: '#E9E5DD',
    primary: '#242B35',
    accent: '#B38A45',
    border: '#D8D3C8',
  },
];

const STORAGE_KEY = 'bhumione-theme-palette';
const WEB_SETTINGS_KEY = 'bhumione-web-settings';
export const WEB_SETTINGS_EVENT = 'bhumione-web-settings-updated';

export interface PaymentGatewayConfig {
  id: string;
  name: string;
  enabled: boolean;
  isDefault: boolean;
  mode: 'test' | 'live';
  keyId: string;
  secretKey: string;
  extraLabel?: string;
}

export interface WebSettings {
  brandName: string;
  tagline: string;
  logoUrl: string;
  faviconUrl: string;
  loginTitle: string;
  supportEmail: string;
  supportPhone: string;
  whatsappNumber: string;
  officeAddress: string;
  websiteUrl: string;
  reraNumber: string;
  gstNumber: string;
  footerText: string;
  facebookUrl: string;
  instagramUrl: string;
  linkedinUrl: string;
  defaultLeadTemp: 'hot' | 'warm' | 'cold';
  autoConvertOnBooked: boolean;
  autoAssignRoundRobin: boolean;
  preventDuplicateLead: boolean;
  defaultFollowUpHours: number;
  currencySymbol: string;
  gstEnabled: boolean;
  gstCategory: 'residential_uc' | 'affordable_uc' | 'commercial_uc' | 'ready_oc' | 'open_plot';
  gstMode: 'intra' | 'inter';
  cgstPercent: number;
  sgstPercent: number;
  igstPercent: number;
  defaultGstPercent: number;
  sacCode: string;
  applySeparateAncillaryGst: boolean;
  ancillaryGstPercent: number;
  ancillarySacCode: string;
  exemptGovtLevies: boolean;
  showTds194iaNote: boolean;
  showGstBreakupOnPdf: boolean;
  receiptPrefix: string;
  invoicePrefix: string;
  allotmentHeader: string;
  receiptTerms: string;
  notifyNewLead: boolean;
  notifyFollowUp: boolean;
  notifyPaymentReceipt: boolean;
  enableWhatsAppQuickSend: boolean;
  dailyDigestTime: string;
  sessionTimeoutMins: number;
  maskSensitiveKyc: boolean;
  auditRetentionDays: number;
  metaTitle: string;
  metaDescription: string;
  googleAnalyticsId: string;
  metaPixelId: string;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  smtpEnabled: boolean;
  smtpHost: string;
  smtpPort: string;
  smtpEncryption: 'TLS' | 'SSL' | 'None';
  smtpUsername: string;
  smtpPassword: string;
  smtpFromName: string;
  smtpFromEmail: string;
  whatsappEnabled: boolean;
  whatsappProvider: string;
  whatsappApiKey: string;
  whatsappPhoneId: string;
  smsEnabled: boolean;
  smsProvider: string;
  smsApiKey: string;
  smsSenderId: string;
  paymentGateways: PaymentGatewayConfig[];
  mapsEnabled: boolean;
  googleMapsApiKey: string;
  webhookUrl: string;
  webhookSecret: string;
  palette: ThemePalette;
}

export const DEFAULT_WEB_SETTINGS: WebSettings = {
  brandName: 'BhumiOne',
  tagline: 'Build • Sell • Grow',
  logoUrl: '/bhumi-one.png',
  faviconUrl: '/favicon.ico',
  loginTitle: 'BhumiOne Enterprise Real Estate CRM',
  supportEmail: 'support@bhumione.com',
  supportPhone: '+91 98350 11200',
  whatsappNumber: '919835011200',
  officeAddress: 'BhumiOne Corporate Tower, Varanasi, Uttar Pradesh',
  websiteUrl: 'https://bhumione.com',
  reraNumber: 'UPRERAPRJ000001',
  gstNumber: '',
  footerText: '© 2026 BhumiOne Real Estate CRM. All rights reserved.',
  facebookUrl: '',
  instagramUrl: '',
  linkedinUrl: '',
  defaultLeadTemp: 'warm',
  autoConvertOnBooked: true,
  autoAssignRoundRobin: false,
  preventDuplicateLead: true,
  defaultFollowUpHours: 24,
  currencySymbol: '₹',
  gstEnabled: true,
  gstCategory: 'residential_uc',
  gstMode: 'intra',
  cgstPercent: 2.5,
  sgstPercent: 2.5,
  igstPercent: 5,
  defaultGstPercent: 5,
  sacCode: '995411',
  applySeparateAncillaryGst: true,
  ancillaryGstPercent: 18,
  ancillarySacCode: '997212',
  exemptGovtLevies: true,
  showTds194iaNote: true,
  showGstBreakupOnPdf: true,
  receiptPrefix: 'BHUMI-REC-',
  invoicePrefix: 'BHUMI-INV-',
  allotmentHeader: 'OFFICIAL UNIT ALLOTMENT & DEAL SUMMARY',
  receiptTerms: 'Subject to realization of cheque/NEFT. All disputes subject to local jurisdiction.',
  notifyNewLead: true,
  notifyFollowUp: true,
  notifyPaymentReceipt: true,
  enableWhatsAppQuickSend: true,
  dailyDigestTime: '09:30',
  sessionTimeoutMins: 60,
  maskSensitiveKyc: false,
  auditRetentionDays: 365,
  metaTitle: 'BhumiOne CRM — Real Estate Admin Portal',
  metaDescription: 'Enterprise real estate CRM for projects, leads, bookings, and customer management.',
  googleAnalyticsId: '',
  metaPixelId: '',
  maintenanceMode: false,
  maintenanceMessage: 'Scheduled system maintenance in progress. Please check back shortly.',
  smtpEnabled: false,
  smtpHost: 'smtp.gmail.com',
  smtpPort: '587',
  smtpEncryption: 'TLS',
  smtpUsername: '',
  smtpPassword: '',
  smtpFromName: 'BhumiOne CRM',
  smtpFromEmail: 'noreply@bhumione.com',
  whatsappEnabled: true,
  whatsappProvider: 'Meta Cloud API',
  whatsappApiKey: '',
  whatsappPhoneId: '',
  smsEnabled: false,
  smsProvider: 'MSG91',
  smsApiKey: '',
  smsSenderId: 'BHUMIO',
  paymentGateways: [
    {
      id: 'razorpay',
      name: 'Razorpay',
      enabled: true,
      isDefault: true,
      mode: 'live',
      keyId: '',
      secretKey: '',
      extraLabel: 'UPI, Cards, NetBanking & Wallets',
    },
    {
      id: 'cashfree',
      name: 'Cashfree Payments',
      enabled: false,
      isDefault: false,
      mode: 'test',
      keyId: '',
      secretKey: '',
      extraLabel: 'Instant Settlements & Auto-Collect',
    },
    {
      id: 'phonepe',
      name: 'PhonePe Business',
      enabled: false,
      isDefault: false,
      mode: 'test',
      keyId: '',
      secretKey: '',
      extraLabel: 'UPI Intent & QR',
    },
    {
      id: 'payu',
      name: 'PayU India',
      enabled: false,
      isDefault: false,
      mode: 'test',
      keyId: '',
      secretKey: '',
      extraLabel: 'Cards, EMI & NetBanking',
    },
    {
      id: 'direct_upi',
      name: 'Direct UPI / Bank Transfer',
      enabled: true,
      isDefault: false,
      mode: 'live',
      keyId: 'bhumione@okaxis',
      secretKey: '',
      extraLabel: 'Zero-fee manual UPI ID & NEFT/RTGS',
    },
  ],
  mapsEnabled: true,
  googleMapsApiKey: '',
  webhookUrl: 'https://api.bhumione.com/api/v1/enquiries/webhook',
  webhookSecret: 'whsec_bhumione_live_key',
  palette: DEFAULT_THEME,
};

export function loadWebSettings(): WebSettings {
  if (typeof window === 'undefined') return DEFAULT_WEB_SETTINGS;
  try {
    const raw = localStorage.getItem(WEB_SETTINGS_KEY);
    if (!raw) {
      const savedPalette = loadSavedTheme();
      return { ...DEFAULT_WEB_SETTINGS, palette: savedPalette };
    }
    const parsed = JSON.parse(raw) as Partial<WebSettings>;
    return {
      ...DEFAULT_WEB_SETTINGS,
      ...parsed,
      paymentGateways:
        Array.isArray(parsed.paymentGateways) && parsed.paymentGateways.length > 0
          ? parsed.paymentGateways
          : DEFAULT_WEB_SETTINGS.paymentGateways,
      palette: parsed.palette?.background ? parsed.palette : DEFAULT_THEME,
    };
  } catch {
    return DEFAULT_WEB_SETTINGS;
  }
}

export function saveWebSettings(settings: WebSettings): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(WEB_SETTINGS_KEY, JSON.stringify(settings));
  applyThemePalette(settings.palette, true);
  window.dispatchEvent(new CustomEvent(WEB_SETTINGS_EVENT, { detail: settings }));
}

export function hexToHslChannels(hex: string): string {
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6) return '0 0% 50%';
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

export function loadSavedTheme(): ThemePalette {
  if (typeof window === 'undefined') return DEFAULT_THEME;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_THEME;
    const parsed = JSON.parse(raw) as Partial<ThemePalette>;
    if (parsed.background && parsed.primary && parsed.accent && parsed.border) {
      return {
        id: parsed.id || 'custom',
        name: parsed.name || 'Custom Palette',
        description: parsed.description || 'Custom dashboard color combination',
        background: parsed.background,
        primary: parsed.primary,
        accent: parsed.accent,
        border: parsed.border,
      };
    }
  } catch {
    // fallback
  }
  return DEFAULT_THEME;
}

export function applyThemePalette(palette: ThemePalette, persist = false): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;

  root.style.setProperty('--theme-bg', palette.background);
  root.style.setProperty('--theme-primary', palette.primary);
  root.style.setProperty('--theme-accent', palette.accent);
  root.style.setProperty('--theme-border', palette.border);

  if (!root.classList.contains('dark')) {
    root.style.setProperty('--background', hexToHslChannels(palette.background));
    root.style.setProperty('--foreground', hexToHslChannels(palette.primary));
    root.style.setProperty('--card-foreground', hexToHslChannels(palette.primary));
    root.style.setProperty('--muted-foreground', '215 25% 27%');
    root.style.setProperty('--primary', hexToHslChannels(palette.accent));
    root.style.setProperty('--secondary', hexToHslChannels(palette.primary));
    root.style.setProperty('--border', hexToHslChannels(palette.border));
    root.style.setProperty('--input', hexToHslChannels(palette.border));
    root.style.setProperty('--ring', hexToHslChannels(palette.accent));
  }

  if (persist && typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(palette));
  }
}
