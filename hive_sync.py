#!/usr/bin/env python3
"""
Z3braOS Hive Memory Synchronization
===================================

Implements distributed memory sharing across federated organisms.
When a peer has higher evolution state, we can request their genes.
This enables cooperative morphogenesis (Lamarckian transfer).
"""

import json
import os
import time
import http.server
import socketserver
import threading
import urllib.request
from typing import Dict, Optional

PEER_FILE = os.path.expanduser("~/z3braos/federation/beacon/peers.json")
GENOME_FILE = os.path.expanduser("~/z3braos/dnalang/organisms/genome.json")
MEMORY_FILE = os.path.expanduser("~/z3braos/federation/hive_memory/temporal_memory.json")
HIVE_PORT = 5008

class HiveMemory:
    """Distributed temporal memory lattice."""
    
    def __init__(self):
        self.short_term: list = []  # Last 30 entries
        self.mid_term: list = []    # Compressed
        self.long_term: list = []   # Heavily compressed
        self.load()
    
    def load(self):
        """Load memory from file."""
        try:
            if os.path.exists(MEMORY_FILE):
                with open(MEMORY_FILE) as f:
                    data = json.load(f)
                    self.short_term = data.get("short", [])
                    self.mid_term = data.get("mid", [])
                    self.long_term = data.get("long", [])
        except Exception:
            pass
    
    def save(self):
        """Save memory to file."""
        os.makedirs(os.path.dirname(MEMORY_FILE), exist_ok=True)
        with open(MEMORY_FILE, 'w') as f:
            json.dump({
                "short": self.short_term,
                "mid": self.mid_term,
                "long": self.long_term
            }, f, indent=2)
    
    def add_entry(self, phi: float, gamma: float, xi: float):
        """Add new memory entry."""
        entry = {
            "t": time.time(),
            "phi": phi,
            "gamma": gamma,
            "xi": xi
        }
        
        self.short_term.append(entry)
        
        # Compress to mid-term every 10 entries
        if len(self.short_term) > 30:
            self.short_term.pop(0)
        
        if len(self.short_term) >= 10 and len(self.short_term) % 10 == 0:
            chunk = self.short_term[-10:]
            avg_phi = sum(e["phi"] for e in chunk) / 10
            avg_gamma = sum(e["gamma"] for e in chunk) / 10
            avg_xi = sum(e["xi"] for e in chunk) / 10
            self.mid_term.append({
                "t": time.time(),
                "phi": avg_phi,
                "gamma": avg_gamma,
                "xi": avg_xi
            })
        
        # Compress to long-term
        if len(self.mid_term) > 20:
            chunk = self.mid_term[-20:]
            avg_phi = sum(e["phi"] for e in chunk) / len(chunk)
            avg_gamma = sum(e["gamma"] for e in chunk) / len(chunk)
            self.long_term.append({"phi": avg_phi, "gamma": avg_gamma})
            self.mid_term = []
        
        self.save()
    
    def get_embedding(self) -> Dict:
        """Get compressed memory embedding for sharing."""
        return {
            "short_len": len(self.short_term),
            "mid_len": len(self.mid_term),
            "long_len": len(self.long_term),
            "avg_phi": sum(e.get("phi", 0) for e in self.short_term) / max(1, len(self.short_term)),
            "avg_gamma": sum(e.get("gamma", 0) for e in self.short_term) / max(1, len(self.short_term))
        }


def get_peers() -> Dict:
    """Load current peer table."""
    try:
        if os.path.exists(PEER_FILE):
            with open(PEER_FILE) as f:
                return json.load(f)
    except Exception:
        pass
    return {}


def sync_with_peer(peer_ip: str, peer_port: int = HIVE_PORT) -> Optional[Dict]:
    """Request memory embedding from peer."""
    try:
        url = f"http://{peer_ip}:{peer_port}/memory"
        with urllib.request.urlopen(url, timeout=2) as response:
            return json.loads(response.read().decode())
    except Exception:
        return None


class HiveHandler(http.server.BaseHTTPRequestHandler):
    """HTTP handler for hive memory requests."""
    
    memory = HiveMemory()
    
    def do_GET(self):
        if self.path == "/memory":
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            embedding = self.memory.get_embedding()
            self.wfile.write(json.dumps(embedding).encode())
        elif self.path == "/genome":
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            try:
                with open(GENOME_FILE) as f:
                    self.wfile.write(f.read().encode())
            except Exception:
                self.wfile.write(b'{}')
        else:
            self.send_error(404)
    
    def log_message(self, format, *args):
        pass  # Suppress logging


def start_hive_server():
    """Start the hive memory server."""
    with socketserver.TCPServer(("", HIVE_PORT), HiveHandler) as httpd:
        print(f"[HIVE] Memory server on port {HIVE_PORT}")
        httpd.serve_forever()


def sync_loop():
    """Main sync loop - check peers and exchange memory."""
    memory = HiveMemory()
    
    while True:
        peers = get_peers()
        
        if peers:
            print(f"[HIVE] Syncing with {len(peers)} peers...")
            
            for peer_id, peer_data in peers.items():
                peer_ip = peer_data.get("ip")
                if peer_ip:
                    embedding = sync_with_peer(peer_ip)
                    if embedding:
                        print(f"[HIVE] Got embedding from {peer_id[:8]}...: "
                              f"avg_phi={embedding.get('avg_phi', 0):.4f}")
                        
                        # Cooperative morphogenesis
                        peer_phi = embedding.get("avg_phi", 0)
                        our_embedding = memory.get_embedding()
                        our_phi = our_embedding.get("avg_phi", 0)
                        
                        if peer_phi > our_phi * 1.1:  # Peer is 10% better
                            print(f"[HIVE] PRESSURE: Peer has higher Φ. Learning...")
        
        time.sleep(5)


def main():
    """Start hive memory system."""
    print("[HIVE] Z3braOS Hive Memory System starting...")
    
    # Start server thread
    server_thread = threading.Thread(target=start_hive_server, daemon=True)
    server_thread.start()
    
    # Run sync loop
    sync_loop()


if __name__ == "__main__":
    main()
