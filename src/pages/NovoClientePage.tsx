import { Link, useNavigate } from 'react-router-dom';
import { ClienteForm } from '../components/clientes/ClienteForm';
import { Icon } from '../components/ui/Icon';
import { ErrorState, LoadingState } from '../components/ui/StatusViews';
import { useBankData } from '../context/BankDataContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { EMPTY_CLIENTE_FORM, type ClienteFormOutput } from '../schemas/clienteSchema';
import type { Cliente } from '../types/models';

/**
 * Página de cadastro. Só exibe o formulário depois que a planilha carrega,
 * pois a validação depende dos dados existentes (CPFs já usados e agências).
 */
export function NovoClientePage() {
  useDocumentTitle('Novo cliente');
  const data = useBankData();
  const navigate = useNavigate();

  const handleSubmit = (values: ClienteFormOutput) => {
    // A anotação garante, em tempo de compilação, que o schema produz
    // exatamente os campos da interface Cliente (exceto o id, gerado no front).
    const dados: Omit<Cliente, 'id'> = values;
    const cliente = data.addCliente(dados);
    navigate(`/clientes/${encodeURIComponent(cliente.id)}`, { state: { created: true } });
  };

  return (
    <>
      <div className="page-header hero">
        <Link to="/clientes" className="back-link">
          <Icon name="arrowLeft" size={18} />
          Voltar para a lista
        </Link>
        <div>
          <p className="eyebrow">Cadastro</p>
          <h1 className="page-title">Novo cliente</h1>
          <p className="page-subtitle">
            Campos marcados com <span aria-hidden="true">*</span>
            <span className="sr-only">asterisco</span> são obrigatórios. O cadastro fica salvo
            apenas nesta sessão do navegador.
          </p>
        </div>
      </div>

      {data.status === 'loading' && <LoadingState label="Carregando agências…" rows={4} />}
      {data.status === 'error' && <ErrorState message={data.errorMessage ?? ''} onRetry={data.reload} />}
      {data.status === 'success' && (
        <ClienteForm
          defaultValues={EMPTY_CLIENTE_FORM}
          submitLabel="Cadastrar cliente"
          resetLabel="Limpar formulário"
          onSubmit={handleSubmit}
        />
      )}
    </>
  );
}
