import { CNPJ_LENGTH, CPF_LENGTH, onlyDigits } from './documento';

/**
 * Formatadores de exibição. Os objetos `Intl` são criados uma única vez,
 * pois instanciá-los é relativamente caro e eles são reutilizáveis.
 */

const currencyFormatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const compactCurrencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  notation: 'compact',
  maximumFractionDigits: 1,
});
const dateFormatter = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' });
const percentFormatter = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 0 });

/** 1234.5 → "R$ 1.234,50" */
export const formatCurrency = (value: number): string => currencyFormatter.format(value);

/** 4500000 → "R$ 4,5 mi" (para indicadores onde o valor exato não importa). */
export const formatCompactCurrency = (value: number): string =>
  compactCurrencyFormatter.format(value);

/** 0.42 → "42%" */
export const formatPercent = (value: number): string => percentFormatter.format(value);

/** Data por extenso: "14 de maio de 1990". Datas inválidas viram aviso legível. */
export function formatDate(date: Date): string {
  return Number.isNaN(date.getTime()) ? 'Não informada' : dateFormatter.format(date);
}

/** Idade (ou tempo de fundação) em anos completos na data de referência. */
export function getAgeInYears(date: Date, today = new Date()): number | null {
  if (Number.isNaN(date.getTime())) return null;
  let age = today.getFullYear() - date.getFullYear();
  const hadBirthdayThisYear =
    today.getMonth() > date.getMonth() ||
    (today.getMonth() === date.getMonth() && today.getDate() >= date.getDate());
  if (!hadBirthdayThisYear) age -= 1;
  return age;
}

/**
 * Formata CPF (000.000.000-00) ou CNPJ (00.000.000/0000-00).
 * Valores com tamanho inesperado são exibidos como vieram, sem máscara.
 */
export function formatCpfCnpj(value: string): string {
  const d = onlyDigits(value);
  if (d.length === CPF_LENGTH) return d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  if (d.length === CNPJ_LENGTH)
    return d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
  return value;
}
