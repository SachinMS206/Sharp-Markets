"""Build index.html from src/. Run: python3 build.py
data.js stays a separate file at the repo root so the daily refresh only touches figures, never code.
"""
import hashlib
import json
import re
import pathlib, sys

ROOT = pathlib.Path(__file__).parent
SITE_URL = "https://sachinms206.github.io/Sharp-Markets/"   # change to your own domain once it is set up
NAME = "Sharp Markets"
DESC = "Markets, on the record. What moved, and why, every trading day after the New York close."
JS = ["land.js", "core.js", "quant.js", "pages.js", "tools.js", "live.js", "realtime.js", "marketslive.js", "signals.js", "extras.js", "ideas.js", "deep.js", "realdata.js", "vol.js", "research.js", "paper.js", "desk.js", "creditdesk.js", "deskmore.js"]

css = (ROOT / "src/style.css").read_text()
js = "\n".join((ROOT / "src" / f).read_text() for f in JS)
js += '\napplyHistory();shell();liveHeader();addEventListener("hashchange",()=>go());go();cryptoFeed();marketsFeed();\n'

stack = ("new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;"
         "while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}})"
         ".observe(document,{childList:true,subtree:true})")

FONTS = "https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&family=Newsreader:opsz,wght@6..72,400;6..72,500;6..72,600&display=swap"
TAGLINE = re.search(r'tagline:"([^"]+)"', (ROOT / "data.js").read_text()).group(1)


def page(data_tag, app):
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
<link rel="preload" as="style" href="{FONTS}" onload="this.onload=null;this.rel='stylesheet'"><noscript><link rel="stylesheet" href="{FONTS}"></noscript>
<style>{css}</style>
<script>{stack}</script>
</head><body>
<script>if(location.hash&&!/^#(home)?$/.test(location.hash))document.documentElement.classList.add("deep")</script>
<div id="pre"><div class="pre-top"><div class="wrap"><b>{NAME}</b></div></div><div class="band fp"><div class="wrap"><div class="fp-hero"><div><h1>{TAGLINE}</h1><p class="lede">Live prices, real hedge-fund signals and plain-English research, all in one place.</p></div><div class="tour"><img src="media/tour-poster.jpg" alt="" width="1280" height="720" style="width:100%;height:auto;border-radius:12px;border:1px solid var(--line)"></div></div></div></div></div>
<noscript><p style="padding:20px">{NAME} needs JavaScript to draw its charts and tools.</p></noscript>
{data_tag}
{app}
</body></html>'''

# The app is a separate, cache-busted file; every script is deferred (they still run in order),
# so the static first screen above paints while they download.
(ROOT / "app.js").write_text(js)
ver = hashlib.sha256(js.encode()).hexdigest()[:10]
# The data files change every day without a rebuild, so they are loaded with a five-minute version
# stamp: a browser or CDN can never show a copy more than a few minutes old. They are written in
# order by the parser (document.write), so they run before the deferred app.
DATA_FILES = ["contact.js", "data.js", "history.js", "research.js", "credit.js", "credit_research.js"]
loader = ("<script>(function(){var v=Math.floor(Date.now()/3e5);" + json.dumps(DATA_FILES) +
          ".forEach(function(f){var u=f+'?v='+v;try{document.write('<script src=\"'+u+'\"><\\/script>')}"
          "catch(e){var s=document.createElement('script');s.src=u;s.async=false;document.head.appendChild(s)}})})()</script>")
(ROOT / "index.html").write_text(page(loader, f'<script defer src="app.js?v={ver}"></script>'))
if "--test" in sys.argv:  # single self-contained file for local testing
    (ROOT / "test.html").write_text(page("<script>" + (ROOT / "data.js").read_text() + "</script>" + (("<script>" + (ROOT / "history.js").read_text() + "</script>") if (ROOT / "history.js").exists() else "") + (("<script>" + (ROOT / "research.js").read_text() + "</script>") if (ROOT / "research.js").exists() else "") + (("<script>" + (ROOT / "credit.js").read_text() + "</script>") if (ROOT / "credit.js").exists() else "") + (("<script>" + (ROOT / "credit_research.js").read_text() + "</script>") if (ROOT / "credit_research.js").exists() else ""), "<script>" + js + "</script>"))
print("built index.html")
