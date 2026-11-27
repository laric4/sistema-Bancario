import { useMemo } from 'react';
import type { Cliente, Conta } from '../../types/models';
import { getTipoPessoa } from '../../utils/documento';
import { formatCompactCurrency, formatCurrency } from '../../utils/format';
import { Icon, type IconName } from '../ui/Icon';

interface SummaryStatsProps {
  clientes: Cliente[];
  contas: Conta[];
  totalAgencias: number;
}

interface Stat {
  icon: IconName;
  label: string;
  value: string;
  /** Valor completo, lido pelo leitor de tela e exibido no tooltip. */
  fullValue?: string;
  detail?: string;
}

/** Indicadores gerais da carteira, exibidos no topo da listagem. */
export function SummaryStats({ clientes, contas, totalAgencias }: SummaryStatsProps) {
  const stats = useMemo<Stat[]>(() => {
    const pj = clientes.filter((c) => getTipoPessoa(c.cpfCnpj) === 'PJ').length;
    const saldoTotal = contas.reduce((sum, conta) => sum + conta.saldo, 0);
    const patrimonioTotal = clientes.reduce((sum, c) => sum + c.patrimonio, 0);
    return [
      {
        icon: 'users',
        label: 'Clientes',
        value: String(clientes.length),
        detail: `${clientes.length - pj} PF · ${pj} PJ`,
      },
      {
        icon: 'wallet',
        label: 'Saldo em contas',
        value: formatCompactCurrency(saldoTotal),
        fullValue: formatCurrency(saldoTotal),
        detail: `${contas.length} contas`,
      },
      {
        icon: 'piggy',
        label: 'Patrimônio declarado',
        value: formatCompactCurrency(patrimonioTotal),
        fullValue: formatCurrency(patrimonioTotal),
      },
      { icon: 'building', label: 'Agências', value: String(totalAgencias) },
    ];
  }, [clientes, contas, totalAgencias]);

  return (
    <section aria-label="Resumo da carteira">
      <dl className="stats">
        {stats.map((stat) => (
          <div key={stat.label} className="stat">
            <span className="stat__icon">
              <Icon name={stat.icon} />
            </span>
            <dt className="stat__label">{stat.label}</dt>
            <dd className="stat__value" title={stat.fullValue}>
              {stat.fullValue ? (
                <>
                  <span aria-hidden="true">{stat.value}</span>
                  <span className="sr-only">{stat.fullValue}</span>
                </>
              ) : (
                stat.value
              )}
            </dd>
            {stat.detail && <dd className="stat__detail">{stat.detail}</dd>}
          </div>
        ))}
      </dl>
    </section>
  );
}
