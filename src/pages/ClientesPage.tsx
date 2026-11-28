import { useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ClienteFiltersBar } from '../components/clientes/ClienteFiltersBar';
import { ClienteTable } from '../components/clientes/ClienteTable';
import { DataIssuesPanel } from '../components/clientes/DataIssuesPanel';
import { SummaryStats } from '../components/clientes/SummaryStats';
import { Icon } from '../components/ui/Icon';
import { Pagination } from '../components/ui/Pagination';
import { ErrorState, LoadingState } from '../components/ui/StatusViews';
import { PAGE_SIZE } from '../config/api';
import { useBankData } from '../context/BankDataContext';
import { useClienteFilters } from '../hooks/useClienteFilters';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type { DataIssue } from '../types/models';
import { filterClientes, paginate } from '../utils/filterClientes';

const timeFormatter = new Intl.DateTimeFormat('pt-BR', { timeStyle: 'short' });

/** Listagem de clientes com busca, filtros, ordenação e paginação. */
export function ClientesPage() {
  useDocumentTitle('Clientes');
  const data = useBankData();
  const { filters, page, setFilter, setPage, clearFilters, hasActiveFilters } = useClienteFilters();
  const resultsHeadingRef = useRef<HTMLHeadingElement>(null);

  const filtered = useMemo(() => filterClientes(data.clientes, filters), [data.clientes, filters]);
  const { pageItems, currentPage, totalPages, rangeStart, rangeEnd } = paginate(filtered, page, PAGE_SIZE);

  /** Troca de página e leva o foco ao topo dos resultados. */
  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    resultsHeadingRef.current?.focus();
    resultsHeadingRef.current?.scrollIntoView({ block: 'start' });
  };

  /**
   * Cliente a abrir a partir de uma inconsistência: o próprio cliente ou,
   * no caso de uma conta, o dono dela. Agências não têm tela própria.
   */
  const getClienteIdDaIssue = (issue: DataIssue): string | undefined => {
    if (issue.entidade === 'cliente') return data.getCliente(issue.registro)?.id;
    if (issue.entidade === 'conta') {
      const conta = data.contas.find((c) => c.id === issue.registro);
      return conta && data.clientes.find((c) => c.cpfCnpj === conta.cpfCnpjCliente)?.id;
    }
    return undefined;
  };

  const resultsSummary =
    filtered.length === 0
      ? 'Nenhum cliente encontrado'
      : `Exibindo ${rangeStart}–${rangeEnd} de ${filtered.length} ${filtered.length === 1 ? 'cliente' : 'clientes'}`;

  return (
    <>
      <section className="hero hero--home" aria-labelledby="titulo-clientes">
        <div className="page-header">
          <h1 id="titulo-clientes" className="page-title">
            Seus clientes
          </h1>
          <div className="page-header__actions">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={data.reload}
              disabled={data.status === 'loading' || data.isRefreshing}
            >
              <Icon name="refresh" size={18} className={data.isRefreshing ? 'spin' : undefined} />
              {data.isRefreshing ? 'Atualizando…' : 'Atualizar dados'}
            </button>
            <Link to="/clientes/novo" className="btn btn--cta">
              <Icon name="plus" size={18} />
              Novo cliente
            </Link>
          </div>
        </div>

        {data.status === 'success' && (
          <SummaryStats
            clientes={data.clientes}
            contas={data.contas}
            totalAgencias={data.agencias.length}
          />
        )}
      </section>

      {data.status === 'error' && <ErrorState message={data.errorMessage ?? ''} onRetry={data.reload} />}

      {data.status === 'loading' && <LoadingState />}

      {data.status === 'success' && (
        <>
          {/* Avisos sobre os dados logo abaixo do resumo da carteira. */}
          <DataIssuesPanel issues={data.issues} getClienteId={getClienteIdDaIssue} />

          <ClienteFiltersBar
            filters={filters}
            agencias={data.agencias}
            hasActiveFilters={hasActiveFilters}
            onChange={setFilter}
            onClear={clearFilters}
          />

          <section aria-labelledby="resultados" className="results">
            <div className="results__header">
              <h2 id="resultados" ref={resultsHeadingRef} tabIndex={-1} className="results__title">
                Resultados
              </h2>
              {/* Região "viva": o leitor de tela anuncia o total ao filtrar. */}
              <p className="results__count" aria-live="polite">
                {resultsSummary}
              </p>
              {data.lastUpdated && (
                <p className="results__updated">
                  Atualizado às {timeFormatter.format(data.lastUpdated)}
                </p>
              )}
            </div>

            {filtered.length === 0 ? (
              <div className="empty">
                <Icon name="search" size={32} />
                <p className="empty__title">Nenhum cliente corresponde à busca.</p>
                <p>Revise o termo digitado ou remova alguns filtros.</p>
                {hasActiveFilters && (
                  <button type="button" className="btn btn--secondary" onClick={clearFilters}>
                    Limpar filtros
                  </button>
                )}
              </div>
            ) : (
              <>
                <ClienteTable
                  clientes={pageItems}
                  getAgencia={data.getAgencia}
                  isClienteLocal={data.isClienteLocal}
                  caption={`Lista de clientes, página ${currentPage} de ${totalPages}`}
                />
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              </>
            )}
          </section>
        </>
      )}
    </>
  );
}
