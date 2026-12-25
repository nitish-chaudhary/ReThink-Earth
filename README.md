# ReThink Earth — Pause. Assess. Sustain.

A fast, maintainable, zero-dependency hackathon MVP designed to run within a **5-hour development window** — helping people pause before impulse purchases, understand consumption habits across six everyday domains, and build sustainable routines without guilt or fabricated statistics.

## Features Implemented (100% Functional)
1. **Landing Page:** Dark forest green & earth-tone hero, live local metrics, four-tool launcher, verified UNEP/UNITAR/OECD references, and explicit systemic honesty note.
2. **Lifestyle Assessment:** Interactive 6-domain questionnaire (`Shopping`, `Food`, `Transport`, `Electricity`, `Water`, `Waste`) with live updating **custom SVG radar chart**, highest-leverage focus suggestion, and `localStorage` persistence.
3. **Question Your Desire:** Enter any intended purchase → reflect on **necessity**, **existing alternatives**, **motivation**, and **repair/reuse** → get an estimated Need vs. Desire index, qualitative environmental pressure meter (no fake per-product kg CO₂ math), verified UN/OECD/UNITAR reference, personalized *If–Then* pause plan, and 1-click outcome logging.
4. **Sustainability Assistant:** Hybrid architecture — uses an **optional live LLM API** (OpenAI or Gemini) if you add credentials in the modal, otherwise runs a **context-aware rule-based engine** that reads your actual assessment scores, pause logs, and open challenges. Auto-falls back to rules if an API call fails.
5. **Impact Dashboard:** KPI tiles, **6-domain radar chart**, **decision outcomes donut chart**, **weekly sustainability challenges** (with progress ring + custom challenge creator), decision history, and assessment history — pre-seeded with clearly labeled sample data and 1-click Restore / Clear controls.

## Quick Start (Zero Build Step, Zero Dependencies)

**Option A — Open directly:**
Double-click `C:\Users\ok930\.gemini\antigravity\scratch\rethink-earth\index.html` in any modern browser.

**Option B — Serve locally via Python (recommended):**
```powershell
cd C:\Users\ok930\.gemini\antigravity\scratch\rethink-earth
python -m http.server 8080
```
Then visit `http://127.0.0.1:8080`.

*(No `npm install`, database, or API key required.)*

## Data Honesty & Provenance
- **Verified References (never invented):**
  - UNEP / International Resource Panel — *Global Resources Outlook 2024*: >55% of global GHG (>60% incl. land-use change) from material extraction & processing.
  - UNEP & WRAP — *Food Waste Index Report 2024*: 1.05B tonnes wasted globally; 631M tonnes (60%) / 79 kg/capita from households.
  - UNITAR / ITU — *Global E-waste Monitor 2024*: 62M tonnes e-waste generated (2022); only 22.3% formally collected/recycled.
  - OECD — *Global Plastics Outlook 2022*: Only 9% of plastic waste recycled globally; 22% mismanaged/leaked.
  - UNEP / UN Alliance for Sustainable Fashion (2023): 2%–8% global GHG emissions; ~20% industrial wastewater pollution.
  - IPCC AR6 WGIII (2022): 40%–70% demand-side mitigation potential by 2050 (*Avoid–Shift–Improve*).
- **Estimated Indicators:** All `0–100` assessment scores, Need Index values, and qualitative pressure bars are clearly labeled as self-reported/heuristic estimates — **never** presented as exact carbon measurements.

## 3-Minute Hackathon Demonstration Workflow
1. **0:00–0:35 — Landing Page:** Highlight the core problem (*questioning desires before checkout*, not logging guilt afterwards) and point to the verified UNEP >55% material-extraction reference + honest systemic note.
2. **0:35–1:20 — Question Your Desire:** Click **"Phone upgrade"** example → submit → walk through the *Need Index*, qualitative pressure meter, *If–Then* pause plan, and UNITAR e-waste fact → click **"Pause 48h / Skip"** (notice the Dashboard badge counter increment live!).
3. **1:20–2:00 — Lifestyle Assessment:** Step briefly through 2–3 domains, change answers, show the **SVG Radar Chart morphing live**, and save to Dashboard.
4. **2:00–2:30 — Sustainability Assistant:** Click **"My top priority"** and **"Resist flash sales"** to show responses referencing the user's *actual* assessment and paused items — mention the optional **Configure LLM API** modal with instant offline rule-engine fallback.
5. **2:30–3:00 — Impact Dashboard:** Show KPIs, Radar + Donut charts, check off a **Weekly Challenge** (progress ring updates), add one custom challenge, and point out how **Estimated Indicators** stay visibly separated from **Verified References**.

**Team Leader** : **Nititsh Kumar**

**Author** : **Omprakash Kumar**
**Author**  : **Krishna Sahani**
