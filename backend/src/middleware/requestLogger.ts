import type { Request, Response, NextFunction } from 'express';

const c = {
  reset: '\x1b[0m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
};

const ts = () => `${c.dim}${new Date().toISOString()}${c.reset}`;

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    const sc = res.statusCode;
    const color = sc >= 500 ? c.red : sc >= 400 ? c.yellow : c.green;
    console.log(`${ts()} ${c.dim}[http]${c.reset} ${req.method} ${req.path} ${color}${sc}${c.reset} ${c.dim}${ms}ms${c.reset}`);
  });
  next();
}
