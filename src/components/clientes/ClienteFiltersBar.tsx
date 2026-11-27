import { useId } from 'react';
import { ESTADOS_CIVIS, type Agencia } from '../../types/models';
import {
  isEstadoCivil,
  isOrdenacao,
  isTipoPessoa,
  ORDENACOES,
  type ClienteFilters,
} from '../../utils/filterClientes';
import { Icon } from '../ui/Icon';

interface ClienteFiltersBarProps {
  filters: ClienteFilters;
  agencias: Agencia[];
  hasActiveFilters: boolean;
  onChange: <K extends keyof ClienteFilters>(key: K, value: ClienteFilters[K]) => void;
  onClear: () => void;
}

/** Campo de busca + filtros por agência, tipo de pessoa e estado civil. */
export function ClienteFiltersBar({
  filters,
  agencias,
  hasActiveFilters,
  onChange,
  onClear,
}: ClienteFiltersBarProps) {
  const id = useId();

  return (
    <search className="filters" aria-label="Buscar e filtrar clientes">
      <div className="filters__search">
        <label htmlFor={`${id}-busca`} className="filters__label">
          Buscar por nome ou CPF/CNPJ
        </label>
        <div className="input-icon">
          <Icon name="search" className="input-icon__icon" />
          <input
            id={`${id}-busca`}
            type="search"
            className="input"
            placeholder="Ex.: Ana Souza ou 111.222.333-44"
            value={filters.busca}
            onChange={(event) => onChange('busca', event.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
        </div>
      </div>

      <div className="filters__field">
        <label htmlFor={`${id}-agencia`} className="filters__label">
          Agência
        </label>
        <select
          id={`${id}-agencia`}
          className="input"
          value={filters.codigoAgencia ?? ''}
          onChange={(event) =>
            onChange('codigoAgencia', event.target.value ? Number(event.target.value) : null)
          }
        >
          <option value="">Todas</option>
          {agencias.map((agencia) => (
            <option key={agencia.id} value={agencia.codigo}>
              {agencia.nome} ({agencia.codigo})
            </option>
          ))}
        </select>
      </div>

      <div className="filters__field">
        <label htmlFor={`${id}-tipo`} className="filters__label">
          Tipo de pessoa
        </label>
        <select
          id={`${id}-tipo`}
          className="input"
          value={filters.tipoPessoa ?? ''}
          onChange={(event) =>
            onChange('tipoPessoa', isTipoPessoa(event.target.value) ? event.target.value : null)
          }
        >
          <option value="">Todas</option>
          <option value="PF">Pessoa física</option>
          <option value="PJ">Pessoa jurídica</option>
        </select>
      </div>

      <div className="filters__field">
        <label htmlFor={`${id}-estado`} className="filters__label">
          Estado civil
        </label>
        <select
          id={`${id}-estado`}
          className="input"
          value={filters.estadoCivil ?? ''}
          onChange={(event) =>
            onChange('estadoCivil', isEstadoCivil(event.target.value) ? event.target.value : null)
          }
        >
          <option value="">Todos</option>
          {ESTADOS_CIVIS.map((estado) => (
            <option key={estado} value={estado}>
              {estado}
            </option>
          ))}
        </select>
      </div>

      <div className="filters__field">
        <label htmlFor={`${id}-ordem`} className="filters__label">
          Ordenar por
        </label>
        <select
          id={`${id}-ordem`}
          className="input"
          value={filters.ordenacao}
          onChange={(event) => {
            if (isOrdenacao(event.target.value)) onChange('ordenacao', event.target.value);
          }}
        >
          {Object.entries(ORDENACOES).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {hasActiveFilters && (
        <button type="button" className="btn btn--ghost filters__clear" onClick={onClear}>
          <Icon name="x" size={18} />
          Limpar filtros
        </button>
      )}
    </search>
  );
}
