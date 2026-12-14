"use client";

import "../lowongan/lowongan.css";
import "../pelamar/pelamar.css";
import "../laporan/laporan.css";
import "./eksekutif.css";
import Link from "next/link";
import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { ADMIN_BASE } from "@/lib/routes";
import { formatTime } from "../audit/api";
import { fetchOptions } from "../pelamar/api";
import type { JobOption } from "../pelamar/types";
import { ROOT_DRILL, fetchDrilldown, fetchKpi } from "./api";
import AtRiskTable from "./AtRiskTable";
import DrillPanel from "./DrillPanel";
import ExecFilterBar from "./ExecFilterBar";
import { defaultFilters } from "./filters";
import Funnel from "./Funnel";
import KpiCards from "./KpiCards";
import ProcessPanel from "./ProcessPanel";
import QuotaPanel from "./QuotaPanel";
import type { Dimension, Drill, DrillParams, DrillResponse, DrillRow, ExecFilters, KpiResponse } from "./types";

type Result<T> = { key: string; data?: T; error?: string };

export default function ExecutivePage() {
  const [filters, setFilters] = useState<ExecFilters>(defaultFilters);
  const [drill, setDrill] = useState<Drill>(ROOT_DRILL);
  const [reload, setReload] = useState(0);
  const [jobs, setJobs] = useState<JobOption[]>([]);
  const [kpiRes, setKpiRes] = useState<Result<KpiResponse> | null>(null);
  const [drillRes, setDrillRes] = useState<Result<DrillResponse> | null>(null);

  const kpiKey = JSON.stringify({ filters, reload });
  const drillKey = JSON.stringify({ filters, drill, reload });
  const kpiLoading = kpiRes?.key !== kpiKey;
  const drillLoading = drillRes?.key !== drillKey;
  const kpi = kpiLoading ? null : (kpiRes?.data ?? null);
  const dirty = JSON.stringify(filters) !== JSON.stringify(defaultFilters());

  useEffect(() => {
    fetchOptions().then(setJobs).catch(() => {});
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const key = JSON.stringify({ filters, reload });

    fetchKpi(filters, controller.signal)
      .then((data) => !controller.signal.aborted && setKpiRes({ key, data }))
      .catch((e: Error) => !controller.signal.aborted && setKpiRes({ key, error: e.message }));

    return () => controller.abort();
  }, [filters, reload]);

  useEffect(() => {
    const controller = new AbortController();
    const key = JSON.stringify({ filters, drill, reload });

    fetchDrilldown(filters, drill, controller.signal)
      .then((data) => !controller.signal.aborted && setDrillRes({ key, data }))
      .catch((e: Error) => !controller.signal.aborted && setDrillRes({ key, error: e.message }));

    return () => controller.abort();
  }, [filters, drill, reload]);

  function changeFilters(patch: Partial<ExecFilters>) {
    setFilters((f) => {
      const next = { ...f, ...patch };

      // Tanggal tidak boleh kosong: backend akan diam-diam memakai 90 hari
      if (!next.from || !next.to) return f;
      // Ganti jenis: lowongan yang dipilih mungkin tidak sesuai lagi
      if (patch.type !== undefined && patch.type !== f.type) next.job = "";

      return next;
    });
    setDrill(ROOT_DRILL);
  }

  function resetFilters() {
    setFilters(defaultFilters());
    setDrill(ROOT_DRILL);
  }

  const onDimension = (dimension: Dimension) => setDrill({ ...ROOT_DRILL, dimension });
  const onCrumb = (params: DrillParams) => setDrill({ dimension: drill.dimension, page: 1, ...(params as Partial<Drill>) });
  const onRow = (row: DrillRow) => row.drill && setDrill((d) => ({ ...d, ...(row.drill as Partial<Drill>), page: 1 }));
  const onPage = (page: number) => setDrill((d) => ({ ...d, page }));

  const kpiError = !kpiLoading ? kpiRes?.error : undefined;
  const noEtl = !!kpi && !kpi.data_as_of;

  return (
    <section className="shell-page rp ex">
      <div className="lw-head">
        <div>
          <h1>Dashboard Eksekutif</h1>
          <p>Ringkasan rekrutmen dari gudang data hasil ETL: KPI, funnel, kuota, dan drilldown.</p>
        </div>
        <div className="rp-actions">
          {kpi?.data_as_of && <span className="rp-meta">Data per {formatTime(kpi.data_as_of)}</span>}
          <button type="button" className="rp-btn ghost" onClick={() => setReload((n) => n + 1)} disabled={kpiLoading || drillLoading}>
            <RefreshCw size={15} aria-hidden="true" /> Muat ulang
          </button>
        </div>
      </div>

      {noEtl && (
        <div className="rp-note" role="status">
          ETL belum pernah berhasil, jadi angka di bawah masih kosong. Jalankan dari halaman{" "}
          <Link className="rp-link" href={`${ADMIN_BASE}/status-etl`}>Status ETL</Link>.
        </div>
      )}
      {kpiError && <div className="lw-error rp-alert" role="alert">{kpiError}</div>}

      <ExecFilterBar filters={filters} jobs={jobs} dirty={dirty} onChange={changeFilters} onReset={resetFilters} />

      <KpiCards kpi={kpi} loading={kpiLoading} />

      <div className="ex-grid">
        <Funnel steps={kpi?.funnel ?? null} loading={kpiLoading} />
        <QuotaPanel quota={kpi?.quota ?? null} loading={kpiLoading} />
      </div>

      <DrillPanel
        dimension={drill.dimension}
        data={drillLoading ? undefined : drillRes?.data}
        loading={drillLoading}
        error={drillLoading ? undefined : drillRes?.error}
        onDimension={onDimension}
        onCrumb={onCrumb}
        onRow={onRow}
        onPage={onPage}
      />

      <AtRiskTable jobs={kpi?.at_risk_jobs ?? null} loading={kpiLoading} />
      <ProcessPanel kpi={kpi} loading={kpiLoading} />
    </section>
  );
}