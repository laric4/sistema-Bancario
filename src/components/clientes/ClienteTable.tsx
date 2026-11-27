import { Link, useLocation } from 'react-router-dom';
import type { Agencia, Cliente } from '../../types/models';
import { getTipoPessoa } from '../../utils/documento';
import { formatCpfCnpj, formatCurrency } from '../../utils/format';
import { getInitials } from '../../utils/text';
import { Badge } from '../ui/Badge';

interface ClienteTableProps {
  clientes: Cliente[];
  getAgencia: (codigo: number) => Agencia | undefined;
  isClienteLocal: (id: string) => boolean;
  caption: string;
}

/**
 * Tabela com os dados mais importantes de cada cliente.
 *
 * Em telas pequenas o CSS transforma cada linha num "cartão"; os atributos
 * `data-label` fornecem o rótulo de cada célula nesse formato.
 */
export function ClienteTable({ clientes, getAgencia, isClienteLocal, caption }: ClienteTableProps) {
  const { search } = useLocation();

  return (
    <div className="table-wrapper">
      {/* Papéis ARIA explícitos: no modo "cartão" (CSS display: block) alguns
          navegadores descartam a semântica nativa da tabela. */}
      <table className="table" role="table">
        <caption className="sr-only">{caption}</caption>
        <thead role="rowgroup">
          <tr role="row">
            <th role="columnheader" scope="col">Cliente</th>
            <th role="columnheader" scope="col">CPF/CNPJ</th>
            <th role="columnheader" scope="col">Agência</th>
            <th role="columnheader" scope="col" className="num">
              Renda anual
            </th>
            <th role="columnheader" scope="col" className="num">
              Patrimônio
            </th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {clientes.map((cliente) => {
            const tipo = getTipoPessoa(cliente.cpfCnpj);
            const agencia = getAgencia(cliente.codigoAgencia);
            return (
              <tr key={cliente.id} className="table__row" role="row">
                <th role="rowheader" scope="row" className="table__primary">
                  <span className={`avatar avatar--${tipo.toLowerCase()}`} aria-hidden="true">
                    {getInitials(cliente.nome)}
                  </span>
                  <span className="table__name">
                    {/* O link "cobre" a linha inteira via CSS, facilitando o clique. */}
                    <Link
                      to={`/clientes/${encodeURIComponent(cliente.id)}`}
                      state={{ from: search }}
                      className="table__link"
                    >
                      {cliente.nome}
                    </Link>
                    <span className="table__sub">
                      {cliente.nomeSocial && <>Nome social: {cliente.nomeSocial} · </>}
                      {cliente.email}
                    </span>
                  </span>
                  {isClienteLocal(cliente.id) && <Badge tone="accent">Novo</Badge>}
                </th>
                <td role="cell" data-label="CPF/CNPJ">
                  <span className="mono">{formatCpfCnpj(cliente.cpfCnpj)}</span>{' '}
                  <Badge
                    tone={tipo === 'PJ' ? 'primary' : 'neutral'}
                    srLabel={tipo === 'PJ' ? 'pessoa jurídica' : 'pessoa física'}
                  >
                    {tipo}
                  </Badge>
                </td>
                <td role="cell" data-label="Agência">
                  {agencia ? (
                    agencia.nome
                  ) : (
                    <span className="text-warning">Não encontrada ({cliente.codigoAgencia})</span>
                  )}
                </td>
                <td role="cell" data-label="Renda anual" className="num">
                  {formatCurrency(cliente.rendaAnual)}
                </td>
                <td role="cell" data-label="Patrimônio" className="num">
                  {formatCurrency(cliente.patrimonio)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
