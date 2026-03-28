#!/usr/bin/env node
'use strict';

/**
 * ClipOrchestra — Pretty Log
 * Lê stream-json do claude CLI no stdin e exibe no terminal de forma legível.
 * O JSON bruto já foi salvo no arquivo de log pelo tee antes de chegar aqui.
 *
 * Uso:
 *   <claude command> | tee "$LOG_FILE" | AGENT_NAME=architect node pretty-log.js
 */

const readline = require('readline');

// ── Cores ANSI ────────────────────────────────────────────────────────────────
const c = {
  reset:   '\x1b[0m',
  bold:    '\x1b[1m',
  dim:     '\x1b[2m',
  cyan:    '\x1b[36m',
  green:   '\x1b[32m',
  yellow:  '\x1b[33m',
  blue:    '\x1b[34m',
  magenta: '\x1b[35m',
  red:     '\x1b[31m',
  gray:    '\x1b[90m',
  white:   '\x1b[97m',
};

const isTTY = process.stdout.isTTY;
const col = (code, str) => isTTY ? `${code}${str}${c.reset}` : str;

// ── Estado da sessão ──────────────────────────────────────────────────────────
const AGENT_NAME  = process.env.AGENT_NAME  || 'agent';
const AGENT_EMOJI = { architect: '🏛️ ', dev: '🛠️ ', orchestrator: '🎭', scout: '🔍', validator: '✅' };
const emoji = AGENT_EMOJI[AGENT_NAME] || '🤖';

let model      = '';
let turn       = 0;
let inputAcc  = 0;
let outputAcc = 0;
let cacheRead = 0;

// ── Helpers ───────────────────────────────────────────────────────────────────
const W = 52;
const line  = (ch = '─') => ch.repeat(W);
const fmt   = (n) => Number(n || 0).toLocaleString('pt-BR');
const trunc = (s, max = 180) => {
  const flat = String(s || '').replace(/\s+/g, ' ').trim();
  return flat.length > max ? flat.slice(0, max) + '…' : flat;
};

const TOOL_EMOJI = {
  Bash:    '⚡',
  Write:   '📝',
  Read:    '📖',
  Edit:    '✏️ ',
  Glob:    '🔍',
  Grep:    '🔎',
  Agent:   '🤖',
  WebFetch:'🌐',
  WebSearch:'🌐',
};

function toolDetail(name, input) {
  if (!input) return '';
  switch (name) {
    case 'Bash':
      return col(c.gray, '$ ' + trunc(input.command, 120));
    case 'Write':
      return col(c.gray, `→ ${input.file_path}  (${String(input.content || '').split('\n').length} linhas)`);
    case 'Read':
      return col(c.gray, `→ ${input.file_path}`);
    case 'Edit':
      return col(c.gray, `→ ${input.file_path}`);
    case 'Glob':
      return col(c.gray, `→ ${input.pattern}${input.path ? '  em ' + input.path : ''}`);
    case 'Grep':
      return col(c.gray, `→ "${input.pattern}"${input.path ? '  em ' + input.path : ''}`);
    case 'Agent':
      return col(c.gray, trunc(input.prompt, 100));
    default:
      return col(c.gray, trunc(JSON.stringify(input), 100));
  }
}

function resultText(block) {
  if (Array.isArray(block.content)) {
    return block.content.map(b => b.text || b.content || '').join('');
  }
  return String(block.content || '');
}

// ── Parser ────────────────────────────────────────────────────────────────────
const rl = readline.createInterface({ input: process.stdin, terminal: false });

rl.on('line', (raw) => {
  if (!raw.trim()) return;

  let ev;
  try { ev = JSON.parse(raw); }
  catch { return; } // linha não-JSON (ex: erros do shell antes do claude)

  switch (ev.type) {

    // ── Inicialização ─────────────────────────────────────────────────────────
    case 'system': {
      if (ev.subtype !== 'init') break;
      model = ev.model || '';
      const title = `${emoji} ${col(c.bold + c.cyan, AGENT_NAME.toUpperCase())}  ${col(c.dim, model)}`;
      console.log('\n' + col(c.cyan, line('━')));
      console.log(title);
      console.log(col(c.cyan, line('━')) + '\n');
      break;
    }

    // ── Resposta do assistente ────────────────────────────────────────────────
    case 'assistant': {
      turn++;
      const content = ev.message?.content || [];
      const usage   = ev.message?.usage;

      // Acumula tokens por turno (disponíveis em cada mensagem)
      if (usage) {
        inputAcc  += usage.input_tokens  || 0;
        outputAcc += usage.output_tokens || 0;
        cacheRead += usage.cache_read_input_tokens || 0;
      }

      let hasOutput = false;

      for (const block of content) {
        // Texto de raciocínio / resposta
        if (block.type === 'text' && block.text?.trim()) {
          if (!hasOutput) {
            console.log(col(c.dim, `[turno ${turn}]`));
            hasOutput = true;
          }
          // Mostra até 400 chars do texto
          const text = block.text.trim();
          const preview = text.length > 400 ? text.slice(0, 400) + col(c.dim, ' …') : text;
          console.log(col(c.white, preview));
          console.log();
        }

        // Chamada de ferramenta
        if (block.type === 'tool_use') {
          const toolEmoji = TOOL_EMOJI[block.name] || '🔧';
          const nameStr   = col(c.bold + c.yellow, block.name.padEnd(10));
          const detail    = toolDetail(block.name, block.input);
          console.log(`  ${toolEmoji} ${nameStr} ${detail}`);
          hasOutput = true;
        }
      }
      break;
    }

    // ── Resultado de ferramentas ──────────────────────────────────────────────
    case 'user': {
      const content = ev.message?.content || [];
      for (const block of content) {
        if (block.type !== 'tool_result') continue;
        const text    = trunc(resultText(block), 160);
        const isError = block.is_error;
        if (!text) continue;
        const icon = isError
          ? col(c.red,   '  ✗')
          : col(c.green, '  ✓');
        console.log(`${icon} ${col(c.gray, text)}`);
        if (isError) console.log();
      }
      break;
    }

    // ── Resultado final ───────────────────────────────────────────────────────
    case 'result': {
      const usage  = ev.usage || {};
      const inT    = usage.input_tokens        || inputAcc;
      const outT   = usage.output_tokens       || outputAcc;
      const cache  = usage.cache_read_input_tokens || cacheRead;
      const turns  = ev.num_turns || turn;
      const ok     = ev.subtype === 'success';

      console.log('\n' + col(c.dim, line()));

      if (ok) {
        console.log(`  ${col(c.green, '✅ Concluído')}  ${col(c.dim, `· ${turns} turno(s)`)}`);
      } else {
        console.log(`  ${col(c.red, '❌ ' + (ev.subtype || 'erro'))}  ${col(c.dim, `· ${turns} turno(s)`)}`);
      }

      console.log(
        `  ${col(c.cyan, '📊 Tokens')}   ` +
        `entrada ${col(c.bold, fmt(inT))}  ` +
        `saída ${col(c.bold, fmt(outT))}` +
        (cache ? `  cache ${col(c.dim, fmt(cache))}` : '') +
        `  ${col(c.dim, 'total ' + fmt(inT + outT))}`
      );

      console.log(col(c.dim, line()) + '\n');
      break;
    }
  }
});
