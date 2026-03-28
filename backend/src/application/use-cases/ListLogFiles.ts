import type { LogFileReader } from '../ports/LogFileReader';

export class ListLogFiles {
  constructor(private readonly logReader: LogFileReader) {}

  execute(): string[] {
    return this.logReader.listFiles();
  }
}
