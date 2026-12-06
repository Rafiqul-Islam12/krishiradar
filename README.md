# KrishiRadar — AI Early Warning Network for Crop Disease Outbreaks

**Aethermind 2026 · Category 2.1 Agriculture (Agro / Agritech) · UN SDG Target 2.4**
**Team NeuroProp · Comilla University**

> রোগ আসার আগেই সতর্কতা — *Every leaf a sensor. Every village warned.*

KrishiRadar turns the leaf photos and spoken complaints that farmers already bring to their
local agro-input dealer into a live, union-level radar of crop disease. It diagnoses the
disease, measures how far it has spread on the leaf, says "I'm not sure" when it should,
predicts where an outbreak will strike next, and warns farmers days in advance by app,
SMS or a Bangla voice call.

## 🔗 Live prototype

**Live app (Streamlit):** https://krishiradar-frkojjcqjjluxs7ymfjqfg.streamlit.app/
**Interactive UI v2 (GitHub Pages):** https://<username>.github.io/krishiradar/

Static frontend only, pre-set demo data — no backend or AI code before 11 Dec (Round 1 rule).

Pages: Overview · Farmer app (Bangla voice + IVR) · Dealer crop clinic · Extension officer · Outbreak radar · AI & architecture · Impact & business.

![Overview](screenshots/home.png)

## This repository (Round 1)

This is the **Round 1 interactive UI prototype**. In line with the Aethermind 2026 rules it
is **frontend / UI only**:

- no backend, no database, no API integration and no AI/ML model code;
- every diagnosis, risk score, transcript and chart uses **pre-set demo data** that shows the
  planned user flows;
- the real models, backend and integrations are built in the 10-day build round
  (from 11 December 2026, 12:00 PM).

### What the prototype shows

| Screen | Flow |
|---|---|
| 🏠 Overview | Product, five layers (Detect · Map · Predict · Alert · Learn), 60-second demo guide |
| 🧑‍🌾 Farmer app (Bangla) | Voice complaint in colloquial Bangla → ASR → dialect correction → symptom schema → follow-up question → spoken advice; IVR flow for button phones; area risk; field registration; SMS inbox |
| 🏪 Dealer crop clinic | Leaf scan → image gate (blur / not a leaf) → disease confidence → severity overlay and % leaf area → dose card; "I'm not sure" routing; 7-day follow-up |
| 🛡️ Extension officer | Verification queue for low-confidence cases; approval of every mass alert |
| 🗺️ Outbreak radar | Upazila risk map with season replay slider, "why this risk" drivers, demand forecast for companies, product-quality (possible fake batch) flags |
| 📈 Impact & business | SDG 2.4 KPIs, revenue streams, year-3 unit economics, roadmap |

## Run locally

```bash
pip install -r requirements.txt
streamlit run app.py
```

## Deploy on Streamlit Community Cloud

1. Push this folder to a **public** GitHub repository (created on or after 25 Nov 2026).
2. Go to <https://share.streamlit.io> → **Create app** → choose the repository, branch `main`,
   main file `app.py` → **Deploy**.
3. Use the resulting `*.streamlit.app` link as the "Basic Frontend Mockup / Prototype" link.

## Planned stack (build round)

React + Vite PWA (offline-first) · onnxruntime-web · FastAPI · PostgreSQL + PostGIS ·
PyTorch (EfficientNet, U-Net) · LightGBM + SHAP · fine-tuned Whisper ASR + Bangla TTS ·
Leaflet · Open-Meteo · bulk-SMS gateway and IVR.

## AI tools, APIs and open-source libraries used (as required by Section 7)

- **Claude (Anthropic)** — AI assistant used to help draft the UI prototype code (`docs/`, `frontend/`, `app.py`),
  the pre-set demo data and this documentation. The team reviewed and edited all output.
- **No AI model, API or backend runs in this Round 1 prototype.** All results shown are pre-set demo data.
  The models described (EfficientNet, U-Net, Whisper, LightGBM, etc.) are planned for the build round (from 11 Dec).
- **Open-source libraries:** Streamlit, pandas, NumPy, Altair (Vega-Lite), pydeck (deck.gl), Pillow.
- **Map tiles:** CARTO basemap via pydeck (Streamlit version only, display only).
- **Fonts:** Inter, Space Grotesk, Hind Siliguri, JetBrains Mono (Google Fonts, OFL).

## License

MIT — see [LICENSE](LICENSE).
