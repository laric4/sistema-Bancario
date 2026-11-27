/**
 * Modelos de domínio do sistema.
 *
 * As três interfaces principais seguem exatamente o contrato definido no
 * enunciado. Os demais tipos são auxiliares, derivados desses modelos.
 */

export const ESTADOS_CIVIS = ['Solteiro', 'Casado', 'Viúvo', 'Divorciado'] as const;
export type EstadoCivil = (typeof ESTADOS_CIVIS)[number];

export const TIPOS_CONTA = ['corrente', 'poupanca'] as const;
export type TipoConta = (typeof TIPOS_CONTA)[number];

export interface Cliente {
  id: string;
  cpfCnpj: string;
  rg?: string;
  dataNascimento: Date;
  nome: string;
  nomeSocial?: string;
  email: string;
  endereco: string;
  rendaAnual: number;
  patrimonio: number;
  estadoCivil: EstadoCivil;
  codigoAgencia: number;
}

export interface Conta {
  id: string;
  cpfCnpjCliente: string;
  tipo: TipoConta;
  saldo: number;
  limiteCredito: number;
  creditoDisponivel: number;
}

export interface Agencia {
  id: string;
  codigo: number;
  nome: string;
  endereco: string;
}

/** Pessoa física (CPF, 11 dígitos) ou jurídica (CNPJ, 14 dígitos). */
export type TipoPessoa = 'PF' | 'PJ';

/**
 * Inconsistência encontrada (e tratada) durante a normalização dos dados.
 * São exibidas ao usuário para dar transparência sobre as correções feitas.
 */
export interface DataIssue {
  entidade: 'cliente' | 'conta' | 'agencia';
  /** Identificador do registro afetado (id ou número da linha). */
  registro: string;
  /** `info`: corrigido automaticamente; `aviso`: requer atenção humana. */
  severidade: 'info' | 'aviso';
  mensagem: string;
}

/** Conjunto completo de dados já normalizados, vindos da planilha. */
export interface BankData {
  clientes: Cliente[];
  contas: Conta[];
  agencias: Agencia[];
  issues: DataIssue[];
}
