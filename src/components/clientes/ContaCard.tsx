import type { Conta } from '../../types/models';
import { formatCurrency, formatPercent } from '../../utils/format';
import { Badge } from '../ui/Badge';
import { Icon } from '../ui/Icon';

const TIPO_LABEL: Record<Conta['tipo'], string> = {
  corrente: 'Conta corrente',
  poupanca: 'Conta poupança',
};

/** Cartão com todas as informações de uma conta bancária. */
export function ContaCard({ conta }: { conta: Conta }) {
  const limiteUsado = Math.max(0, conta.limiteCredito - conta.creditoDisponivel);
  const uso = conta.limiteCredito > 0 ? Math.min(1, limiteUsado / conta.limiteCredito) : 0;
  const titleId = `conta-${conta.id}`;

  return (
    <article className={`card conta conta--${conta.tipo}`} aria-labelledby={titleId}>
      <header className="conta__header">
        <span className="conta__icon">
          <Icon name={conta.tipo === 'poupanca' ? 'piggy' : 'wallet'} />
        </span>
        <div>
          <h3 id={titleId} className="conta__title">
            {TIPO_LABEL[conta.tipo]}
          </h3>
          <p className="conta__id">Nº {conta.id}</p>
        </div>
        {conta.saldo < 0 && <Badge tone="warning">Saldo negativo</Badge>}
      </header>

      <dl className="conta__balance">
        <dt>Saldo</dt>
        <dd className={conta.saldo < 0 ? 'text-danger' : undefined}>{formatCurrency(conta.saldo)}</dd>
      </dl>

      <dl className="conta__details">
        <div>
          <dt>Limite de crédito</dt>
          <dd>{formatCurrency(conta.limiteCredito)}</dd>
        </div>
        <div>
          <dt>Crédito disponível</dt>
          <dd>{formatCurrency(conta.creditoDisponivel)}</dd>
        </div>
      </dl>

      {conta.limiteCredito > 0 ? (
        <div className="usage">
          <div className="usage__bar" aria-hidden="true">
            <span
              className={`usage__fill ${uso > 0.8 ? 'usage__fill--high' : ''}`}
              style={{ width: `${uso * 100}%` }}
            />
          </div>
          <p className="usage__text">
            {formatPercent(uso)} do limite em uso ({formatCurrency(limiteUsado)})
          </p>
        </div>
      ) : (
        <p className="usage__text">Sem limite de crédito.</p>
      )}
    </article>
  );
}
