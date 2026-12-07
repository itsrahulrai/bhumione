export type DateRangeKey = "7D" | "30D" | "90D" | "1Y";

export const OVERVIEW_KPIS: Record<
  DateRangeKey,
  {
    inventoryValue: string;
    inventoryCount: string;
    inventoryChange: string;
    pipelineValue: string;
    pipelineDeals: string;
    pipelineChange: string;
    collections: string;
    collectionsChange: string;
    leadsCount: string;
    visitsCount: string;
    leadsChange: string;
  }
> = {
  "7D": {
    inventoryValue: "₹412.5 Cr",
    inventoryCount: "248 active units",
    inventoryChange: "+3.2%",
    pipelineValue: "₹18.4 Cr",
    pipelineDeals: "12 active deals",
    pipelineChange: "+9.4%",
    collections: "₹1.36 Cr",
    collectionsChange: "+11.2%",
    leadsCount: "54",
    visitsCount: "14 visits scheduled",
    leadsChange: "+18.1%",
  },
  "30D": {
    inventoryValue: "₹412.5 Cr",
    inventoryCount: "248 active units",
    inventoryChange: "+8.4%",
    pipelineValue: "₹64.8 Cr",
    pipelineDeals: "38 active deals",
    pipelineChange: "+12.8%",
    collections: "₹4.82 Cr",
    collectionsChange: "+14.2%",
    leadsCount: "184",
    visitsCount: "29 visits this week",
    leadsChange: "+16.4%",
  },
  "90D": {
    inventoryValue: "₹412.5 Cr",
    inventoryCount: "248 active units",
    inventoryChange: "+14.1%",
    pipelineValue: "₹148.2 Cr",
    pipelineDeals: "89 active deals",
    pipelineChange: "+19.6%",
    collections: "₹14.15 Cr",
    collectionsChange: "+17.8%",
    leadsCount: "512",
    visitsCount: "96 visits completed",
    leadsChange: "+22.5%",
  },
  "1Y": {
    inventoryValue: "₹412.5 Cr",
    inventoryCount: "248 active units",
    inventoryChange: "+28.0%",
    pipelineValue: "₹492.0 Cr",
    pipelineDeals: "312 deals closed/active",
    pipelineChange: "+31.2%",
    collections: "₹58.40 Cr",
    collectionsChange: "+26.4%",
    leadsCount: "2,140",
    visitsCount: "418 visits completed",
    leadsChange: "+34.0%",
  },
};

export const REVENUE_SERIES: Record<
  DateRangeKey,
  { period: string; bookingsCr: number; collectionsCr: number }[]
> = {
  "7D": [
    { period: "Mon", bookingsCr: 2.1, collectionsCr: 0.18 },
    { period: "Tue", bookingsCr: 3.4, collectionsCr: 0.24 },
    { period: "Wed", bookingsCr: 1.8, collectionsCr: 0.15 },
    { period: "Thu", bookingsCr: 4.2, collectionsCr: 0.31 },
    { period: "Fri", bookingsCr: 3.6, collectionsCr: 0.22 },
    { period: "Sat", bookingsCr: 5.1, collectionsCr: 0.41 },
    { period: "Sun", bookingsCr: 2.9, collectionsCr: 0.25 },
  ],
  "30D": [
    { period: "Wk 1", bookingsCr: 11.4, collectionsCr: 0.92 },
    { period: "Wk 2", bookingsCr: 14.8, collectionsCr: 1.18 },
    { period: "Wk 3", bookingsCr: 13.2, collectionsCr: 1.04 },
    { period: "Wk 4", bookingsCr: 18.6, collectionsCr: 1.48 },
    { period: "Wk 5", bookingsCr: 21.3, collectionsCr: 1.72 },
  ],
  "90D": [
    { period: "Sep", bookingsCr: 42.5, collectionsCr: 4.1 },
    { period: "Oct", bookingsCr: 49.8, collectionsCr: 4.65 },
    { period: "Nov", bookingsCr: 55.9, collectionsCr: 5.4 },
  ],
  "1Y": [
    { period: "Q1", bookingsCr: 98.4, collectionsCr: 10.2 },
    { period: "Q2", bookingsCr: 114.2, collectionsCr: 12.8 },
    { period: "Q3", bookingsCr: 132.6, collectionsCr: 15.9 },
    { period: "Q4", bookingsCr: 146.8, collectionsCr: 19.5 },
  ],
};

export const INVENTORY_MIX = [
  { label: "Residential Apartments", units: 118, pct: 48, value: "₹182 Cr", color: "bg-[#1e5a91]" },
  { label: "Luxury Villas & Plots", units: 54, pct: 22, value: "₹124 Cr", color: "bg-emerald-500" },
  { label: "Commercial & Retail", units: 46, pct: 18, value: "₹78 Cr", color: "bg-violet-500" },
  { label: "Agricultural / Land", units: 30, pct: 12, value: "₹28.5 Cr", color: "bg-amber-500" },
];

export const LEAD_FUNNEL = [
  { stage: "New Inquiries", count: 184, pct: 100, color: "bg-slate-700" },
  { stage: "Contacted & Qualified", count: 132, pct: 72, color: "bg-[#1e5a91]" },
  { stage: "Site Visit Done", count: 78, pct: 42, color: "bg-sky-500" },
  { stage: "Negotiation / Token", count: 38, pct: 21, color: "bg-violet-500" },
  { stage: "Closed Won", count: 22, pct: 12, color: "bg-emerald-500" },
];
