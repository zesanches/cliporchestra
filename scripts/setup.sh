#!/bin/bash
set -euo pipefail

# ============================================
# ClipOrchestra - Setup
# ============================================
# Roda uma vez para inicializar banco e pastas.
# Uso: bash scripts/setup.sh
#      npm run setup
# ============================================

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
DB_PATH="${DB_PATH:-$PROJECT_DIR/data/cliporchestra.db}"
DB="node $SCRIPT_DIR/db-cli.js"

echo "╔══════════════════════════════════════════╗"
echo "║       🎬 ClipOrchestra v0.1.0           ║"
echo "║          Setup do Ambiente               ║"
echo "╚══════════════════════════════════════════╝"

# ---- Verificar Node.js ----
if ! command -v node &>/dev/null; then
    echo "❌ Node.js não encontrado. Instale Node.js 22+."
    exit 1
fi
echo "✅ Node.js $(node --version)"

# ---- Verificar dependências npm ----
if [ ! -d "$PROJECT_DIR/node_modules" ]; then
    echo "📦 Instalando dependências (npm install)..."
    npm install --prefix "$PROJECT_DIR"
fi

# ---- Criar diretórios e garantir permissões ----
mkdir -p "$PROJECT_DIR/data/logs"
mkdir -p "$PROJECT_DIR/data/results"
# Garante que o usuário atual é dono (evita problemas com resquícios de Docker)
chown -R "$(id -u):$(id -g)" "$PROJECT_DIR/data" 2>/dev/null || true
chmod -R u+rw "$PROJECT_DIR/data" 2>/dev/null || true
echo "✅ Diretórios criados"

# ---- Inicializar banco se não existir ----
if [ ! -f "$DB_PATH" ]; then
    echo "📦 Criando banco de dados..."
    $DB "$DB_PATH" < "$PROJECT_DIR/db/migrations/001_initial.sql"

    $DB "$DB_PATH" <<EOF
INSERT OR IGNORE INTO agent_config (agent_name, enabled, niche)
VALUES
    ('scout-finance', 1, 'finance'),
    ('scout-podcast', 1, 'podcast'),
    ('validator', 1, NULL),
    ('orchestrator', 1, NULL)
EOF
    echo "✅ Banco criado: $DB_PATH"
else
    echo "ℹ️  Banco já existe: $DB_PATH"
fi

# ---- Tornar scripts executáveis ----
chmod +x "$PROJECT_DIR/scripts/"*.sh
echo "✅ Scripts marcados como executáveis"

echo ""
echo "🎯 Setup completo! Próximos passos:"
echo "   npm run dev              — backend :3001 + frontend :5173"
echo "   npm run scout:finance    — buscar vídeos de finanças"
echo "   npm run scout:podcast    — buscar podcasts"
echo "   npm run validate         — classificar vídeos"
echo "   npm run orchestrate      — ciclo completo"
