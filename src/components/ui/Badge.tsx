import type { ReactNode } from 'react';

type BadgeTone = 'neutral' | 'primary' | 'accent' | 'success' | 'warning';

interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  /** Texto completo para leitores de tela quando o visível é abreviado (ex.: "PF"). */
  srLabel?: string;
}

export function Badge({ tone = 'neutral', children, srLabel }: BadgeProps) {
  return (
    <span className={`badge badge--${tone}`}>
      {srLabel ? (
        <>
          <span aria-hidden="true">{children}</span>
          <span className="sr-only">{srLabel}</span>
        </>
      ) : (
        children
      )}
    </span>
  );
}
