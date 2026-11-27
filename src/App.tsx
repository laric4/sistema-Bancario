import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { ClienteDetalhePage } from './pages/ClienteDetalhePage';
import { ClientesPage } from './pages/ClientesPage';
import { EditarClientePage } from './pages/EditarClientePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { NovoClientePage } from './pages/NovoClientePage';

/**
 * Rotas da aplicação. "/clientes/novo" é um segmento estático e por isso tem
 * prioridade sobre "/clientes/:id" — não há conflito entre as duas.
 */
const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/clientes" replace /> },
      { path: 'clientes', element: <ClientesPage /> },
      { path: 'clientes/novo', element: <NovoClientePage /> },
      { path: 'clientes/:id', element: <ClienteDetalhePage /> },
      { path: 'clientes/:id/editar', element: <EditarClientePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
