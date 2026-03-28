import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Badge } from './Badge';

describe('Badge', () => {
  it('renders children text', () => {
    render(<Badge variant="success">ATIVO</Badge>);
    expect(screen.getByText('ATIVO')).toBeInTheDocument();
  });

  it('applies success variant color', () => {
    render(<Badge variant="success">OK</Badge>);
    const badge = screen.getByText('OK');
    expect(badge.style.color).toBe('var(--green)');
  });

  it('applies danger variant color', () => {
    render(<Badge variant="danger">ERRO</Badge>);
    const badge = screen.getByText('ERRO');
    expect(badge.style.color).toBe('var(--red)');
  });

  it('applies warning variant color', () => {
    render(<Badge variant="warning">PENDENTE</Badge>);
    const badge = screen.getByText('PENDENTE');
    expect(badge.style.color).toBe('var(--yellow)');
  });

  it('applies info variant color', () => {
    render(<Badge variant="info">INFO</Badge>);
    const badge = screen.getByText('INFO');
    expect(badge.style.color).toBe('var(--cyan)');
  });
});
