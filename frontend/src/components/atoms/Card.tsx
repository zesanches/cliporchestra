import type { ReactNode, CSSProperties } from 'react';

interface CardProps {
  children: ReactNode;
  style?: CSSProperties;
}

export function Card({ children, style }: CardProps) {
  return <div className="card" style={style}>{children}</div>;
}

interface CardHeaderProps {
  children: ReactNode;
}

function CardHeader({ children }: CardHeaderProps) {
  return <h2>{children}</h2>;
}

Card.Header = CardHeader;
