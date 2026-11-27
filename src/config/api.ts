/**
 * Endereços da planilha do Google que serve como "API" de dados.
 *
 * O endpoint `gviz/tq` devolve cada aba como CSV. Os dados são lidos em tempo
 * de execução (nunca importados no build), então qualquer alteração feita na
 * planilha aparece no sistema ao recarregar ou ao clicar em "Atualizar dados".
 */
const SPREADSHEET_ID = '1LkyaeCgiyaIN1IxXnbZQPmVMIcht3PIxMDUXHsvczK0';
const BASE_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:csv&sheet=`;

export const SHEET_URLS = {
  clientes: `${BASE_URL}clientes`,
  contas: `${BASE_URL}contas`,
  agencias: `${BASE_URL}agencias`,
} as const;

export type SheetName = keyof typeof SHEET_URLS;

/** Tempo máximo de espera por cada requisição antes de desistir. */
export const REQUEST_TIMEOUT_MS = 15_000;

/** Quantidade máxima de clientes exibidos por página na listagem. */
export const PAGE_SIZE = 10;
