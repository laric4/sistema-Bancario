import { Icon } from './Icon';

/** Quantidade máxima de números de página exibidos ao mesmo tempo. */
const MAX_VISIBLE_PAGES = 5;

/**
 * Calcula a "janela" de páginas exibidas: até 5 números seguidos, com a
 * página atual centralizada sempre que possível.
 * Ex.: 10 páginas → na 1ª: 1 2 3 4 5 · na 7ª: 5 6 7 8 9 · na 10ª: 6 7 8 9 10.
 */
export function getVisiblePages(current: number, total: number, max = MAX_VISIBLE_PAGES): number[] {
  const count = Math.min(max, total);
  // Começa duas páginas antes da atual, sem passar do início nem do fim.
  const start = Math.min(Math.max(1, current - Math.floor(count / 2)), total - count + 1);
  return Array.from({ length: count }, (_, i) => start + i);
}

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  const isFirst = currentPage === 1;
  const isLast = currentPage === totalPages;

  return (
    <nav className="pagination" aria-label="Paginação da lista de clientes">
      <button
        type="button"
        className="pagination__button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={isFirst}
      >
        <Icon name="chevronLeft" size={18} />
        <span className="pagination__label">Anterior</span>
      </button>

      <ul className="pagination__pages">
        {getVisiblePages(currentPage, totalPages).map((page) => (
          <li key={page}>
            <button
              type="button"
              className="pagination__page"
              onClick={() => onPageChange(page)}
              aria-current={page === currentPage ? 'page' : undefined}
              aria-label={`Página ${page}`}
            >
              {page}
            </button>
          </li>
        ))}
      </ul>

      <p className="pagination__mobile-status" aria-hidden="true">
        {currentPage} de {totalPages}
      </p>

      <button
        type="button"
        className="pagination__button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={isLast}
      >
        <span className="pagination__label">Próxima</span>
        <Icon name="chevronRight" size={18} />
      </button>
    </nav>
  );
}
