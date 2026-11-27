import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { Alert } from '../components/ui/Alert';
import { FormField } from '../components/ui/FormField';
import { Icon } from '../components/ui/Icon';
import { ErrorState, LoadingState } from '../components/ui/StatusViews';
import { useBankData } from '../context/BankDataContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  createClienteSchema,
  type ClienteFormInput,
  type ClienteFormOutput,
} from '../schemas/clienteSchema';
import { ESTADOS_CIVIS, type Cliente } from '../types/models';
import { maskCpfCnpj } from '../utils/documento';
import { toIsoDate } from '../utils/parse';

const EMPTY_FORM: ClienteFormInput = {
  nome: '',
  nomeSocial: '',
  cpfCnpj: '',
  rg: '',
  dataNascimento: '',
  email: '',
  endereco: '',
  rendaAnual: '',
  patrimonio: '',
  estadoCivil: '',
  codigoAgencia: '',
};

/**
 * Página de cadastro. Só exibe o formulário depois que a planilha carrega,
 * pois a validação depende dos dados existentes (CPFs já usados e agências).
 */
export function NovoClientePage() {
  useDocumentTitle('Novo cliente');
  const data = useBankData();

  return (
    <>
      <Link to="/clientes" className="back-link">
        <Icon name="arrowLeft" size={18} />
        Voltar para a lista
      </Link>
      <div className="page-header">
        <div>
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
      {data.status === 'success' && <NovoClienteForm />}
    </>
  );
}

function NovoClienteForm() {
  const { clientes, agencias, addCliente } = useBankData();
  const navigate = useNavigate();

  const schema = useMemo(
    () =>
      createClienteSchema({
        documentosExistentes: new Set(clientes.map((c) => c.cpfCnpj)),
        codigosAgencia: new Set(agencias.map((a) => a.codigo)),
      }),
    [clientes, agencias],
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, submitCount },
  } = useForm<ClienteFormInput, unknown, ClienteFormOutput>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY_FORM,
    // Valida ao sair do campo e, depois do primeiro erro, a cada digitação.
    mode: 'onTouched',
  });

  const onSubmit = (values: ClienteFormOutput) => {
    // A anotação garante, em tempo de compilação, que o schema produz
    // exatamente os campos da interface Cliente (exceto o id, gerado no front).
    const dados: Omit<Cliente, 'id'> = values;
    const cliente = addCliente(dados);
    navigate(`/clientes/${encodeURIComponent(cliente.id)}`, { state: { created: true } });
  };

  // Aplica a máscara de CPF/CNPJ antes do react-hook-form ler o valor.
  const cpfField = register('cpfCnpj');
  const errorCount = Object.keys(errors).length;
  const today = toIsoDate(new Date());

  return (
    <form className="form card" onSubmit={handleSubmit(onSubmit)} noValidate>
      {submitCount > 0 && errorCount > 0 && (
        <Alert variant="warning" title={`Revise ${errorCount === 1 ? '1 campo' : `${errorCount} campos`} antes de salvar`}>
          Os campos com problema estão destacados abaixo.
        </Alert>
      )}

      <fieldset className="form__section">
        <legend className="form__legend">Identificação</legend>
        <div className="form__grid">
          <FormField label="Nome completo ou razão social" required error={errors.nome?.message} className="span-2">
            {(a11y) => <input {...a11y} {...register('nome')} className="input" autoComplete="name" />}
          </FormField>

          <FormField
            label="Nome social"
            hint="Como a pessoa prefere ser chamada, se diferente do nome civil."
            error={errors.nomeSocial?.message}
          >
            {(a11y) => <input {...a11y} {...register('nomeSocial')} className="input" />}
          </FormField>

          <FormField
            label="CPF ou CNPJ"
            required
            hint="Somente números; a formatação é automática."
            error={errors.cpfCnpj?.message}
          >
            {(a11y) => (
              <input
                {...a11y}
                {...cpfField}
                onChange={(event) => {
                  event.target.value = maskCpfCnpj(event.target.value);
                  return cpfField.onChange(event);
                }}
                className="input mono"
                inputMode="numeric"
                autoComplete="off"
                placeholder="000.000.000-00"
              />
            )}
          </FormField>

          <FormField label="RG" hint="Para empresas, pode ficar em branco." error={errors.rg?.message}>
            {(a11y) => <input {...a11y} {...register('rg')} className="input" autoComplete="off" />}
          </FormField>

          <FormField
            label="Data de nascimento ou fundação"
            required
            error={errors.dataNascimento?.message}
          >
            {(a11y) => (
              <input {...a11y} {...register('dataNascimento')} type="date" max={today} className="input" />
            )}
          </FormField>

          <FormField label="Estado civil" required error={errors.estadoCivil?.message}>
            {(a11y) => (
              <select {...a11y} {...register('estadoCivil')} className="input">
                <option value="">Selecione…</option>
                {ESTADOS_CIVIS.map((estado) => (
                  <option key={estado} value={estado}>
                    {estado}
                  </option>
                ))}
              </select>
            )}
          </FormField>
        </div>
      </fieldset>

      <fieldset className="form__section">
        <legend className="form__legend">Contato</legend>
        <div className="form__grid">
          <FormField label="E-mail" required error={errors.email?.message}>
            {(a11y) => (
              <input {...a11y} {...register('email')} type="email" className="input" autoComplete="email" />
            )}
          </FormField>

          <FormField
            label="Endereço"
            required
            hint="Rua, número, cidade e estado."
            error={errors.endereco?.message}
            className="span-2"
          >
            {(a11y) => (
              <input {...a11y} {...register('endereco')} className="input" autoComplete="street-address" />
            )}
          </FormField>
        </div>
      </fieldset>

      <fieldset className="form__section">
        <legend className="form__legend">Financeiro e relacionamento</legend>
        <div className="form__grid">
          <FormField label="Renda anual (R$)" required hint="Ex.: 85.000,00" error={errors.rendaAnual?.message}>
            {(a11y) => (
              <input {...a11y} {...register('rendaAnual')} className="input num" inputMode="decimal" />
            )}
          </FormField>

          <FormField label="Patrimônio (R$)" required hint="Ex.: 250.000,00" error={errors.patrimonio?.message}>
            {(a11y) => (
              <input {...a11y} {...register('patrimonio')} className="input num" inputMode="decimal" />
            )}
          </FormField>

          <FormField label="Agência" required error={errors.codigoAgencia?.message} className="span-2">
            {(a11y) => (
              <select {...a11y} {...register('codigoAgencia')} className="input">
                <option value="">Selecione…</option>
                {agencias.map((agencia) => (
                  <option key={agencia.id} value={agencia.codigo}>
                    {agencia.codigo} · {agencia.nome}
                  </option>
                ))}
              </select>
            )}
          </FormField>
        </div>
      </fieldset>

      <div className="form__actions">
        <button type="button" className="btn btn--ghost" onClick={() => reset(EMPTY_FORM)}>
          Limpar formulário
        </button>
        <button type="submit" className="btn btn--cta" disabled={isSubmitting}>
          <Icon name="check" size={18} />
          Cadastrar cliente
        </button>
      </div>
    </form>
  );
}
