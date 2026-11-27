/**
 * Funções de conversão de texto (CSV ou formulário) para tipos primitivos.
 * Todas são tolerantes a formatos comuns no Brasil e nunca lançam exceção:
 * quando não conseguem converter, devolvem `NaN` / `null` para quem chamou
 * decidir o que fazer.
 */

/**
 * Converte texto em número aceitando formato americano e brasileiro:
 * "85000.00", "85000", "85.000,00", "R$ 1.234,56", "1,5".
 *
 * Regra: o último separador ("," ou ".") que aparecer é o decimal; os demais
 * são separadores de milhar. Um único "." seguido de 3 dígitos em um número
 * com outros pontos (ex.: "1.234.567") também é tratado como milhar.
 *
 * @returns o número, ou `NaN` se o texto não representar um número.
 */
export function parseNumber(raw: string): number {
  const cleaned = raw.replace(/[^\d,.-]/g, '');
  if (!/\d/.test(cleaned)) return Number.NaN;

  const lastComma = cleaned.lastIndexOf(',');
  const lastDot = cleaned.lastIndexOf('.');
  let normalized: string;

  if (lastComma > lastDot) {
    // Vírgula é o separador decimal: "1.234,56" → "1234.56"
    normalized = cleaned.replace(/\./g, '').replace(',', '.');
  } else if ((cleaned.match(/\./g) ?? []).length > 1) {
    // Vários pontos e nenhuma vírgula depois: "1.234.567" → "1234567"
    normalized = cleaned.replace(/[.,]/g, '');
  } else {
    // Ponto é o separador decimal (ou não há separador): "1,234.56" → "1234.56"
    normalized = cleaned.replace(/,/g, '');
  }

  // `Number` rejeita lixo como "1-2", ao contrário de `parseFloat`.
  return normalized === '' || normalized === '-' ? Number.NaN : Number(normalized);
}

/**
 * Converte uma data em texto para `Date` no fuso local.
 * Aceita "AAAA-MM-DD" (ISO) e "DD/MM/AAAA".
 *
 * Criar a data com `new Date(ano, mes, dia)` evita o erro clássico de
 * `new Date("1990-05-14")`, que interpreta o texto como UTC e pode mostrar
 * o dia anterior em fusos negativos como o do Brasil.
 *
 * @returns a data, ou `null` se o texto não for uma data de calendário válida.
 */
export function parseDate(raw: string): Date | null {
  const value = raw.trim();
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(value);
  const br = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value);

  let year: number, month: number, day: number;
  if (iso) [year, month, day] = [Number(iso[1]), Number(iso[2]), Number(iso[3])];
  else if (br) [day, month, year] = [Number(br[1]), Number(br[2]), Number(br[3])];
  else return null;

  const date = new Date(year, month - 1, day);
  // Rejeita datas "roladas" pelo JavaScript, como 31/02 virando 03/03.
  const isSameDay =
    date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  return isSameDay ? date : null;
}

/** Converte uma `Date` para "AAAA-MM-DD" (valor usado em `<input type="date">`). */
export function toIsoDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
