"""Optional: show the new UI inside the existing Streamlit app.
Add to app.py:   from streamlit_ui_tab import show_new_ui;  show_new_ui()
"""
import pathlib
import streamlit.components.v1 as components

def show_new_ui(height: int = 1100):
    html = (pathlib.Path(__file__).parent / "docs" / "index.html").read_text(encoding="utf-8")
    components.html(html, height=height, scrolling=True)
