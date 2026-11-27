import { getVisiblePages } from '../../utils/pagination';
import { Icon } from './Icon';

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
