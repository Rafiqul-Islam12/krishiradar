"""KrishiRadar — Streamlit wrapper that shows the interactive UI v2 full screen.
The old Streamlit prototype is kept as app_v1.py.
"""
import pathlib
import streamlit as st
import streamlit.components.v1 as components

st.set_page_config(page_title="KrishiRadar — AI early warning for crop disease",
                   page_icon="🌾", layout="wide", initial_sidebar_state="collapsed")

# Hide Streamlit's own header, sidebar, footer and padding so only our UI is visible
st.markdown("""
<style>
  header, footer, [data-testid="stSidebar"], [data-testid="collapsedControl"],
  [data-testid="stToolbar"], [data-testid="stDecoration"] {display:none !important;}
  .block-container, [data-testid="stMainBlockContainer"] {padding:0 !important; max-width:100% !important;}
  [data-testid="stAppViewContainer"] {background:#FAF9F5;}
  iframe {height:100vh !important; width:100% !important; border:0; display:block;}
</style>
""", unsafe_allow_html=True)

html = (pathlib.Path(__file__).parent / "docs" / "index.html").read_text(encoding="utf-8")
components.html(html, height=900, scrolling=True)
