import { backendRequest } from "@/lib/backend";
import type { Drill, DrillResponse, ExecFilters, KpiResponse } from "./types";

export const ROOT_DRILL: Drill = { dimension: "waktu", page: 1 };
export const DRILL_PER_PAGE = 10;

function filterQuery(f: ExecFilters): URLSearchParams {
  const qs = new URLSearchParams({ from: f.from, to: f.to });

  if (f.type) qs.set("type", f.type);
  if (f.job) qs.set("job_id", f.job);

  return qs;
}

export const fetchKpi = (f: ExecFilters, signal?: AbortSignal) =>
  backendRequest<KpiResponse>(`/admin/executive/kpi?${filterQuery(f)}`, { signal });

export function fetchDrilldown(f: ExecFilters, d: Drill, signal?: AbortSignal) {
  const qs = filterQuery(f);
  qs.set("dimension", d.dimension);

  if (d.dimension === "waktu") {
    if (d.year_month) qs.set("year_month", d.year_month);
    if (d.year_week) qs.set("year_week", d.year_week);
  } else {
    // Pilihan saat drilldown menimpa filter global jenis/lowongan
    if (d.type) qs.set("type", d.type);
    if (d.job_id) qs.set("job_id", String(d.job_id));
    if (d.status) qs.set("status", d.status);
    qs.set("page", String(d.page));
    qs.set("per_page", String(DRILL_PER_PAGE));
  }

  return backendRequest<DrillResponse>(`/admin/executive/drilldown?${qs}`, { signal });
}