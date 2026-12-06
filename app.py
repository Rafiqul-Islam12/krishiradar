"""
KrishiRadar — AI Early Warning Network for Crop Disease Outbreaks
Round 1 interactive UI prototype · Aethermind 2026 · Team NeuroProp (Comilla University)

IMPORTANT (Round 1 rules): this prototype is frontend / UI only.
- No backend, no database, no API calls and no AI/ML model code.
- Every diagnosis, risk score, transcript and chart uses PRE-SET DEMO DATA
  scripted to show the planned user flows. The real models are built in the
  10-day build round (from 11 Dec 2026).
"""

import math
import time
from datetime import date, timedelta

import altair as alt
import numpy as np
import pandas as pd
import pydeck as pdk
import streamlit as st
from PIL import Image, ImageChops, ImageDraw, ImageFilter

# ---------------------------------------------------------------- page setup
st.set_page_config(
    page_title="KrishiRadar — Crop Disease Early Warning",
    page_icon="🌾",
    layout="wide",
    initial_sidebar_state="expanded",
)

SEA = "#2E8B57"        # sea green (primary)
SEA_D = "#1F6B45"      # deep sea green
SEA_L = "#3CB371"      # medium sea green
SEA_T = "#E6F4EC"      # sea-green tint
TEAL = "#20B2AA"       # light sea green (second accent)
INK = "#1C2B25"
MUTED = "#5B6B64"
OFF = "#FAF9F5"        # off-white background
RED = "#D64545"
AMBER = "#E8A23A"
GREEN = "#3CB371"

st.markdown(
    f"""
<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Hind+Siliguri:wght@400;500;600;700&display=swap');
html, body, [class*="css"], .stMarkdown, .stText, p, li, label, input, textarea, button {{
  font-family: 'Inter', 'Hind Siliguri', sans-serif;
}}
.stApp {{ background: {OFF}; }}
.block-container {{ padding-top: 1.6rem; padding-bottom: 3rem; max-width: 1280px; }}
h1, h2, h3, h4 {{ color: {INK}; letter-spacing: -0.3px; }}
[data-testid="stSidebar"] {{ background: #F1F6F2; border-right: 1px solid #DCE9E1; }}
[data-testid="stSidebar"] .stRadio label p {{ font-size: 15px; }}

/* buttons */
div.stButton > button, div.stFormSubmitButton > button, div.stDownloadButton > button {{
  background: {SEA}; color: #fff; border: 0; border-radius: 10px; font-weight: 600;
  padding: 0.55rem 1.1rem; box-shadow: 0 2px 6px rgba(46,139,87,.25);
}}
div.stButton > button:hover, div.stFormSubmitButton > button:hover, div.stDownloadButton > button:hover {{
  background: {SEA_D}; color: #fff;
}}
div.stButton > button:focus {{ color: #fff; }}

/* metrics */
[data-testid="stMetric"] {{
  background: #fff; border: 1px solid #DDE8E1; border-radius: 14px; padding: 12px 16px;
}}
[data-testid="stMetricValue"] {{ color: {SEA_D}; font-weight: 800; }}

/* tabs */
.stTabs [data-baseweb="tab-list"] {{ gap: 6px; }}
.stTabs [data-baseweb="tab"] {{
  background: #fff; border: 1px solid #DDE8E1; border-radius: 10px 10px 0 0; padding: 8px 16px;
}}
.stTabs [aria-selected="true"] {{ background: {SEA_T}; border-color: {SEA_L}; }}

/* custom blocks */
.kr-hero {{
  background: linear-gradient(120deg, {SEA_D} 0%, {SEA} 60%, {TEAL} 100%);
  color: #fff; border-radius: 20px; padding: 28px 32px; margin-bottom: 18px;
  box-shadow: 0 8px 24px rgba(31,107,69,.18);
}}
.kr-hero .eyebrow {{ font-size: 12px; letter-spacing: 2px; text-transform: uppercase; opacity: .9; font-weight: 700; }}
.kr-hero h1 {{ color: #fff; font-size: 44px; margin: 6px 0 4px; font-weight: 800; letter-spacing: -1px; }}
.kr-hero h1 span {{ color: #FFE3A8; }}
.kr-hero .sub {{ font-size: 19px; font-weight: 600; }}
.kr-hero .bn {{ font-size: 18px; margin-top: 6px; color: #EAFBF1; }}
.kr-card {{
  background: #fff; border: 1px solid #DDE8E1; border-radius: 16px; padding: 16px 18px; height: 100%;
  box-shadow: 0 1px 3px rgba(28,43,37,.05);
}}
.kr-card h4 {{ margin: 4px 0 6px; font-size: 17px; color: {SEA_D}; }}
.kr-card p {{ margin: 0; color: {MUTED}; font-size: 14.5px; line-height: 1.5; }}
.kr-card .ic {{ font-size: 26px; }}
.kr-num {{ font-size: 12px; font-weight: 800; color: {SEA}; letter-spacing: 1px; }}
.kr-tint {{ background: {SEA_T}; border-color: #CBE6D6; }}
.kr-note {{
  background: #FFF8EC; border: 1px solid #F3D9AE; border-left: 5px solid {AMBER};
  border-radius: 12px; padding: 10px 14px; color: #5A4214; font-size: 14px;
}}
.kr-ok {{
  background: {SEA_T}; border: 1px solid #BFE1CC; border-left: 5px solid {SEA};
  border-radius: 12px; padding: 10px 14px; color: {SEA_D}; font-size: 14.5px;
}}
.kr-bad {{
  background: #FDECEC; border: 1px solid #F3C4C4; border-left: 5px solid {RED};
  border-radius: 12px; padding: 10px 14px; color: #7A1F1F; font-size: 14.5px;
}}
.kr-pill {{ display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 12.5px; font-weight: 700; margin: 2px 4px 2px 0; }}
.kr-pill.red {{ background: #FDE3E3; color: #9B2C2C; }}
.kr-pill.amber {{ background: #FFF1D9; color: #8A5A0A; }}
.kr-pill.green {{ background: {SEA_T}; color: {SEA_D}; }}
.kr-pill.grey {{ background: #EEF1EF; color: #44524C; }}
.kr-bubble-f {{ background: {SEA_D}; color: #fff; border-radius: 16px 16px 16px 4px; padding: 12px 16px; font-size: 17px; margin: 6px 0; }}
.kr-bubble-k {{ background: #fff; border: 1px solid #CBE6D6; color: {INK}; border-radius: 16px 16px 4px 16px; padding: 12px 16px; font-size: 17px; margin: 6px 0; }}
.kr-sms {{ background: #fff; border: 1px solid #DDE8E1; border-radius: 14px; padding: 12px 14px; margin: 8px 0; font-size: 15.5px; }}
.kr-sms .meta {{ font-size: 12px; color: {MUTED}; margin-bottom: 4px; }}
.kr-dose {{ background: #fff; border: 2px dashed {SEA_L}; border-radius: 16px; padding: 16px 18px; }}
.kr-dose h4 {{ margin: 0 0 6px; color: {SEA_D}; }}
.kr-big-bn {{ font-size: 20px; line-height: 1.6; }}
.kr-demo {{ font-size: 12px; color: {MUTED}; }}
.kr-step {{ display: flex; gap: 10px; align-items: flex-start; margin: 6px 0; }}
.kr-step .n {{ background: {SEA}; color: #fff; border-radius: 50%; min-width: 26px; height: 26px; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 13px; }}
.kr-code {{ background: #0F2A20; color: #CFEBDD; border-radius: 12px; padding: 12px 14px; font-family: ui-monospace, Menlo, monospace; font-size: 13.5px; white-space: pre-wrap; }}
</style>
""",
    unsafe_allow_html=True,
)


def html(s: str):
    st.markdown(s, unsafe_allow_html=True)


def stretch(fn, *args, **kwargs):
    """Call a Streamlit element full-width on old and new Streamlit versions."""
    try:
        return fn(*args, width="stretch", **kwargs)
    except Exception:
        try:
            return fn(*args, use_container_width=True, **kwargs)
        except Exception:
            return fn(*args, **kwargs)


def demo_tag(text="Demo data · pre-set scenario for the Round 1 prototype"):
    html(f'<div class="kr-demo">🧪 {text}</div>')


# ---------------------------------------------------------------- scenario data (pre-set, no models)
UPAZILAS = [
    # district, upazila, lat, lon (approximate), main crop
    ("Munshiganj", "Sadar", 23.54, 90.53, "Potato"),
    ("Munshiganj", "Sreenagar", 23.53, 90.29, "Potato"),
    ("Munshiganj", "Lohajang", 23.46, 90.35, "Potato"),
    ("Munshiganj", "Tongibari", 23.49, 90.47, "Potato"),
    ("Munshiganj", "Sirajdikhan", 23.59, 90.37, "Potato"),
    ("Munshiganj", "Gazaria", 23.53, 90.62, "Potato"),
    ("Bogura", "Sadar", 24.85, 89.37, "Potato"),
    ("Bogura", "Shibganj", 24.95, 89.31, "Potato"),
    ("Bogura", "Sherpur", 24.66, 89.42, "Potato"),
    ("Bogura", "Dhunat", 24.68, 89.53, "Potato"),
    ("Bogura", "Kahaloo", 24.83, 89.27, "Potato"),
    ("Bogura", "Nandigram", 24.69, 89.25, "Potato"),
    ("Cumilla", "Sadar", 23.46, 91.18, "Rice"),
    ("Cumilla", "Burichang", 23.55, 91.13, "Rice"),
    ("Cumilla", "Chandina", 23.48, 91.00, "Tomato"),
    ("Cumilla", "Daudkandi", 23.53, 90.72, "Rice"),
    ("Cumilla", "Debidwar", 23.60, 90.99, "Rice"),
    ("Cumilla", "Laksam", 23.25, 91.13, "Rice"),
]
DAYS = list(range(-7, 8))
TODAY = date(2027, 1, 8)  # demo "Day 0" in the potato season
DISEASE_OF = {"Potato": "Late blight", "Rice": "Rice blast", "Tomato": "Early blight"}
FARMERS_PER_UPAZILA = {"Munshiganj": 1850, "Bogura": 1420, "Cumilla": 1120}


def km(lat1, lon1, lat2, lon2):
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = p2 - p1, math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


def level_of(risk):
    if risk >= 0.70:
        return "High"
    if risk >= 0.40:
        return "Medium"
    return "Low"


LEVEL_RGB = {"High": [214, 69, 69, 210], "Medium": [232, 162, 58, 210], "Low": [60, 179, 113, 190]}
LEVEL_PILL = {"High": "red", "Medium": "amber", "Low": "green"}
LEVEL_BN = {"High": "বেশি ঝুঁকি", "Medium": "মাঝারি ঝুঁকি", "Low": "কম ঝুঁকি"}


@st.cache_data
def scenario():
    """Scripted demo scenario: a late-blight wave that starts in Munshiganj Sadar
    and spreads outward; milder waves in Bogura and Cumilla. Not a model."""
    rng = np.random.default_rng(7)
    origin = (23.54, 90.53)
    rows = []
    for d, u, lat, lon, crop in UPAZILAS:
        dist = km(lat, lon, *origin)
        if d == "Munshiganj":
            base, amp, onset = 0.20, 0.72, -5 + dist / 12
        elif d == "Bogura":
            base, amp, onset = 0.16, 0.46, 1 + rng.uniform(0, 3)
        else:
            base, amp, onset = 0.12, 0.27, 2 + rng.uniform(0, 3)
        for day in DAYS:
            wave = 1 / (1 + math.exp(-(day - onset) / 1.4))
            risk = float(np.clip(base + amp * wave + rng.normal(0, 0.015), 0.03, 0.97))
            if d == "Munshiganj":
                hum, temp, wet = 84 + 12 * wave, 18.5 - 3.5 * wave, 5 + 9 * wave
            elif d == "Bogura":
                hum, temp, wet = 80 + 8 * wave, 17.5 - 2.5 * wave, 4 + 6 * wave
            else:
                hum, temp, wet = 78 + 6 * wave, 21 - 1.5 * wave, 3 + 4 * wave
            rows.append(dict(
                district=d, upazila=u, label=f"{u}, {d}", lat=lat, lon=lon, crop=crop,
                disease=DISEASE_OF[crop], day=day, date=TODAY + timedelta(days=day),
                risk=risk, humidity=round(hum + rng.normal(0, 1), 1),
                temp=round(temp + rng.normal(0, 0.4), 1), leaf_wet_h=round(wet + rng.normal(0, 0.5), 1),
            ))
    df = pd.DataFrame(rows)
    df["level"] = df["risk"].apply(level_of)
    new = np.round((df["risk"] - 0.45) * 14 + rng.normal(0, 1, len(df)))
    df["new_cases"] = np.maximum(0, new).astype(int)
    df = df.sort_values(["label", "day"])
    df["cases"] = df.groupby("label")["new_cases"].cumsum()
    df["risk_pct"] = (df["risk"] * 100).round(0).astype(int)
    return df.reset_index(drop=True)


def drivers(row):
    """Pre-set 'why this risk' breakdown, shaped like the planned SHAP view."""
    w = {
        "Leaf-wetness hours": 0.34 * min(row["leaf_wet_h"] / 14, 1),
        "Humidity": 0.26 * max((row["humidity"] - 75) / 22, 0),
        "Verified cases nearby": 0.24 * min(row["cases"] / 25, 1),
        "Cool nights (14–19 °C)": 0.12 * (1 if 13 <= row["temp"] <= 19.5 else 0.3),
        "Crop growth stage": 0.06,
    }
    total = sum(w.values()) or 1
    scale = max(row["risk"] - 0.08, 0.02) / total
    return pd.DataFrame({"driver": list(w), "contribution": [v * scale for v in w.values()]})


# ---------------------------------------------------------------- leaf images (drawn, not photos)
def _leaf_mask(W, H, shape):
    m = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(m)
    pts = []
    for t in np.linspace(0, 2 * np.pi, 240):
        if shape == "narrow":
            x = W / 2 + 245 * math.cos(t)
            y = H / 2 + 46 * math.sin(t) * (1 - 0.15 * math.cos(t))
        else:
            x = W / 2 + 225 * math.cos(t)
            y = H / 2 + 128 * math.sin(t) * (1 - 0.38 * math.cos(t))
        pts.append((x, y))
    d.polygon(pts, fill=255)
    return m


@st.cache_data
def make_leaf(kind):
    """Return (image, overlay, severity%) for a demo sample. Severity is the share of
    drawn lesion pixels on the drawn leaf — the same quantity the U-Net will measure."""
    W, H = 560, 380
    bg = Image.new("RGB", (W, H), (244, 242, 233))
    if kind == "flower":
        d = ImageDraw.Draw(bg)
        for k in range(8):
            a = k * math.pi / 4
            cx, cy = W / 2 + 70 * math.cos(a), H / 2 + 70 * math.sin(a)
            d.ellipse([cx - 52, cy - 52, cx + 52, cy + 52], fill=(236, 120, 160))
        d.ellipse([W / 2 - 42, H / 2 - 42, W / 2 + 42, H / 2 + 42], fill=(246, 196, 70))
        return bg, bg, 0.0

    spec = {
        "potato": dict(shape="broad", color=(74, 138, 62), n=9, lesion=(58, 44, 30), seed=3, r=(12.5, 31), diamond=False, faint=False),
        "rice": dict(shape="narrow", color=(96, 158, 72), n=7, lesion=(132, 120, 104), seed=5, r=(10, 20), diamond=True, faint=False),
        "tomato": dict(shape="broad", color=(70, 132, 58), n=8, lesion=(92, 60, 34), seed=11, r=(10, 22), diamond=False, faint=False),
        "blurry": dict(shape="broad", color=(74, 138, 62), n=9, lesion=(58, 44, 30), seed=3, r=(12, 30), diamond=False, faint=False),
        "unclear": dict(shape="broad", color=(98, 142, 70), n=6, lesion=(128, 118, 70), seed=21, r=(8, 18), diamond=False, faint=True),
    }[kind]
    mask = _leaf_mask(W, H, spec["shape"])
    leaf = Image.new("RGB", (W, H), spec["color"])
    d = ImageDraw.Draw(leaf)  # veins drawn on the leaf layer, then clipped by the leaf mask
    vein = tuple(min(255, c + 45) for c in spec["color"])
    d.line([(W / 2 - 220, H / 2), (W / 2 + 225, H / 2)], fill=vein, width=4)
    if spec["shape"] == "broad":
        for k in range(-3, 4):
            x0 = W / 2 + k * 55
            d.line([(x0, H / 2), (x0 + 55, H / 2 - 85)], fill=vein, width=3)
            d.line([(x0, H / 2), (x0 + 55, H / 2 + 85)], fill=vein, width=3)
    img = bg.copy()
    img.paste(leaf, (0, 0), mask)

    rng = np.random.default_rng(spec["seed"])
    les = Image.new("L", (W, H), 0)
    dl = ImageDraw.Draw(les)
    for _ in range(spec["n"]):
        cx = rng.uniform(W / 2 - 175, W / 2 + 175)
        cy = rng.uniform(H / 2 - (24 if spec["shape"] == "narrow" else 70), H / 2 + (24 if spec["shape"] == "narrow" else 70))
        r = rng.uniform(*spec["r"])
        if spec["diamond"]:
            dl.polygon([(cx - 2.2 * r, cy), (cx, cy - r * 0.8), (cx + 2.2 * r, cy), (cx, cy + r * 0.8)], fill=255)
        else:
            dl.ellipse([cx - r, cy - 0.85 * r, cx + r, cy + 0.85 * r], fill=255)
    les = ImageChops.multiply(les, mask)
    soft = les.filter(ImageFilter.GaussianBlur(1.6))
    if spec["faint"]:
        soft = soft.point(lambda v: int(v * 0.45))
    img.paste(Image.new("RGB", (W, H), spec["lesion"]), (0, 0), soft)
    if kind == "tomato":  # concentric rings typical of early blight
        d2 = ImageDraw.Draw(img)
        arr_l = np.array(les)
        ys, xs = np.nonzero(arr_l > 200)
        for _ in range(6):
            if len(xs):
                i = rng.integers(0, len(xs))
                d2.ellipse([xs[i] - 6, ys[i] - 5, xs[i] + 6, ys[i] + 5], outline=(150, 110, 60), width=2)
    if kind == "blurry":
        img = img.filter(ImageFilter.GaussianBlur(9))

    leaf_px = int((np.array(mask) > 0).sum())
    lesion_px = int((np.array(les) > 127).sum())
    sev = 100.0 * lesion_px / max(leaf_px, 1)

    overlay = img.copy()
    red = Image.new("RGB", (W, H), (214, 40, 40))
    alpha = les.point(lambda v: 150 if v > 127 else 0)
    overlay.paste(red, (0, 0), alpha)
    dd = ImageDraw.Draw(overlay)
    dd.rounded_rectangle([10, 10, 196, 36], radius=8, fill=(31, 107, 69))
    dd.text((20, 17), f"Lesion area: {sev:.1f}% of leaf", fill=(255, 255, 255))
    return img, overlay, round(sev, 1)


SAMPLES = {
    "Potato leaf · Munshiganj": dict(
        kind="potato", crop="Potato", gate="pass",
        probs={"Late blight": 0.91, "Early blight": 0.05, "Healthy": 0.02, "Other": 0.02},
        disease="Late blight", bn="আলুর নাবী ধসা (Late blight)",
        advice="Remove badly affected leaves; spray a DAE-registered fungicide for late blight at the label dose; repeat after 7 days only if the follow-up scan shows spread.",
    ),
    "Rice leaf · Cumilla": dict(
        kind="rice", crop="Rice", gate="pass",
        probs={"Rice blast": 0.88, "Brown spot": 0.08, "Bacterial blight": 0.03, "Healthy": 0.01},
        disease="Rice blast", bn="ধানের ব্লাস্ট (Rice blast)",
        advice="Keep standing water in the field; avoid extra urea now; use a DAE-registered blast fungicide at the label dose if spots keep spreading.",
    ),
    "Tomato leaf · Bogura": dict(
        kind="tomato", crop="Tomato", gate="pass",
        probs={"Early blight": 0.84, "Late blight": 0.09, "Leaf curl": 0.04, "Healthy": 0.03},
        disease="Early blight", bn="টমেটোর আগাম ধসা (Early blight)",
        advice="Remove lower infected leaves; mulch to stop soil splash; use a DAE-registered fungicide at the label dose if spots keep growing.",
    ),
    "Unclear case (low confidence)": dict(
        kind="unclear", crop="Potato", gate="pass",
        probs={"Late blight": 0.41, "Early blight": 0.33, "Nutrient deficiency": 0.18, "Healthy": 0.08},
        disease=None, bn=None, advice=None,
    ),
    "Blurry photo": dict(kind="blurry", crop="Potato", gate="blur", probs=None, disease=None, bn=None, advice=None),
    "Not a leaf (flower)": dict(kind="flower", crop=None, gate="notleaf", probs=None, disease=None, bn=None, advice=None),
}


def sev_band(sev):
    if sev < 5:
        return "Very early", "green"
    if sev < 15:
        return "Early", "green"
    if sev < 30:
        return "Moderate", "amber"
    return "Severe", "red"


# ---------------------------------------------------------------- state
ss = st.session_state
ss.setdefault("approved", [])
ss.setdefault("registered", [])
ss.setdefault("decisions_saved", 0)
ss.setdefault("scan_done", False)
ss.setdefault("voice_step", 0)

# ---------------------------------------------------------------- sidebar
with st.sidebar:
    html(f"""
<div style="padding:6px 2px 10px">
  <div style="font-size:26px;font-weight:800;color:{SEA_D};letter-spacing:-.5px">🌾 Krishi<span style="color:{SEA_L}">Radar</span></div>
  <div style="font-size:13px;color:{MUTED}">AI early warning for crop disease</div>
  <div style="font-size:15px;color:{SEA_D};margin-top:2px">রোগ আসার আগেই সতর্কতা</div>
</div>""")
    page = st.radio(
        "Navigate",
        [
            "🏠 Overview",
            "🧑‍🌾 Farmer app (কৃষক)",
            "🏪 Dealer crop clinic",
            "🛡️ Extension officer",
            "🗺️ Outbreak radar",
            "📈 Impact & business",
        ],
        label_visibility="collapsed",
    )
    st.divider()
    html(f"""
<div class="kr-note" style="font-size:12.5px">
<b>Round 1 UI prototype.</b> Frontend only: no backend, database or AI code yet.
All results use pre-set demo data that show the planned flows. Models are built from 11 Dec.
</div>
<div style="font-size:12px;color:{MUTED};margin-top:12px">Team NeuroProp · Comilla University<br>Aethermind 2026 · Agriculture track · SDG 2.4</div>
""")

df = scenario()

# ================================================================= OVERVIEW
def page_overview():
    html("""
<div class="kr-hero">
  <div class="eyebrow">Aethermind 2026 · Category 2.1 · Agriculture (Agro / Agritech)</div>
  <h1>Krishi<span>Radar</span></h1>
  <div class="sub">AI Early Warning Network for Crop Disease Outbreaks</div>
  <div class="bn">রোগ আসার আগেই সতর্কতা · Every leaf a sensor. Every village warned.</div>
</div>""")
    today = df[df.day == 0]
    c = st.columns(4)
    c[0].metric("Upazilas on the radar", f"{today.label.nunique()}")
    hi_now = int((today.level == "High").sum())
    hi_before = int((df[df.day == -3].level == "High").sum())
    c[1].metric("High-risk upazilas today", f"{hi_now}", f"{hi_now - hi_before:+d} vs 3 days ago", delta_color="inverse")
    c[2].metric("Verified cases (season)", f"{int(today.cases.sum())}")
    c[3].metric("Early-warning lead time", "5 days", "target ≥ 5")
    demo_tag()

    st.subheader("How KrishiRadar works — five layers")
    layers = [
        ("🔍", "01", "Detect", "Leaf photo or Bangla voice → disease, % severity and the right dose. Unsure → officer."),
        ("🗺️", "02", "Map", "Every geotagged case updates a live union-level disease map."),
        ("📈", "03", "Predict", "Weather + nearby cases + crop calendar → 7-day outbreak risk with reasons."),
        ("📣", "04", "Alert", "SMS, Bangla voice calls and app alerts — after an officer approves."),
        ("🔁", "05", "Learn", "7-day follow-up scans retrain models and flag failing (possibly fake) products."),
    ]
    cols = st.columns(5)
    for col, (ic, n, t, d) in zip(cols, layers):
        col.markdown(f'<div class="kr-card"><div class="ic">{ic}</div><div class="kr-num">{n}</div><h4>{t}</h4><p>{d}</p></div>', unsafe_allow_html=True)

    st.write("")
    left, right = st.columns([1.15, 1])
    with left:
        st.subheader("Try the prototype in 60 seconds")
        steps = [
            ("🏪 Dealer crop clinic", "Scan the potato sample → see disease, severity overlay and the dose card. Then try “Unclear case” and “Not a leaf”."),
            ("🧑‍🌾 Farmer app", "Play a colloquial Bangla voice complaint and watch the voice pipeline answer."),
            ("🛡️ Extension officer", "Verify unsure cases and approve the alert for red upazilas."),
            ("🗺️ Outbreak radar", "Drag the day slider from T−7 to Day +7 and watch the outbreak spread; open “Why this risk?”."),
            ("📈 Impact & business", "See SDG 2.4 KPIs, who pays and the unit economics."),
        ]
        for i, (t, d) in enumerate(steps, 1):
            html(f'<div class="kr-step"><div class="n">{i}</div><div><b>{t}</b><br><span style="color:{MUTED}">{d}</span></div></div>')
    with right:
        st.subheader("Who uses it")
        who = [
            ("🧑‍🌾 Farmer", "Free · smartphone app, IVR call or SMS · speaks in own dialect"),
            ("🏪 Agro-input dealer", "Runs a digital crop clinic · ~90,000 registered dealers"),
            ("🛡️ Extension officer (SAAO)", "Verifies unsure cases · approves every mass alert"),
            ("🏢 Companies · insurers · DAE", "Pay for region-level outbreak and demand intelligence"),
        ]
        for t, d in who:
            html(f'<div class="kr-card kr-tint" style="margin-bottom:8px;padding:10px 14px"><b>{t}</b><br><span style="color:{MUTED};font-size:14px">{d}</span></div>')


# ================================================================= FARMER
VOICE_SAMPLES = {
    "Potato farmer · colloquial Bangla": dict(
        raw="আমার আলুর পাতাত কালা কালা দাগ পড়ছে, দুই দিন ধইরা বাড়তাছে",
        norm="আমার আলুর পাতায় কালো কালো দাগ পড়ছে, দুই দিন ধরে বাড়ছে",
        fixes=[("পাতাত", "পাতায়"), ("কালা", "কালো"), ("ধইরা", "ধরে"), ("বাড়তাছে", "বাড়ছে")],
        json='{\n  "crop": "potato",\n  "symptom": "black/dark spots on leaf",\n  "duration_days": 2,\n  "spreading": true,\n  "location": "Munshiganj Sadar (from registered field)"\n}',
        ask="দাগের নিচে কি সাদা গুঁড়ার মতো কিছু দেখা যায়?",
        yes="আলুর নাবী ধসা (late blight) হওয়ার সম্ভাবনা বেশি, আর আপনার এলাকায় এখন এই রোগের ঝুঁকিও বেশি। আজই কাছের দোকানে একটা পাতা নিয়ে গিয়ে স্ক্যান করান, তাহলে সঠিক মাত্রার ওষুধ জানতে পারবেন। নিজে থেকে বেশি ওষুধ দেবেন না।",
        no="এটা অন্য কোনো দাগ হতে পারে। নিশ্চিত হতে একটা পাতার ছবি পাঠান বা কাছের দোকানে স্ক্যান করান। আপনার কেসটা কৃষি কর্মকর্তার কাছেও পাঠানো হলো।",
    ),
    "Rice farmer · standard Bangla": dict(
        raw="ধানের পাতায় চোখের মতো লম্বা লম্বা দাগ, মাঝখানে ছাই রঙের",
        norm="ধানের পাতায় চোখের মতো লম্বা লম্বা দাগ, মাঝখানে ছাই রঙের",
        fixes=[],
        json='{\n  "crop": "rice",\n  "symptom": "eye-shaped lesions, grey centre",\n  "duration_days": null,\n  "spreading": null,\n  "location": "Cumilla Burichang (from registered field)"\n}',
        ask="দাগগুলো কি কয়েক দিনে বেড়েছে?",
        yes="এটা ধানের ব্লাস্ট রোগ হতে পারে। জমিতে পানি ধরে রাখুন, এখন বাড়তি ইউরিয়া দেবেন না। কাছের দোকানে পাতা স্ক্যান করালে সঠিক ওষুধ আর মাত্রা জানতে পারবেন।",
        no="রোগটা এখনো প্রাথমিক পর্যায়ে থাকতে পারে। তিন দিন পর আবার দেখুন, দাগ বাড়লে দোকানে স্ক্যান করান।",
    ),
}


def page_farmer():
    st.title("🧑‍🌾 কৃষকের অ্যাপ · Farmer app")
    html(f'<span style="color:{MUTED}">Voice-first, big buttons, works offline. A farmer who cannot read can use it end to end — or call the IVR from a button phone.</span>')
    tabs = st.tabs(["🎤 কথা বলুন (Voice)", "📞 বাটন ফোন (IVR)", "⚠️ আমার এলাকার ঝুঁকি", "🧾 আমার জমি", "✉️ বার্তা (SMS)"])

    # ---- voice
    with tabs[0]:
        left, right = st.columns([1, 1.1])
        with left:
            sample = st.selectbox("Demo voice clip", list(VOICE_SAMPLES), help="In the real app the farmer just holds the mic button and speaks.")
            v = VOICE_SAMPLES[sample]
            html(f'<div class="kr-bubble-f kr-big-bn">🎤 {v["raw"]}</div>')
            go = stretch(st.button, "🎤  কথা বলুন — শুনে উত্তর দিন", key="voice_go")
            if go:
                ss.voice_step = 1
            if ss.voice_step >= 1:
                with st.status("Bangla voice pipeline running…", expanded=True) as s:
                    st.write("① **ASR** — fine-tuned Whisper turns speech into text (dialect kept)")
                    time.sleep(0.3)
                    st.write("② **Agri-lexicon correction** — dialect words mapped to standard terms")
                    time.sleep(0.3)
                    st.write("③ **Symptom extraction** — text → fixed schema (LLM used only here)")
                    time.sleep(0.3)
                    st.write("④ **Dialogue manager** — rule-based: which symptom is still missing?")
                    s.update(label="Understood ✓", state="complete", expanded=False)
        with right:
            if ss.voice_step >= 1:
                st.markdown("**ASR transcript (as spoken)**")
                html(f'<div class="kr-card kr-big-bn">{v["raw"]}</div>')
                if v["fixes"]:
                    st.markdown("**After agri-lexicon correction**")
                    pills = "".join(f'<span class="kr-pill grey">{a} → {b}</span>' for a, b in v["fixes"])
                    html(f'<div class="kr-card"><div class="kr-big-bn">{v["norm"]}</div><div style="margin-top:6px">{pills}</div></div>')
                st.markdown("**Extracted symptoms (fixed schema)**")
                html(f'<div class="kr-code">{v["json"]}</div>')
                st.markdown("**KrishiRadar asks back**")
                html(f'<div class="kr-bubble-k kr-big-bn">🔊 {v["ask"]}</div>')
                ans = st.radio("Farmer answers", ["হ্যাঁ", "না"], horizontal=True, key="voice_ans")
                if stretch(st.button, "উত্তর দিন", key="voice_answer"):
                    ss.voice_step = 2
                if ss.voice_step >= 2:
                    reply = v["yes"] if ans == "হ্যাঁ" else v["no"]
                    html(f'<div class="kr-bubble-k kr-big-bn">🔊 {reply}</div>')
                    html('<div class="kr-ok" style="margin-top:8px">✓ Report added to the radar as a <b>voice report</b> (weighted lower than a verified photo scan).</div>')
            else:
                html('<div class="kr-card kr-tint"><h4>What happens when the farmer speaks</h4><p>Speech → text → dialect fixed → symptoms extracted → one follow-up question → plain-Bangla advice read aloud. The LLM never diagnoses: decisions come from our own models and a verified treatment base (BARI, BRRI, DAE).</p></div>')
        demo_tag("Demo clips and transcripts are pre-set; the real ASR and models are built from 11 Dec.")

    # ---- IVR
    with tabs[1]:
        st.markdown("#### A button-phone farmer calls KrishiRadar")
        ivr = [
            ("📞", "Farmer calls the KrishiRadar number (or gets a call back after a missed call)."),
            ("🔊", "“আসসালামু আলাইকুম। আপনার ফসলের সমস্যা বলুন।”"),
            ("🎤", "Farmer describes the problem in their own words."),
            ("❓", "System asks one or two yes/no questions (press 1 for হ্যাঁ, 2 for না)."),
            ("✅", "Advice read out in Bangla; nearest dealer clinic named; case added to the radar."),
            ("✉️", "A short SMS summary follows for the family to read later."),
        ]
        for i, (ic, t) in enumerate(ivr, 1):
            html(f'<div class="kr-step"><div class="n">{i}</div><div class="kr-big-bn" style="font-size:16.5px">{ic} {t}</div></div>')
        html('<div class="kr-note" style="margin-top:10px">Reaches farmers with no smartphone or who cannot read: the design goal is ≥ 30% of users served by voice or IVR.</div>')

    # ---- area risk
    with tabs[2]:
        labels = sorted(df.label.unique())
        mine = st.selectbox("আমার উপজেলা", labels, index=labels.index("Sadar, Munshiganj"))
        row = df[(df.label == mine) & (df.day == 0)].iloc[0]
        lvl = row.level
        box = {"High": "kr-bad", "Medium": "kr-note", "Low": "kr-ok"}[lvl]
        html(f'<div class="{box} kr-big-bn" style="font-size:19px"><b>{LEVEL_BN[lvl]}</b> · {row.disease} · {row.risk_pct}%<br>'
             f'{"আগামী কয়েক দিন জমিতে নজর রাখুন; পাতায় দাগ দেখলেই দোকানে স্ক্যান করান।" if lvl != "Low" else "এখন ঝুঁকি কম। স্বাভাবিক যত্ন নিন।"}</div>')
        sub = df[df.label == mine]
        ch = alt.Chart(sub).mark_area(line={"color": SEA_D}, color=alt.Gradient(
            gradient="linear", stops=[alt.GradientStop(color="#FFFFFF", offset=0), alt.GradientStop(color=SEA_L, offset=1)],
            x1=1, x2=1, y1=1, y2=0)).encode(
            x=alt.X("day:Q", title="Day (0 = today)"), y=alt.Y("risk_pct:Q", title="Outbreak risk %", scale=alt.Scale(domain=[0, 100])),
            tooltip=["date:T", "risk_pct:Q", "level:N"]).properties(height=240)
        rules = alt.Chart(pd.DataFrame({"y": [40, 70]})).mark_rule(strokeDash=[4, 4], color=AMBER).encode(y="y:Q")
        stretch(st.altair_chart, ch + rules)
        demo_tag()

    # ---- my field
    with tabs[3]:
        with st.form("field"):
            st.markdown("#### আমার জমি নিবন্ধন (একবারই)")
            c = st.columns(3)
            crop = c[0].selectbox("ফসল", ["আলু (Potato)", "ধান (Rice)", "টমেটো (Tomato)"])
            up = c[1].selectbox("উপজেলা", sorted(df.label.unique()))
            sow = c[2].date_input("বপনের তারিখ", value=date(2026, 11, 20))
            c2 = st.columns(2)
            phone = c2[0].text_input("মোবাইল নম্বর", "01XXXXXXXXX")
            chan = c2[1].selectbox("সতর্কবার্তা কীভাবে চান", ["ভয়েস কল", "SMS", "অ্যাপ নোটিফিকেশন"])
            consent = st.checkbox("আমার এলাকার তথ্য রোগের ম্যাপে (নাম ছাড়া) ব্যবহারে সম্মতি দিচ্ছি", value=True)
            ok = st.form_submit_button("নিবন্ধন করুন")
        if ok:
            ss.registered.append(dict(crop=crop, upazila=up, sown=str(sow), channel=chan, consent=consent))
            html('<div class="kr-ok kr-big-bn">✓ নিবন্ধন সম্পন্ন। আপনার এলাকায় ঝুঁকি বাড়লে আপনি আগেই খবর পাবেন।</div>')
            st.caption("Crop and sowing date feed the crop-calendar input of the risk engine. Public map shows aggregates only.")
        if ss.registered:
            stretch(st.dataframe, pd.DataFrame(ss.registered), hide_index=True)

    # ---- SMS inbox
    with tabs[4]:
        msgs = [
            ("KrishiRadar · Jan 3, 7:10 AM", "আগামী ৫ দিন আপনার ইউনিয়নে আলুর লেট ব্লাইটের ঝুঁকি বেশি। জমিতে নজর রাখুন; পাতায় দাগ দেখলেই কাছের দোকানে স্ক্যান করান। নিজে থেকে বেশি ওষুধ দেবেন না।"),
            ("KrishiRadar · Jan 8, 11:42 AM", "আপনার স্ক্যান: নাবী ধসা, ১২% আক্রান্ত, প্রাথমিক পর্যায়। দোকানের ডোজ কার্ড অনুযায়ী ওষুধ দিন। ৭ দিন পর আবার স্ক্যান করুন।"),
            ("KrishiRadar · Jan 15, 9:00 AM", "ফলো-আপ: আক্রান্ত অংশ ১২% থেকে ৪%-এ নেমেছে। চিকিৎসা কাজ করছে। আর স্প্রে লাগবে না।"),
        ]
        for meta, text in msgs:
            html(f'<div class="kr-sms"><div class="meta">✉️ {meta}</div><div class="kr-big-bn" style="font-size:17px">{text}</div></div>')
        demo_tag()


# ================================================================= DEALER
def page_dealer():
    st.title("🏪 Dealer crop clinic")
    html(f'<span style="color:{MUTED}">The agro-input shop becomes a digital crop clinic: scan the farmer’s leaf, get disease, measured severity and an exact dose card — or an honest “not sure”.</span>')
    tabs = st.tabs(["📷 Scan a leaf", "🔁 7-day follow-up", "🧾 My clinic"])

    with tabs[0]:
        left, right = st.columns([1, 1.15])
        with left:
            choice = st.selectbox("Sample leaf", list(SAMPLES))
            up = st.file_uploader("…or upload a photo (stored only; live AI arrives in the build round)", type=["jpg", "jpeg", "png"])
            s = SAMPLES[choice]
            img, overlay, sev = make_leaf(s["kind"])
            if up is not None:
                stretch(st.image, up, caption="Your photo — shown for the flow; the analysis below uses the selected sample")
            else:
                stretch(st.image, img, caption=f"Sample: {choice}")
            if stretch(st.button, "🔍  Analyse leaf", key="scan_go"):
                ss.scan_done = choice
        with right:
            if ss.scan_done == choice:
                with st.status("Running the on-device pipeline…", expanded=False) as stt:
                    st.write("Image gate · blur check + leaf / not-leaf")
                    time.sleep(0.25)
                    st.write("Disease model · EfficientNet (int8, offline)")
                    time.sleep(0.25)
                    st.write("Severity · U-Net lesion segmentation")
                    time.sleep(0.25)
                    st.write("Uncertainty · calibrated confidence + out-of-distribution score")
                    stt.update(label="Analysis complete", state="complete")
                if s["gate"] == "blur":
                    html('<div class="kr-note"><b>📷 Photo too blurry.</b> The image gate stopped it before diagnosis. Please hold the phone steady 20–30 cm from the leaf and retake.</div>')
                elif s["gate"] == "notleaf":
                    html('<div class="kr-bad"><b>🚫 This is not a crop leaf.</b> KrishiRadar will not guess. Please photograph one affected leaf on a plain background.</div>')
                else:
                    probs = pd.DataFrame({"disease": list(s["probs"]), "p": list(s["probs"].values())})
                    top = probs.iloc[0]
                    conf = top.p
                    unsure = conf < 0.6
                    bar = alt.Chart(probs).mark_bar(cornerRadiusEnd=6).encode(
                        x=alt.X("p:Q", title="Confidence", axis=alt.Axis(format="%"), scale=alt.Scale(domain=[0, 1])),
                        y=alt.Y("disease:N", sort="-x", title=None),
                        color=alt.condition(alt.datum.p == conf, alt.value(SEA if not unsure else AMBER), alt.value("#C9D9CF")),
                        tooltip=[alt.Tooltip("p:Q", format=".0%")]).properties(height=170)
                    stretch(st.altair_chart, bar)
                    if unsure:
                        html(f'<div class="kr-note"><b>🤔 আমি নিশ্চিত না · I’m not sure ({conf:.0%}).</b> Top two diseases are too close. '
                             'No dose is given. The case is sent to the extension officer’s verification queue with the photo.</div>')
                        st.write("")
                        html('<div class="kr-ok">✓ Sent to SAAO queue · case KR-0419 · farmer will get a call-back with the verified answer.</div>')
                    else:
                        band, colr = sev_band(sev)
                        c = st.columns(3)
                        c[0].metric("Disease", s["disease"])
                        c[1].metric("Confidence", f"{conf:.0%}")
                        c[2].metric("Leaf area affected", f"{sev:.1f}%", band, delta_color="off")
                        stretch(st.image, overlay, caption="Severity overlay — red = lesion pixels measured by segmentation")
            else:
                html('<div class="kr-card kr-tint"><h4>Pick a sample and press “Analyse leaf”</h4>'
                     '<p>Try <b>Potato leaf</b> for a confident diagnosis with dose, <b>Unclear case</b> for the “I’m not sure” route, '
                     'and <b>Blurry photo</b> or <b>Not a leaf</b> to see the image gate refuse to guess.</p></div>')

        if ss.scan_done == choice and s["gate"] == "pass" and max(s["probs"].values()) >= 0.6:
            band, _ = sev_band(sev)
            html(f"""
<div class="kr-dose" style="margin-top:10px">
  <h4>🧾 Dose card · {s['bn']}</h4>
  <div style="display:flex;gap:28px;flex-wrap:wrap;font-size:15px">
    <div><b>Severity</b><br>{sev:.1f}% · {band}</div>
    <div><b>Dose band</b><br>{'Label minimum' if band in ('Very early','Early') else 'Full label dose'}</div>
    <div><b>Next check</b><br>Follow-up scan in 7 days</div>
    <div><b>Risk in area</b><br>High · alert active</div>
  </div>
  <p style="margin-top:8px;color:{MUTED}">{s['advice']}</p>
  <p class="kr-demo">Advice comes only from the verified knowledge base (BARI · BRRI · DAE), IPM-first. Paying companies never buy recommendation slots.</p>
</div>""")
        demo_tag("Leaf images are drawn for the demo; probabilities are pre-set. Severity % is measured on the drawn lesion mask.")

    with tabs[1]:
        st.markdown("#### Did the treatment work? — measured, not guessed")
        fu = pd.DataFrame({"Day": [0, 7, 0, 7], "Severity %": [12, 4, 11, 13],
                           "Case": ["Farm A · batch LB-221 (worked)", "Farm A · batch LB-221 (worked)",
                                    "Farm B · batch MZ-907 (no effect)", "Farm B · batch MZ-907 (no effect)"]})
        line = alt.Chart(fu).mark_line(point=alt.OverlayMarkDef(size=90), strokeWidth=3).encode(
            x=alt.X("Day:O", title="Day"), y=alt.Y("Severity %:Q", scale=alt.Scale(domain=[0, 16])),
            color=alt.Color("Case:N", scale=alt.Scale(range=[SEA, RED]), legend=alt.Legend(orient="bottom", title=None)),
            tooltip=["Case", "Day", "Severity %"]).properties(height=260)
        stretch(st.altair_chart, line)
        c = st.columns(2)
        c[0].markdown('<div class="kr-ok"><b>Farm A:</b> 12% → 4%. Treatment worked; no more sprays needed.</div>', unsafe_allow_html=True)
        c[1].markdown('<div class="kr-bad"><b>Farm B:</b> 11% → 13%. Same product failed on 14 farms → batch <b>MZ-907</b> flagged to DAE as possibly fake.</div>', unsafe_allow_html=True)
        demo_tag()

    with tabs[2]:
        c = st.columns(4)
        c[0].metric("Scans this week", "63", "+18")
        c[1].metric("Farmers registered", "212", "+27")
        c[2].metric("Sent to officer", "6")
        c[3].metric("Plan", "Clinic Pro", "BDT 300 / month", delta_color="off")
        week = pd.DataFrame({"Day": ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"], "Scans": [4, 6, 7, 9, 11, 12, 14]})
        stretch(st.altair_chart, alt.Chart(week).mark_bar(color=SEA, cornerRadiusTopLeft=6, cornerRadiusTopRight=6).encode(
            x=alt.X("Day:N", sort=None), y="Scans:Q").properties(height=220))
        html('<div class="kr-card kr-tint"><h4>Stock hint for this week</h4><p>Late-blight risk is high in 4 nearby unions: expect higher demand for registered late-blight fungicides. Do not over-sell — dose cards show the measured need.</p></div>')
        demo_tag()


# ================================================================= OFFICER
def page_officer():
    st.title("🛡️ Extension officer (SAAO)")
    html(f'<span style="color:{MUTED}">Human in the loop: verifies every case the AI is unsure about, and approves every mass alert before it goes out.</span>')
    tabs = st.tabs(["✅ Verification queue", "📣 Alert approval", "🗂️ Activity log"])

    with tabs[0]:
        q = pd.DataFrame([
            dict(Case="KR-0419", Upazila="Sadar, Munshiganj", Crop="Potato", AI_top="Late blight", Confidence=0.41, Second="Early blight", Decision="Pending"),
            dict(Case="KR-0422", Upazila="Tongibari, Munshiganj", Crop="Potato", AI_top="Late blight", Confidence=0.55, Second="Nutrient deficiency", Decision="Pending"),
            dict(Case="KR-0425", Upazila="Burichang, Cumilla", Crop="Rice", AI_top="Brown spot", Confidence=0.52, Second="Rice blast", Decision="Pending"),
            dict(Case="KR-0431", Upazila="Sherpur, Bogura", Crop="Potato", AI_top="Early blight", Confidence=0.48, Second="Late blight", Decision="Pending"),
            dict(Case="KR-0433", Upazila="Chandina, Cumilla", Crop="Tomato", AI_top="Leaf curl", Confidence=0.57, Second="Early blight", Decision="Pending"),
        ])
        c = st.columns(3)
        c[0].metric("Waiting for review", f"{len(q) - ss.decisions_saved if ss.decisions_saved < len(q) else 0}")
        c[1].metric("Median review time", "38 min")
        c[2].metric("AI agreed with officer (last 30)", "83%")
        edited = stretch(
            st.data_editor, q, hide_index=True, key="queue",
            column_config={
                "Confidence": st.column_config.ProgressColumn("Confidence", min_value=0, max_value=1, format="%.2f"),
                "Decision": st.column_config.SelectboxColumn("Decision", options=["Pending", "Confirm AI", "Correct → second", "Ask for new photo"]),
            },
            disabled=["Case", "Upazila", "Crop", "AI_top", "Confidence", "Second"],
        )
        if stretch(st.button, "💾  Save decisions", key="save_dec"):
            done = int((edited["Decision"] != "Pending").sum()) if isinstance(edited, pd.DataFrame) else 0
            ss.decisions_saved = done
            st.toast(f"{done} case(s) verified · farmers notified · labels added to the training set", icon="✅")
        html('<div class="kr-note" style="margin-top:8px">Every verified label goes back into training (active learning): the cases the model is least sure about are reviewed first.</div>')
        demo_tag()

    with tabs[1]:
        today = df[(df.day == 0) & (df.level == "High")].sort_values("risk", ascending=False)
        st.markdown(f"#### {len(today)} upazila(s) crossed the high-risk line today")
        for _, r in today.iterrows():
            key = f"alert_{r.label}"
            n_farmers = FARMERS_PER_UPAZILA[r.district]
            msg = (f"আগামী ৫ দিন আপনার এলাকায় {('আলুর লেট ব্লাইটের' if r.crop == 'Potato' else 'ফসলের রোগের')} ঝুঁকি বেশি। "
                   "জমিতে নজর রাখুন; পাতায় দাগ দেখলেই কাছের দোকানে স্ক্যান করান। নিজে থেকে বেশি ওষুধ দেবেন না।")
            with st.container(border=True):
                c = st.columns([1.3, 2.2, 1])
                c[0].markdown(f"**{r.label}**  \n<span class='kr-pill red'>High · {r.risk_pct}%</span> <span class='kr-pill grey'>{r.disease}</span>", unsafe_allow_html=True)
                c[0].caption(f"{n_farmers:,} registered farmers · {int(r.cases)} verified cases")
                c[1].markdown(f"<div class='kr-sms' style='margin:0'><div class='meta'>Draft · SMS + Bangla voice call</div><div style='font-size:15.5px'>{msg}</div></div>", unsafe_allow_html=True)
                if r.label in ss.approved:
                    c[2].success("Approved · sent")
                else:
                    if c[2].button("✅ Approve & send", key=key):
                        ss.approved.append(r.label)
                        st.toast(f"Alert sent to {n_farmers:,} farmers in {r.label}", icon="📣")
                        st.rerun()
        sent = sum(FARMERS_PER_UPAZILA[l.split(", ")[1]] for l in ss.approved)
        st.metric("Farmers warned so far today", f"{sent:,}")
        demo_tag("No SMS is really sent in the prototype.")

    with tabs[2]:
        log = [dict(Time="07:05", Event="Risk engine run finished · 18 upazilas scored")]
        log += [dict(Time="—", Event=f"Alert approved for {l}") for l in ss.approved]
        if ss.decisions_saved:
            log.append(dict(Time="—", Event=f"{ss.decisions_saved} unsure case(s) verified"))
        stretch(st.dataframe, pd.DataFrame(log), hide_index=True)


# ================================================================= RADAR
def page_radar():
    st.title("🗺️ Outbreak radar")
    html(f'<span style="color:{MUTED}">Live union-level map of verified cases and 7-day outbreak risk — the view DAE, agro-input companies and insurers subscribe to.</span>')
    day = st.slider("Replay the season · day relative to today", min_value=-7, max_value=7, value=0,
                    help="Drag to watch the late-blight wave start in Munshiganj Sadar and spread.")
    snap = df[df.day == day].copy()
    c = st.columns(4)
    c[0].metric("Date", (TODAY + timedelta(days=day)).strftime("%d %b %Y"), f"Day {day:+d}" if day else "Today", delta_color="off")
    c[1].metric("High-risk upazilas", int((snap.level == "High").sum()))
    c[2].metric("Verified cases to date", int(snap.cases.sum()))
    c[3].metric("Mean humidity (Munshiganj)", f"{snap[snap.district == 'Munshiganj'].humidity.mean():.0f}%")

    tabs = st.tabs(["🗺️ Risk map", "🔎 Why this risk?", "🏢 Demand forecast", "🧪 Product-quality flags"])
    with tabs[0]:
        snap["color"] = snap.level.map(LEVEL_RGB)
        snap["radius"] = 2500 + snap.risk * 6000
        layer = pdk.Layer("ScatterplotLayer", data=snap, get_position="[lon, lat]", get_fill_color="color",
                          get_radius="radius", pickable=True, stroked=True, get_line_color=[255, 255, 255], line_width_min_pixels=1)
        view = pdk.ViewState(latitude=24.05, longitude=90.25, zoom=6.6, pitch=0)
        deck = pdk.Deck(layers=[layer], initial_view_state=view, map_style="light",
                        tooltip={"text": "{label}\nRisk: {risk_pct}% ({level})\nDisease: {disease}\nVerified cases: {cases}"})
        stretch(st.pydeck_chart, deck)
        html('<span class="kr-pill red">High ≥ 70%</span><span class="kr-pill amber">Medium 40–70%</span><span class="kr-pill green">Low &lt; 40%</span>'
             f'<span class="kr-demo"> · circle size = risk · locations approximate</span>')
        tbl = snap.sort_values("risk", ascending=False)[["label", "crop", "disease", "risk_pct", "level", "cases"]].rename(
            columns={"label": "Upazila", "crop": "Crop", "disease": "Disease", "risk_pct": "Risk %", "level": "Level", "cases": "Verified cases"})
        stretch(st.dataframe, tbl, hide_index=True, height=260)

    with tabs[1]:
        labels = sorted(df.label.unique())
        pick = st.selectbox("Upazila", labels, index=labels.index("Sadar, Munshiganj"), key="why_pick")
        row = df[(df.label == pick) & (df.day == day)].iloc[0]
        l, r = st.columns([1, 1.2])
        with l:
            html(f'<div class="kr-card"><h4>{pick}</h4><p>{row.disease} · <b>{row.risk_pct}% risk</b> '
                 f'<span class="kr-pill {LEVEL_PILL[row.level]}">{row.level}</span></p></div>')
            dv = drivers(row)
            ch = alt.Chart(dv).mark_bar(color=SEA, cornerRadiusEnd=6).encode(
                x=alt.X("contribution:Q", title="Contribution to risk", axis=alt.Axis(format="%")),
                y=alt.Y("driver:N", sort="-x", title=None),
                tooltip=[alt.Tooltip("contribution:Q", format=".1%")]).properties(height=210)
            stretch(st.altair_chart, ch)
            st.caption("Explanation view as planned with SHAP on the LightGBM risk model.")
        with r:
            sub = df[df.label == pick]
            base = alt.Chart(sub).encode(x=alt.X("day:Q", title="Day (0 = today)"))
            risk_line = base.mark_line(color=RED, strokeWidth=3).encode(y=alt.Y("risk_pct:Q", title="Risk %", scale=alt.Scale(domain=[0, 100])))
            now = alt.Chart(pd.DataFrame({"day": [day]})).mark_rule(color=INK, strokeDash=[3, 3]).encode(x="day:Q")
            thr = alt.Chart(pd.DataFrame({"y": [70]})).mark_rule(color=AMBER, strokeDash=[5, 4]).encode(y="y:Q")
            stretch(st.altair_chart, (risk_line + now + thr).properties(height=200, title="7-day outbreak risk"))
            w = sub.melt(id_vars=["day"], value_vars=["humidity", "leaf_wet_h"], var_name="signal", value_name="value")
            w["signal"] = w["signal"].map({"humidity": "Humidity %", "leaf_wet_h": "Leaf-wetness hours"})
            wc = alt.Chart(w).mark_line(strokeWidth=2.5).encode(
                x=alt.X("day:Q", title="Day"), y=alt.Y("value:Q", title=None),
                color=alt.Color("signal:N", scale=alt.Scale(range=[TEAL, SEA_D]), legend=alt.Legend(orient="bottom", title=None))
            ).properties(height=190, title="Weather inputs (Open-Meteo in the real system)")
            stretch(st.altair_chart, wc)
        demo_tag()

    with tabs[2]:
        st.markdown("#### Expected fungicide demand index · next 7 days (for agro-input companies)")
        d7 = df[(df.day >= day) & (df.day <= min(day + 7, 7))].groupby("district", as_index=False).agg(risk=("risk", "mean"))
        area = {"Munshiganj": 1.0, "Bogura": 1.25, "Cumilla": 0.55}
        d7["Demand index"] = (d7.risk * d7.district.map(area) * 100).round(0)
        bar = alt.Chart(d7).mark_bar(cornerRadiusTopLeft=8, cornerRadiusTopRight=8).encode(
            x=alt.X("district:N", title=None), y=alt.Y("Demand index:Q"),
            color=alt.Color("district:N", scale=alt.Scale(range=[SEA_D, SEA_L, TEAL]), legend=None),
            tooltip=["district", "Demand index"]).properties(height=280)
        stretch(st.altair_chart, bar)
        html('<div class="kr-note">Companies buy <b>aggregated</b> forecasts to stock the right regions early. They never see farmer identities and never buy a place in the advice.</div>')
        demo_tag()

    with tabs[3]:
        st.markdown("#### Treatment-failure rate by product batch (from 7-day follow-up scans)")
        b = pd.DataFrame({
            "Batch": ["LB-221", "LB-230", "MZ-880", "MZ-907", "CP-114", "CP-120"],
            "Follow-ups": [88, 64, 51, 14, 40, 37],
            "Failure rate": [0.08, 0.11, 0.09, 0.79, 0.12, 0.10],
        })
        b["Flag"] = np.where(b["Failure rate"] > 0.4, "⚠️ Possible fake / weak", "OK")
        ch = alt.Chart(b).mark_bar(cornerRadiusTopLeft=6, cornerRadiusTopRight=6).encode(
            x=alt.X("Batch:N", sort=None), y=alt.Y("Failure rate:Q", axis=alt.Axis(format="%")),
            color=alt.condition("datum['Failure rate'] > 0.4", alt.value(RED), alt.value(SEA)),
            tooltip=["Batch", "Follow-ups", alt.Tooltip("Failure rate:Q", format=".0%"), "Flag"]).properties(height=260)
        base_rule = alt.Chart(pd.DataFrame({"y": [0.10]})).mark_rule(color=INK, strokeDash=[4, 4]).encode(y="y:Q")
        stretch(st.altair_chart, ch + base_rule)
        stretch(st.dataframe, b, hide_index=True)
        html('<div class="kr-bad">Batch <b>MZ-907</b> failed on 79% of followed-up farms against a ~10% baseline → reported to DAE for lab testing.</div>')
        demo_tag()


# ================================================================= IMPACT
def page_impact():
    st.title("📈 Impact & business")
    st.markdown("#### SDG Target 2.4 — sustainable, resilient food production")
    html(f'<span style="color:{MUTED}">Also supports 12.4 (safe use of chemicals) and 13.1 (resilience to climate hazards). Pilot targets, not achieved results.</span>')
    c = st.columns(4)
    c[0].metric("Warning lead time", "≥ 5 days", "wheat-blast EWS benchmark", delta_color="off")
    c[1].metric("Spray rounds", "−20–30%", "per season", delta_color="off")
    c[2].metric("Unsure cases checked", "100%", "by an officer", delta_color="off")
    c[3].metric("Voice / IVR users", "≥ 30%", "non-readers reached", delta_color="off")

    st.write("")
    l, r = st.columns([1.1, 1])
    with l:
        st.markdown("#### Who pays — farmers are always free")
        streams = [
            ("🏢 Agro-input companies", "Outbreak & demand intelligence", "BDT 15–25 lakh / company / year"),
            ("🛡️ Insurers & MFIs", "Verified-incidence risk & claim API", "BDT 10–20 per check or licence"),
            ("🏪 Dealers", "Krishi Clinic Pro", "BDT 300 / month (basic free)"),
            ("🏛️ DAE · NGOs · donors", "National surveillance licence", "B2G contracts & grants"),
        ]
        for t, d, p in streams:
            html(f'<div class="kr-card" style="margin-bottom:8px;padding:10px 14px"><b>{t}</b> · {d}<br><span style="color:{SEA_D};font-weight:700">{p}</span></div>')
    with r:
        st.markdown("#### Year-3 unit economics (illustrative)")
        ue = pd.DataFrame([
            ("Revenue", "Dealers (10,000 × 300 × 12)", 3.6), ("Revenue", "Agro-company licences", 1.6),
            ("Revenue", "Insurer / MFI APIs", 0.6), ("Revenue", "B2G & grants", 1.0),
            ("Cost", "Team & field onboarding", 2.5), ("Cost", "Cloud & training", 0.4),
            ("Cost", "SMS", 0.3), ("Cost", "Voice calls", 0.12),
        ], columns=["Type", "Line", "BDT crore"])
        ch = alt.Chart(ue).mark_bar().encode(
            x=alt.X("Type:N", title=None), y=alt.Y("sum(BDT crore):Q", title="BDT crore / year"),
            color=alt.Color("Line:N", scale=alt.Scale(range=[SEA_D, SEA, SEA_L, TEAL, "#E8A23A", "#F2C27A", "#C9D9CF", "#9FB5AB"]),
                            legend=alt.Legend(orient="right", title=None)),
            tooltip=["Line", "BDT crore"]).properties(height=300)
        stretch(st.altair_chart, ch)
        st.caption("Revenue ≈ 6.8 crore vs cost ≈ 3.3 crore. Company, insurer and B2G lines alone (≈ 3.2 crore) nearly cover costs; dealer revenue is upside.")

    st.markdown("#### Roadmap")
    rm = st.columns(4)
    road = [
        ("P1 · 2027 · Pilot", "Cumilla, Munshiganj, Bogura · potato & rice · 300 dealers · 20,000 farmers"),
        ("P2 · 2027–28 · Grow", "10 districts · tomato, vegetables, wheat · insurer API"),
        ("P3 · 2028–29 · National", "10,000 dealer clinics · DAE integration · telco missed-call / USSD"),
        ("P4 · Beyond", "Dialect-tuned ASR · satellite crop-health layers · regional export"),
    ]
    for col, (t, d) in zip(rm, road):
        col.markdown(f'<div class="kr-card kr-tint"><h4>{t}</h4><p>{d}</p></div>', unsafe_allow_html=True)

    st.write("")
    html(f"""
<div class="kr-card">
<h4>Evidence behind the model (from our proposal)</h4>
<p>• ~80% of farmers buy pesticides on a dealer’s advice; ~90,000 registered dealers (CABI PlantwisePlus) ·
• 47% of farmers overuse pesticides (World Bank WP 3776) ·
• Late blight costs 25–57% of potato yield a year (FAO) ·
• 64% of farmers will pay enough to sustain plant-health advice (CABI, 2022) ·
• 383 active plant clinics have answered ~17,300 queries — under 1% of 16.9M farm households.</p>
</div>""")


# ---------------------------------------------------------------- router
if page.startswith("🏠"):
    page_overview()
elif page.startswith("🧑"):
    page_farmer()
elif page.startswith("🏪"):
    page_dealer()
elif page.startswith("🛡"):
    page_officer()
elif page.startswith("🗺"):
    page_radar()
else:
    page_impact()

from streamlit_ui_tab import show_new_ui
show_new_ui()