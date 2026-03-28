import fs from 'fs';
import path from 'path';
import type { LogFileReader, LogFile } from '../../application/ports/LogFileReader';

export class FsLogFileReader implements LogFileReader {
  constructor(private readonly logDir: string) {}

  listFiles(limit = 20): string[] {
    try {
      return fs.readdirSync(this.logDir)
        .filter((f: string) => f.endsWith('.log'))
        .sort()
        .reverse()
        .slice(0, limit);
    } catch {
      return [];
    }
  }

  readFile(name: string): LogFile | null {
    const filePath = path.join(this.logDir, name);
    if (!fs.existsSync(filePath)) return null;

    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n').slice(-200).join('\n');
    return { name, content: lines };
  }
}
