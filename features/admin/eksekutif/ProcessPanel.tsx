"use client";

import { formatNumber } from "@/lib/format";
import type { KpiResponse } from "./types";

const STAGES = [
  ["baru", "Baru"],
  ["screening", "Screening"],
  ["interview", "Interview"],
] as const;

const days = (v: number | null) => (v == null ? "–" : `${formatNumber(v, 1)} hari`);
const pct = (v: number | null) => (v == null ? "–" : `${formatNumber(v, 1)}%`);

export default function ProcessPanel({ kpi, loading }: Readonly<{ kpi: KpiResponse | null; loading: boolean }>) {
  return (
    <div className="rp-panel">
      <div className="rp-panel-head">
        <div>
          <h2>Kecepatan dan sumber</h2>
          <p>Lama tinggal per tahap, penyelesaian interview, dan asal pelamar</p>
        </div>
      </div>

      {!kpi || loading ? (
        <div className="ex-cols" aria-busy="true">
          {[0, 1, 2].map((i) => <div key={i} className="lw-skel" style={{ height: 90 }} />)}
        </div>
      ) : (
        <div className="ex-cols">
          <section>
            <h3>Rata-rata lama per tahap</h3>
            <dl className="ex-dl">
              {STAGES.map(([id, label]) => (
                <div key={id}><dt>{label}</dt><dd>{days(kpi.time.avg_days_per_stage[id])}</dd></div>
              ))}
            </dl>
          </section>

          <section>
            <h3>Interview</h3>
            <dl className="ex-dl">
              <div><dt>Selesai</dt><dd>{formatNumber(kpi.interviews.done, 0)}</dd></div>
              <div><dt>Dibatalkan</dt><dd>{formatNumber(kpi.interviews.cancelled, 0)}</dd></div>
              <div><dt>Tingkat selesai</dt><dd>{pct(kpi.interviews.completion_rate)}</dd></div>
            </dl>
          </section>

          <section>
            <h3>Sumber pelamar</h3>
            {kpi.sources.length === 0 ? (
              <p className="ex-none">Belum ada data.</p>
            ) : (
              <dl className="ex-dl">
                {kpi.sources.map((s) => (
                  <div key={s.source}>
                    <dt>{s.label}</dt>
                    <dd>{formatNumber(s.applicants, 0)} <small>· {pct(s.acceptance_rate)} diterima</small></dd>
                  </div>
                ))}
              </dl>
            )}
          </section>
        </div>
      )}
    </div>
  );
}