export type PropertyType = "Apartment" | "Villa" | "Commercial" | "Plot";
export type PropertyStatus = "Available" | "Reserved" | "Sold" | "Under Construction";

export interface Property {
  id: string;
  title: string;
  project: string;
  location: string;
  city: string;
  type: PropertyType;
  status: PropertyStatus;
  price: number;
  areaSqFt: number;
  bedrooms?: number;
  bathrooms?: number;
  facing?: string;
  reraId: string;
  assignedAgent: string;
  updatedAt: string;
}

export type LeadStage =
  | "New"
  | "Contacted"
  | "Site Visit"
  | "Negotiation"
  | "Closed Won"
  | "Lost";

export type LeadPriority = "Hot" | "Warm" | "Cold";

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  interestedIn: string;
  budgetLakhs: number;
  source: "Website" | "99acres" | "MagicBricks" | "Referral" | "Walk-in" | "Meta Ads";
  stage: LeadStage;
  priority: LeadPriority;
  assignedAgent: string;
  nextFollowUp: string;
  createdAt: string;
}

export type DealStatus = "Token Paid" | "Agreement Signed" | "Loan Processing" | "Registered" | "Cancelled";

export interface Deal {
  id: string;
  propertyTitle: string;
  propertyId: string;
  buyerName: string;
  buyerPhone: string;
  agentName: string;
  dealValue: number;
  tokenPaid: number;
  collectedAmount: number;
  status: DealStatus;
  closingDate: string;
}

export type VisitStatus = "Scheduled" | "Completed" | "Rescheduled" | "Cancelled";

export interface SiteVisit {
  id: string;
  clientName: string;
  clientPhone: string;
  propertyTitle: string;
  location: string;
  agentName: string;
  date: string;
  time: string;
  status: VisitStatus;
  notes?: string;
}

export type PaymentStatus = "Paid" | "Pending" | "Overdue";

export interface PaymentRecord {
  id: string;
  invoiceNo: string;
  clientName: string;
  propertyTitle: string;
  milestone: string;
  amount: number;
  dueDate: string;
  paidDate?: string;
  method: "UPI" | "NEFT/RTGS" | "Cheque" | "Bank Loan";
  status: PaymentStatus;
}

export interface Agent {
  id: string;
  name: string;
  initials: string;
  role: "Senior Sales Manager" | "Property Advisor" | "Leasing Specialist" | "Branch Head";
  branch: string;
  phone: string;
  email: string;
  activeListings: number;
  dealsClosed: number;
  revenueGenerated: number;
  conversionRate: number;
  status: "Active" | "On Leave";
}

export interface Organisation {
  id: string;
  name: string;
  initials: string;
  type: "Real Estate Agency" | "Builder & Developer" | "Property Consultant";
  city: string;
  plan: "Starter" | "Growth" | "Professional" | "Enterprise";
  users: number;
  properties: number;
  mrr: number;
  status: "Active" | "Trial" | "Past due";
  color: string;
}

export interface TaskItem {
  id: string;
  title: string;
  relatedTo: string;
  assignee: string;
  dueDate: string;
  priority: "High" | "Medium" | "Low";
  category: "Follow-up" | "Site Visit" | "Document" | "Payment";
  completed: boolean;
}

export interface ProjectUnit {
  id: string;
  unitNo: string;
  floor: number;
  config: string;
  areaSqFt: number;
  price: number;
  status: "Available" | "Hold" | "Booked" | "Sold";
}

export interface BuilderProject {
  id: string;
  name: string;
  builder: string;
  city: string;
  reraId: string;
  possession: string;
  totalUnits: number;
  soldUnits: number;
  units: ProjectUnit[];
}

export interface VirtualTour {
  id: string;
  title: string;
  propertyTitle: string;
  scenes: { name: string; hotspots: number; description: string }[];
  views: number;
  avgTime: string;
  leadsCaptured: number;
  status: "Published" | "Draft";
  shareUrl: string;
}

export interface LiveVisitSession {
  id: string;
  propertyTitle: string;
  clientName: string;
  agentName: string;
  scheduledAt: string;
  status: "Live Ready" | "Scheduled" | "Completed";
  recordingConsent: boolean;
}

export interface LeaseRecord {
  id: string;
  propertyTitle: string;
  tenantName: string;
  landlordName: string;
  monthlyRent: number;
  deposit: number;
  endDate: string;
  rentStatus: "Paid" | "Due Soon" | "Overdue";
}

export interface MaintenanceTicket {
  id: string;
  propertyTitle: string;
  issue: string;
  vendor: string;
  priority: "Urgent" | "Normal";
  status: "Open" | "In Progress" | "Resolved";
}

export interface ChannelPartner {
  id: string;
  name: string;
  firm: string;
  referralCode: string;
  kycStatus: "Verified" | "Pending";
  leadsRegistered: number;
  commissionSlab: string;
  payoutPending: number;
}

export interface CampaignItem {
  id: string;
  name: string;
  channel: "99acres" | "Meta Ads" | "Google Search" | "WhatsApp" | "MagicBricks";
  budget: number;
  leads: number;
  conversions: number;
  status: "Active" | "Paused";
}

export interface DocumentItem {
  id: string;
  title: string;
  category: "RERA Approval" | "Ownership Mandate" | "Sale Agreement" | "KYC";
  linkedTo: string;
  expiryDate: string;
  status: "Verified" | "Expiring Soon" | "Pending";
}

export interface AutomationRule {
  id: string;
  name: string;
  trigger: string;
  condition: string;
  action: string;
  runsCount: number;
  enabled: boolean;
}
