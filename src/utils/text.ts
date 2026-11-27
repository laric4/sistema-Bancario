/**
 * Normaliza texto para comparações: minúsculas, sem acentos e sem espaços
 * nas pontas. Assim "JOÃO" e "joao" são considerados iguais na busca.
 */
export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/** Iniciais para o avatar: "Ana Souza" → "AS", "Padaria" → "PA". */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return (parts[0]![0]! + parts[parts.length - 1]![0]!).toUpperCase();
}
