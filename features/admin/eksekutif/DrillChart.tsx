"use client";

import { useEffect, useRef, useState } from "react";
import { formatNumber } from "@/lib/format";
import type { DrillLevel, DrillRow } from "./types";

const HEIGHT = 260;
const PAD = { top: 14, right: 8, bottom: 30, left: 34 };
const MIN_LABEL_GAP = 52;
const SKELETON_BARS = [30, 55, 40, 70, 50, 85, 45, 65, 35, 75, 60, 90];

/** Skala sumbu Y berupa bilangan bulat dengan paling banyak 5 garis bantu. */
function yScale(max: number) {
  const steps = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000];
  const peak = Math.max(max, 1);
  const step = steps.find((s) => Math.ceil(peak / s) <= 5) ?? Math.ceil(peak / 5);
  const top = Math.ceil(peak / step) * step;

  return { top, ticks: Array.from({ length: top / step + 1 }, (_, i) => i * step) };
}

/** Jumlah utama tiap batang: melamar (waktu, jenis, lowongan) atau pelamar (status). */
export const rowValue = (r: DrillRow) => r.applied ?? r.applicants ?? 0;

const truncate = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);

function axisLabel(level: DrillLevel, r: DrillRow): string {
  const key = String(r.key);

  switch (level) {
    case "bulan": {
      const [name = "", year = ""] = r.label.split(" ");
      return `${name.slice(0, 3)} ${year.slice(2)}`.trim();
    }
    case "minggu":
      return `M${Number(key.slice(-2))}`;
    case "hari":
      return `${Number(key.slice(8, 10))}/${Number(key.slice(5, 7))}`;
    case "lowongan":
      return truncate(r.label, 14);
    default:
      return r.label;
  }
}

type Props = {
  rows: DrillRow[];
  level: DrillLevel;
  loading: boolean;
  onDrill: (row: DrillRow) => void;
};

export default function DrillChart({ rows, level, loading, onDrill }: Readonly<Props>) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;

    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  const paired = rows.some((r) => r.applied !== undefined);
  const total = rows.reduce((sum, r) => sum + rowValue(r), 0);
  const innerW = Math.max(0, width - PAD.left - PAD.right);
  const innerH = HEIGHT - PAD.top - PAD.bottom;
  const { top, ticks } = yScale(Math.max(0, ...rows.map((r) => Math.max(rowValue(r), r.accepted ?? 0))));
  const band = rows.length ? innerW / rows.length : 0;
  const barW = paired ? Math.max(2, Math.min(band * 0.34, 18)) : Math.max(2, Math.min(band * 0.62, 30));
  const labelEvery = Math.max(1, Math.ceil(MIN_LABEL_GAP / Math.max(band, 1)));
  const y = (v: number) => PAD.top + innerH - (v / top) * innerH;

  const active = hover !== null ? rows[hover] : null;
  const tipLeft = active ? Math.min(Math.max(PAD.left + (hover! + 0.5) * band, 80), width - 80) : 0;

  function indexAt(e: React.MouseEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - PAD.left;
    const i = Math.floor(x / band);

    return x >= 0 && i >= 0 && i < rows.length ? i : null;
  }

  return (
    <div className="rp-chart ex-chart" ref={box} style={{ height: HEIGHT }}>
      {loading ? (
        <div className="rp-chart-skel" aria-busy="true">
          {SKELETON_BARS.map((h, i) => <span key={i} className="lw-skel" style={{ height: `${h}%` }} />)}
        </div>
      ) : rows.length === 0 || total === 0 ? (
        <div className="rp-chart-empty">Belum ada data pada periode ini.</div>
      ) : (
        width > 0 && (
          <>
            <svg
              width={width}
              height={HEIGHT}
              role="img"
              aria-label={`Grafik batang per level ${level}, total ${total}`}
              data-drill={active?.drill ? "true" : "false"}
              onPointerMove={(e) => setHover(indexAt(e))}
              onPointerLeave={() => setHover(null)}
              onClick={(e) => {
                const i = indexAt(e);
                if (i !== null && rows[i].drill) onDrill(rows[i]);
              }}
            >
              {ticks.map((t) => (
                <g key={t}>
                  <line className="rp-grid" x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} />
                  <text className="rp-axis" x={PAD.left - 8} y={y(t)} textAnchor="end" dominantBaseline="middle">{t}</text>
                </g>
              ))}

              {rows.map((r, i) => {
                const cx = PAD.left + (i + 0.5) * band;
                const main = (rowValue(r) / top) * innerH;
                const acc = ((r.accepted ?? 0) / top) * innerH;
                const mainX = paired ? cx - barW - 1 : cx - barW / 2;

                return (
                  <g key={String(r.key)}>
                    <rect className="rp-bar" data-hover={hover === i} x={mainX} y={PAD.top + innerH - main} width={barW} height={main} rx={Math.min(3, barW / 2)} />
                    {paired && (
                      <rect className="ex-bar-acc" data-hover={hover === i} x={cx + 1} y={PAD.top + innerH - acc} width={barW} height={acc} rx={Math.min(3, barW / 2)} />
                    )}
                    {i % labelEvery === 0 && (
                      <text className="rp-axis" x={cx} y={HEIGHT - 10} textAnchor="middle">{axisLabel(level, r)}</text>
                    )}
                  </g>
                );
              })}
            </svg>

            {active && (
              <div className="rp-tip" style={{ left: tipLeft, top: y(Math.max(rowValue(active), active.accepted ?? 0)) - 8 }} role="status">
                <strong>{active.label}</strong>
                <span>{formatNumber(rowValue(active), 0)} {active.applied !== undefined ? "melamar" : "pelamar"}</span>
                {active.applied !== undefined && <span>{formatNumber(active.accepted ?? 0, 0)} diterima</span>}
                {active.drill && <span>Klik untuk rincian</span>}
              </div>
            )}
          </>
        )
      )}
    </div>
  );
}