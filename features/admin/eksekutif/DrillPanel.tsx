"use client";

import { ChevronRight } from "lucide-react";
import HistoryPagination from "@/features/shared/components/HistoryPagination";
import DrillChart from "./DrillChart";
import DrillTable from "./DrillTable";
import type { Dimension, DrillLevel, DrillParams, DrillResponse, DrillRow } from "./types";

const DIMENSIONS: { id: Dimension; label: string }[] = [
  { id: "waktu", label: "Menurut waktu" },
  { id: "organisasi", label: "Menurut lowongan" },
];

const NEXT_LABEL: Record<DrillLevel, string> = {
  bulan: "per bulan",
  minggu: "per minggu",
  hari: "per hari",
  jenis: "per jenis",
  lowongan: "per lowongan",
  status: "per status",
  pelamar: "daftar pelamar",
};

type Props = {
  dimension: Dimension;
  data: DrillResponse | undefined;
  loading: boolean;
  error?: string;
  onDimension: (d: Dimension) => void;
  onCrumb: (params: DrillParams) => void;
  onRow: (row: DrillRow) => void;
  onPage: (page: number) => void;
};

export default function DrillPanel({ dimension, data, loading, error, onDimension, onCrumb, onRow, onPage }: Readonly<Props>) {
  const crumbs = data?.breadcrumb ?? [{ label: "Semua", params: {} }];
  const level = data?.level ?? "bulan";

  return (
    <div className="rp-panel ex-drill-panel">
      <div className="rp-panel-head">
        <div>
          <h2>{data?.level_label ?? "Drilldown"}</h2>
          <p>{data?.next_level ? `Klik batang atau baris untuk melihat ${NEXT_LABEL[data.next_level]}` : "Level paling rinci"}</p>
        </div>
        <div className="ex-legend" aria-hidden={dimension === "organisasi" && level === "status"}>
          {level !== "status" && level !== "pelamar" && (
            <>
              <span><i className="ex-sw main" /> Melamar</span>
              <span><i className="ex-sw acc" /> Diterima</span>
            </>
          )}
        </div>
      </div>

      <div className="rp-tabs" role="tablist" aria-label="Dimensi drilldown">
        {DIMENSIONS.map((d) => (
          <button key={d.id} type="button" role="tab" className="rp-tab" aria-selected={dimension === d.id} onClick={() => dimension !== d.id && onDimension(d.id)}>
            {d.label}
          </button>
        ))}
      </div>

      <nav className="ex-crumbs" aria-label="Posisi drilldown">
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1;

          return (
            <span key={`${c.label}-${i}`} className="ex-crumb">
              {i > 0 && <ChevronRight size={14} aria-hidden="true" />}
              {last ? <strong aria-current="location">{c.label}</strong> : <button type="button" className="rp-link" onClick={() => onCrumb(c.params)}>{c.label}</button>}
            </span>
          );
        })}
      </nav>

      {error && <div className="lw-error" role="alert">{error}</div>}

      {!error && level !== "pelamar" && <DrillChart rows={data?.rows ?? []} level={level} loading={loading || !data} onDrill={onRow} />}

      {!error && data && !loading && data.rows.length > 0 && <DrillTable rows={data.rows} level={data.level} loading={false} onDrill={onRow} />}
      {!error && data && !loading && data.rows.length === 0 && level === "pelamar" && <div className="lw-empty">Tidak ada pelamar di status ini.</div>}

      {data?.meta && data.meta.total > 0 && (
        <div className="pl-pager lw-ui">
          <span>{data.meta.total} pelamar</span>
          {data.meta.last_page > 1 && <HistoryPagination current={data.meta.page} last={data.meta.last_page} onChange={onPage} label="Halaman daftar pelamar" />}
        </div>
      )}
    </div>
  );
}