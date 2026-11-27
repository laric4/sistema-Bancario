import { useEffect } from 'react';

const APP_NAME = 'Carteira';

/**
 * Atualiza o título da aba. Importante para acessibilidade: leitores de tela
 * anunciam o título ao trocar de página numa aplicação de página única.
 */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · ${APP_NAME}`;
  }, [title]);
}
