import type { Agencia } from '../../types/models';
import { Alert } from '../ui/Alert';
import { Icon } from '../ui/Icon';

interface AgenciaCardProps {
  agencia: Agencia | undefined;
  /** Código informado no cadastro do cliente (exibido se a agência não existir). */
  codigo: number;
}

/** Todas as informações da agência do cliente. */
export function AgenciaCard({ agencia, codigo }: AgenciaCardProps) {
  if (!agencia) {
    return (
      <Alert variant="warning" title="Agência não encontrada">
        O cliente está vinculado à agência de código{' '}
        <strong>{Number.isNaN(codigo) ? 'não informado' : codigo}</strong>, que não consta na
        planilha de agências.
      </Alert>
    );
  }

  return (
    <div className="card agencia">
      <span className="agencia__icon">
        <Icon name="building" size={24} />
      </span>
      <div>
        <p className="agencia__name">{agencia.nome}</p>
        <dl className="inline-dl">
          <div>
            <dt>Código</dt>
            <dd className="mono">{agencia.codigo}</dd>
          </div>
          <div>
            <dt>Identificador</dt>
            <dd className="mono">{agencia.id}</dd>
          </div>
          <div className="inline-dl__wide">
            <dt>Endereço</dt>
            <dd>{agencia.endereco || 'Não informado'}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
