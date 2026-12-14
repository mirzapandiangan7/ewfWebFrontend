"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { formatDate, formatNumber } from "@/lib/format";
import { ADMIN_BASE } from "@/lib/routes";
import type { DrillLevel, DrillRow } from "./types";

const SOURCE_LABEL: Record<string, string> = { user: "Pendaftar", manual: "Manual" };
const QUOTA_LABEL = { tersedia: "Tersedia", hampir_penuh: "Hampir penuh", penuh: "Penuh", ditutup: "Ditutup" } as const;

const pct = (v: number | null | undefined) => (v == null ? "–" : `${formatNumber(v, 1)}%`);

function Label({ row, onDrill }: Readonly<{ row: DrillRow; onDrill: (row: DrillRow) => void }>) {
  if (!row.drill) return <span className="rp-name">{row.label}</span>;

  return (
    <button type="button" className="ex-drill" onClick={() => onDrill(row)} aria-label={`Lihat rincian ${row.label}`}>
      {row.label}
      <ChevronRight size={14} aria-hidden="true" />
    </button>
  );
}

type Props = { rows: DrillRow[]; level: DrillLevel; loading: boolean; onDrill: (row: DrillRow) => void };

export default function DrillTable({ rows, level, loading, onDrill }: Readonly<Props>) {
  if (level === "pelamar") {
    return (
      <div className="lw-scroll" aria-busy={loading} data-loading={loading}>
        <table className="lw-table rp-table ex-table">
          <thead>
            <tr>
              <th>Pelamar</th><th>Lowongan</th><th>Sumber</th><th>Tanggal melamar</th><th className="ex-r">Lama di status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={String(r.key)}>
                <td><Link className="rp-name" href={`${ADMIN_BASE}/pelamar/${r.applicant_id}`}>{r.label}</Link></td>
                <td>
                  <span className="rp-name">{r.job_title}</span>
                  <div className="rp-sub">{r.type === "kerja" ? "Kerja" : "Magang"}</div>
                </td>
                <td>{SOURCE_LABEL[r.source ?? ""] ?? r.source ?? "–"}</td>
                <td>{r.applied_date ? formatDate(r.applied_date) : "–"}</td>
                <td className="ex-r rp-num">{r.days_in_status == null ? "–" : `${formatNumber(r.days_in_status, 1)} hari`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (level === "status") {
    return (
      <div className="lw-scroll" aria-busy={loading} data-loading={loading}>
        <table className="lw-table rp-table ex-table">
          <thead><tr><th>Status</th><th className="ex-r">Pelamar</th><th className="ex-r">Porsi</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={String(r.key)} data-s={String(r.key)}>
                <td><Label row={r} onDrill={onDrill} /></td>
                <td className="ex-r rp-num">{formatNumber(r.applicants ?? 0, 0)}</td>
                <td className="ex-r rp-num">{pct(r.pct_of_total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="lw-scroll" aria-busy={loading} data-loading={loading}>
      <table className="lw-table rp-table ex-table">
        <thead>
          <tr>
            <th>{level === "lowongan" ? "Lowongan" : "Periode"}</th>
            <th className="ex-r">Melamar</th>
            <th className="ex-r">Screening</th>
            <th className="ex-r">Interview</th>
            <th className="ex-r">Diterima</th>
            <th className="ex-r">Ditolak</th>
            <th className="ex-r">Tingkat terima</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={String(r.key)}>
              <td>
                <Label row={r} onDrill={onDrill} />
                {level === "lowongan" && r.quota_status && (
                  <div className="rp-sub">{r.applicants_count}/{r.quota} kuota · {QUOTA_LABEL[r.quota_status]}</div>
                )}
              </td>
              <td className="ex-r rp-num">{formatNumber(r.applied ?? 0, 0)}</td>
              <td className="ex-r rp-num">{formatNumber(r.screening ?? 0, 0)}</td>
              <td className="ex-r rp-num">{formatNumber(r.interview ?? 0, 0)}</td>
              <td className="ex-r rp-num">{formatNumber(r.accepted ?? 0, 0)}</td>
              <td className="ex-r rp-num">{formatNumber(r.rejected ?? 0, 0)}</td>
              <td className="ex-r rp-num">{pct(r.accept_rate)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}