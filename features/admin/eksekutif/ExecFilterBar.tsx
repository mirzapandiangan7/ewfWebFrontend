"use client";

import { RotateCcw } from "lucide-react";
import DatePicker from "@/components/ui/DatePicker";
import Select from "@/components/ui/Select";
import type { JobOption } from "../pelamar/types";
import { EXEC_PRESETS, activePreset } from "./filters";
import { presetRange } from "../laporan/report";
import type { ExecFilters, JobTypeFilter } from "./types";

const TYPE_OPTIONS: { value: JobTypeFilter; label: string }[] = [
  { value: "", label: "Semua jenis" },
  { value: "kerja", label: "Kerja" },
  { value: "magang", label: "Magang" },
];

type Props = {
  filters: ExecFilters;
  jobs: JobOption[];
  dirty: boolean;
  onChange: (patch: Partial<ExecFilters>) => void;
  onReset: () => void;
};

export default function ExecFilterBar({ filters, jobs, dirty, onChange, onReset }: Readonly<Props>) {
  const visibleJobs = filters.type ? jobs.filter((j) => j.type === filters.type) : jobs;
  const jobOptions = [{ value: "", label: "Semua lowongan" }, ...visibleJobs.map((j) => ({ value: String(j.id), label: j.title }))];
  const preset = activePreset(filters.from, filters.to);
  const presetIndex = EXEC_PRESETS.findIndex((p) => p.id === preset);

  return (
    <div className="rp-panel rp-filters" role="search" aria-label="Filter dashboard eksekutif">
      <div className="pl-row">
        <div className="lw-ui pl-w-sm">
          <Select ariaLabel="Filter jenis" value={filters.type} options={TYPE_OPTIONS} onChange={(type) => onChange({ type })} />
        </div>
        <div className="lw-ui pl-w-md">
          <Select ariaLabel="Filter lowongan" value={filters.job} options={jobOptions} onChange={(job) => onChange({ job })} />
        </div>
      </div>

      <div className="pl-row">
        <span className="pl-label">Periode</span>
        <div
          className="rp-presets"
          role="group"
          aria-label="Periode cepat"
          style={{ "--n": EXEC_PRESETS.length, "--i": Math.max(presetIndex, 0) } as React.CSSProperties}
        >
          <i className="rp-slider" data-on={presetIndex >= 0} aria-hidden="true" />
          {EXEC_PRESETS.map((p) => (
            <button key={p.id} type="button" className="rp-preset" aria-pressed={preset === p.id} onClick={() => onChange(presetRange(p))}>
              {p.label}
            </button>
          ))}
        </div>
        <div className="lw-ui pl-w-sm">
          <DatePicker ariaLabel="Tanggal mulai" placeholder="Dari tanggal" value={filters.from} max={filters.to || undefined} onChange={(from) => onChange({ from })} />
        </div>
        <span className="pl-sep">–</span>
        <div className="lw-ui pl-w-sm">
          <DatePicker ariaLabel="Tanggal akhir" placeholder="Sampai tanggal" value={filters.to} min={filters.from || undefined} onChange={(to) => onChange({ to })} />
        </div>
        <button type="button" className="rp-btn ghost" onClick={onReset} disabled={!dirty}>
          <RotateCcw size={15} aria-hidden="true" /> Reset filter
        </button>
      </div>
    </div>
  );
}