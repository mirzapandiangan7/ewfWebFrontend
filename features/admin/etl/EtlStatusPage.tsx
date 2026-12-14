"use client";

import "../lowongan/lowongan.css";
import "../pelamar/pelamar.css";
import "./etl.css";
import { useEffect, useState } from "react";
import { Activity, CheckCircle2, Clock, Play, RotateCcw, XCircle } from "lucide-react";
import Select from "@/components/ui/Select";
import HistoryPagination from "@/features/shared/components/HistoryPagination";
import { formatTime } from "../audit/api";
import { fetchEtlRuns, formatDuration, runEtl, type EtlParams, type EtlResponse, type EtlRun } from "./api";

const EMPTY = { status: "", trigger: "" };
const opt = (value: string, label: string) => ({ value, label });
const STATUSES = [opt("", "Semua status"), opt("success", "Berhasil"), opt("failed", "Gagal"), opt("running", "Berjalan")];
const TRIGGERS = [opt("", "Semua pemicu"), opt("jadwal", "Terjadwal"), opt("manual", "Manual"), opt("cli", "CLI")];
const STATUS_LABEL = { success: "Berhasil", failed: "Gagal", running: "Berjalan" } as const;
// Memakai warna lencana status pelamar yang sudah ada: hijau, merah, biru
const STATUS_TONE = { success: "diterima", failed: "ditolak", running: "screening" } as const;
const TRIGGER_LABEL = { jadwal: "Terjadwal", manual: "Manual", cli: "CLI" } as const;
const CARDS = [
  ["total", "Total Eksekusi", Activity],
  ["success", "Berhasil", CheckCircle2],
  ["failed", "Gagal", XCircle],
] as const;
const POLL_MS = 5000;

function runBy(run: EtlRun) {
  if (run.triggered_by === "jadwal") return "Sistem (terjadwal)";
  if (run.triggered_by === "cli") return "Konsol server";
  return run.user_name ?? "–";
}

export default function EtlStatusPage() {
  const [params, setParams] = useState<EtlParams>({ ...EMPTY, page: 1, per_page: 10 });
  const [reload, setReload] = useState(0);
  const [result, setResult] = useState<{ key: string; data?: EtlResponse; error?: string }>({ key: "" });
  const [starting, setStarting] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error: boolean } | null>(null);
  const key = JSON.stringify(params);

  // `reload` hanya memicu ambil ulang tanpa mengosongkan tabel
  useEffect(() => {
    let cancelled = false;
    fetchEtlRuns(JSON.parse(key))
      .then((data) => !cancelled && setResult({ key, data }))
      .catch((e: Error) => !cancelled && setResult({ key, error: e.message }));
    return () => { cancelled = true; };
  }, [key, reload]);

  const loading = result.key !== key;
  const data = loading ? undefined : result.data;
  const busy = starting || !!data?.stats.is_running;
  const dirty = !!params.status || !!params.trigger;

  // Selama ada eksekusi berjalan (mis. dari jadwal), perbarui otomatis
  useEffect(() => {
    if (!data?.stats.is_running) return;
    const timer = setTimeout(() => setReload((n) => n + 1), POLL_MS);
    return () => clearTimeout(timer);
  }, [data]);

  const apply = (next: Partial<Pick<EtlParams, "status" | "trigger">>) => setParams((p) => ({ ...p, ...next, page: 1 }));

  async function start() {
    setStarting(true);
    setNotice(null);
    try {
      const run = await runEtl();
      setNotice({ text: `ETL selesai: ${run.rows_loaded} baris dimuat, ${run.rows_rejected} ditolak.`, error: false });
    } catch (e) {
      setNotice({ text: e instanceof Error ? e.message : "ETL gagal dijalankan.", error: true });
    } finally {
      setStarting(false);
      setParams((p) => (p.page === 1 ? p : { ...p, page: 1 }));
      setReload((n) => n + 1);
    }
  }

  return (
    <section className="shell-page et">
      <div className="lw-head">
        <div>
          <h1>Status ETL</h1>
          <p>Riwayat pemrosesan data rekrutmen ke gudang data yang dipakai Dashboard Eksekutif.</p>
        </div>
        <div className="au-actions">
          <button type="button" className="lw-btn" onClick={start} disabled={busy}>
            <Play size={18} /> {starting ? "Menjalankan…" : data?.stats.is_running ? "ETL berjalan…" : "Jalankan ETL"}
          </button>
        </div>
      </div>

      {notice && (
        <div className="et-notice" role="status" data-error={notice.error}>{notice.text}</div>
      )}

      <p className="et-hint">ETL berjalan otomatis setiap hari pukul 06.45 WIB. Tombol di atas memperbarui data sekarang dan tercatat di Audit Log.</p>

      <div className="lw-stats">
        {CARDS.map(([id, label, Icon]) => (
          <div key={id} className="lw-card">
            <div className="lw-card-top">
              {label}
              <span className="lw-card-icon"><Icon size={18} /></span>
            </div>
            {data ? <div className="lw-num">{data.stats[id]}</div> : <div className="lw-skel" style={{ width: 56, height: 36, marginTop: 14 }} />}
          </div>
        ))}
        <div className="lw-card">
          <div className="lw-card-top">
            Data Terakhir Diperbarui
            <span className="lw-card-icon"><Clock size={18} /></span>
          </div>
          {data
            ? <div className="et-when">{data.stats.last_success_at ? formatTime(data.stats.last_success_at) : "Belum pernah berhasil"}</div>
            : <div className="lw-skel" style={{ width: 150, height: 22, marginTop: 14 }} />}
        </div>
      </div>

      <div className="lw-panel">
        <div className="pl-toolbar">
          <div className="pl-row">
            <div className="lw-ui pl-w-sm"><Select<string> ariaLabel="Filter status" value={params.status} options={STATUSES} onChange={(status) => apply({ status })} /></div>
            <div className="lw-ui pl-w-sm"><Select<string> ariaLabel="Filter pemicu" value={params.trigger} options={TRIGGERS} onChange={(trigger) => apply({ trigger })} /></div>
            {dirty && <button type="button" className="lw-btn sm ghost" onClick={() => apply(EMPTY)}><RotateCcw size={14} /> Reset filter</button>}
          </div>
        </div>

        {!loading && result.error && <div className="lw-error" role="alert">{result.error}</div>}

        <div className="lw-scroll" aria-busy={loading}>
          <table className="lw-table et-table">
            <thead>
              <tr>
                {["Mulai", "Pemicu", "Dijalankan oleh", "Status", "Durasi"].map((h) => <th key={h}>{h}</th>)}
                {["Diekstrak", "Dimuat", "Ditolak"].map((h) => <th key={h} className="et-num">{h}</th>)}
                <th>Keterangan</th>
              </tr>
            </thead>
            <tbody>
              {loading && [0, 1, 2, 3, 4].map((row) => (
                <tr key={row}>
                  {[130, 80, 120, 80, 60, 50, 50, 50, 160].map((width, col) => (
                    <td key={col}><div className="lw-skel" style={{ width }} /></td>
                  ))}
                </tr>
              ))}
              {data?.data.map((run) => (
                <tr key={run.id}>
                  <td>{formatTime(run.started_at)}</td>
                  <td><span className="au-badge et-trigger" data-t={run.triggered_by}>{TRIGGER_LABEL[run.triggered_by] ?? run.triggered_by}</span></td>
                  <td>{runBy(run)}</td>
                  <td>
                    <span className="pl-badge" data-s={STATUS_TONE[run.status]}>{STATUS_LABEL[run.status] ?? run.status}</span>
                  </td>
                  <td>{formatDuration(run.duration_seconds)}</td>
                  <td className="et-num">{run.rows_extracted}</td>
                  <td className="et-num">{run.rows_loaded}</td>
                  <td className="et-num">{run.rows_rejected}</td>
                  <td className="et-msg" title={run.message ?? undefined}>{run.message ?? "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {data?.total === 0 && <div className="lw-empty">Belum ada eksekusi ETL yang cocok.</div>}
        </div>

        {data && data.total > 0 && (
          <div className="pl-pager lw-ui">
            <span>Menampilkan {data.from}–{data.to} dari {data.total} eksekusi</span>
            {data.last_page > 1 && <HistoryPagination current={data.current_page} last={data.last_page} onChange={(page) => setParams((p) => ({ ...p, page }))} />}
          </div>
        )}
      </div>
    </section>
  );
}