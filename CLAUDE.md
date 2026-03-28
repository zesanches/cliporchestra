# ClipOrchestra — Contexto do Projeto

## O que é este projeto

ClipOrchestra é um sistema multi-agente de orquestração de conteúdo. Seu objetivo é descobrir automaticamente vídeos do YouTube de alta qualidade para canais de clips/shorts, validar as métricas e classificar o conteúdo por prioridade de edição.

## Arquitetura de Agentes

| Agente | Modelo | Papel |
|--------|--------|-------|
| **orchestrator** | claude-opus-4-6 | Coordena o ciclo scout → validate, gera relatórios |
| **scout-finance** | claude-sonnet-4-6 | Busca vídeos de finanças no YouTube |
| **scout-podcast** | claude-sonnet-4-6 | Busca vídeos de podcasts no YouTube |
| **validator** | claude-sonnet-4-6 | Valida métricas, classifica (A/B/C), exporta resultados |

## Stack Tecnológica

- **Runtime**: Node.js 22 + TypeScript
- **Banco de dados**: SQLite3 em `data/cliporchestra.db`
- **Backend**: Express.js na porta 3001 (`backend/`)
- **Frontend**: React + Vite na porta 5173 (`frontend/`)
- **Testes**: Vitest + @testing-library/react + @vitest/coverage-v8
- **Automação de browser**: Playwright via MCP
- **Scripts de agentes**: bash + claude CLI

## Arquitetura de Camadas (Backend)

```
Domain Layer (puro, sem dependências)
  └── entities/     → Video, Task, AgentConfig, AgentLog
  └── value-objects/ → VideoScore, Classification, AgentType, TaskStatus
  └── errors/       → DomainErrors

Application Layer (orquestra domínio + ports)
  └── ports/        → VideoRepository, TaskRepository, AgentLogRepository, etc.
  └── use-cases/    → GetDashboardStatus, ListVideos, RunAgent, etc.

Infrastructure Layer (implementações concretas)
  └── persistence/  → DatabaseConnection, Sqlite*Repository
  └── filesystem/   → FsLogFileReader
  └── process/      → BashAgentRunner
  └── LogBroadcaster (WebSocket polling)

HTTP Layer (adaptadores finos)
  └── routes/       → status, videos, logs, agents (5-10 linhas cada)
  └── middleware/    → errorHandler, requestLogger, asyncHandler
  └── container.ts  → DI manual, type-safe, sem framework
  └── server.ts     → bootstrap (~30 linhas)
```

## Arquitetura de Componentes (Frontend — Atomic Design)

```
atoms/       → Card, Badge, Button, StatValue, StatusDot, Table
molecules/   → StatCard, AgentButton, AgentRow, TaskRow, LogEntry, VideoRow
organisms/   → StatsBar, AgentControls, AgentList, TaskList, LogFeed, VideoTable
templates/   → DashboardLayout
hooks/       → useWebSocket, useDashboard
```

## Estrutura de Diretórios

```
cliporchestra/
├── backend/src/
│   ├── config.ts
│   ├── container.ts              # DI wiring
│   ├── server.ts                 # Bootstrap
│   ├── domain/
│   │   ├── entities/             # Video, Task, AgentConfig, AgentLog
│   │   ├── value-objects/        # VideoScore, Classification, AgentType, TaskStatus
│   │   └── errors/DomainErrors.ts
│   ├── application/
│   │   ├── ports/                # Repository interfaces
│   │   └── use-cases/            # GetDashboardStatus, ListVideos, RunAgent, etc.
│   ├── infrastructure/
│   │   ├── persistence/          # DatabaseConnection, Sqlite*Repository
│   │   ├── filesystem/           # FsLogFileReader
│   │   ├── process/              # BashAgentRunner
│   │   └── LogBroadcaster.ts
│   ├── middleware/               # errorHandler, requestLogger, asyncHandler
│   └── routes/                   # Thin adapters
├── frontend/src/
│   ├── App.tsx                   # ~20 linhas, compõe organisms
│   ├── api.ts                    # fetch wrappers
│   ├── types.ts                  # interfaces TS
│   ├── styles/tokens.css         # CSS custom properties
│   ├── index.css                 # Global resets + .card
│   ├── hooks/                    # useWebSocket, useDashboard
│   └── components/
│       ├── atoms/                # Card, Badge, Button, StatValue, StatusDot, Table
│       ├── molecules/            # StatCard, AgentButton, AgentRow, TaskRow, LogEntry, VideoRow
│       ├── organisms/            # StatsBar, AgentControls, AgentList, TaskList, LogFeed, VideoTable
│       └── templates/            # DashboardLayout
├── agents/                       # System prompts por agente
├── db/migrations/001_initial.sql
├── scripts/                      # run-agent.sh, orchestrate.sh, setup.sh, etc.
├── data/                         # gitignored — banco, logs, resultados
└── config/mcp-settings.json
```

## Banco de Dados (SQLite)

Localização: `data/cliporchestra.db` (ou `$DB_PATH`)

Tabelas principais:
- **tasks**: Rastreamento de execuções dos agentes
- **videos**: URLs descobertas com score e classificação (A/B/C)
- **agent_logs**: Auditoria de ações
- **agent_config**: Configuração e enable/disable por agente

## Variáveis de Ambiente

```
DB_PATH=./data/cliporchestra.db   # Caminho do banco (opcional, tem default)
LOG_DIR=./data/logs               # Diretório de logs (opcional, tem default)
ANTHROPIC_API_KEY=                # Chave da API Anthropic
YOUTUBE_API_KEY=                  # Google YouTube Data API v3
PORT=3001                         # Porta do backend (frontend: 5173)
```

## Lógica de Scoring (Domain Layer)

Fórmula centralizada em `backend/src/domain/value-objects/VideoScore.ts`:

```
score = (views/1M)*40 + (likes/views*100)*30 + (comments/views*1000)*20 + recencyBonus
recencyBonus = 10 se publicado < 3 meses, senão 0
cap máximo = 100
```

Classificação em `backend/src/domain/value-objects/Classification.ts`:
- **A** (≥70): Cortar agora
- **B** (≥40): Analisar manualmente
- **C** (<40): Pular

## Como os Agentes São Invocados

Cada agente roda via `scripts/run-agent.sh` que chama:

```bash
claude -p \
  --dangerously-skip-permissions \
  --system-prompt "$(cat agents/<tipo>/CLAUDE.md)" \
  --max-turns 30 \
  --output-format stream-json \
  "<prompt da tarefa>" \
  | tee "$LOG_FILE" | AGENT_NAME=<tipo> node scripts/pretty-log.js
```

Agentes também podem ser disparados pelo dashboard via `POST /api/agents/run`.

## Como Usar

```bash
# Uma vez: inicializar banco e pastas
npm run setup

# Dev (backend :3001 + frontend :5173 em paralelo)
npm run dev

# Rodar agentes individualmente
npm run scout:finance
npm run scout:podcast
npm run validate

# Ciclo completo (scouts + validator + relatório)
npm run orchestrate

# Testes
npm test                    # Backend + Frontend
npm run test:coverage       # Com cobertura

# Dashboard em http://localhost:5173
npm run frontend   # ou npm run dev
```

## Classificação de Vídeos

- **Classe A**: Cortar agora — alto potencial viral (score ≥ 70)
- **Classe B**: Talvez — analisar manualmente (score 40–69)
- **Classe C**: Pular — não atende critérios (score < 40)

## MCP — Playwright

O arquivo `config/mcp-settings.json` configura o servidor Playwright MCP para os agentes que precisam navegar no YouTube. O `claude` CLI usa este arquivo via `--mcp-config`.

Para habilitar Playwright nos agentes, adicione `--mcp-config config/mcp-settings.json` ao comando em `scripts/run-agent.sh`.

## Convenções

- **Domain Layer**: Puro TypeScript, sem dependências externas
- **Value Objects**: Imutáveis, construídos via factory methods estáticos
- **Ports**: Interfaces no application layer, implementações no infrastructure layer
- **DI Container**: Factory function manual em `container.ts`, sem framework
- **Error Handling**: `DomainError` → 400, `HttpError` → status personalizado, unknown → 500
- **Testes**: Vitest, TDD para domain/value-objects, in-memory SQLite para repositories
- **Frontend**: Atomic Design (atoms → molecules → organisms → templates)
- **Hooks**: Estado extraído de componentes para hooks customizados reutilizáveis
