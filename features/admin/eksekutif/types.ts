import type { ApplicantStatus } from "../pelamar/types";

export type JobTypeFilter = "" | "kerja" | "magang";
export type QuotaStatus = "tersedia" | "hampir_penuh" | "penuh" | "ditutup";

/** Filter global dashboard. Selalu terisi from dan to (backend membatasi maksimal 2 tahun). */
export type ExecFilters = {
  from: string;
  to: string;
  type: JobTypeFilter;
  /** id lowongan sebagai string (nilai dropdown), kosong = semua */
  job: string;
};

// ---------- GET /admin/executive/kpi ----------

export type FunnelStep = {
  status: ApplicantStatus;
  label: string;
  count: number;
  pct_of_total: number | null;
  pct_of_prev: number | null;
};

export type AtRiskJob = {
  job_posting_id: number;
  title: string;
  type: "kerja" | "magang";
  quota: number;
  applicants_count: number;
  quota_pct: number;
  deadline: string;
  days_left: number;
  pace_per_day: number;
  projected_total: number;
  shortfall: number;
};

export type SourceRow = { source: string; label: string; applicants: number; accepted: number; acceptance_rate: number | null };

export type KpiResponse = {
  period: { from: string; to: string };
  filters: { type: string | null; job_id: number | null };
  data_as_of: string | null;
  summary: { applicants: number; in_process: number; accepted: number; rejected: number; acceptance_rate: number | null };
  quota: { quota: number; applicants: number; fill_pct: number | null; by_status: Record<QuotaStatus, number> };
  funnel: FunnelStep[];
  time: {
    avg_days_per_stage: Record<"baru" | "screening" | "interview", number | null>;
    time_to_hire_days: number | null;
    hired_sample: number;
  };
  sources: SourceRow[];
  interviews: { done: number; cancelled: number; completion_rate: number | null };
  at_risk_jobs: AtRiskJob[];
};

// ---------- GET /admin/executive/drilldown ----------

export type Dimension = "waktu" | "organisasi";
export type DrillLevel = "bulan" | "minggu" | "hari" | "jenis" | "lowongan" | "status" | "pelamar";

/** Posisi drilldown. Nama kunci sama dengan parameter query di backend. */
export type Drill = {
  dimension: Dimension;
  year_month?: string;
  year_week?: string;
  type?: string;
  job_id?: number;
  status?: string;
  page: number;
};

export type DrillParams = Record<string, string | number>;

export type DrillRow = {
  key: string | number;
  label: string;
  drill: DrillParams | null;
  // level waktu, jenis, lowongan
  applied?: number;
  screening?: number;
  interview?: number;
  accepted?: number;
  rejected?: number;
  accept_rate?: number | null;
  quota?: number;
  applicants_count?: number;
  quota_status?: QuotaStatus;
  // level status
  applicants?: number;
  pct_of_total?: number | null;
  // level pelamar (tanpa data pribadi)
  applicant_id?: number;
  job_posting_id?: number;
  job_title?: string;
  type?: string;
  source?: string;
  applied_date?: string;
  in_status_since?: string;
  days_in_status?: number;
};

export type DrillResponse = {
  dimension: Dimension;
  level: DrillLevel;
  level_label: string;
  next_level: DrillLevel | null;
  breadcrumb: { label: string; params: DrillParams }[];
  rows: DrillRow[];
  meta?: { page: number; per_page: number; total: number; last_page: number };
};