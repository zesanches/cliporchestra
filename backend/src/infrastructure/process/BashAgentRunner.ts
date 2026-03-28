import { spawn } from 'child_process';
import path from 'path';
import type { AgentRunner } from '../../application/ports/AgentRunner';
import type { AgentType } from '../../domain/value-objects/AgentType';

const c = { reset: '\x1b[0m', dim: '\x1b[2m', cyan: '\x1b[36m', green: '\x1b[32m', red: '\x1b[31m', magenta: '\x1b[35m' };
const ts = () => `${c.dim}${new Date().toISOString()}${c.reset}`;

export class BashAgentRunner implements AgentRunner {
  constructor(private readonly projectDir: string) {}

  run(agentType: AgentType): void {
    let scriptPath: string;
    let args: string[];

    if (agentType.type === 'orchestrate') {
      scriptPath = path.join(this.projectDir, 'scripts/orchestrate.sh');
      args = [];
    } else {
      scriptPath = path.join(this.projectDir, 'scripts/run-agent.sh');
      args = agentType.niche ? [agentType.type, agentType.niche] : [agentType.type];
    }

    const label = agentType.label;
    const proc = spawn('bash', [scriptPath, ...args], {
      detached: true,
      stdio: ['ignore', 'pipe', 'pipe'],
      cwd: this.projectDir,
    });
    proc.unref();

    console.log(`${ts()} ${c.magenta}[${label}]${c.reset} iniciado  pid=${proc.pid}`);
    this.pipeOutput(label, proc);
  }

  private pipeOutput(label: string, proc: ReturnType<typeof spawn>): void {
    const tag = `${c.magenta}[${label}]${c.reset}`;

    proc.stdout!.setEncoding('utf8');
    let buf = '';
    proc.stdout!.on('data', (chunk: string) => {
      buf += chunk;
      const lines = buf.split('\n');
      buf = lines.pop()!;
      for (const line of lines) {
        if (line.trim()) console.log(`${ts()} ${tag} ${line}`);
      }
    });
    proc.stdout!.on('end', () => {
      if (buf.trim()) console.log(`${ts()} ${tag} ${buf}`);
    });

    proc.stderr!.setEncoding('utf8');
    proc.stderr!.on('data', (chunk: string) => {
      for (const line of chunk.split('\n')) {
        if (line.trim()) console.error(`${ts()} ${tag} ${c.red}${line}${c.reset}`);
      }
    });

    proc.on('close', (code) => {
      const color = code === 0 ? c.green : c.red;
      console.log(`${ts()} ${tag} ${color}● finalizado (exit: ${code})${c.reset}`);
    });
  }
}
