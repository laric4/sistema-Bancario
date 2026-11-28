import { useMemo } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ClienteForm } from '../components/clientes/ClienteForm';
import { Icon } from '../components/ui/Icon';
import { ErrorState, LoadingState } from '../components/ui/StatusViews';
import { useBankData } from '../context/BankDataContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { clienteToFormInput, type ClienteFormOutput } from '../schemas/clienteSchema';
import type { Cliente } from '../types/models';

/** Estado recebido da tela de detalhes: o filtro da listagem, para o "voltar". */
function readFrom(state: unknown): string {
  if (typeof state === 'object' && state !== null && 'from' in state) {
    return typeof state.from === 'string' ? state.from : '';
  }
  return '';
}

/**
 * Página de edição de um cliente. Como o cadastro, as alterações ficam só
 * em memória: valem para toda a aplicação até a página ser recarregada.
 */
export function EditarClientePage() {
  const { id = '' } = useParams();
  const from = readFrom(useLocation().state);
  const navigate = useNavigate();
  const data = useBankData();
  const cliente = data.getCliente(id);

  useDocumentTitle(cliente ? `Editar ${cliente.nome}` : 'Editar cliente');

  const detalheUrl = `/clientes/${encodeURIComponent(id)}`;

  // Calculado uma vez por cliente: o formulário não deve ser reiniciado a
  // cada renderização enquanto a pessoa digita.
  const defaultValues = useMemo(() => (cliente ? clienteToFormInput(cliente) : null), [cliente]);

  const handleSubmit = (values: ClienteFormOutput) => {
    if (!cliente) return;
    // O id não muda; o restante vem validado e já com os tipos de `Cliente`.
    const atualizado: Cliente = { ...values, id: cliente.id };
    data.updateCliente(atualizado);
    navigate(detalheUrl, { state: { from, edited: true } });
  };

  const backLink = (
    <Link to={detalheUrl} state={{ from }} className="back-link">
      <Icon name="arrowLeft" size={18} />
      Voltar para o cliente
    </Link>
  );

  // O formulário precisa das agências, então espera a planilha carregar.
  if (data.status === 'loading') return <LoadingState label="Carregando cliente…" rows={4} />;
  if (data.status === 'error') return <ErrorState message={data.errorMessage ?? ''} onRetry={data.reload} />;

  if (!cliente || !defaultValues) {
    return (
      <>
        <Link to="/clientes" className="back-link">
          <Icon name="arrowLeft" size={18} />
          Voltar para a lista
        </Link>
        <h1 className="page-title">Cliente não encontrado</h1>
        <p>
          Não existe cliente com o identificador <strong className="mono">{id}</strong>.
        </p>
      </>
    );
  }

  return (
    <>
      <div className="page-header hero">
        {backLink}
        <div>
          <p className="eyebrow">Cadastro</p>
          <h1 className="page-title">Editar cliente</h1>
          <p className="page-subtitle">
            Campos marcados com <span aria-hidden="true">*</span>
            <span className="sr-only">asterisco</span> são obrigatórios. As alterações ficam salvas
            apenas nesta sessão do navegador.
          </p>
        </div>
      </div>

      <ClienteForm
        // A `key` recria o formulário se outro cliente for aberto nesta rota.
        key={cliente.id}
        defaultValues={defaultValues}
        documentoFixo={cliente.cpfCnpj}
        submitLabel="Salvar alterações"
        resetLabel="Desfazer alterações"
        cancelTo={detalheUrl}
        cancelState={{ from }}
        onSubmit={handleSubmit}
      />
    </>
  );
}
