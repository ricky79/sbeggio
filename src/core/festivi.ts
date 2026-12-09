// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) 2026 Riccardo Oliosi

/**
 * Festivi italiani: nei giorni festivi le ore dovute sono 0, quindi quello che si lavora è tutto
 * straordinario e non serve mai un permesso. Nazionali più, se impostato, il santo patrono.
 */

/** Festivi nazionali a data fissa ('MM-DD'). */
const FISSI: Record<string, string> = {
  '01-01': 'Capodanno',
  '01-06': 'Epifania',
  '04-25': 'Festa della Liberazione',
  '05-01': 'Festa del Lavoro',
  '06-02': 'Festa della Repubblica',
  '08-15': 'Ferragosto',
  '11-01': 'Ognissanti',
  '12-08': 'Immacolata Concezione',
  '12-25': 'Natale',
  '12-26': 'Santo Stefano',
};

const due = (n: number) => String(n).padStart(2, '0');

/** Domenica di Pasqua dell'anno (calendario gregoriano, algoritmo di Meeus), come 'YYYY-MM-DD'. */
export function pasqua(anno: number): string {
  const a = anno % 19;
  const b = Math.floor(anno / 100);
  const c = anno % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mese = Math.floor((h + l - 7 * m + 114) / 31);
  const giorno = ((h + l - 7 * m + 114) % 31) + 1;
  return `${anno}-${due(mese)}-${due(giorno)}`;
}

/** Lunedì dell'Angelo (Pasquetta) dell'anno, come 'YYYY-MM-DD'. */
export function pasquetta(anno: number): string {
  const d = new Date(`${pasqua(anno)}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

/**
 * Il nome del festivo del giorno `data` ('YYYY-MM-DD'), o null se è feriale. `patrono` è il santo patrono
 * del comune come 'MM-DD' (null se non impostato).
 */
export function festivo(data: string, patrono: string | null = null): string | null {
  const mmgg = data.slice(5);
  if (FISSI[mmgg]) return FISSI[mmgg]!;
  if (data === pasquetta(Number(data.slice(0, 4)))) return 'Lunedì dell\'Angelo';
  if (patrono && mmgg === patrono) return 'Santo patrono';
  return null;
}

/** 'MM-DD' valido (anche il 29 febbraio), o null. */
export function patronoValido(v: unknown): string | null {
  if (typeof v !== 'string' || !/^\d{2}-\d{2}$/.test(v)) return null;
  const d = new Date(`2024-${v}T12:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(5, 10) === v ? v : null;
}
