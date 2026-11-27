import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { fetchBankData, SheetRequestError } from '../services/sheetsClient';
import type { Agencia, BankData, Cliente, Conta } from '../types/models';
import { BankDataContext, type BankDataContextValue, type LoadStatus } from './BankDataContext';

const EMPTY_DATA: BankData = { clientes: [], contas: [], agencias: [], issues: [] };

/** Gera um id único para clientes criados no front-end. */
function generateClienteId(): string {
  return `NOVO-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
}

/**
 * Carrega os dados da planilha e os disponibiliza para toda a aplicação.
 *
 * Os clientes cadastrados pelo formulário ficam num estado separado
 * (`localClientes`): assim, ao atualizar os dados da planilha, eles não se
 * perdem. Como pedido, só desaparecem ao recarregar a página.
 */
export function BankDataProvider({ children }: { children: ReactNode }) {
  const [remote, setRemote] = useState<BankData>(EMPTY_DATA);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [localClientes, setLocalClientes] = useState<Cliente[]>([]);
  // Incrementar este contador dispara uma nova busca no efeito abaixo.
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetchBankData(controller.signal)
      .then((data) => {
        setRemote(data);
        setStatus('success');
        setErrorMessage(null);
        setLastUpdated(new Date());
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return; // componente desmontou: ignora
        console.error('Falha ao carregar dados da planilha', error);
        setErrorMessage(
          error instanceof SheetRequestError
            ? error.message
            : 'Ocorreu um erro inesperado ao processar os dados.',
        );
        setStatus('error');
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsRefreshing(false);
      });

    return () => controller.abort();
  }, [reloadToken]);

  const reload = useCallback(() => {
    // Com dados já na tela, mantém-nos visíveis e mostra só um indicador.
    if (status === 'success') setIsRefreshing(true);
    else setStatus('loading');
    setReloadToken((token) => token + 1);
  }, [status]);

  const addCliente = useCallback((dados: Omit<Cliente, 'id'>): Cliente => {
    const cliente: Cliente = { ...dados, id: generateClienteId() };
    setLocalClientes((current) => [cliente, ...current]);
    return cliente;
  }, []);

  // Índices para consultas rápidas, recalculados só quando os dados mudam.
  const value = useMemo<BankDataContextValue>(() => {
    const clientes = [...localClientes, ...remote.clientes];
    const localIds = new Set(localClientes.map((c) => c.id));
    const clientesById = new Map(clientes.map((c) => [c.id, c]));
    const agenciasByCodigo = new Map<number, Agencia>(remote.agencias.map((a) => [a.codigo, a]));
    const contasByDocumento = new Map<string, Conta[]>();
    for (const conta of remote.contas) {
      const list = contasByDocumento.get(conta.cpfCnpjCliente) ?? [];
      list.push(conta);
      contasByDocumento.set(conta.cpfCnpjCliente, list);
    }

    return {
      status,
      errorMessage,
      isRefreshing,
      lastUpdated,
      clientes,
      contas: remote.contas,
      agencias: remote.agencias,
      issues: remote.issues,
      getCliente: (id) => clientesById.get(id),
      getContasDoCliente: (cpfCnpj) => contasByDocumento.get(cpfCnpj) ?? [],
      getAgencia: (codigo) => agenciasByCodigo.get(codigo),
      getIssuesDoCliente: (cliente) => {
        const contaIds = new Set((contasByDocumento.get(cliente.cpfCnpj) ?? []).map((c) => c.id));
        return remote.issues.filter(
          (issue) =>
            (issue.entidade === 'cliente' && issue.registro === cliente.id) ||
            (issue.entidade === 'conta' && contaIds.has(issue.registro)),
        );
      },
      isClienteLocal: (id) => localIds.has(id),
      addCliente,
      reload,
    };
  }, [remote, localClientes, status, errorMessage, isRefreshing, lastUpdated, addCliente, reload]);

  return <BankDataContext.Provider value={value}>{children}</BankDataContext.Provider>;
}
