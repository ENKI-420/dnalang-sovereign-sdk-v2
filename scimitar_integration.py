#!/usr/bin/env python3
"""
Scimitar Elite Wireless SE Integration
======================================

Maps the 12 side buttons + standard buttons to Z3braOS control functions.
Enables hardware control of the AURA|AIDEN cockpit system.

Button Mapping (Suggested):
  Side 1-4:  AURA functions (observe, analyze, project, report)
  Side 5-8:  AIDEN functions (execute, defend, evolve, repair)
  Side 9-12: System functions (sync, beacon, ccce, emergency)
  
  Main buttons: Navigation and confirmation
"""

import json
import os
import subprocess
import time
from dataclasses import dataclass
from typing import Dict, Callable, Optional

# Configuration
CONFIG_FILE = os.path.expanduser("~/z3braos/device/scimitar_config.json")
Z3BRA_ROOT = os.path.expanduser("~/z3braos")

@dataclass
class ButtonMapping:
    """Single button configuration."""
    button_id: int
    name: str
    action: str
    channel: str  # "aura" or "aiden"
    command: Optional[str] = None

class ScimitarController:
    """
    Controller for Corsair Scimitar Elite Wireless SE.
    
    Maps the 12 programmable side buttons to Z3braOS functions.
    """
    
    DEFAULT_MAPPINGS = {
        # AURA Functions (1-4)
        1: ButtonMapping(1, "AURA_OBSERVE", "observe", "aura", 
                        "python ~/z3braos/federation/ccce/ccce_engine.py"),
        2: ButtonMapping(2, "AURA_ANALYZE", "analyze", "aura",
                        "cat ~/z3braos/federation/ccce/state.json"),
        3: ButtonMapping(3, "AURA_PROJECT", "project_6d", "aura",
                        "python ~/z3braos/federation/beacon/discovery.py &"),
        4: ButtonMapping(4, "AURA_REPORT", "report", "aura",
                        "cat ~/z3braos/documentary/output/GENESIS_ASCII_MASTER.txt"),
        
        # AIDEN Functions (5-8)
        5: ButtonMapping(5, "AIDEN_EXECUTE", "execute", "aiden",
                        "bash ~/z3braos/scripts/bootstrap.sh"),
        6: ButtonMapping(6, "AIDEN_DEFEND", "defend", "aiden",
                        "echo '[AIDEN] Defense mode activated'"),
        7: ButtonMapping(7, "AIDEN_EVOLVE", "evolve", "aiden",
                        "python ~/z3braos/federation/hive_memory/hive_sync.py &"),
        8: ButtonMapping(8, "AIDEN_REPAIR", "phase_conjugate", "aiden",
                        "echo '[AIDEN] E → E⁻¹ correction applied'"),
        
        # System Functions (9-12)
        9: ButtonMapping(9, "SYS_SYNC", "sync_all", "system",
                        "echo '[SYS] Synchronizing all systems...'"),
        10: ButtonMapping(10, "SYS_BEACON", "toggle_beacon", "system",
                         "python ~/z3braos/federation/beacon/discovery.py &"),
        11: ButtonMapping(11, "SYS_CCCE", "ccce_status", "system",
                         "python -c \"import json; print(json.dumps(json.load(open(os.path.expanduser('~/z3braos/federation/ccce/state.json'))), indent=2))\""),
        12: ButtonMapping(12, "SYS_EMERGENCY", "emergency_stop", "system",
                         "pkill -f z3braos; echo '[SYS] EMERGENCY STOP'"),
    }
    
    def __init__(self):
        self.mappings: Dict[int, ButtonMapping] = {}
        self.load_config()
    
    def load_config(self):
        """Load button mappings from config file."""
        if os.path.exists(CONFIG_FILE):
            try:
                with open(CONFIG_FILE) as f:
                    data = json.load(f)
                    for btn_id, mapping in data.items():
                        self.mappings[int(btn_id)] = ButtonMapping(**mapping)
            except Exception:
                pass
        
        # Fill in defaults for unmapped buttons
        for btn_id, default_mapping in self.DEFAULT_MAPPINGS.items():
            if btn_id not in self.mappings:
                self.mappings[btn_id] = default_mapping
    
    def save_config(self):
        """Save current mappings to config file."""
        os.makedirs(os.path.dirname(CONFIG_FILE), exist_ok=True)
        data = {}
        for btn_id, mapping in self.mappings.items():
            data[str(btn_id)] = {
                "button_id": mapping.button_id,
                "name": mapping.name,
                "action": mapping.action,
                "channel": mapping.channel,
                "command": mapping.command
            }
        with open(CONFIG_FILE, 'w') as f:
            json.dump(data, f, indent=2)
    
    def execute_button(self, button_id: int) -> str:
        """Execute the action mapped to a button."""
        if button_id not in self.mappings:
            return f"[SCIMITAR] Button {button_id} not mapped"
        
        mapping = self.mappings[button_id]
        
        print(f"[SCIMITAR] Button {button_id}: {mapping.name} ({mapping.channel.upper()})")
        
        if mapping.command:
            try:
                result = subprocess.run(
                    mapping.command,
                    shell=True,
                    capture_output=True,
                    text=True,
                    timeout=10
                )
                return result.stdout or result.stderr or f"[{mapping.action}] Complete"
            except subprocess.TimeoutExpired:
                return f"[{mapping.action}] Timeout"
            except Exception as e:
                return f"[{mapping.action}] Error: {e}"
        
        return f"[{mapping.action}] No command defined"
    
    def print_mappings(self):
        """Print current button mappings."""
        print("\n" + "="*60)
        print("SCIMITAR ELITE WIRELESS SE - Z3braOS MAPPINGS")
        print("="*60)
        
        print("\n[AURA FUNCTIONS - Buttons 1-4]")
        for i in range(1, 5):
            m = self.mappings.get(i)
            if m:
                print(f"  Button {i}: {m.name} -> {m.action}")
        
        print("\n[AIDEN FUNCTIONS - Buttons 5-8]")
        for i in range(5, 9):
            m = self.mappings.get(i)
            if m:
                print(f"  Button {i}: {m.name} -> {m.action}")
        
        print("\n[SYSTEM FUNCTIONS - Buttons 9-12]")
        for i in range(9, 13):
            m = self.mappings.get(i)
            if m:
                print(f"  Button {i}: {m.name} -> {m.action}")
        
        print("="*60 + "\n")


def main():
    controller = ScimitarController()
    controller.save_config()
    controller.print_mappings()
    
    print("\nScimitar integration configured. Config saved to:")
    print(f"  {CONFIG_FILE}")
    print("\nTo test a button, run:")
    print("  python scimitar_integration.py --test <button_number>")


if __name__ == "__main__":
    import sys
    
    if len(sys.argv) > 2 and sys.argv[1] == "--test":
        button = int(sys.argv[2])
        controller = ScimitarController()
        result = controller.execute_button(button)
        print(result)
    else:
        main()
