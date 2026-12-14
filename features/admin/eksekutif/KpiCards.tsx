"use client";

import { formatNumber } from "@/lib/format";
import { useCountUp } from "../lowongan/useCountUp";
import type { KpiResponse } from "./types";

type CardProps = { label: string; sub: string; tone?: string };

function Card({ label, sub, tone, children }: Readonly<CardProps & { children: React.ReactNode }>) {
  return (
    <div className="rp-stat" data-s={tone}>
      <div className="rp-stat-label">
        {tone && <i className="rp-dot" aria-hidden="true" />}
        {label}
      </div>
      <div className="rp-stat-num">{children}</div>
      <div className="rp-stat-sub">{sub}</div>
    </div>
  );
}

function CountCard({ value, ...rest }: Readonly<CardProps & { value: number }>) {
  const shown = useCountUp(value);

  return <Card {...rest}>{formatNumber(shown, 0)}</Card>;
}

const pctText = (v: number | null) => (v == null ? "–" : `${formatNumber(v, 1)}%`);

export default function KpiCards({ kpi, loading }: Readonly<{ kpi: KpiResponse | null; loading: boolean }>) {
  if (!kpi || loading) {
    return (
      <div className="rp-stats ex-kpis" aria-busy="true">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="rp-stat">
            <div className="lw-skel" style={{ width: "50%" }} />
            <div className="lw-skel" style={{ width: 64, height: 28, marginTop: 14 }} />
            <div className="lw-skel" style={{ width: "75%", marginTop: 12 }} />
          </div>
        ))}
      </div>
    );
  }

  const { summary, time } = kpi;

  return (
    <div className="rp-stats ex-kpis">
      <CountCard label="Total pelamar" value={summary.applicants} sub="Melamar pada periode ini" />
      <CountCard label="Dalam proses" value={summary.in_process} tone="screening" sub="Baru, screening, dan interview" />
      <CountCard label="Diterima" value={summary.accepted} tone="diterima" sub={`${pctText(summary.applicants ? (summary.accepted / summary.applicants) * 100 : null)} dari pelamar`} />
      <CountCard label="Ditolak" value={summary.rejected} tone="ditolak" sub={`${pctText(summary.applicants ? (summary.rejected / summary.applicants) * 100 : null)} dari pelamar`} />
      <Card label="Tingkat penerimaan" sub="Diterima ÷ total pelamar">{pctText(summary.acceptance_rate)}</Card>
      <Card label="Time-to-hire" sub={time.hired_sample ? `Rata-rata dari ${formatNumber(time.hired_sample, 0)} pelamar diterima` : "Belum ada pelamar diterima"}>
        {time.time_to_hire_days == null ? "–" : <>{formatNumber(time.time_to_hire_days, 1)} <small className="ex-unit">hari</small></>}
      </Card>
    </div>
  );
}