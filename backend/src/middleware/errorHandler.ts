import type { Request, Response, NextFunction } from 'express';
import { DomainError } from '../domain/errors/DomainErrors';

export class HttpError extends Error {
  constructor(public readonly statusCode: number, message: string) {
    super(message);
    this.name = 'HttpError';
  }
}

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof DomainError) {
    res.status(400).json({ ok: false, error: err.message });
    return;
  }

  if (err instanceof HttpError) {
    res.status(err.statusCode).json({ ok: false, error: err.message });
    return;
  }

  console.error('Unhandled error:', err);
  res.status(500).json({ ok: false, error: 'Erro interno do servidor' });
}
