import { presetRange, todayISO, type Preset } from "../laporan/report";
import type { ExecFilters } from "./types";

/** Tanpa "Semua": backend memakai 90 hari bila tanggal kosong dan menolak rentang di atas 2 tahun. */
export const EXEC_PRESETS: Preset[] = [
  { id: "30", label: "30 hari", days: 30 },
  { id: "90", label: "90 hari", days: 90 },
  { id: "180", label: "6 bulan", days: 180 },
  { id: "365", label: "1 tahun", days: 365 },
];

export const DEFAULT_PRESET = EXEC_PRESETS[1];

export function defaultFilters(): ExecFilters {
  return { ...presetRange(DEFAULT_PRESET), type: "", job: "" };
}

export function activePreset(from: string, to: string): string | null {
  const today = todayISO();

  return EXEC_PRESETS.find((p) => {
    const r = presetRange(p, today);
    return r.from === from && r.to === to;
  })?.id ?? null;
}