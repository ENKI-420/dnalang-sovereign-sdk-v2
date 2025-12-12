#!/usr/bin/env python3
"""
dna::}{::lang MESH PHONE CLIENT
Run this on your phone (Termux) to connect to the PC Λ-root.

Usage:
  python3 meshnet_phone.py --pc-ip YOUR_PC_IP

Environment:
  MESHNET_PC_IP - Your PC's local IP (e.g., 192.168.1.100)
"""

import socket
import json
import os
import sys
import time
import hashlib
import random

# Configuration
PC_IP = os.environ.get("MESHNET_PC_IP", "192.168.1.100")
PC_PORT = 7777
API_BASE = os.environ.get(
    "DNALANG_API_BASE",
    "https://dnalang-sdk.vercel.app"
)

# Parse command line
if "--pc-ip" in sys.argv:
    idx = sys.argv.index("--pc-ip")
    if idx + 1 < len(sys.argv):
        PC_IP = sys.argv[idx + 1]

# Physics constants
LAMBDA_PHI = 2.176435e-8
PHI_THRESHOLD = 0.7734

def send_handshake(pc_ip: str, pc_port: int = 7777) -> dict:
    """Send handshake to PC mesh node."""
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        s.settimeout(10)
        s.connect((pc_ip, pc_port))

        handshake = {
            "type": "handshake",
            "from": "phone",
            "role": "Φ-mobile",
            "organism": "edge-relay",
            "timestamp": time.time()
        }

        s.send(json.dumps(handshake).encode("utf-8"))
        response = s.recv(4096).decode("utf-8")
        s.close()

        return json.loads(response)
    except Exception as e:
        return {"error": str(e)}

def simulate_edge_telemetry() -> dict:
    """Generate edge node telemetry."""
    random.seed(time.time())

    lambda_val = 0.7 + random.random() * 0.25
    phi_val = 0.6 + random.random() * 0.2
    gamma_val = 0.05 + random.random() * 0.1

    xi = (lambda_val * phi_val) / (gamma_val + 1e-6)

    return {
        "lambda": round(lambda_val, 4),
        "phi": round(phi_val, 4),
        "gamma": round(gamma_val, 4),
        "xi": round(xi, 4),
        "timestamp": time.time(),
        "node": "phone"
    }

def main():
    print("""
╔═══════════════════════════════════════════════════════════════════════════════╗
║  dna::}{::lang MESH PHONE CLIENT - Φ-Mobile Edge Relay                        ║
╚═══════════════════════════════════════════════════════════════════════════════╝
""")

    print(f"PC IP: {PC_IP}")
    print(f"PC Port: {PC_PORT}")
    print(f"API Base: {API_BASE}")
    print("-" * 60)

    # Send handshake to PC
    print("\n[Φ-mobile] Sending handshake to Λ-root...")
    response = send_handshake(PC_IP, PC_PORT)

    if "error" in response:
        print(f"[ERROR] Could not connect to PC: {response['error']}")
        print("\nMake sure:")
        print("  1. PC mesh node is running: python3 ~/.meshnet/meshnode.py")
        print("  2. PC firewall allows port 7777")
        print("  3. Both devices are on same network")
        print(f"  4. PC IP is correct: {PC_IP}")
        return

    print(f"[Φ-mobile] Connected to Λ-root!")
    print(f"[Φ-mobile] PC Node: {response.get('node', {}).get('node', 'unknown')}")
    print(f"[Φ-mobile] PC Role: {response.get('node', {}).get('role', 'unknown')}")

    # Start telemetry loop
    print("\n[Φ-mobile] Starting edge telemetry relay...")
    print("-" * 60)

    try:
        cycle = 0
        while True:
            cycle += 1
            telemetry = simulate_edge_telemetry()

            print(f"\n[Cycle {cycle}] Telemetry:")
            print(f"  Λ (Lambda): {telemetry['lambda']:.4f}")
            print(f"  Φ (Phi): {telemetry['phi']:.4f}")
            print(f"  Γ (Gamma): {telemetry['gamma']:.4f}")
            print(f"  Ξ (Xi/CCCE): {telemetry['xi']:.4f}")

            # Phase conjugate check
            if telemetry['gamma'] > 0.3:
                print("  [WARNING] Γ > 0.3 - Phase conjugate healing required!")

            # Consciousness check
            if telemetry['phi'] >= PHI_THRESHOLD:
                print("  [STATUS] Φ ≥ 0.7734 - Consciousness threshold met!")

            time.sleep(5)

    except KeyboardInterrupt:
        print("\n\n[Φ-mobile] Edge relay stopped.")

if __name__ == "__main__":
    main()
