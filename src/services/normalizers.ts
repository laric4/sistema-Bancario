/**
 * Normalização dos dados da planilha.
 *
 * Transforma as linhas cruas do CSV (só texto) nos modelos tipados do
 * sistema. Como a planilha pode ser editada por qualquer pessoa a qualquer
 * momento, nada é presumido: cada campo é validado e, quando há algo fora
 * do esperado, aplicamos uma política explícita e registramos uma
 * `DataIssue` para que o problema fique visível na interface.
 *
 * Políticas adotadas:
 * - Registro sem os campos essenciais (nome e documento do cliente, código
 *   da agência, dono da conta) → descartado, pois não pode ser exibido.
 * - CPF/CNPJ sem zeros à esquerda → zeros restaurados (correção automática).
 * - Número ilegível → assume 0. Data ilegível → "Data inválida" na tela.
 * - Valor de lista desconhecido (estado civil, tipo de conta) → reconhece
 *   variações (gênero, acento, caixa) e, se não der, usa um valor padrão.
 * - Id ausente ou repetido → gera um id único, para não quebrar a navegação.
 * - Referências quebradas (agência inexistente, conta sem cliente) → mantém
 *   os registros e avisa.
 */
import {
  ESTADOS_CIVIS,
  type Agencia,
  type BankData,
  type Cliente,
  type Conta,
  type DataIssue,
  type EstadoCivil,
  type TipoConta,
} from '../types/models';
import { CNPJ_LENGTH, CPF_LENGTH, normalizeCpfCnpj } from '../utils/documento';
import { parseDate, parseNumber } from '../utils/parse';
import { normalizeText } from '../utils/text';
import { readField, type CsvRow } from './csv';

type Entidade = DataIssue['entidade'];

/** Acumula as inconsistências encontradas durante a normalização. */
class IssueCollector {
  readonly issues: DataIssue[] = [];

  info(entidade: Entidade, registro: string, mensagem: string) {
    this.issues.push({ entidade, registro, severidade: 'info', mensagem });
  }

  aviso(entidade: Entidade, registro: string, mensagem: string) {
    this.issues.push({ entidade, registro, severidade: 'aviso', mensagem });
  }
}

/** Número da linha na planilha (a linha 1 é o cabeçalho). */
const lineNumber = (index: number) => index + 2;

/**
 * Garante ids únicos: se um id se repetir, recebe um sufixo ("CLI-001-2").
 * Ids duplicados quebrariam a rota de detalhes e as `key` do React.
 */
function createIdRegistry(entidade: Entidade, collector: IssueCollector) {
  const used = new Set<string>();
  return (rawId: string, index: number): string => {
    let id = rawId || `${entidade.toUpperCase()}-LINHA-${lineNumber(index)}`;
    if (!rawId) collector.info(entidade, id, `Linha ${lineNumber(index)} sem id; id gerado.`);

    if (used.has(id)) {
      let suffix = 2;
      while (used.has(`${id}-${suffix}`)) suffix += 1;
      collector.aviso(entidade, `${id}-${suffix}`, `Id "${id}" repetido; renomeado para "${id}-${suffix}".`);
      id = `${id}-${suffix}`;
    }
    used.add(id);
    return id;
  };
}

/** Lê um número; se for ilegível, usa 0 e registra o problema. */
function readNumber(
  row: CsvRow,
  column: string,
  ctx: { entidade: Entidade; registro: string; collector: IssueCollector },
): number {
  const raw = readField(row, column);
  const value = parseNumber(raw);
  if (Number.isNaN(value)) {
    ctx.collector.aviso(ctx.entidade, ctx.registro, `Campo "${column}" inválido ("${raw}"); considerado 0.`);
    return 0;
  }
  return value;
}

/** Variações aceitas para cada estado civil (sem acento e em minúsculas). */
const ESTADO_CIVIL_ALIASES: Record<string, EstadoCivil> = {
  solteiro: 'Solteiro',
  solteira: 'Solteiro',
  casado: 'Casado',
  casada: 'Casado',
  viuvo: 'Viúvo',
  viuva: 'Viúvo',
  divorciado: 'Divorciado',
  divorciada: 'Divorciado',
};

export function parseEstadoCivil(raw: string): EstadoCivil | null {
  return ESTADO_CIVIL_ALIASES[normalizeText(raw)] ?? null;
}

export function parseTipoConta(raw: string): TipoConta | null {
  const value = normalizeText(raw);
  if (value.startsWith('corrente')) return 'corrente';
  if (value.startsWith('poupanca')) return 'poupanca';
  return null;
}

/** Validação simples de formato de e-mail (apenas para sinalizar problemas). */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeAgencias(rows: CsvRow[], collector = new IssueCollector()): Agencia[] {
  const nextId = createIdRegistry('agencia', collector);
  const agencias: Agencia[] = [];

  rows.forEach((row, index) => {
    const codigo = parseNumber(readField(row, 'codigo'));
    if (!Number.isInteger(codigo)) {
      collector.aviso('agencia', `linha ${lineNumber(index)}`, 'Agência sem código válido; ignorada.');
      return;
    }
    const id = nextId(readField(row, 'id'), index);
    agencias.push({
      id,
      codigo,
      nome: readField(row, 'nome') || `Agência ${codigo}`,
      endereco: readField(row, 'endereco'),
    });
  });

  return agencias;
}

export function normalizeClientes(rows: CsvRow[], collector = new IssueCollector()): Cliente[] {
  const nextId = createIdRegistry('cliente', collector);
  const clientes: Cliente[] = [];

  rows.forEach((row, index) => {
    const nome = readField(row, 'nome');
    const documento = normalizeCpfCnpj(readField(row, 'cpfCnpj'));

    // Sem nome ou documento não há como identificar o cliente.
    if (!nome || !documento.value) {
      collector.aviso('cliente', `linha ${lineNumber(index)}`, 'Cliente sem nome ou CPF/CNPJ; ignorado.');
      return;
    }

    const id = nextId(readField(row, 'id'), index);
    const ctx = { entidade: 'cliente' as const, registro: id, collector };

    if (documento.padded) {
      collector.info('cliente', id, `CPF/CNPJ "${readField(row, 'cpfCnpj')}" estava sem zeros à esquerda; corrigido.`);
    }
    const length = documento.value.length;
    if (length !== CPF_LENGTH && length !== CNPJ_LENGTH) {
      collector.aviso('cliente', id, `CPF/CNPJ com ${length} dígitos; o esperado é 11 ou 14.`);
    }

    const rawData = readField(row, 'dataNascimento');
    const dataNascimento = parseDate(rawData);
    if (!dataNascimento) collector.aviso('cliente', id, `Data de nascimento inválida ("${rawData}").`);

    const rawEstadoCivil = readField(row, 'estadoCivil');
    let estadoCivil = parseEstadoCivil(rawEstadoCivil);
    if (!estadoCivil) {
      estadoCivil = ESTADOS_CIVIS[0];
      collector.aviso('cliente', id, `Estado civil "${rawEstadoCivil}" desconhecido; exibido como "${estadoCivil}".`);
    }

    const email = readField(row, 'email').toLowerCase();
    if (!EMAIL_PATTERN.test(email)) collector.aviso('cliente', id, `E-mail com formato inválido ("${email}").`);

    const codigoAgencia = parseNumber(readField(row, 'codigoAgencia'));

    clientes.push({
      id,
      cpfCnpj: documento.value,
      // Campos opcionais: string vazia na planilha vira `undefined`.
      rg: readField(row, 'rg') || undefined,
      dataNascimento: dataNascimento ?? new Date(Number.NaN),
      nome,
      nomeSocial: readField(row, 'nomeSocial') || undefined,
      email,
      endereco: readField(row, 'endereco'),
      rendaAnual: readNumber(row, 'rendaAnual', ctx),
      patrimonio: readNumber(row, 'patrimonio', ctx),
      estadoCivil,
      // Código ilegível vira NaN e cai no aviso de "agência não encontrada".
      codigoAgencia: Number.isInteger(codigoAgencia) ? codigoAgencia : Number.NaN,
    });
  });

  return clientes;
}

export function normalizeContas(rows: CsvRow[], collector = new IssueCollector()): Conta[] {
  const nextId = createIdRegistry('conta', collector);
  const contas: Conta[] = [];

  rows.forEach((row, index) => {
    const documento = normalizeCpfCnpj(readField(row, 'cpfCnpjCliente'));
    if (!documento.value) {
      collector.aviso('conta', `linha ${lineNumber(index)}`, 'Conta sem CPF/CNPJ do titular; ignorada.');
      return;
    }

    const id = nextId(readField(row, 'id'), index);
    const ctx = { entidade: 'conta' as const, registro: id, collector };

    const rawTipo = readField(row, 'tipo');
    let tipo = parseTipoConta(rawTipo);
    if (!tipo) {
      tipo = 'corrente';
      collector.aviso('conta', id, `Tipo de conta "${rawTipo}" desconhecido; exibido como "corrente".`);
    }

    const limiteCredito = readNumber(row, 'limiteCredito', ctx);
    const creditoDisponivel = readNumber(row, 'creditoDisponivel', ctx);
    if (creditoDisponivel > limiteCredito) {
      collector.aviso('conta', id, 'Crédito disponível maior que o limite de crédito.');
    }

    contas.push({
      id,
      cpfCnpjCliente: documento.value,
      tipo,
      saldo: readNumber(row, 'saldo', ctx),
      limiteCredito,
      creditoDisponivel,
    });
  });

  return contas;
}

/**
 * Normaliza as três tabelas e verifica as referências entre elas
 * (cliente → agência e conta → cliente).
 */
export function normalizeBankData(raw: {
  clientes: CsvRow[];
  contas: CsvRow[];
  agencias: CsvRow[];
}): BankData {
  const collector = new IssueCollector();
  const agencias = normalizeAgencias(raw.agencias, collector);
  const clientes = normalizeClientes(raw.clientes, collector);
  const contas = normalizeContas(raw.contas, collector);

  const codigosAgencia = new Set(agencias.map((a) => a.codigo));
  const documentos = new Map<string, string>(); // CPF/CNPJ → id do primeiro cliente

  for (const cliente of clientes) {
    if (!codigosAgencia.has(cliente.codigoAgencia)) {
      collector.aviso('cliente', cliente.id, `Agência de código ${cliente.codigoAgencia} não encontrada.`);
    }
    const existing = documentos.get(cliente.cpfCnpj);
    if (existing) {
      collector.aviso('cliente', cliente.id, `CPF/CNPJ repetido; também pertence a ${existing}.`);
    } else {
      documentos.set(cliente.cpfCnpj, cliente.id);
    }
  }

  for (const conta of contas) {
    if (!documentos.has(conta.cpfCnpjCliente)) {
      collector.aviso('conta', conta.id, 'Conta sem cliente correspondente; não é exibida em nenhum cliente.');
    }
  }

  return { clientes, contas, agencias, issues: collector.issues };
}
