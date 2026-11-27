import { ESTADOS_CIVIS, type Cliente, type EstadoCivil, type TipoPessoa } from '../types/models';
import { getTipoPessoa, onlyDigits } from './documento';
import { normalizeText } from './text';

/** Critérios de ordenação disponíveis na listagem, com seus rótulos. */
export const ORDENACOES = {
  padrao: 'Novos cadastros primeiro',
  'nome-asc': 'Nome (A–Z)',
  'nome-desc': 'Nome (Z–A)',
  'renda-desc': 'Maior renda anual',
  'patrimonio-desc': 'Maior patrimônio',
} as const;

export type Ordenacao = keyof typeof ORDENACOES;

export interface ClienteFilters {
  /** Texto livre: busca por nome, nome social ou CPF/CNPJ. */
  busca: string;
  /** Código da agência, ou `null` para todas. */
  codigoAgencia: number | null;
  estadoCivil: EstadoCivil | null;
  tipoPessoa: TipoPessoa | null;
  ordenacao: Ordenacao;
}

export const DEFAULT_FILTERS: ClienteFilters = {
  busca: '',
  codigoAgencia: null,
  estadoCivil: null,
  tipoPessoa: null,
  ordenacao: 'padrao',
};

/** Type guards usados para validar valores vindos da URL. */
export const isOrdenacao = (value: string): value is Ordenacao => value in ORDENACOES;
export const isEstadoCivil = (value: string): value is EstadoCivil =>
  (ESTADOS_CIVIS as readonly string[]).includes(value);
export const isTipoPessoa = (value: string): value is TipoPessoa => value === 'PF' || value === 'PJ';

/**
 * Verifica se o cliente corresponde ao texto buscado.
 *
 * - Nome e nome social: ignora maiúsculas e acentos ("joao" encontra "João").
 * - CPF/CNPJ: só é comparado quando o texto não tem letras, e a máscara é
 *   ignorada ("111.222" e "111222" encontram o mesmo cliente).
 */
export function matchesBusca(cliente: Cliente, busca: string): boolean {
  const termo = normalizeText(busca);
  if (!termo) return true;

  const nomes = [cliente.nome, cliente.nomeSocial ?? ''].map(normalizeText);
  if (nomes.some((nome) => nome.includes(termo))) return true;

  const digitos = onlyDigits(termo);
  const pareceDocumento = digitos.length > 0 && !/[a-z]/.test(termo);
  return pareceDocumento && cliente.cpfCnpj.includes(digitos);
}

const compareNome = (a: Cliente, b: Cliente) => a.nome.localeCompare(b.nome, 'pt-BR');

const COMPARADORES: Record<Ordenacao, ((a: Cliente, b: Cliente) => number) | null> = {
  padrao: null, // mantém a ordem original (novos cadastros + ordem da planilha)
  'nome-asc': compareNome,
  'nome-desc': (a, b) => compareNome(b, a),
  'renda-desc': (a, b) => b.rendaAnual - a.rendaAnual,
  'patrimonio-desc': (a, b) => b.patrimonio - a.patrimonio,
};

/** Aplica todos os filtros e a ordenação, sem alterar a lista original. */
export function filterClientes(clientes: Cliente[], filters: ClienteFilters): Cliente[] {
  const result = clientes.filter(
    (cliente) =>
      matchesBusca(cliente, filters.busca) &&
      (filters.codigoAgencia === null || cliente.codigoAgencia === filters.codigoAgencia) &&
      (filters.estadoCivil === null || cliente.estadoCivil === filters.estadoCivil) &&
      (filters.tipoPessoa === null || getTipoPessoa(cliente.cpfCnpj) === filters.tipoPessoa),
  );

  const comparator = COMPARADORES[filters.ordenacao];
  return comparator ? result.sort(comparator) : result;
}

/** Fatia a lista para a página pedida, corrigindo páginas fora do intervalo. */
export function paginate<T>(items: T[], page: number, pageSize: number) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * pageSize;
  return {
    pageItems: items.slice(start, start + pageSize),
    currentPage,
    totalPages,
    /** Posição (1-based) do primeiro e do último item exibidos. */
    rangeStart: items.length === 0 ? 0 : start + 1,
    rangeEnd: Math.min(start + pageSize, items.length),
  };
}
