"""Inline styles.css, data.js and app.js into one self-contained index.html."""
import pathlib, sys
src = pathlib.Path(sys.argv[1]); out = pathlib.Path(sys.argv[2])
html = (src/'index.html').read_text(encoding='utf-8')
css = (src/'styles.css').read_text(encoding='utf-8')
js = (src/'data.js').read_text(encoding='utf-8') + '\n' + (src/'app.js').read_text(encoding='utf-8')
assert '</script' not in js.lower()
html = html.replace('<link rel="stylesheet" href="styles.css">', f'<style>\n{css}\n</style>')
html = html.replace('<script src="data.js"></script>\n<script src="app.js"></script>', f'<script>\n{js}\n</script>')
out.parent.mkdir(parents=True, exist_ok=True); out.write_text(html, encoding='utf-8')
print(out, len(html)//1024, 'KB')
