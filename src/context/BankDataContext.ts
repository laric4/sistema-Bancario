import { createContext, useContext } from 'react';
import type { Agencia, Cliente, Conta, DataIssue } from '../types/models';

export type LoadStatus = 'loading' | 'success' | 'error';

/** Tudo o que as telas podem ler ou fazer com os dados do sistema. */
export interface BankDataContextValue {
  status: LoadStatus;
  /** Mensagem amigável quando `status === 'error'`. */
  errorMessage: string | null;
  /** `true` durante uma atualização com dados já exibidos na tela. */
  isRefreshing: boolean;
  lastUpdated: Date | null;

  /**
   * Clientes cadastrados nesta sessão (primeiro) + clientes da planilha,
   * já com as edições feitas nesta sessão aplicadas.
   */
  clientes: Cliente[];
  contas: Conta[];
  agencias: Agencia[];
  issues: DataIssue[];

  getCliente: (id: string) => Cliente | undefined;
  getContasDoCliente: (cpfCnpj: string) => Conta[];
  getAgencia: (codigo: number) => Agencia | undefined;
  /** Inconsistências do cliente e das contas dele. */
  getIssuesDoCliente: (cliente: Cliente) => DataIssue[];
  /** Indica se o cliente foi cadastrado nesta sessão (só existe em memória). */
  isClienteLocal: (id: string) => boolean;
  /** Indica se o cliente foi editado nesta sessão. */
  isClienteEditado: (id: string) => boolean;

  /** Cadastra um cliente em memória, gerando o id no front-end. */
  addCliente: (dados: Omit<Cliente, 'id'>) => Cliente;
  /** Salva em memória as alterações de um cliente (identificado pelo id). */
  updateCliente: (cliente: Cliente) => void;
  /** Busca novamente os dados da planilha. */
  reload: () => void;
}

export const BankDataContext = createContext<BankDataContextValue | null>(null);

/** Acessa os dados do sistema. Deve ser usado dentro do `BankDataProvider`. */
export function useBankData(): BankDataContextValue {
  const context = useContext(BankDataContext);
  if (!context) throw new Error('useBankData deve ser usado dentro de <BankDataProvider>.');
  return context;
}
