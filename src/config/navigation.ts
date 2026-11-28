import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  BarChart3,
  Building2,
  Building,
  Users,
  Handshake,
  CalendarClock,
  IndianRupee,
  UserCheck,
  BriefcaseBusiness,
  Settings2,
  CheckSquare,
  View,
  Video,
  MessageSquare,
  Megaphone,
  KeyRound,
  Network,
  FileCheck2,
  Workflow,
  ShieldAlert,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const SIDEBAR_NAV: NavGroup[] = [
  {
    label: "WORKSPACE",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "My Tasks", href: "/tasks", icon: CheckSquare, badge: "6" },
      { label: "Analytics", href: "/analytics", icon: BarChart3 },
    ],
  },
  {
    label: "CRM & SALES",
    items: [
      { label: "Leads & CRM", href: "/leads", icon: Users, badge: "42" },
      { label: "Deals & Bookings", href: "/deals", icon: Handshake },
      { label: "Communication Hub", href: "/communications", icon: MessageSquare },
      { label: "Marketing", href: "/marketing", icon: Megaphone },
    ],
  },
  {
    label: "INVENTORY & VIRTUAL",
    items: [
      { label: "Properties", href: "/properties", icon: Building2, badge: "248" },
      { label: "Projects & Units", href: "/projects", icon: Building },
      { label: "360° Virtual Tours", href: "/tours", icon: View },
      { label: "Live Virtual Visits", href: "/live-visits", icon: Video },
      { label: "Site Visits", href: "/visits", icon: CalendarClock, badge: "9" },
    ],
  },
  {
    label: "OPERATIONS & FINANCE",
    items: [
      { label: "Payments & Ledger", href: "/payments", icon: IndianRupee },
      { label: "Rentals & Leases", href: "/rentals", icon: KeyRound },
      { label: "Channel Partners", href: "/partners", icon: Network },
      { label: "Documents & KYC", href: "/documents", icon: FileCheck2 },
    ],
  },
  {
    label: "PLATFORM & ADMIN",
    items: [
      { label: "Automation & AI", href: "/automation", icon: Workflow },
      { label: "Agents & Team", href: "/agents", icon: UserCheck },
      { label: "Organisations", href: "/organisations", icon: BriefcaseBusiness, badge: "128" },
      { label: "RBAC & Platform", href: "/admin", icon: ShieldAlert },
      { label: "Settings", href: "/settings", icon: Settings2 },
    ],
  },
];

export const WORKSPACES = [
  { id: "all", name: "BHUMI ONE HQ", role: "Platform Super Admin" },
  { id: "ncr", name: "Delhi NCR Residential", role: "Tenant Owner" },
  { id: "noida", name: "Noida Expressway", role: "Branch Manager" },
  { id: "ggm", name: "Gurugram Luxury", role: "Branch Manager" },
];
