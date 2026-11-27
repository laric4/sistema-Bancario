import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle('Página não encontrada');
  return (
    <div className="empty empty--page">
      <h1 className="page-title">Página não encontrada</h1>
      <p>O endereço acessado não existe.</p>
      <Link to="/clientes" className="btn btn--primary">
        Ir para a lista de clientes
      </Link>
    </div>
  );
}
