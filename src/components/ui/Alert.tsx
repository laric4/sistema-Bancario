import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

type AlertVariant = 'info' | 'success' | 'warning' | 'error';

const ICONS: Record<AlertVariant, IconName> = {
  info: 'info',
  success: 'check',
  warning: 'alert',
  error: 'alert',
};

interface AlertProps {
  variant: AlertVariant;
  title: string;
  children?: ReactNode;
  /** Ação opcional (ex.: botão "Tentar novamente"). */
  action?: ReactNode;
}

/**
 * Mensagem de destaque. Erros usam `role="alert"` (anúncio imediato no
 * leitor de tela); as demais variantes usam `role="status"` (anúncio educado).
 */
export function Alert({ variant, title, children, action }: AlertProps) {
  return (
    <div className={`alert alert--${variant}`} role={variant === 'error' ? 'alert' : 'status'}>
      <Icon name={ICONS[variant]} className="alert__icon" />
      <div className="alert__body">
        <p className="alert__title">{title}</p>
        {children && <div className="alert__text">{children}</div>}
      </div>
      {action && <div className="alert__action">{action}</div>}
    </div>
  );
}
