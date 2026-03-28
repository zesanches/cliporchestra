import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { FsLogFileReader } from './FsLogFileReader';

describe('FsLogFileReader', () => {
  let tmpDir: string;
  let reader: FsLogFileReader;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cliporch-test-'));
    reader = new FsLogFileReader(tmpDir);
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true });
  });

  it('returns empty array for empty directory', () => {
    expect(reader.listFiles()).toEqual([]);
  });

  it('lists only .log files sorted reverse', () => {
    fs.writeFileSync(path.join(tmpDir, 'a.log'), 'log a');
    fs.writeFileSync(path.join(tmpDir, 'b.log'), 'log b');
    fs.writeFileSync(path.join(tmpDir, 'c.txt'), 'not a log');

    const files = reader.listFiles();
    expect(files).toEqual(['b.log', 'a.log']);
  });

  it('respects limit', () => {
    for (let i = 0; i < 5; i++) {
      fs.writeFileSync(path.join(tmpDir, `${i}.log`), `log ${i}`);
    }
    expect(reader.listFiles(2)).toHaveLength(2);
  });

  it('returns null for non-existent file', () => {
    expect(reader.readFile('missing.log')).toBeNull();
  });

  it('reads file and returns last 200 lines', () => {
    const lines = Array.from({ length: 250 }, (_, i) => `line ${i}`);
    fs.writeFileSync(path.join(tmpDir, 'test.log'), lines.join('\n'));

    const result = reader.readFile('test.log');
    expect(result).not.toBeNull();
    expect(result!.name).toBe('test.log');
    expect(result!.content.split('\n')).toHaveLength(200);
    expect(result!.content).toContain('line 249');
    expect(result!.content).not.toContain('line 0\n');
  });

  it('returns empty array for non-existent directory', () => {
    const reader2 = new FsLogFileReader('/tmp/nonexistent-dir-xyz');
    expect(reader2.listFiles()).toEqual([]);
  });
});
