"use client";

import { formatNumber } from "@/lib/format";
import type { FunnelStep } from "./types";

export default function Funnel({ steps, loading }: Readonly<{ steps: FunnelStep[] | null; loading: boolean }>) {
  return (
    <div className="rp-panel">
      <div className="rp-panel-head">
        <div>
          <h2>Funnel rekrutmen</h2>
          <p>Berapa pelamar kohort ini yang pernah mencapai tiap tahap</p>
        </div>
      </div>

      {!steps || loading ? (
        <ul className="rp-breakdown" aria-busy="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <li key={i}>
              <div className="lw-skel" style={{ width: "60%" }} />
              <div className="lw-skel" style={{ width: "100%", height: 6, marginTop: 10 }} />
            </li>
          ))}
        </ul>
      ) : (
        <ul className="rp-breakdown">
          {steps.map((s) => (
            <li key={s.status} data-s={s.status}>
              <div className="rp-bd-row">
                <span className="rp-bd-label">
                  <i className="rp-dot" aria-hidden="true" />
                  {s.label}
                </span>
                <span className="rp-bd-value">
                  <strong>{formatNumber(s.count, 0)}</strong>
                  <small>{s.pct_of_total == null ? "–" : `${formatNumber(s.pct_of_total, 1)}%`}</small>
                </span>
              </div>
              <span className="rp-meter" aria-hidden="true">
                <span style={{ width: `${s.pct_of_total ?? 0}%` }} />
              </span>
              {s.pct_of_prev != null && <div className="ex-prev">{formatNumber(s.pct_of_prev, 1)}% dari tahap sebelumnya</div>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}