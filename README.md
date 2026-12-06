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

- **Web app:** https://rafiqul-islam12.github.io/krishiradar/
- **Streamlit app:** https://krishiradar-frkojjcqjjluxs7ymfjqfg.streamlit.app/

![KrishiRadar overview](screenshots/home.png)

## What the prototype shows

| Page | Flow |
|---|---|
| 🏠 Overview | Problem, five layers (Detect · Map · Predict · Alert · Learn), season timeline, users, architecture |
| 🧑‍🌾 Farmer app | Bangla voice complaint → speech-to-text → dialect correction → symptom extraction → follow-up question → spoken advice; IVR for button phones; area risk; SMS inbox |
| 🏪 Dealer crop clinic | Leaf scan → image check (blur / not a leaf) → disease confidence → severity % and lesion overlay → dose card; "I'm not sure" routing; 7-day follow-up |
| 🛡️ Extension officer | Verification queue for low-confidence cases; approval of every mass alert |
| 🗺️ Outbreak radar | Upazila risk map with season replay, "why this risk" drivers, demand forecast, failing-batch detection |
| 🤖 AI & architecture | Image, voice and risk pipelines; responsible-AI design; model targets; data sources |
| 📈 Impact & business | SDG 2.4 KPIs, revenue streams, unit economics, go-to-market, roadmap, team |

## Run locally

Open `docs/index.html` in any browser — no installation needed.

Or with Streamlit:

```bash
pip install -r requirements.txt
streamlit run app.py
```

## Repository structure

```
app.py            Streamlit app (shows the web app)
docs/index.html   Web app (served by GitHub Pages)
frontend/src/     Source: index.html, styles.css, data.js, app.js
frontend/tools/   bundle.py — rebuilds docs/index.html from the source
screenshots/      Screenshots
```

## Proposed stack

| Layer | Technology |
|---|---|
| Farmer, dealer & officer app | React + Vite PWA (offline-first), onnxruntime-web for on-device AI |
| Partner dashboard | React, Leaflet maps |
| Backend | FastAPI (Python) |
| Database | PostgreSQL + PostGIS |
| Disease detection | PyTorch — EfficientNet / MobileNet (on phone), ConvNeXt (server) |
| Severity measurement | U-Net lesion segmentation |
| Uncertainty | Temperature scaling + OOD score → extension-officer review |
| Bangla voice | Fine-tuned Whisper ASR, agri-lexicon, Bangla TTS |
| Outbreak risk | LightGBM + SHAP explanations |
| Weather & maps | Open-Meteo API, HDX administrative boundaries |
| Alerts | Bulk-SMS gateway, IVR voice calls, push notifications |

## AI tools, APIs and open-source libraries

- **AI tools used:** Claude (Anthropic) — coding and documentation assistant.
- **Planned AI models:** EfficientNet / MobileNet, U-Net, Whisper ASR, LightGBM + SHAP (see Proposed stack).
- **APIs:** Open-Meteo (weather), SMS gateway and IVR (alerts).
- **Open-source libraries:** Streamlit, pandas, NumPy, Altair (Vega-Lite), pydeck (deck.gl), Pillow.
- **Fonts:** Inter, Space Grotesk, Hind Siliguri, JetBrains Mono (Google Fonts, OFL).

## License

MIT — see [LICENSE](LICENSE).
