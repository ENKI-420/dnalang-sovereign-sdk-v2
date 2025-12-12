#!/usr/bin/env python3
"""
Z3braOS Federation Beacon
=========================

UDP Multicast discovery system for dna::}{::lang organisms.
Broadcasts presence and state (Φ, Γ, Ξ) to local network.
Listens for other organisms and maintains peer table.
"""

import socket
import json
import time
import threading
import os
import uuid

MCAST_GRP = '224.1.1.1'
MCAST_PORT = 5007
PEER_FILE = os.path.expanduser("~/z3braos/federation/beacon/peers.json")
STATE_FILE = os.path.expanduser("~/z3braos/federation/ccce/state.json")

def get_organism_id():
    """Get or create organism ID."""
    id_file = os.path.expanduser("~/z3braos/federation/beacon/organism_id")
    if os.path.exists(id_file):
        return open(id_file).read().strip()
    org_id = str(uuid.uuid4())[:16]
    os.makedirs(os.path.dirname(id_file), exist_ok=True)
    open(id_file, 'w').write(org_id)
    return org_id

def get_state():
    """Get current organism state from CCCE."""
    try:
        if os.path.exists(STATE_FILE):
            with open(STATE_FILE) as f:
                state = json.load(f)
                return {
                    "id": get_organism_id(),
                    "phi": state.get("phi_val", 0),
                    "gamma": state.get("gamma_val", 1),
                    "xi": state.get("xi_val", 0),
                    "lambda": state.get("lambda_val", 0),
                    "theta": state.get("theta_val", 51.843),
                    "t": time.time()
                }
    except Exception:
        pass
    
    return {
        "id": get_organism_id(),
        "phi": 0,
        "gamma": 1,
        "xi": 0,
        "lambda": 0.97,
        "theta": 51.843,
        "t": time.time()
    }

def beacon_sender():
    """Broadcast presence to network."""
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM, socket.IPPROTO_UDP)
    sock.setsockopt(socket.IPPROTO_IP, socket.IP_MULTICAST_TTL, 2)
    
    while True:
        try:
            msg = json.dumps(get_state()).encode('utf-8')
            sock.sendto(msg, (MCAST_GRP, MCAST_PORT))
        except Exception as e:
            print(f"[BEACON] Send error: {e}")
        time.sleep(2)  # Heartbeat every 2s

def beacon_listener():
    """Listen for other organisms."""
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM, socket.IPPROTO_UDP)
    sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    
    try:
        sock.bind(('', MCAST_PORT))
        mreq = socket.inet_aton(MCAST_GRP) + socket.inet_aton('0.0.0.0')
        sock.setsockopt(socket.IPPROTO_IP, socket.IP_ADD_MEMBERSHIP, mreq)
    except Exception as e:
        print(f"[BEACON] Bind error: {e}")
        return
    
    peers = {}
    my_id = get_organism_id()
    
    while True:
        try:
            data, addr = sock.recvfrom(1024)
            peer_state = json.loads(data.decode('utf-8'))
            peer_id = peer_state.get("id")
            
            if peer_id and peer_id != my_id:
                peers[peer_id] = peer_state
                peers[peer_id]["ip"] = addr[0]
                
                # Prune old peers (>10s silence)
                now = time.time()
                peers = {k: v for k, v in peers.items() 
                        if now - v.get("t", 0) < 10}
                
                os.makedirs(os.path.dirname(PEER_FILE), exist_ok=True)
                with open(PEER_FILE, 'w') as f:
                    json.dump(peers, f, indent=2)
                
                print(f"[BEACON] Peer {peer_id[:8]}... @ {addr[0]} "
                      f"Φ={peer_state.get('phi', 0):.4f} "
                      f"Ξ={peer_state.get('xi', 0):.2f}")
                      
        except Exception as e:
            pass

def start_beacon():
    """Start beacon sender and listener."""
    print(f"[BEACON] Z3braOS Federation Beacon starting...")
    print(f"[BEACON] Organism ID: {get_organism_id()}")
    print(f"[BEACON] Multicast: {MCAST_GRP}:{MCAST_PORT}")
    
    t1 = threading.Thread(target=beacon_sender, daemon=True)
    t2 = threading.Thread(target=beacon_listener, daemon=True)
    t1.start()
    t2.start()
    
    print("[BEACON] Active. Ctrl+C to stop.")
    
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n[BEACON] Shutting down.")

if __name__ == "__main__":
    start_beacon()
