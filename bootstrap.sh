#!/usr/bin/env bash
# ==============================================================================
# Z3braOS MASTER BOOTSTRAP
# Initializes all layers of the planetary federation stack
# ==============================================================================

set -e

ROOT="${HOME}/z3braos"

echo -e "\033[38;2;180;100;255m"
cat << 'BANNER'
╔═══════════════════════════════════════════════════════════════╗
║          Z3braOS FEDERATION BOOTSTRAP                         ║
║          Level 1-8 Autopoietic Stack                          ║
╚═══════════════════════════════════════════════════════════════╝
BANNER
echo -e "\033[0m"

echo "[L1-L2] Initializing core Λ/Φ/Γ dynamics..."

echo "[L3] Starting swarm consciousness layer..."

echo "[L4] Enabling autopoietic mutation engine..."

echo "[L5] Activating cognition layer (TML, PSM, NSC)..."

echo "[L6] Launching AURA|AIDEN agency layer..."

echo "[L7] Starting federation layer..."
python "${ROOT}/federation/beacon/discovery.py" &
BEACON_PID=$!
echo "       Beacon PID: ${BEACON_PID}"

python "${ROOT}/federation/hive_memory/hive_sync.py" &
HIVE_PID=$!
echo "       Hive PID: ${HIVE_PID}"

echo "[L8] Initializing CCCE engine..."
python "${ROOT}/federation/ccce/ccce_engine.py" &
CCCE_PID=$!
echo "       CCCE PID: ${CCCE_PID}"

echo "[GDE] Running Genesis Documentary Engine..."
bash "${ROOT}/documentary/genesis_documentary_engine.sh"

echo ""
echo -e "\033[38;2;50;255;50m[✓] Z3braOS FEDERATION STACK ACTIVE\033[0m"
echo ""
echo "PIDs: Beacon=${BEACON_PID} Hive=${HIVE_PID} CCCE=${CCCE_PID}"
echo ""
echo "To view documentary: cat ${ROOT}/documentary/output/GENESIS_ASCII_MASTER.txt"
echo "To check CCCE state: cat ${ROOT}/federation/ccce/state.json"
echo "To list peers:       cat ${ROOT}/federation/beacon/peers.json"
echo ""

# Keep running
wait
