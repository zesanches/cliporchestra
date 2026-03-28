import path from 'path';

export const PROJECT_DIR = path.resolve(__dirname, '../..');
export const DB_PATH = process.env.DB_PATH || path.join(PROJECT_DIR, 'data/cliporchestra.db');
export const LOG_DIR  = process.env.LOG_DIR  || path.join(PROJECT_DIR, 'data/logs');
export const PORT     = Number(process.env.PORT) || 3001;
