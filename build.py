"""Build index.html from src/. Run: python3 build.py
data.js stays a separate file at the repo root so the daily refresh only touches figures, never code.
"""
import pathlib, sys

ROOT = pathlib.Path(__file__).parent
SITE_URL = "https://sachinms206.github.io/Sharp-Markets/"   # change to your own domain once it is set up
NAME = "Sharp Markets"
DESC = "Markets, on the record. What moved, and why, every trading day after the New York close."
JS = ["land.js", "core.js", "quant.js", "pages.js", "tools.js", "live.js", "realtime.js", "signals.js", "extras.js", "ideas.js", "deep.js", "realdata.js", "vol.js", "research.js"]

css = (ROOT / "src/style.css").read_text()
js = "\n".join((ROOT / "src" / f).read_text() for f in JS)
js += '\napplyHistory();shell();liveHeader();addEventListener("hashchange",()=>go());go();cryptoFeed();\n'

stack = ("new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;"
         "while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}})"
         ".observe(document,{childList:true,subtree:true})")

def page(data_tag):
    return f'''<!DOCTYPE html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{NAME}</title><meta name="description" content="{DESC}">
<meta name="theme-color" content="#000000">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<meta property="og:type" content="website"><meta property="og:site_name" content="{NAME}"><meta property="og:title" content="{NAME}: Markets, on the record">
<meta property="og:description" content="{DESC}"><meta property="og:url" content="{SITE_URL}">
<meta property="og:image" content="{SITE_URL}og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="{SITE_URL}og.png">
<link rel="artifact-thumbnail" href="og.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&family=Newsreader:opsz,wght@6..72,400;6..72,500;6..72,600&display=swap" rel="stylesheet">
<style>{css}</style>
<script>{stack}</script>
</head><body>
<noscript><p style="padding:20px">{NAME} needs JavaScript to draw its charts and tools.</p></noscript>
{data_tag}
<script>
{js}
</script></body></html>'''

(ROOT / "index.html").write_text(page('<script src="contact.js"></script><script src="data.js"></script><script src="history.js"></script><script src="research.js"></script>'))
if "--test" in sys.argv:  # single self-contained file for local testing
    (ROOT / "test.html").write_text(page("<script>" + (ROOT / "data.js").read_text() + "</script>" + (("<script>" + (ROOT / "history.js").read_text() + "</script>") if (ROOT / "history.js").exists() else "") + (("<script>" + (ROOT / "research.js").read_text() + "</script>") if (ROOT / "research.js").exists() else "")))
print("built index.html")
