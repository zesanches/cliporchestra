export interface LogFile {
  name: string;
  content: string;
}

export interface LogFileReader {
  listFiles(limit?: number): string[];
  readFile(name: string): LogFile | null;
}
