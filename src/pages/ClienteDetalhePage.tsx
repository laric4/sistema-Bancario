import type { ReactNode } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { AgenciaCard } from '../components/clientes/AgenciaCard';
import { ContaCard } from '../components/clientes/ContaCard';
import { Alert } from '../components/ui/Alert';
import { Badge } from '../components/ui/Badge';
import { Icon } from '../components/ui/Icon';
import { ErrorState, LoadingState } from '../components/ui/StatusViews';
import { useBankData } from '../context/BankDataContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type { Cliente } from '../types/models';
import { getTipoPessoa } from '../utils/documento';
import { formatCpfCnpj, formatCurrency, formatDate, getAgeInYears } from '../utils/format';
import { getInitials } from '../utils/text';

/** Estado opcional recebido via navegação (`<Link state>` / `navigate`). */
interface DetalheLocationState {
  from?: string;
  created?: boolean;
  edited?: boolean;
}

function readLocationState(state: unknown): DetalheLocationState {
  return typeof state === 'object' && state !== null ? (state as DetalheLocationState) : {};
}

/** Página com todas as informações de um cliente, suas contas e agência. */
export function ClienteDetalhePage() {
  const { id = '' } = useParams();
  const location = useLocation();
  const { from = '', created = false, edited = false } = readLocationState(location.state);
  const data = useBankData();
  const cliente = data.getCliente(id);

  useDocumentTitle(cliente?.nome ?? 'Cliente');

  // Volta para a listagem preservando busca, filtros e página.
  const backLink = (
    <Link to={`/clientes${from}`} className="back-link">
      <Icon name="arrowLeft" size={18} />
      Voltar para a lista
    </Link>
  );

  // Clientes cadastrados nesta sessão existem mesmo antes da planilha carregar.
  if (!cliente) {
    if (data.status === 'loading') return <LoadingState label="Carregando cliente…" />;
    if (data.status === 'error')
      return <ErrorState message={data.errorMessage ?? ''} onRetry={data.reload} />;
    return (
      <>
        {backLink}
        <h1 className="page-title">Cliente não encontrado</h1>
        <p>
          Não existe cliente com o identificador <strong className="mono">{id}</strong>. Ele pode
          ter sido removido da planilha ou, se foi cadastrado aqui, a página foi recarregada.
        </p>
      </>
    );
  }

  return (
    <ClienteDetalhe
      cliente={cliente}
      created={created}
      edited={edited}
      from={from}
      backLink={backLink}
      isLoadingRelations={data.status === 'loading'}
    />
  );
}

interface ClienteDetalheProps {
  cliente: Cliente;
  created: boolean;
  edited: boolean;
  /** Filtros da listagem, repassados à tela de edição para o "voltar". */
  from: string;
  backLink: ReactNode;
  /** Contas e agências ainda carregando (caso de cliente recém-cadastrado). */
  isLoadingRelations: boolean;
}

function ClienteDetalhe({ cliente, created, edited, from, backLink, isLoadingRelations }: ClienteDetalheProps) {
  const data = useBankData();
  const contas = data.getContasDoCliente(cliente.cpfCnpj);
  const agencia = data.getAgencia(cliente.codigoAgencia);
  const issues = data.getIssuesDoCliente(cliente);
  const isPJ = getTipoPessoa(cliente.cpfCnpj) === 'PJ';
  const idade = getAgeInYears(cliente.dataNascimento);
  const saldoTotal = contas.reduce((sum, conta) => sum + conta.saldo, 0);
  const creditoTotal = contas.reduce((sum, conta) => sum + conta.creditoDisponivel, 0);

  return (
    <>
      {backLink}

      {created && (
        <Alert variant="success" title="Cliente cadastrado com sucesso">
          O registro fica disponível na listagem até a página ser recarregada.
        </Alert>
      )}

      {edited && (
        <Alert variant="success" title="Alterações salvas">
          As alterações valem para todo o sistema até a página ser recarregada.
        </Alert>
      )}

      <header className="profile">
        <span className={`avatar avatar--lg avatar--${isPJ ? 'pj' : 'pf'}`} aria-hidden="true">
          {getInitials(cliente.nome)}
        </span>
        <div className="profile__info">
          <div className="profile__name-row">
            <h1 className="page-title">{cliente.nome}</h1>
            <Link
              to={`/clientes/${encodeURIComponent(cliente.id)}/editar`}
              state={{ from }}
              className="btn btn--secondary btn--sm"
            >
              <Icon name="edit" size={16} />
              Editar
            </Link>
          </div>
          {cliente.nomeSocial && <p className="profile__social">Nome social: {cliente.nomeSocial}</p>}
          <div className="profile__badges">
            <Badge tone={isPJ ? 'primary' : 'neutral'}>{isPJ ? 'Pessoa jurídica' : 'Pessoa física'}</Badge>
            <Badge>{cliente.estadoCivil}</Badge>
            {data.isClienteLocal(cliente.id) && <Badge tone="accent">Cadastrado nesta sessão</Badge>}
            {data.isClienteEditado(cliente.id) && <Badge tone="accent">Editado nesta sessão</Badge>}
          </div>
        </div>
        <dl className="profile__totals">
          <div>
            <dt>Saldo total</dt>
            <dd>{formatCurrency(saldoTotal)}</dd>
          </div>
          <div>
            <dt>Crédito disponível</dt>
            <dd>{formatCurrency(creditoTotal)}</dd>
          </div>
        </dl>
      </header>

      {issues.length > 0 && (
        <Alert variant="warning" title="Este registro tinha inconsistências na planilha">
          <ul className="plain-list">
            {issues.map((issue, i) => (
              <li key={i}>{issue.mensagem}</li>
            ))}
          </ul>
        </Alert>
      )}

      <div className="detail-grid">
        <section aria-labelledby="dados-cliente" className="card detail-grid__main">
          <h2 id="dados-cliente" className="section-title">
            <Icon name="user" size={20} />
            Dados {isPJ ? 'da empresa' : 'pessoais'}
          </h2>
          <dl className="data-list">
            <DataItem label="Identificador" value={cliente.id} mono />
            <DataItem label={isPJ ? 'CNPJ' : 'CPF'} value={formatCpfCnpj(cliente.cpfCnpj)} mono />
            <DataItem label="RG" value={cliente.rg ?? 'Não informado'} />
            <DataItem
              label={isPJ ? 'Data de fundação' : 'Data de nascimento'}
              value={
                idade === null
                  ? formatDate(cliente.dataNascimento)
                  : `${formatDate(cliente.dataNascimento)} (${idade} ${idade === 1 ? 'ano' : 'anos'})`
              }
            />
            <DataItem label="Estado civil" value={cliente.estadoCivil} />
            <DataItem label="E-mail" value={<a href={`mailto:${cliente.email}`}>{cliente.email}</a>} />
            <DataItem label="Endereço" value={cliente.endereco || 'Não informado'} wide />
            <DataItem label="Renda anual" value={formatCurrency(cliente.rendaAnual)} />
            <DataItem label="Patrimônio" value={formatCurrency(cliente.patrimonio)} />
          </dl>
        </section>

        <section aria-labelledby="agencia-cliente" className="detail-grid__side">
          <h2 id="agencia-cliente" className="section-title">
            <Icon name="building" size={20} />
            Agência
          </h2>
          {isLoadingRelations ? (
            <LoadingState label="Carregando agência…" rows={2} />
          ) : (
            <AgenciaCard agencia={agencia} codigo={cliente.codigoAgencia} />
          )}
        </section>
      </div>

      <section aria-labelledby="contas-cliente" className="contas-section">
        <h2 id="contas-cliente" className="section-title">
          <Icon name="wallet" size={20} />
          Contas bancárias
          <span className="section-title__count">({contas.length})</span>
        </h2>
        {isLoadingRelations ? (
          <LoadingState label="Carregando contas…" rows={2} />
        ) : contas.length === 0 ? (
          <div className="empty">
            <p className="empty__title">Nenhuma conta vinculada a este cliente.</p>
          </div>
        ) : (
          <div className="contas-grid">
            {contas.map((conta) => (
              <ContaCard key={conta.id} conta={conta} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}

interface DataItemProps {
  label: string;
  value: ReactNode;
  mono?: boolean;
  wide?: boolean;
}

function DataItem({ label, value, mono, wide }: DataItemProps) {
  return (
    <div className={`data-list__item ${wide ? 'data-list__item--wide' : ''}`}>
      <dt>{label}</dt>
      <dd className={mono ? 'mono' : undefined}>{value}</dd>
    </div>
  );
}
