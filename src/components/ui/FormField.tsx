import { useId, type ReactNode } from 'react';

/** Atributos de acessibilidade que o campo deve repassar ao seu `<input>`. */
export interface FieldA11yProps {
  id: string;
  'aria-invalid': boolean;
  'aria-describedby'?: string;
  'aria-required'?: boolean;
}

interface FormFieldProps {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  className?: string;
  /** Recebe os atributos prontos para ligar label, dica e erro ao input. */
  children: (props: FieldA11yProps) => ReactNode;
}

/**
 * Agrupa rótulo, campo, dica e mensagem de erro, fazendo as ligações de
 * acessibilidade automaticamente: o leitor de tela lê o rótulo, a dica e o
 * erro ao focar o campo.
 */
export function FormField({ label, required, hint, error, className, children }: FormFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`field ${error ? 'field--invalid' : ''} ${className ?? ''}`}>
      <label htmlFor={id} className="field__label">
        {label}
        {required ? (
          <span className="field__required" aria-hidden="true">
            *
          </span>
        ) : (
          <span className="field__optional">(opcional)</span>
        )}
      </label>
      {hint && (
        <p id={hintId} className="field__hint">
          {hint}
        </p>
      )}
      {children({
        id,
        'aria-invalid': Boolean(error),
        'aria-describedby': describedBy,
        'aria-required': required || undefined,
      })}
      {error && (
        <p id={errorId} className="field__error">
          {error}
        </p>
      )}
    </div>
  );
}
