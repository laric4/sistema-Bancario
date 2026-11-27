import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { BankDataProvider } from './context/BankDataProvider';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Elemento #root não encontrado no index.html.');

createRoot(rootElement).render(
  <StrictMode>
    {/* O provider fica fora do router: os dados sobrevivem à troca de página. */}
    <BankDataProvider>
      <App />
    </BankDataProvider>
  </StrictMode>,
);
