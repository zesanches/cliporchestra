#!/bin/bash
set -euo pipefail

# ============================================
# ClipOrchestra - Run Agent
# ============================================
# Uso: bash scripts/run-agent.sh <tipo> [nicho]
# Exemplos:
#   bash scripts/run-agent.sh scout finance
#   bash scripts/run-agent.sh scout podcast
#   bash scripts/run-agent.sh validate
# ============================================

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
DB="node $SCRIPT_DIR/db-cli.js"

AGENT_TYPE="${1:?Uso: run-agent.sh <scout|validate> [finance|podcast]}"
NICHE="${2:-all}"
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
DB_PATH="${DB_PATH:-$PROJECT_DIR/data/cliporchestra.db}"
LOG_DIR="${LOG_DIR:-$PROJECT_DIR/data/logs}"
LOG_FILE="$LOG_DIR/${AGENT_TYPE}-${NICHE}-${TIMESTAMP}.log"

mkdir -p "$LOG_DIR"

echo "🤖 Agent: ${AGENT_TYPE} | Nicho: ${NICHE}"
echo "📝 Log: ${LOG_FILE}"

# ---- Verificar se agente está ativo ----
if [ "$AGENT_TYPE" = "scout" ]; then
    AGENT_NAME="scout-${NICHE}"
    ENABLED=$($DB "$DB_PATH" "SELECT enabled FROM agent_config WHERE agent_name='${AGENT_NAME}';")
    if [ "${ENABLED:-0}" != "1" ]; then
        echo "⏸️  Agent ${AGENT_NAME} está DESATIVADO. Pulando."
        $DB "$DB_PATH" "INSERT INTO agent_logs (agent, action, details, status)
        VALUES ('${AGENT_NAME}', 'skip', 'Agent desativado', 'success');"
        exit 0
    fi
fi

# ---- Criar task no banco ----
TASK_ID=$($DB "$DB_PATH" "INSERT INTO tasks (type, status, agent)
VALUES ('${AGENT_TYPE}_${NICHE}', 'running', '${AGENT_TYPE}-${NICHE}');
SELECT last_insert_rowid();")

echo "📋 Task #${TASK_ID} criada"

# ---- Montar o prompt baseado no tipo ----
case $AGENT_TYPE in
    scout)
        CLAUDE_MD="$PROJECT_DIR/agents/scout-${NICHE}/CLAUDE.md"
        PROMPT="Execute uma sessão de busca de conteúdo conforme seus critérios.
Busque no YouTube vídeos que atendam aos critérios do seu nicho.
Use o navegador via Playwright para fazer as buscas.

IMPORTANTE:
- Retorne os resultados como JSON array com os campos: url, title, channel, views, duration, reason
- Máximo 15 URLs nesta sessão
- Verifique se as URLs já existem no banco antes de adicionar

Variáveis de ambiente disponíveis:
  DB_PATH=$DB_PATH
  PROJECT_DIR=$PROJECT_DIR

Ao finalizar, salve os resultados executando este comando:
node $SCRIPT_DIR/db-cli.js \"$DB_PATH\" \"UPDATE tasks SET output_data='<SEU_JSON_AQUI>', status='done', updated_at=datetime('now') WHERE id=${TASK_ID};\"
"
        ;;

    validate)
        CLAUDE_MD="$PROJECT_DIR/agents/validator/CLAUDE.md"
        PROMPT="Valide todas as URLs pendentes no banco de dados.

Variáveis de ambiente disponíveis:
  DB_PATH=$DB_PATH
  PROJECT_DIR=$PROJECT_DIR
  DB_CLI=node $SCRIPT_DIR/db-cli.js

1. Leia URLs com: node $SCRIPT_DIR/db-cli.js \"$DB_PATH\" \"SELECT id, url FROM videos WHERE classification IS NULL;\"
2. Para cada URL, verifique as métricas via YouTube Data API
3. Calcule o score e classifique (A/B/C)
4. Atualize o banco com: node $SCRIPT_DIR/db-cli.js \"$DB_PATH\" \"UPDATE videos SET score=X, classification='A', ... WHERE id=Y;\"
5. Exporte URLs classe A e B para: $PROJECT_DIR/data/results/classified-${TIMESTAMP}.json
"
        ;;

    *)
        echo "❌ Tipo desconhecido: $AGENT_TYPE"
        exit 1
        ;;
esac

# ---- Verificar se CLAUDE.md existe ----
if [ ! -f "$CLAUDE_MD" ]; then
    echo "❌ CLAUDE.md não encontrado: $CLAUDE_MD"
    exit 1
fi

# ---- Log de início ----
$DB "$DB_PATH" "INSERT INTO agent_logs (agent, action, details, status)
VALUES ('${AGENT_TYPE}-${NICHE}', 'start', 'Task #${TASK_ID}', 'success');"

# ---- Executar Claude Code ----
echo "🚀 Executando Claude Code..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

TEMP_PROMPT=$(mktemp /tmp/prompt_XXXXXX.txt)
TEMP_SYSTEM=$(mktemp /tmp/system_XXXXXX.txt)

printf '%s' "$PROMPT" > "$TEMP_PROMPT"
cat "$CLAUDE_MD" > "$TEMP_SYSTEM"

set +e
claude -p \
    --dangerously-skip-permissions \
    --verbose \
    --system-prompt "$(cat "$TEMP_SYSTEM")" \
    --max-turns 30 \
    --output-format stream-json \
    "$(cat "$TEMP_PROMPT")" \
    2>&1 | tee "$LOG_FILE" | AGENT_NAME="${AGENT_TYPE}" node "$PROJECT_DIR/scripts/pretty-log.js"

EXIT_CODE=${PIPESTATUS[0]}
set -e

rm -f "$TEMP_PROMPT" "$TEMP_SYSTEM"

# ---- Pós-processamento: ingerir vídeos se for scout ----
if [ $EXIT_CODE -eq 0 ]; then
    STATUS="done"
    echo "✅ Agent finalizado com sucesso"
    if [ "$AGENT_TYPE" = "scout" ]; then
        echo "📥 Ingerindo vídeos no banco..."
        node "$SCRIPT_DIR/ingest-task.js" "$DB_PATH" "$TASK_ID" "$NICHE" \
            && echo "✅ Ingestão concluída" \
            || echo "⚠️  Ingestão falhou (vídeos podem não ter sido salvos)"
    fi
else
    STATUS="failed"
    echo "❌ Agent falhou (exit code: $EXIT_CODE)"
fi

if [ "$AGENT_TYPE" != "scout" ]; then
    # Para scout o ingest-task.js já atualiza o status
    $DB "$DB_PATH" "UPDATE tasks SET status='${STATUS}', updated_at=datetime('now') WHERE id=${TASK_ID};"
fi
$DB "$DB_PATH" "UPDATE agent_config SET last_run=datetime('now') WHERE agent_name='${AGENT_TYPE}-${NICHE}';"
$DB "$DB_PATH" "INSERT INTO agent_logs (agent, action, details, status)
VALUES ('${AGENT_TYPE}-${NICHE}', 'finish', 'Task #${TASK_ID} - exit ${EXIT_CODE}', '${STATUS}');"

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📋 Task #${TASK_ID} finalizada com status: ${STATUS}"
