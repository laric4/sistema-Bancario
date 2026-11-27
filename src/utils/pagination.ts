/** Quantidade máxima de números de página exibidos ao mesmo tempo. */
const MAX_VISIBLE_PAGES = 5;

/**
 * Calcula a "janela" de páginas exibidas: até 5 números seguidos, com a
 * página atual centralizada sempre que possível.
 * Ex.: 10 páginas → na 1ª: 1 2 3 4 5 · na 7ª: 5 6 7 8 9 · na 10ª: 6 7 8 9 10.
 */
export function getVisiblePages(current: number, total: number, max = MAX_VISIBLE_PAGES): number[] {
  const count = Math.min(max, total);
  // Começa duas páginas antes da atual, sem passar do início nem do fim.
  const start = Math.min(Math.max(1, current - Math.floor(count / 2)), total - count + 1);
  return Array.from({ length: count }, (_, i) => start + i);
}
