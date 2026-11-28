import { Link, useLocation } from 'react-router-dom';
import type { DataIssue } from '../../types/models';
import { Icon } from '../ui/Icon';

const ENTIDADE_LABEL: Record<DataIssue['entidade'], string> = {
  cliente: 'Cliente',
  conta: 'Conta',
  agencia: 'Agência',
};

interface DataIssuesPanelProps {
  issues: DataIssue[];
  /**
   * Id do cliente ligado à inconsistência (o próprio cliente, ou o dono da
   * conta), ou `undefined` se não houver cliente para abrir.
   */
  getClienteId: (issue: DataIssue) => string | undefined;
}

/**
 * Painel recolhível com as inconsistências encontradas na planilha.
 * Dá transparência às correções automáticas, sem poluir a tela principal.
 * Quando há um cliente ligado ao problema, o registro vira um link para ele.
 */
export function DataIssuesPanel({ issues, getClienteId }: DataIssuesPanelProps) {
  // Repassa os filtros atuais para o "voltar" da tela de detalhes.
  const { search } = useLocation();
  if (issues.length === 0) return null;
  const avisos = issues.filter((issue) => issue.severidade === 'aviso').length;

  return (
    <details className="issues">
      <summary className="issues__summary">
        <Icon name="info" size={18} />
        <span>
          {issues.length} {issues.length === 1 ? 'inconsistência tratada' : 'inconsistências tratadas'}{' '}
          nos dados da planilha
          {avisos > 0 && <span className="issues__count"> ({avisos} exigem atenção)</span>}
        </span>
      </summary>
      <ul className="issues__list">
        {issues.map((issue, i) => {
          const clienteId = getClienteId(issue);
          const registro = `${ENTIDADE_LABEL[issue.entidade]} ${issue.registro}`;
          return (
            <li key={i} className={`issues__item issues__item--${issue.severidade}`}>
              <span className="issues__tag">{issue.severidade === 'aviso' ? 'Atenção' : 'Corrigido'}</span>
              <span>
                <strong>
                  {clienteId ? (
                    <Link
                      to={`/clientes/${encodeURIComponent(clienteId)}`}
                      state={{ from: search }}
                      className="issues__link"
                    >
                      {registro}
                    </Link>
                  ) : (
                    registro
                  )}
                  :
                </strong>{' '}
                {issue.mensagem}
              </span>
            </li>
          );
        })}
      </ul>
    </details>
  );
}
