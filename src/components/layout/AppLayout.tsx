import { useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Icon } from '../ui/Icon';

/**
 * Estrutura comum a todas as páginas: link de "pular para o conteúdo",
 * cabeçalho com navegação, área principal e rodapé.
 */
export function AppLayout() {
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const isFirstRender = useRef(true);

  // Numa SPA o navegador não move o foco ao trocar de página. Movemos o foco
  // para o conteúdo principal para que teclado e leitor de tela "comecem"
  // na nova página (exceto no primeiro carregamento).
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    mainRef.current?.focus();
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="app">
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>

      <header className="app-header">
        <div className="container app-header__inner">
          <Link to="/clientes" className="brand" aria-label="Carteira — página inicial">
            <span className="brand__mark" aria-hidden="true">
              <Icon name="wallet" size={20} />
            </span>
            <span className="brand__text">
              <span className="brand__name">Carteira</span>
              <span className="brand__tagline">Painel de clientes</span>
            </span>
          </Link>

          <nav aria-label="Principal" className="app-nav">
            <NavLink to="/clientes" end className="app-nav__link">
              <Icon name="users" size={18} />
              <span>Clientes</span>
            </NavLink>
            <NavLink to="/clientes/novo" className="app-nav__link app-nav__link--cta">
              <Icon name="plus" size={18} />
              <span>
                Novo <span className="hide-sm">cliente</span>
              </span>
            </NavLink>
          </nav>
        </div>
      </header>

      <main id="conteudo" ref={mainRef} tabIndex={-1} className="app-main">
        <div className="container">
          <Outlet />
        </div>
      </main>

      <footer className="app-footer">
        <div className="container">
          Dados lidos em tempo real da planilha. Clientes cadastrados aqui ficam apenas
          em memória e somem ao recarregar a página.
        </div>
      </footer>
    </div>
  );
}
