import { z } from 'zod';
import { ESTADOS_CIVIS, type Cliente } from '../types/models';
import { CNPJ_LENGTH, CPF_LENGTH, isValidCpfCnpj, maskCpfCnpj, onlyDigits } from '../utils/documento';
import { parseDate, parseNumber, toIsoDate } from '../utils/parse';

/**
 * Validação do formulário de cadastro de cliente (Zod).
 *
 * Todos os campos entram como texto (é o que o HTML fornece) e saem já
 * convertidos para os tipos da interface `Cliente`: o resultado validado
 * pode ser salvo diretamente, sem conversões espalhadas pelos componentes.
 */

/** Campo monetário: aceita "85000", "85.000,00" ou "85000.50". */
const moneyField = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `Informe ${label}.`)
    .transform(parseNumber)
    .pipe(
      z
        .number({ error: 'Informe um valor numérico, como 85.000,00.' })
        .nonnegative('O valor não pode ser negativo.')
        .max(1e12, 'Valor acima do limite permitido.'),
    );

/** Campo opcional: texto vazio vira `undefined`, como na interface. */
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Use no máximo ${max} caracteres.`)
    .transform((value) => value || undefined);

const MIN_YEAR = 1900;

interface SchemaContext {
  /** CPFs/CNPJs já cadastrados (só dígitos), para impedir duplicidade. */
  documentosExistentes: ReadonlySet<string>;
  /** Códigos das agências existentes. */
  codigosAgencia: ReadonlySet<number>;
  /**
   * Na edição, o CPF/CNPJ não pode mudar (as contas são ligadas a ele).
   * Quando informado, o campo é ignorado e este valor é mantido como está,
   * mesmo que o documento original da planilha tenha dígitos inválidos.
   */
  documentoFixo?: string;
}

/**
 * Cria o schema com base nos dados atuais. É uma função (e não uma
 * constante) porque as regras de duplicidade e de agência dependem dos dados
 * carregados da planilha.
 */
export function createClienteSchema({
  documentosExistentes,
  codigosAgencia,
  documentoFixo,
}: SchemaContext) {
  const novoDocumento = z
    .string()
    .transform(onlyDigits)
    // `superRefine` permite emitir uma única mensagem, a mais relevante.
    .superRefine((digits, ctx) => {
      if (digits.length !== CPF_LENGTH && digits.length !== CNPJ_LENGTH) {
        ctx.addIssue({ code: 'custom', message: 'Informe um CPF (11 dígitos) ou CNPJ (14 dígitos).' });
      } else if (!isValidCpfCnpj(digits)) {
        ctx.addIssue({ code: 'custom', message: 'CPF/CNPJ inválido. Confira os dígitos.' });
      } else if (documentosExistentes.has(digits)) {
        ctx.addIssue({ code: 'custom', message: 'Já existe um cliente com este CPF/CNPJ.' });
      }
    });

  return z.object({
    nome: z
      .string()
      .trim()
      .min(3, 'Informe o nome completo (mínimo de 3 caracteres).')
      .max(120, 'Use no máximo 120 caracteres.'),

    nomeSocial: optionalText(120),

    // Na edição, mantém o documento original; no cadastro, valida o digitado.
    cpfCnpj: documentoFixo !== undefined ? z.string().transform(() => documentoFixo) : novoDocumento,

    rg: optionalText(20),

    dataNascimento: z
      .string()
      .min(1, 'Informe a data.')
      .transform((value, ctx) => {
        const date = parseDate(value);
        if (!date) {
          ctx.addIssue({ code: 'custom', message: 'Data inválida.' });
          return z.NEVER;
        }
        if (date > new Date()) {
          ctx.addIssue({ code: 'custom', message: 'A data não pode estar no futuro.' });
          return z.NEVER;
        }
        if (date.getFullYear() < MIN_YEAR) {
          ctx.addIssue({ code: 'custom', message: `Informe uma data a partir de ${MIN_YEAR}.` });
          return z.NEVER;
        }
        return date;
      }),

    email: z
      .string()
      .trim()
      .toLowerCase()
      .min(1, 'Informe o e-mail.')
      .pipe(z.email('Informe um e-mail válido, como nome@exemplo.com.')),

    endereco: z
      .string()
      .trim()
      .min(5, 'Informe o endereço completo.')
      .max(200, 'Use no máximo 200 caracteres.'),

    rendaAnual: moneyField('a renda anual'),
    patrimonio: moneyField('o patrimônio'),

    estadoCivil: z.string().pipe(z.enum(ESTADOS_CIVIS, { error: 'Selecione o estado civil.' })),

    codigoAgencia: z
      .string()
      .min(1, 'Selecione a agência.')
      .transform(Number)
      .refine((codigo) => codigosAgencia.has(codigo), 'Selecione uma agência válida.'),
  });
}

export type ClienteSchema = ReturnType<typeof createClienteSchema>;
/** Valores do formulário (tudo texto). */
export type ClienteFormInput = z.input<ClienteSchema>;
/** Valores validados, já com os tipos da interface `Cliente`. */
export type ClienteFormOutput = z.output<ClienteSchema>;

/** Formulário vazio, usado no cadastro. */
export const EMPTY_CLIENTE_FORM: ClienteFormInput = {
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

/** Número no formato brasileiro ("85.000,00"), que o schema sabe ler de volta. */
const formatMoneyInput = (value: number) =>
  Number.isFinite(value)
    ? value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : '';

/**
 * Converte um cliente existente nos valores de texto do formulário (edição).
 * Valores inválidos vindos da planilha (data ilegível, agência ausente)
 * viram campos vazios, para que a validação peça o preenchimento correto.
 */
export function clienteToFormInput(cliente: Cliente): ClienteFormInput {
  const dataValida = !Number.isNaN(cliente.dataNascimento.getTime());
  return {
    nome: cliente.nome,
    nomeSocial: cliente.nomeSocial ?? '',
    cpfCnpj: maskCpfCnpj(cliente.cpfCnpj),
    rg: cliente.rg ?? '',
    dataNascimento: dataValida ? toIsoDate(cliente.dataNascimento) : '',
    email: cliente.email,
    endereco: cliente.endereco,
    rendaAnual: formatMoneyInput(cliente.rendaAnual),
    patrimonio: formatMoneyInput(cliente.patrimonio),
    estadoCivil: cliente.estadoCivil,
    codigoAgencia: Number.isNaN(cliente.codigoAgencia) ? '' : String(cliente.codigoAgencia),
  };
}
