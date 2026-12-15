import { API_BASE_URL } from './authConfig';

export type Med = {
  id?: string; medicine_name_as_written?: string; generic_name?: string; brand_name?: string;
  strength?: string; strength_unit?: string; dosage_form?: string; dose_quantity?: number; dose_unit?: string;
  frequency_type: string; timing_slots: string[]; clock_times: string[]; meal_relation: string;
  weekday?: string; interval_days?: number; specific_dates: string[]; start_date?: string; end_date?: string;
  duration_days?: number; instructions_raw?: string; aliases?: string[]; canonical?: string;
  schedule?: { time: string; slot: string }[];
  uncertain_fields: string[]; needs_review: boolean; confidence: number;
};
export type Plan = { id: string; version: number; timezone: string; approved_at: number; medications: Med[] };
export type Dose = {
  id: string; plan_version: number; medicine: Med; day: string; slot: string; due: number; closes: number;
  status: string; scan: ScanResult | null; actual: number | null; confirmed_at: number | null; can_scan: boolean; can_record: boolean;
};
export type ScanResult = { overall_verdict: 'green' | 'red' | 'amber'; reason_code: string; needs_retake: boolean; alias_match_used?: boolean };
export type Totals = { scheduled: number; eligible: number; taken: number; partial: number; pending: number; missed: number; skipped: number; percentage: number | null };
export type Progress = {
  summary: Totals; daily: Record<string, Totals>; weekly: Record<string, Totals>; monthly: Record<string, Totals>;
  medicines: Record<string, Totals>; slots: Record<string, Totals>; missed: Dose[]; streak: number;
};
export type Draft = {
  id: string; patient?: string; revision: number; created_at: number; source_type: string; source_available: boolean;
  approved?: boolean; engine: string | null; provider_message: string | null;
  draft: { medications: Med[]; readable: boolean; prescriber_notes_raw: string | null } | null;
};
export type Overview = { patient_id: string; plan: Plan | null; doses: Dose[]; adherence: Progress };
export type Pref = { enabled: boolean; lead_minutes: number };

export async function request<T>(path: string, token: string | null, method = 'GET', body?: unknown): Promise<T> {
  const form = typeof FormData !== 'undefined' && body instanceof FormData;
  const headers: Record<string, string> = { 'x-dose-action': 'local' };
  if (token) headers.Authorization = 'Bearer ' + token;
  if (body !== undefined && !form) headers['Content-Type'] = 'application/json';
  const response = await fetch(API_BASE_URL + path, {
    method, headers, body: form ? (body as FormData) : body === undefined ? undefined : JSON.stringify(body),
  });
  let data: any = null;
  try { data = await response.json(); } catch { data = null; }
  if (!response.ok) {
    const detail = data && data.detail;
    throw new Error(typeof detail === 'string' ? detail : 'Request failed (' + response.status + ')');
  }
  return data as T;
}

export const pretty = (value: string) => value.replaceAll('_', ' ');
export const shortId = (value: string) => value.slice(0, 8);
export const strengthLabel = (med: Med) => /^\d+(?:[.,]\d+)?$/.test(med.strength ?? '') ? [med.strength, med.strength_unit].filter(Boolean).join(' ') : (med.strength ?? '');
export const doseLabel = (med: Med) => [med.dose_quantity, med.dose_unit].filter(Boolean).join(' ');

export function timeLabel(seconds: number, zone?: string) {
  try {
    return new Date(seconds * 1000).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', timeZone: zone });
  } catch {
    return new Date(seconds * 1000).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }
}

export function statusTone(status: string): 'ok' | 'warn' | 'bad' | 'plain' {
  if (status === 'taken' || status === 'matched') return 'ok';
  if (status === 'missed' || status === 'mismatch' || status === 'cancelled') return 'bad';
  if (status === 'pending' || status === 'needs_review' || status === 'partial' || status === 'skipped') return 'warn';
  return 'plain';
}

export function nextDose(doses: Dose[] | null | undefined) {
  if (!doses) return null;
  const open = doses.filter((dose) => ['pending', 'matched', 'needs_review', 'mismatch'].includes(dose.status));
  return open[0] ?? null;
}

export const scanMessages: Record<string, string> = {
  full_match: 'This package matches the reviewed plan. Confirm the amount you took.',
  strength_mismatch: 'The printed strength does not match your plan. Do not take it. Ask your pharmacist.',
  dosage_form_mismatch: 'The dosage form does not match your plan. Ask your pharmacist.',
  name_not_in_plan: 'This package is not in your current plan. Ask your pharmacist.',
  different_session_medicine: 'This package belongs to a different medicine in this dose session.',
  unreadable: 'Show one package with the printed name clearly visible.',
  multiple_packages: 'Show only one package at a time.',
  ambiguous_candidates: 'Your pharmacist must check which medicine this package is.',
  low_confidence_extraction: 'The print is unclear. Show the side with name, strength and form.',
  strength_unreadable: 'Show the side with the strength printed on it.',
};
