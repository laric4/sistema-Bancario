import { Alert } from './Alert';
import { Icon } from './Icon';

/** Esqueleto exibido enquanto os dados carregam, evitando "saltos" de layout. */
export function LoadingState({ label = 'Carregando dados da planilha…', rows = 6 }) {
  return (
    <div className="loading" role="status" aria-live="polite">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="skeleton skeleton--row" />
        ))}
      </div>
    </div>
  );
}

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <Alert
      variant="error"
      title="Não foi possível carregar os dados"
      action={
        <button type="button" className="btn btn--secondary" onClick={onRetry}>
          <Icon name="refresh" size={18} />
          Tentar novamente
        </button>
      }
    >
      {message}
    </Alert>
  );
}
