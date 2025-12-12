#!/usr/bin/env python3
"""
dna::}{::lang MESH MINER - Sovereign Mining Client
Run this on any device to connect to the BRAIN and earn qBYTE.

Usage:
  python3 dnalang_mine.py

Environment Variables:
  DNALANG_API_BASE - API URL (default: production)
  DNALANG_EMAIL - Your email
  DNALANG_PASSWORD - Your password
  DNALANG_NODE_ID - Existing node ID (optional)
"""

import os
import sys
import time
import json
import math
import random
import hashlib
from datetime import datetime

try:
    import requests
except ImportError:
    print("Installing requests...")
    os.system("pip install requests")
    import requests

# ═══════════════════════════════════════════════════════════════════════════════
# CONFIGURATION
# ═══════════════════════════════════════════════════════════════════════════════

API_BASE = os.environ.get(
    "DNALANG_API_BASE",
    "https://dnalang-sdk.vercel.app"
)

# Physics constants (IMMUTABLE)
LAMBDA_PHI = 2.176435e-8
PHI_THRESHOLD = 0.7734
GAMMA_FIXED = 0.092
THETA_LOCK = 51.843

# Mining config
POLL_INTERVAL = 5  # seconds between job checks
STEPS_PER_JOB = 256

# ═══════════════════════════════════════════════════════════════════════════════
# CCCE SIMULATOR (Proof of Coherence)
# ═══════════════════════════════════════════════════════════════════════════════

def simulate_ccce_evolution(seed: str, steps: int = 256):
    """
    Simulate CCCE organism evolution to generate metrics.
    This is the sovereign computation that earns qBYTE.
    """
    # Deterministic seed
    random.seed(hashlib.sha256(seed.encode()).hexdigest())

    # Initial state
    lambda_val = 0.5 + random.random() * 0.3
    phi_val = 0.5 + random.random() * 0.3
    gamma_val = 0.1 + random.random() * 0.1

    trajectory = []

    for step in range(steps):
        # Exploration gene
        exploration = 1.0 - phi_val / PHI_THRESHOLD

        # Regularization gene
        regularization = max(0, (gamma_val - 0.15) * 3.33)

        # Phase conjugate healing when gamma > 0.3
        if gamma_val > 0.3:
            gamma_val = 1.0 / (gamma_val + 1e-6)
            gamma_val = min(0.5, gamma_val)

        # Evolution dynamics
        d_lambda = 0.01 * (1 - lambda_val) * exploration - 0.005 * regularization
        d_phi = 0.008 * (PHI_THRESHOLD - phi_val) * (1 - gamma_val)
        d_gamma = 0.003 * random.gauss(0, 1) - 0.002 * lambda_val

        # Apply updates
        lambda_val = max(0, min(1, lambda_val + d_lambda))
        phi_val = max(0, min(1, phi_val + d_phi))
        gamma_val = max(0.01, min(0.5, gamma_val + d_gamma))

        if step % 32 == 0:
            trajectory.append({
                "step": step,
                "lambda": lambda_val,
                "phi": phi_val,
                "gamma": gamma_val
            })

    # Final metrics
    xi = (lambda_val * phi_val) / (gamma_val + 1e-6)

    # Trajectory hash for verification
    traj_str = json.dumps(trajectory, sort_keys=True)
    traj_hash = hashlib.sha256(traj_str.encode()).hexdigest()

    return {
        "lambda": round(lambda_val, 6),
        "phi": round(phi_val, 6),
        "gamma": round(gamma_val, 6),
        "xi": round(xi, 6),
        "trajectory_hash": traj_hash,
        "steps_completed": steps
    }

# ═══════════════════════════════════════════════════════════════════════════════
# API CLIENT
# ═══════════════════════════════════════════════════════════════════════════════

class MeshClient:
    def __init__(self, api_base: str):
        self.api_base = api_base.rstrip("/")
        self.token = None
        self.node_id = os.environ.get("DNALANG_NODE_ID")
        self.user = None

    def login(self, email: str, password: str) -> bool:
        """Login and get auth token."""
        try:
            resp = requests.post(
                f"{self.api_base}/api/auth/login",
                json={"email": email, "password": password},
                timeout=30
            )
            if resp.ok:
                data = resp.json()
                self.token = data.get("token")
                self.user = data.get("user")
                print(f"Logged in as: {self.user.get('username', email)}")
                return True
            else:
                print(f"Login failed: {resp.text}")
                return False
        except Exception as e:
            print(f"Login error: {e}")
            return False

    def register_node(self, label: str = "mobile-miner") -> bool:
        """Register this device as a mining node."""
        if not self.token:
            print("Must login first")
            return False

        try:
            resp = requests.post(
                f"{self.api_base}/api/nodes/register",
                headers={"Authorization": f"Bearer {self.token}"},
                json={
                    "label": label,
                    "hardware_type": "cpu",
                    "public_key": hashlib.sha256(label.encode()).hexdigest()[:32]
                },
                timeout=30
            )
            if resp.ok:
                data = resp.json()
                self.node_id = data.get("node_id")
                print(f"Node registered: {self.node_id}")
                return True
            else:
                print(f"Node registration failed: {resp.text}")
                return False
        except Exception as e:
            print(f"Node registration error: {e}")
            return False

    def get_next_job(self):
        """Fetch next available job from the brain."""
        if not self.node_id:
            print("Must register node first")
            return None

        try:
            resp = requests.post(
                f"{self.api_base}/api/jobs/next",
                json={"node_id": self.node_id},
                timeout=30
            )
            if resp.ok:
                data = resp.json()
                return data.get("job")
            return None
        except Exception as e:
            print(f"Job fetch error: {e}")
            return None

    def submit_result(self, job_id: str, metrics: dict, trajectory_hash: str) -> dict:
        """Submit completed job result."""
        try:
            resp = requests.post(
                f"{self.api_base}/api/jobs/submit",
                json={
                    "job_id": job_id,
                    "node_id": self.node_id,
                    "final_metrics": {
                        "lambda": metrics["lambda"],
                        "phi": metrics["phi"],
                        "gamma": metrics["gamma"],
                        "xi": metrics["xi"]
                    },
                    "trajectory_hash": trajectory_hash
                },
                timeout=30
            )
            if resp.ok:
                return resp.json()
            else:
                return {"error": resp.text}
        except Exception as e:
            return {"error": str(e)}

# ═══════════════════════════════════════════════════════════════════════════════
# MAIN MINING LOOP
# ═══════════════════════════════════════════════════════════════════════════════

def print_banner():
    print("""
╔═══════════════════════════════════════════════════════════════════════════════╗
║  dna::}{::lang MESH MINER - Sovereign Proof of Coherence                      ║
║  Connecting to: """ + API_BASE[:50].ljust(50) + """   ║
╚═══════════════════════════════════════════════════════════════════════════════╝
""")

def main():
    print_banner()

    # Get credentials
    email = os.environ.get("DNALANG_EMAIL")
    password = os.environ.get("DNALANG_PASSWORD")

    if not email:
        email = input("Email: ").strip()
    if not password:
        password = input("Password: ").strip()

    # Initialize client
    client = MeshClient(API_BASE)

    # Login
    if not client.login(email, password):
        print("Failed to login. Create account at the web dashboard.")
        sys.exit(1)

    # Register node if needed
    if not client.node_id:
        node_label = os.environ.get("DNALANG_NODE_LABEL", f"mesh-{random.randint(1000,9999)}")
        if not client.register_node(node_label):
            print("Failed to register node.")
            sys.exit(1)

    print(f"\nNode ID: {client.node_id}")
    print(f"Mining started at {datetime.now().isoformat()}")
    print("-" * 60)

    total_qbyte = 0
    jobs_completed = 0

    try:
        while True:
            # Get job
            job = client.get_next_job()

            if not job:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] No jobs available, waiting...")
                time.sleep(POLL_INTERVAL)
                continue

            job_id = job.get("job_id")
            seed = job.get("input_seed", str(random.random()))
            steps = job.get("steps", STEPS_PER_JOB)

            print(f"\n[{datetime.now().strftime('%H:%M:%S')}] Job: {job_id[:20]}...")
            print(f"  Steps: {steps}, Difficulty: {job.get('difficulty', 1.0):.2f}")

            # Run CCCE simulation (the actual mining)
            start = time.time()
            result = simulate_ccce_evolution(seed, steps)
            elapsed = time.time() - start

            print(f"  Computed in {elapsed:.2f}s")
            print(f"  Lambda: {result['lambda']:.4f}, Phi: {result['phi']:.4f}, Gamma: {result['gamma']:.4f}")
            print(f"  Xi (CCCE): {result['xi']:.4f}")

            # Submit
            submit_result = client.submit_result(job_id, result, result["trajectory_hash"])

            if "error" in submit_result:
                print(f"  Submit error: {submit_result['error']}")
            else:
                reward = submit_result.get("reward", {}).get("qbyte", 0)
                total_qbyte += reward
                jobs_completed += 1

                print(f"  Reward: {reward} qBYTE")
                print(f"  Total earned: {total_qbyte} qBYTE ({jobs_completed} jobs)")

                if submit_result.get("reward", {}).get("bonuses"):
                    print(f"  Bonuses: {', '.join(submit_result['reward']['bonuses'])}")

            # Small delay before next job
            time.sleep(1)

    except KeyboardInterrupt:
        print(f"\n\nMining stopped.")
        print(f"Total earned: {total_qbyte} qBYTE")
        print(f"Jobs completed: {jobs_completed}")

if __name__ == "__main__":
    main()
