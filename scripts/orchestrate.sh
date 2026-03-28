#!/bin/bash
set -euo pipefail

# ============================================
# ClipOrchestra - Orchestrator
# ============================================
# Roda o ciclo completo:
# 1. Scout Finance
# 2. Scout Podcast
# 3. Validator
# ============================================

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
DB_PATH="${DB_PATH:-$PROJECT_DIR/data/cliporchestra.db}"
DB="node $SCRIPT_DIR/db-cli.js"

echo "🎭 Orchestrator iniciando ciclo completo..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# ---- Step 1: Rodar Scouts ----
echo ""
echo "📍 Step 1/3: Scouts"

echo "  🔍 Scout Finance..."
bash "$SCRIPT_DIR/run-agent.sh" scout finance || echo "  ⚠️ Scout Finance falhou"

echo "  ⏳ Aguardando 60s..."
sleep 60

echo "  🔍 Scout Podcast..."
bash "$SCRIPT_DIR/run-agent.sh" scout podcast || echo "  ⚠️ Scout Podcast falhou"

# ---- Step 2: Validar ----
echo ""
echo "📍 Step 2/3: Validator"
sleep 30
bash "$SCRIPT_DIR/run-agent.sh" validate || echo "  ⚠️ Validator falhou"

# ---- Step 3: Relatório ----
echo ""
echo "📍 Step 3/3: Relatório"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

TOTAL_VIDEOS=$($DB "$DB_PATH" "SELECT COUNT(*) FROM videos;")
CLASS_A=$($DB "$DB_PATH" "SELECT COUNT(*) FROM videos WHERE classification='A';")
CLASS_B=$($DB "$DB_PATH" "SELECT COUNT(*) FROM videos WHERE classification='B';")
PENDING=$($DB "$DB_PATH" "SELECT COUNT(*) FROM videos WHERE classification IS NULL;")
TASKS_TODAY=$($DB "$DB_PATH" "SELECT COUNT(*) FROM tasks WHERE date(created_at) = date('now');")

echo "📊 Resumo do Ciclo:"
echo "   Total de vídeos: ${TOTAL_VIDEOS}"
echo "   Classe A (cortar agora): ${CLASS_A}"
echo "   Classe B (talvez): ${CLASS_B}"
echo "   Pendentes: ${PENDING}"
echo "   Tasks hoje: ${TASKS_TODAY}"
echo ""
echo "✅ Ciclo completo!"

$DB "$DB_PATH" "INSERT INTO agent_logs (agent, action, details, status)
VALUES ('orchestrator', 'cycle_complete', 'A:${CLASS_A} B:${CLASS_B} Pending:${PENDING}', 'success');"
