import {
  BarChart3,
  BriefcaseBusiness,
  CalendarClock,
  Database,
  Gauge,
  LayoutDashboard,
  ScrollText,
  SlidersHorizontal,
  UsersRound,
} from "lucide-react";
import type { ShellNavItem } from "@/features/shared/shell/nav";
import { ADMIN_BASE } from "@/lib/routes";

export const adminNav: ShellNavItem[] = [
  { label: "Dashboard", href: ADMIN_BASE, icon: LayoutDashboard, exact: true },
  { label: "Lowongan", href: `${ADMIN_BASE}/lowongan`, icon: BriefcaseBusiness },
  { label: "Pelamar", href: `${ADMIN_BASE}/pelamar`, icon: UsersRound },
  { label: "Jadwal Interview", href: `${ADMIN_BASE}/jadwal-interview`, icon: CalendarClock },
  { label: "Laporan", href: `${ADMIN_BASE}/laporan`, icon: BarChart3 },
  { label: "Eksekutif", href: `${ADMIN_BASE}/eksekutif`, icon: Gauge },
  { label: "What-If", href: `${ADMIN_BASE}/what-if`, icon: SlidersHorizontal },
  { label: "Status ETL", href: `${ADMIN_BASE}/status-etl`, icon: Database },
  { label: "Audit Log", href: `${ADMIN_BASE}/audit-log`, icon: ScrollText },
];