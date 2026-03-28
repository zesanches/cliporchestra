import type { LogFileReader, LogFile } from '../ports/LogFileReader';

export class ReadLogFile {
  constructor(private readonly logReader: LogFileReader) {}

  execute(name: string): LogFile | null {
    return this.logReader.readFile(name);
  }
}
