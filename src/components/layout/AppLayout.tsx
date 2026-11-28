import { useEffect, useRef, useState } from 'react';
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
  // Permite fechar o aviso do botão "Sair" com Esc, sem mover o foco.
  const [logoutTipDismissed, setLogoutTipDismissed] = useState(false);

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
          <Link to="/clientes" className="brand" aria-label="Painel de clientes — página inicial">
            <span className="brand__mark" aria-hidden="true">
              <Icon name="wallet" size={20} />
            </span>
            <span className="brand__name">Painel de clientes</span>
          </Link>

          <div className="app-header__end">
            <nav aria-label="Principal" className="app-nav">
              <NavLink to="/clientes" end className="app-nav__link">
                <Icon name="users" size={18} />
                <span>Clientes</span>
              </NavLink>
            </nav>

            {/* Botão apenas visual (extra de design): o sistema não tem login,
                então ele não executa nenhuma ação. O aviso aparece ao passar
                o mouse ou focar pelo teclado, e é lido pelo leitor de tela. */}
            <span
              className={`logout ${logoutTipDismissed ? 'logout--dismissed' : ''}`}
              onMouseLeave={() => setLogoutTipDismissed(false)}
            >
              <button
                type="button"
                className="logout__button"
                aria-disabled="true"
                aria-describedby="logout-aviso"
                onKeyDown={(event) => {
                  if (event.key === 'Escape') setLogoutTipDismissed(true);
                }}
                onBlur={() => setLogoutTipDismissed(false)}
              >
                <Icon name="logout" size={16} />
                <span>Sair</span>
              </button>
              <span id="logout-aviso" role="tooltip" className="logout__tooltip">
                Apenas ilustrativo: um extra de design. O sistema não tem login.
              </span>
            </span>
          </div>
        </div>
      </header>

      <main id="conteudo" ref={mainRef} tabIndex={-1} className="app-main">
        <div className="container">
          <Outlet />
        </div>
      </main>

      <footer className="app-footer">
        <div className="container app-footer__inner">
          <p className="app-footer__note">
            <span className="app-footer__dot" aria-hidden="true" />
            Dados lidos em tempo real da planilha.
          </p>
        </div>
      </footer>
    </div>
  );
}
