"use client";

import Link from "next/link";
import { formatDate, formatNumber } from "@/lib/format";
import { ADMIN_BASE } from "@/lib/routes";
import type { AtRiskJob } from "./types";

export default function AtRiskTable({ jobs, loading }: Readonly<{ jobs: AtRiskJob[] | null; loading: boolean }>) {
  return (
    <div className="rp-panel">
      <div className="rp-panel-head">
        <div>
          <h2>Lowongan berisiko</h2>
          <p>Dengan laju pelamar 14 hari terakhir, kuota diperkirakan tidak tercapai sebelum deadline</p>
        </div>
        {jobs && !loading && <span className="rp-figure">{jobs.length} lowongan</span>}
      </div>

      <div className="lw-scroll" aria-busy={loading}>
        <table className="lw-table rp-table ex-table">
          <thead>
            <tr>
              <th>Lowongan</th>
              <th>Terisi</th>
              <th className="ex-r">Sisa hari</th>
              <th className="ex-r">Laju / hari</th>
              <th className="ex-r">Proyeksi</th>
              <th className="ex-r">Kekurangan</th>
            </tr>
          </thead>
          <tbody>
            {(!jobs || loading) &&
              [0, 1, 2].map((r) => (
                <tr key={r}>
                  {[180, 120, 50, 50, 60, 60].map((w, c) => (
                    <td key={c}><div className="lw-skel" style={{ width: w }} /></td>
                  ))}
                </tr>
              ))}
            {!loading && jobs?.map((j) => (
              <tr key={j.job_posting_id}>
                <td>
                  <Link className="rp-name" href={`${ADMIN_BASE}/lowongan/${j.job_posting_id}/edit`}>{j.title}</Link>
                  <div className="rp-sub">{j.type === "kerja" ? "Kerja" : "Magang"} · deadline {formatDate(j.deadline)}</div>
                </td>
                <td>
                  <span className="rp-rate">
                    <span className="rp-meter sm"><span style={{ width: `${Math.min(100, j.quota_pct)}%`, background: "var(--s-brand)" }} /></span>
                    {j.applicants_count}/{j.quota}
                  </span>
                </td>
                <td className="ex-r rp-num">{j.days_left}</td>
                <td className="ex-r rp-num">{formatNumber(j.pace_per_day, 2)}</td>
                <td className="ex-r rp-num">{j.projected_total}</td>
                <td className="ex-r rp-num ex-short">−{j.shortfall}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && jobs?.length === 0 && <div className="lw-empty">Tidak ada lowongan berisiko. Semua lowongan buka diperkirakan memenuhi kuota.</div>}
      </div>
    </div>
  );
}