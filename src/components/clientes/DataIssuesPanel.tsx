import type { DataIssue } from '../../types/models';
import { Icon } from '../ui/Icon';

const ENTIDADE_LABEL: Record<DataIssue['entidade'], string> = {
  cliente: 'Cliente',
  conta: 'Conta',
  agencia: 'Agência',
};

/**
 * Painel recolhível com as inconsistências encontradas na planilha.
 * Dá transparência às correções automáticas, sem poluir a tela principal.
 */
export function DataIssuesPanel({ issues }: { issues: DataIssue[] }) {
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
        {issues.map((issue, i) => (
          <li key={i} className={`issues__item issues__item--${issue.severidade}`}>
            <span className="issues__tag">{issue.severidade === 'aviso' ? 'Atenção' : 'Corrigido'}</span>
            <span>
              <strong>
                {ENTIDADE_LABEL[issue.entidade]} {issue.registro}:
              </strong>{' '}
              {issue.mensagem}
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}
