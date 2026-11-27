import { REQUEST_TIMEOUT_MS, SHEET_URLS, type SheetName } from '../config/api';
import type { BankData } from '../types/models';
import { parseCsv } from './csv';
import { normalizeBankData } from './normalizers';

/** Erro de leitura da planilha com uma mensagem pronta para o usuário. */
export class SheetRequestError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'SheetRequestError';
  }
}

/**
 * Busca uma aba da planilha em formato CSV usando a Fetch API.
 *
 * @param sheet  nome da aba (clientes, contas ou agencias).
 * @param signal permite cancelar a requisição (ex.: quando o componente desmonta).
 */
export async function fetchSheetCsv(sheet: SheetName, signal?: AbortSignal): Promise<string> {
  // Cancela por timeout ou pelo sinal de quem chamou, o que vier primeiro.
  const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  const combined = signal ? AbortSignal.any([signal, timeout]) : timeout;

  let response: Response;
  try {
    // `no-store` garante dados frescos: a planilha pode mudar a qualquer momento.
    response = await fetch(SHEET_URLS[sheet], { signal: combined, cache: 'no-store' });
  } catch (error) {
    if (signal?.aborted) throw error; // cancelamento intencional: só repassa
    const isTimeout = timeout.aborted;
    throw new SheetRequestError(
      isTimeout
        ? `A planilha de ${sheet} demorou demais para responder.`
        : `Não foi possível conectar à planilha de ${sheet}. Verifique sua conexão.`,
      { cause: error },
    );
  }

  if (!response.ok) {
    throw new SheetRequestError(
      `A planilha de ${sheet} respondeu com erro (HTTP ${response.status}).`,
    );
  }

  const text = await response.text();

  // Se a planilha deixar de ser pública, o Google devolve uma página HTML
  // (tela de login) em vez do CSV. Detectamos isso para não exibir lixo.
  if (/^\s*</.test(text)) {
    throw new SheetRequestError(`A planilha de ${sheet} não retornou dados em CSV.`);
  }

  return text;
}

/**
 * Carrega as três abas em paralelo e devolve os dados já normalizados.
 * Se qualquer aba falhar, a operação inteira falha: sem agências ou contas
 * a tela de detalhes ficaria incompleta e enganosa.
 */
export async function fetchBankData(signal?: AbortSignal): Promise<BankData> {
  const [clientesCsv, contasCsv, agenciasCsv] = await Promise.all([
    fetchSheetCsv('clientes', signal),
    fetchSheetCsv('contas', signal),
    fetchSheetCsv('agencias', signal),
  ]);

  return normalizeBankData({
    clientes: parseCsv(clientesCsv),
    contas: parseCsv(contasCsv),
    agencias: parseCsv(agenciasCsv),
  });
}
