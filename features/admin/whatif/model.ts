import type { KpiResponse } from "../eksekutif/types";

/** Angka nyata dari KPI yang dijadikan titik awal simulasi. */
export type Baseline = {
  applicants: number;
  screened: number;
  interviewed: number;
  accepted: number;
  quota: number;
};

export type Assumptions = {
  /** Perubahan jumlah pelamar dibanding periode dasar, dalam persen (boleh negatif). */
  growthPct: number;
  /** Persen pelamar yang lolos ke screening. */
  screenRate: number;
  /** Persen yang lolos screening lalu masuk interview. */
  interviewRate: number;
  /** Persen peserta interview yang akhirnya diterima. */
  hireRate: number;
  costPerApplicant: number;
  costPerInterview: number;
};

export type Outcome = {
  assumptions: Assumptions;
  applicants: number;
  screened: number;
  interviewed: number;
  hired: number;
  cost: number;
  costPerHire: number | null;
  quotaCoverage: number | null;
};

/** Biaya satuan hanyalah asumsi awal; admin mengubahnya lewat slider. */
export const DEFAULT_COST_PER_APPLICANT = 50_000;
export const DEFAULT_COST_PER_INTERVIEW = 150_000;

const clampPct = (v: number) => Math.min(100, Math.max(0, v));

/** Persen satu desimal, dibatasi 0-100 (diterima tanpa interview bisa membuat rasio melebihi 100). */
const rate = (part: number, whole: number) => (whole > 0 ? clampPct(Math.round((part / whole) * 1000) / 10) : 0);

export function baselineFrom(kpi: KpiResponse): Baseline {
  const count = (status: string) => kpi.funnel.find((f) => f.status === status)?.count ?? 0;

  return {
    applicants: count("baru"),
    screened: count("screening"),
    interviewed: count("interview"),
    accepted: count("diterima"),
    quota: kpi.quota.quota,
  };
}

/** Asumsi awal = kondisi nyata: pertumbuhan 0% dan tingkat lolos sama dengan data. */
export function defaultAssumptions(b: Baseline): Assumptions {
  return {
    growthPct: 0,
    screenRate: rate(b.screened, b.applicants),
    interviewRate: rate(b.interviewed, b.screened),
    hireRate: rate(b.accepted, b.interviewed),
    costPerApplicant: DEFAULT_COST_PER_APPLICANT,
    costPerInterview: DEFAULT_COST_PER_INTERVIEW,
  };
}

export function simulate(b: Baseline, a: Assumptions): Outcome {
  const applicants = b.applicants * (1 + a.growthPct / 100);
  const screened = (applicants * a.screenRate) / 100;
  const interviewed = (screened * a.interviewRate) / 100;
  const hired = (interviewed * a.hireRate) / 100;
  const cost = applicants * a.costPerApplicant + interviewed * a.costPerInterview;

  return {
    assumptions: a,
    applicants,
    screened,
    interviewed,
    hired,
    cost,
    costPerHire: hired > 0 ? cost / hired : null,
    quotaCoverage: b.quota > 0 ? (hired / b.quota) * 100 : null,
  };
}