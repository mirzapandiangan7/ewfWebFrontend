import { backendRequest } from "@/lib/backend";

export type EtlStatus = "running" | "success" | "failed";
export type EtlTrigger = "cli" | "jadwal" | "manual";

export type EtlRun = {
  id: number;
  status: EtlStatus;
  triggered_by: EtlTrigger;
  user_name: string | null;
  started_at: string;
  finished_at: string | null;
  duration_seconds: number | null;
  rows_extracted: number;
  rows_loaded: number;
  rows_rejected: number;
  message: string | null;
};

export type EtlStats = {
  total: number;
  success: number;
  failed: number;
  last_success_at: string | null;
  is_running: boolean;
};

export type EtlResponse = {
  data: EtlRun[];
  current_page: number;
  last_page: number;
  total: number;
  from: number | null;
  to: number | null;
  stats: EtlStats;
};

export type EtlParams = { status: string; trigger: string; page: number; per_page: number };

const query = (params: Record<string, string | number>) =>
  new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== "").map(([k, v]) => [k, String(v)]),
  ).toString();

export const fetchEtlRuns = (params: EtlParams) =>
  backendRequest<EtlResponse>(`/admin/etl-runs?${query(params)}`);

/** Menjalankan ETL sekarang dan menunggu hasilnya. */
export const runEtl = () => backendRequest<EtlRun>("/admin/etl-runs", { method: "POST" });

export function formatDuration(seconds: number | null): string {
  if (seconds === null) return "–";
  if (seconds < 1) return "< 1 dtk";
  if (seconds < 60) return `${seconds} dtk`;
  return `${Math.floor(seconds / 60)} mnt ${seconds % 60} dtk`;
}