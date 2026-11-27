import Papa from 'papaparse';
import { normalizeText } from '../utils/text';

/** Uma linha do CSV: nome da coluna (normalizado) → valor em texto. */
export type CsvRow = Record<string, string | undefined>;

/**
 * Converte o texto CSV em uma lista de objetos indexados pelo cabeçalho.
 *
 * Usamos o PapaParse porque ele lida corretamente com aspas, vírgulas dentro
 * de campos e quebras de linha — casos em que um `split(',')` falharia.
 *
 * Os nomes das colunas são normalizados (minúsculas, sem acentos) para que o
 * sistema continue funcionando se alguém editar o cabeçalho na planilha,
 * por exemplo de "cpfCnpj" para "CpfCnpj".
 */
export function parseCsv(text: string): CsvRow[] {
  const result = Papa.parse<CsvRow>(text, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (header) => normalizeText(header),
    transform: (value) => value.trim(),
  });
  return result.data;
}

/** Lê uma coluna da linha pelo nome, devolvendo string vazia se não existir. */
export function readField(row: CsvRow, column: string): string {
  return row[normalizeText(column)]?.trim() ?? '';
}
