import type { TipoPessoa } from '../types/models';

/** Remove tudo que não for dígito: "123.456.789-01" → "12345678901". */
export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export const CPF_LENGTH = 11;
export const CNPJ_LENGTH = 14;

/**
 * Normaliza um CPF/CNPJ vindo da planilha.
 *
 * Planilhas costumam tratar documentos como números e descartar os zeros à
 * esquerda (ex.: "01010101010" vira "1010101010"). Como nenhum documento
 * válido tem menos de 11 dígitos, completamos com zeros até o tamanho de CPF
 * (até 11 dígitos) ou de CNPJ (12 ou 13 dígitos).
 *
 * @returns o documento só com dígitos e se foi preciso restaurar zeros.
 */
export function normalizeCpfCnpj(raw: string): { value: string; padded: boolean } {
  const digits = onlyDigits(raw);
  if (digits.length === 0 || digits.length > CNPJ_LENGTH) {
    return { value: digits, padded: false };
  }
  const target = digits.length <= CPF_LENGTH ? CPF_LENGTH : CNPJ_LENGTH;
  return { value: digits.padStart(target, '0'), padded: digits.length !== target };
}

/** Descobre o tipo de pessoa pelo tamanho do documento. */
export function getTipoPessoa(cpfCnpj: string): TipoPessoa {
  return onlyDigits(cpfCnpj).length === CNPJ_LENGTH ? 'PJ' : 'PF';
}

/** Documentos com todos os dígitos iguais passam no cálculo, mas são inválidos. */
const hasAllSameDigits = (digits: string) => /^(\d)\1*$/.test(digits);

/**
 * Calcula um dígito verificador pelo módulo 11, usado por CPF e CNPJ.
 * @param weights pesos aplicados a cada dígito, da esquerda para a direita.
 */
function mod11CheckDigit(digits: string, weights: number[]): number {
  const sum = weights.reduce((acc, weight, i) => acc + Number(digits[i]) * weight, 0);
  const rest = sum % 11;
  return rest < 2 ? 0 : 11 - rest;
}

/** Valida um CPF (com ou sem máscara) conferindo os dois dígitos verificadores. */
export function isValidCpf(value: string): boolean {
  const cpf = onlyDigits(value);
  if (cpf.length !== CPF_LENGTH || hasAllSameDigits(cpf)) return false;

  const d1 = mod11CheckDigit(cpf, [10, 9, 8, 7, 6, 5, 4, 3, 2]);
  const d2 = mod11CheckDigit(cpf, [11, 10, 9, 8, 7, 6, 5, 4, 3, 2]);
  return d1 === Number(cpf[9]) && d2 === Number(cpf[10]);
}

/** Valida um CNPJ (com ou sem máscara) conferindo os dois dígitos verificadores. */
export function isValidCnpj(value: string): boolean {
  const cnpj = onlyDigits(value);
  if (cnpj.length !== CNPJ_LENGTH || hasAllSameDigits(cnpj)) return false;

  const d1 = mod11CheckDigit(cnpj, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const d2 = mod11CheckDigit(cnpj, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  return d1 === Number(cnpj[12]) && d2 === Number(cnpj[13]);
}

/** Valida CPF ou CNPJ, escolhendo a regra pelo número de dígitos. */
export function isValidCpfCnpj(value: string): boolean {
  const length = onlyDigits(value).length;
  if (length === CPF_LENGTH) return isValidCpf(value);
  if (length === CNPJ_LENGTH) return isValidCnpj(value);
  return false;
}

/**
 * Aplica a máscara de CPF ou CNPJ progressivamente, enquanto o usuário digita.
 * Até 11 dígitos usa o formato de CPF; acima disso, o de CNPJ.
 */
export function maskCpfCnpj(value: string): string {
  const d = onlyDigits(value).slice(0, CNPJ_LENGTH);
  if (d.length <= CPF_LENGTH) {
    return d
      .replace(/^(\d{3})(\d)/, '$1.$2')
      .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2');
  }
  return d
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
}
