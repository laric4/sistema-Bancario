import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { useBankData } from '../../context/BankDataContext';
import {
  createClienteSchema,
  type ClienteFormInput,
  type ClienteFormOutput,
} from '../../schemas/clienteSchema';
import { ESTADOS_CIVIS } from '../../types/models';
import { maskCpfCnpj } from '../../utils/documento';
import { toIsoDate } from '../../utils/parse';
import { Alert } from '../ui/Alert';
import { FormField } from '../ui/FormField';
import { Icon } from '../ui/Icon';

interface ClienteFormProps {
  /** Valores iniciais: vazios no cadastro, os do cliente na edição. */
  defaultValues: ClienteFormInput;
  /**
   * Só na edição: CPF/CNPJ do cliente, que fica travado. As contas são
   * ligadas ao cliente pelo documento, então mudá-lo as desvincularia.
   */
  documentoFixo?: string;
  submitLabel: string;
  /** Texto do botão que volta o formulário aos valores iniciais. */
  resetLabel: string;
  /** Se informado, exibe um botão "Cancelar" que leva a este endereço. */
  cancelTo?: string;
  /** Estado de navegação enviado junto com o "Cancelar". */
  cancelState?: unknown;
  /** Recebe os dados já validados e convertidos para os tipos de `Cliente`. */
  onSubmit: (values: ClienteFormOutput) => void;
}

/**
 * Formulário de cliente, usado tanto no cadastro quanto na edição.
 * Deve ser exibido só depois que a planilha carregar, pois a validação
 * depende dos dados existentes (CPFs já usados e agências).
 */
export function ClienteForm({
  defaultValues,
  documentoFixo,
  submitLabel,
  resetLabel,
  cancelTo,
  cancelState,
  onSubmit,
}: ClienteFormProps) {
  const { clientes, agencias } = useBankData();
  const isEdicao = documentoFixo !== undefined;

  const schema = useMemo(
    () =>
      createClienteSchema({
        documentosExistentes: new Set(clientes.map((c) => c.cpfCnpj)),
        codigosAgencia: new Set(agencias.map((a) => a.codigo)),
        documentoFixo,
      }),
    [clientes, agencias, documentoFixo],
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, submitCount },
  } = useForm<ClienteFormInput, unknown, ClienteFormOutput>({
    resolver: zodResolver(schema),
    defaultValues,
    // Valida ao sair do campo e, depois do primeiro erro, a cada digitação.
    mode: 'onTouched',
  });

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
            hint={
              isEdicao
                ? 'Não pode ser alterado: as contas do cliente são vinculadas a ele.'
                : 'Somente números; a formatação é automática.'
            }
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
                // `readOnly` (e não `disabled`) para o campo continuar
                // focável e ser lido pelo leitor de tela.
                readOnly={isEdicao}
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
        {cancelTo && (
          <Link to={cancelTo} state={cancelState} className="btn btn--ghost">
            Cancelar
          </Link>
        )}
        <button type="button" className="btn btn--ghost" onClick={() => reset(defaultValues)}>
          {resetLabel}
        </button>
        <button type="submit" className="btn btn--cta" disabled={isSubmitting}>
          <Icon name="check" size={18} />
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
