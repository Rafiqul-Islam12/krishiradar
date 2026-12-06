# KrishiRadar UI v2 — merge guide

## What is inside
- `docs/index.html` — the whole UI in ONE file (no build, no install). Open it by double-clicking.
- `frontend/src/` — editable source: `index.html`, `styles.css`, `data.js`, `app.js`.
- `frontend/tools/bundle.py` — after editing, re-creates `docs/index.html`.
- `streamlit_ui_tab.py` — optional: shows the same UI inside the old Streamlit app.
- `screenshots/` — for the README.

## Merge into the existing `krishiradar` repo
```bash
cd krishiradar                      # your old repo (app.py, README.md, LICENSE ...)
# unzip this zip's contents into the repo root, then:
git add docs frontend streamlit_ui_tab.py screenshots
git commit -m "Add interactive UI prototype v2 (static frontend, demo data)"
git push
```
Every member should commit their own part from their own account.

## Turn on GitHub Pages (live link)
Repo → **Settings → Pages** → Source: *Deploy from a branch* → Branch **main**, folder **/docs** → Save.
After ~1 minute: `https://<username>.github.io/krishiradar/`

## Edit and rebuild
```bash
python3 frontend/tools/bundle.py frontend/src docs/index.html
```

## Add to README
```markdown
## Live UI prototype
https://<username>.github.io/krishiradar/  (static frontend, pre-set demo data — no backend or AI code before 11 Dec)

### AI tools used
- Claude (Anthropic) — helped generate UI code, demo data and documentation
```
