"use client";

import { formatNumber } from "@/lib/format";
import type { KpiResponse, QuotaStatus } from "./types";

const QUOTA_LABEL: Record<QuotaStatus, string> = {
  tersedia: "Tersedia",
  hampir_penuh: "Hampir penuh",
  penuh: "Penuh",
  ditutup: "Ditutup",
};
const QUOTA_ORDER: QuotaStatus[] = ["tersedia", "hampir_penuh", "penuh", "ditutup"];

export default function QuotaPanel({ quota, loading }: Readonly<{ quota: KpiResponse["quota"] | null; loading: boolean }>) {
  return (
    <div className="rp-panel">
      <div className="rp-panel-head">
        <div>
          <h2>Kuota lowongan</h2>
          <p>Potret saat ETL terakhir, tidak terpengaruh periode</p>
        </div>
      </div>

      {!quota || loading ? (
        <div className="ex-quota" aria-busy="true">
          <div className="lw-skel" style={{ width: 96, height: 34 }} />
          <div className="lw-skel" style={{ width: "100%", height: 8, marginTop: 16 }} />
          <div className="lw-skel" style={{ width: "70%", marginTop: 16 }} />
        </div>
      ) : (
        <div className="ex-quota">
          <div className="ex-quota-pct">{quota.fill_pct == null ? "–" : `${formatNumber(quota.fill_pct, 1)}%`}</div>
          <span className="rp-meter" aria-hidden="true">
            <span style={{ width: `${Math.min(100, quota.fill_pct ?? 0)}%`, background: "var(--s-brand)" }} />
          </span>
          <p className="ex-quota-sub">
            {formatNumber(quota.applicants, 0)} pelamar untuk {formatNumber(quota.quota, 0)} kuota
          </p>
          <ul className="ex-chips">
            {QUOTA_ORDER.map((s) => (
              <li key={s} className="ex-chip" data-q={s}>
                <i aria-hidden="true" />
                {QUOTA_LABEL[s]}
                <strong>{quota.by_status[s] ?? 0}</strong>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}