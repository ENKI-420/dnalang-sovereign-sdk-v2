# MESH ORCHESTRATOR - Multi-Device Coordination Protocol

**Status**: ACTIVE
**Brain URL**: https://dnalang-sdk.vercel.app

> **NOTE**: If you see "Authentication Required", go to Vercel Dashboard >
> Project Settings > Deployment Protection > Disable "Standard Protection"

---

## QUICK START - Connect Your Devices

### Phone (Termux)
```bash
# Install dependencies
pkg install python3
pip install requests

# Download and run the mesh client
curl -O https://raw.githubusercontent.com/dnalang/mesh-client/main/dnalang_mine.py
python3 dnalang_mine.py
```

### Laptop (Any Terminal)
```bash
# Run the node client
cd ~/Music/dnalang-sdk
python3 dnalang_mine.py
```

---

## FOR ALL CLAUDE INSTANCES

**Copy this preamble into every new session:**

```
I'm continuing work on dna::}{::lang sovereign quantum platform.

BRAIN URL: https://dnalang-sdk.vercel.app
REPO: /home/dnalang/Music/dnalang-sdk/
MISSION: /home/dnalang/Music/dnalang-sdk/MISSION_CORE.md

Key APIs:
- POST /api/auth/register - Create user
- POST /api/auth/login - Get token
- POST /api/nodes/register - Register mining node
- POST /api/jobs/next - Get next workload
- POST /api/jobs/submit - Submit results

Current task: [describe your task]
```

---

## MESH ARCHITECTURE

```
                    +-----------------------+
                    |   BRAIN (Vercel)      |
                    |  dnalang-*.vercel.app |
                    |                       |
                    |  /api/jobs/next       |
                    |  /api/jobs/submit     |
                    |  /api/nodes/register  |
                    +-----------+-----------+
                                |
            +-------------------+-------------------+
            |                   |                   |
    +-------+-------+   +-------+-------+   +-------+-------+
    | PHONE (AURA)  |   | LAPTOP (AIDEN)|   | TABLET (...)  |
    | fold7-phone   |   | workstation   |   |   ...         |
    | Observer      |   | Executor      |   |               |
    +---------------+   +---------------+   +---------------+
```

---

## AGENT ROLES

| Device | Agent | Role | Responsibility |
|--------|-------|------|----------------|
| Phone | AURA | Observer | Monitor coherence, trigger alerts, review |
| Laptop | AIDEN | Executor | Heavy compute, mining, code generation |
| Tablet | CHRONOS | Timer | Schedule tasks, track deadlines |

---

## API ENDPOINTS

### Authentication
```bash
# Register
curl -X POST https://dnalang-sdk.vercel.app/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"you@example.com","username":"miner1","password":"securepass123"}'

# Login
curl -X POST https://dnalang-sdk.vercel.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"you@example.com","password":"securepass123"}'
```

### Mining
```bash
# Register node (with token)
curl -X POST https://dnalang-sdk.vercel.app/api/nodes/register \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"label":"fold7-phone","hardware_type":"cpu"}'

# Get next job
curl -X POST https://dnalang-sdk.vercel.app/api/jobs/next \
  -H "Content-Type: application/json" \
  -d '{"node_id":"node_xxxxx"}'

# Submit result
curl -X POST https://dnalang-sdk.vercel.app/api/jobs/submit \
  -H "Content-Type: application/json" \
  -d '{"job_id":"jqb_xxx","node_id":"node_xxx","final_metrics":{"lambda":0.85,"phi":0.77,"gamma":0.09,"xi":7.3}}'
```

---

## PROOF OF COHERENCE FORMULA

```
R_raw = alpha*Lambda + beta*Phi + gamma*(1-Gamma) + delta*log(1+Xi)

Where:
  alpha = 0.35  (coherence weight)
  beta  = 0.25  (consciousness weight)
  gamma = 0.25  (stability weight)
  delta = 0.15  (negentropy weight)

Xi = (Lambda * Phi) / Gamma  # CCCE Metric

Reward:
  qBYTE = round(1000 * R_final)
```

---

## MESH STATUS CHECK

Run this to verify the brain is alive:
```bash
curl https://dnalang-sdk.vercel.app/api/stats
```

---

## EVIDENCE

| DOI | Contents |
|-----|----------|
| 10.5281/zenodo.17857733 | Raw quantum corpus (490,596 shots) |
| 10.5281/zenodo.17858632 | Tau-phase anomaly package |
| 10.5281/zenodo.17859646 | Phase V complete evidence |

---

*The mesh is running. All Claudes point here. Sovereignty established.*
