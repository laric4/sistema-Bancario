import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  DEFAULT_FILTERS,
  isEstadoCivil,
  isOrdenacao,
  isTipoPessoa,
  type ClienteFilters,
} from '../utils/filterClientes';

/** Nomes dos parâmetros na URL (curtos e legíveis). */
const PARAMS = {
  busca: 'q',
  codigoAgencia: 'agencia',
  estadoCivil: 'estadoCivil',
  tipoPessoa: 'tipo',
  ordenacao: 'ordem',
  page: 'pagina',
} as const;

/**
 * Mantém filtros e página atual na URL (ex.: `/?q=ana&pagina=2`).
 *
 * Vantagens para o usuário: o botão "voltar" do navegador restaura a busca,
 * a página pode ser recarregada sem perder o filtro e o link pode ser
 * compartilhado. Valores inválidos na URL são ignorados com segurança.
 */
export function useClienteFilters() {
  const [params, setParams] = useSearchParams();

  const filters = useMemo<ClienteFilters>(() => {
    const agencia = Number(params.get(PARAMS.codigoAgencia));
    const estadoCivil = params.get(PARAMS.estadoCivil) ?? '';
    const tipo = params.get(PARAMS.tipoPessoa) ?? '';
    const ordem = params.get(PARAMS.ordenacao) ?? '';
    return {
      busca: params.get(PARAMS.busca) ?? '',
      codigoAgencia: params.has(PARAMS.codigoAgencia) && Number.isInteger(agencia) ? agencia : null,
      estadoCivil: isEstadoCivil(estadoCivil) ? estadoCivil : null,
      tipoPessoa: isTipoPessoa(tipo) ? tipo : null,
      ordenacao: isOrdenacao(ordem) ? ordem : DEFAULT_FILTERS.ordenacao,
    };
  }, [params]);

  const page = Math.max(1, Number.parseInt(params.get(PARAMS.page) ?? '1', 10) || 1);

  /** Altera um filtro e volta para a primeira página. */
  const setFilter = useCallback(
    <K extends keyof ClienteFilters>(key: K, value: ClienteFilters[K]) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          const isDefault = value === null || value === '' || value === DEFAULT_FILTERS[key];
          if (isDefault) next.delete(PARAMS[key]);
          else next.set(PARAMS[key], String(value));
          next.delete(PARAMS.page);
          return next;
        },
        // Digitar na busca não deve criar uma entrada no histórico por tecla.
        { replace: key === 'busca' },
      );
    },
    [setParams],
  );

  const setPage = useCallback(
    (nextPage: number) => {
      setParams((current) => {
        const next = new URLSearchParams(current);
        if (nextPage <= 1) next.delete(PARAMS.page);
        else next.set(PARAMS.page, String(nextPage));
        return next;
      });
    },
    [setParams],
  );

  const clearFilters = useCallback(() => setParams(new URLSearchParams()), [setParams]);

  const hasActiveFilters =
    filters.busca !== '' ||
    filters.codigoAgencia !== null ||
    filters.estadoCivil !== null ||
    filters.tipoPessoa !== null;

  return { filters, page, setFilter, setPage, clearFilters, hasActiveFilters };
}
