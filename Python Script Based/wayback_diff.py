#!/usr/bin/env python3
"""
wayback_diff.py — Compare two Wayback Machine snapshots of any URL

Just run:  python wayback_diff.py
and follow the prompts.

Outputs a self-contained HTML diff report (nothing else is saved).
Requires: pip install requests beautifulsoup4
"""

import sys
import re
import datetime
import webbrowser
import os
from html import escape

try:
    import requests
except ImportError:
    sys.exit("Missing dependency: pip install requests beautifulsoup4")

try:
    from bs4 import BeautifulSoup
except ImportError:
    sys.exit("Missing dependency: pip install beautifulsoup4")


# ─────────────────────────────────────────────
# WAYBACK API
# ─────────────────────────────────────────────

CDX_API = "https://web.archive.org/cdx/search/cdx"
WAYBACK  = "https://web.archive.org/web/"

def find_snapshot(url: str, date: str) -> dict:
    """
    Find the best available snapshot for a URL near the given date (YYYYMMDD).
    Uses date range search + picks the result with timestamp closest to the
    requested date — avoids the CDX 'closest' param which is unreliable.
    """
    print(f"  → Looking for snapshot near {date}...")

    target_int = int(date + "120000")  # noon on target date as 14-digit int

    def search_range(from_date, to_date, limit=20):
        params = {
            "url": url,
            "output": "json",
            "fl": "timestamp,original,statuscode",
            "filter": "statuscode:200",
            "from": from_date,
            "to": to_date,
            "limit": limit,
            "collapse": "timestamp:8",  # one snapshot per day
        }
        r = requests.get(CDX_API, params=params, timeout=20)
        r.raise_for_status()
        data = r.json()
        return data[1:] if len(data) > 1 else []

    def pick_closest(rows):
        if not rows:
            return None
        def dist(row):
            ts = row[0].ljust(14, "0")
            return abs(int(ts) - target_int)
        rows.sort(key=dist)
        ts, orig, code = rows[0]
        return {"timestamp": ts, "original": orig, "status": code}

    year = int(date[:4])
    # First try: search ±1 year around the requested date
    rows = search_range(str(year - 1) + "0101", str(year + 1) + "1231", limit=40)
    result = pick_closest(rows)

    # Fallback: search the entire archive
    if result is None:
        print("     No snapshot in ±1 year window, searching full archive...")
        rows = search_range("19960101", "20991231", limit=100)
        result = pick_closest(rows)

    if result is None:
        raise ValueError(f"No snapshots found for: {url}")

    ts = result["timestamp"]
    actual = f"{ts[:4]}-{ts[4:6]}-{ts[6:8]}"
    print(f"     Found: {ts}  ({actual})  status {result['status']}")
    return result


def fetch_snapshot(url: str, timestamp: str) -> str:
    """Download the archived HTML of a URL at a given timestamp."""
    wayback_url = f"{WAYBACK}{timestamp}/{url}"
    print(f"  → Fetching {wayback_url}")
    headers = {"User-Agent": "WaybackDiff/1.0 (github research tool)"}
    r = requests.get(wayback_url, headers=headers, timeout=30)
    r.raise_for_status()
    return r.text


# ─────────────────────────────────────────────
# CONTENT EXTRACTION
# ─────────────────────────────────────────────

def extract_structure(html: str) -> dict:
    """Parse HTML and return a flat key→value map of meaningful content."""
    soup = BeautifulSoup(html, "html.parser")

    # Remove noise
    for tag in soup(["script", "style", "noscript", "iframe"]):
        tag.decompose()

    data = {}

    # <title>
    title = soup.find("title")
    if title:
        data["<title>"] = title.get_text(strip=True)

    # <meta> tags
    for meta in soup.find_all("meta"):
        name = meta.get("name") or meta.get("property") or meta.get("http-equiv")
        content = meta.get("content", "").strip()
        if name and content:
            data[f"meta:{name}"] = content

    # <link> canonical / icon etc.
    for link in soup.find_all("link", rel=True):
        rel = " ".join(link.get("rel", []))
        href = link.get("href", "").strip()
        if href and rel in ("canonical", "alternate", "icon", "apple-touch-icon"):
            data[f"link:{rel}"] = href

    # Headings h1–h6
    for i, tag in enumerate(soup.find_all(["h1","h2","h3","h4","h5","h6"])):
        text = " ".join(tag.get_text().split())
        if text:
            data[f"<{tag.name}>[{i}]"] = text

    # Paragraphs (first 80)
    for i, p in enumerate(soup.find_all("p")):
        if i >= 80:
            break
        text = " ".join(p.get_text().split())
        if len(text) > 10:
            data[f"<p>[{i}]"] = text

    # Nav & header links
    for i, a in enumerate(soup.select("nav a, header a")):
        text = " ".join(a.get_text().split())
        href = a.get("href", "")
        if text:
            data[f"nav-link[{i}]"] = f"{text} → {href}"

    # Buttons
    for i, btn in enumerate(soup.select("button, [role='button'], input[type='submit']")):
        text = " ".join((btn.get_text() or btn.get("value","")).split())
        if text:
            data[f"button[{i}]"] = text

    # Images (alt + src, first 30)
    for i, img in enumerate(soup.find_all("img")):
        if i >= 30:
            break
        alt = img.get("alt", "")
        src = re.sub(r"https?://[^/]+", "", img.get("src",""))[:80]
        data[f"img[{i}]"] = f'alt="{alt}" src="{src}"'

    # Body text chunked
    body = soup.body
    if body:
        raw = " ".join(body.get_text().split())
        words = raw.split()
        line, chunks = "", []
        for w in words:
            candidate = (line + " " + w).strip()
            if len(candidate) > 120:
                if line:
                    chunks.append(line)
                line = w
            else:
                line = candidate
        if line:
            chunks.append(line)
        for i, chunk in enumerate(chunks):
            if chunk:
                data[f"body-text[{i}]"] = chunk

    return data


# ─────────────────────────────────────────────
# DIFF
# ─────────────────────────────────────────────

def diff_maps(map_a: dict, map_b: dict) -> list:
    """Compare two structured maps; return list of diff entries."""
    all_keys = list(dict.fromkeys(list(map_a.keys()) + list(map_b.keys())))
    sections = []
    for key in all_keys:
        a, b = map_a.get(key), map_b.get(key)
        if a is None:
            sections.append({"key": key, "type": "added",   "a": None, "b": b})
        elif b is None:
            sections.append({"key": key, "type": "removed",  "a": a,    "b": None})
        elif a == b:
            sections.append({"key": key, "type": "same",     "a": a,    "b": b})
        else:
            sections.append({"key": key, "type": "changed",  "a": a,    "b": b})
    return sections


def word_diff_html(a: str, b: str) -> tuple:
    """Return (html_a, html_b) with inline word-level highlighting."""
    wa, wb = a.split(), b.split()
    # simple O(n) positional diff
    html_a, html_b = [], []
    max_len = max(len(wa), len(wb))
    for i in range(max_len):
        va = wa[i] if i < len(wa) else None
        vb = wb[i] if i < len(wb) else None
        if va == vb:
            html_a.append(escape(va))
            html_b.append(escape(vb))
        else:
            if va: html_a.append(f'<mark class="hi-del">{escape(va)}</mark>')
            if vb: html_b.append(f'<mark class="hi-add">{escape(vb)}</mark>')
    return " ".join(html_a), " ".join(html_b)


def format_ts(ts: str) -> str:
    """14-digit timestamp → readable string."""
    return f"{ts[:4]}-{ts[4:6]}-{ts[6:8]} {ts[8:10]}:{ts[10:12]} UTC"


# ─────────────────────────────────────────────
# HTML REPORT GENERATOR
# ─────────────────────────────────────────────

CSS = """
<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
:root{
  --bg:#0d0f14;--bg2:#14171f;--bg3:#1a1e29;
  --border:rgba(255,255,255,.08);--border2:rgba(255,255,255,.14);
  --text:#e2e4ed;--text2:#8890a8;--text3:#555d72;
  --accent:#4f9cf9;--accent2:#7c5ef8;
  --add:#1a3a2a;--add-b:#2a6b48;--add-t:#52d68a;
  --del:#3a1a1a;--del-b:#7a3030;--del-t:#f47070;
  --chg:#1e2a3a;--chg-b:#2a4a7a;--chg-t:#6ab4f4;
}
body{background:var(--bg);color:var(--text);font-family:'Fira Mono','Consolas',monospace;font-size:13px;line-height:1.6;padding:0;}
header{background:var(--bg2);border-bottom:1px solid var(--border);padding:0 32px;height:56px;display:flex;align-items:center;gap:12px;position:sticky;top:0;z-index:100;}
.logo{background:linear-gradient(135deg,var(--accent),var(--accent2));border-radius:8px;width:30px;height:30px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:13px;color:#fff;flex-shrink:0;}
.logo-text{font-weight:700;font-size:16px;letter-spacing:-.3px;}
.logo-text span{color:var(--text2);font-weight:400;}
main{max-width:1100px;margin:0 auto;padding:36px 32px 80px;}
.meta-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:24px;}
.meta-card{background:var(--bg2);border:1px solid var(--border);border-radius:10px;padding:14px 18px;}
.meta-card .snap-date{font-weight:700;font-size:14px;color:var(--accent);margin-bottom:4px;}
.meta-card .snap-date.b{color:var(--add-t);}
.meta-card .snap-info{color:var(--text2);font-size:11px;}
.meta-card .snap-link{font-size:10px;color:var(--text3);word-break:break-all;margin-top:4px;}
.rh{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px;flex-wrap:wrap;gap:12px;}
.rh h2{font-size:18px;font-weight:700;letter-spacing:-.3px;margin-bottom:4px;}
.url-tag{color:var(--text2);font-size:11px;word-break:break-all;}
.stats{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px;}
.pill{padding:4px 12px;border-radius:20px;font-size:11px;font-weight:700;border:1px solid;}
.pill.add{background:var(--add);border-color:var(--add-b);color:var(--add-t);}
.pill.del{background:var(--del);border-color:var(--del-b);color:var(--del-t);}
.pill.chg{background:var(--chg);border-color:var(--chg-b);color:var(--chg-t);}
.pill.sam{background:var(--bg3);border-color:var(--border);color:var(--text3);}
.section{border:1px solid var(--border);border-radius:8px;margin-bottom:5px;overflow:hidden;}
.sh{padding:8px 14px;background:var(--bg2);display:flex;align-items:center;gap:10px;cursor:pointer;user-select:none;font-size:11px;}
.sh:hover{background:var(--bg3);}
.tag{padding:2px 8px;border-radius:4px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.6px;}
.ta{background:var(--add);color:var(--add-t);}
.tr{background:var(--del);color:var(--del-t);}
.tc{background:var(--chg);color:var(--chg-t);}
.ts{background:var(--bg3);color:var(--text3);}
.sk{color:var(--text2);flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.sb{padding:12px 16px;display:flex;gap:12px;align-items:flex-start;}
.vb{flex:1;padding:8px 12px;border-radius:6px;font-size:12px;word-break:break-all;line-height:1.6;}
.va{background:var(--add);color:var(--add-t);border:1px solid var(--add-b);}
.vr{background:var(--del);color:var(--del-t);border:1px solid var(--del-b);}
.vn{background:var(--bg3);color:var(--text3);border:1px solid var(--border);opacity:.6;}
.vl{font-size:10px;opacity:.7;margin-bottom:5px;text-transform:uppercase;letter-spacing:.5px;}
.arr{color:var(--text3);padding-top:22px;flex-shrink:0;}
mark.hi-add{background:rgba(82,214,138,.3);color:var(--add-t);border-radius:2px;}
mark.hi-del{background:rgba(244,112,112,.3);color:var(--del-t);border-radius:2px;}
.filter-bar{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px;align-items:center;}
.fb{background:var(--bg3);border:1px solid var(--border2);color:var(--text2);font-size:11px;font-weight:700;padding:4px 12px;border-radius:5px;cursor:pointer;transition:all .15s;}
.fb:hover{border-color:var(--accent);color:var(--accent);}
.fb.active{background:var(--accent);border-color:var(--accent);color:#fff;}
.fs{margin-left:auto;background:var(--bg3);border:1px solid var(--border2);border-radius:5px;color:var(--text);font-family:inherit;font-size:11px;padding:4px 10px;outline:none;width:200px;}
.fs:focus{border-color:var(--accent);}
footer{margin-top:20px;padding-top:12px;border-top:1px solid var(--border);color:var(--text3);font-size:10px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;}
/* ── Visual Preview ── */
.preview-section{margin-bottom:28px;}
.preview-section h3{font-size:13px;font-weight:700;margin-bottom:10px;color:var(--text2);letter-spacing:.5px;text-transform:uppercase;}
.preview-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;}
.preview-pane{border:1px solid var(--border);border-radius:10px;overflow:hidden;background:var(--bg2);}
.preview-bar{display:flex;align-items:center;gap:8px;padding:8px 14px;background:var(--bg2);border-bottom:1px solid var(--border);}
.preview-dot{width:8px;height:8px;border-radius:50%;}
.preview-dot.a{background:var(--accent);}
.preview-dot.b{background:var(--add-t);}
.preview-label{font-size:11px;font-weight:700;color:var(--text2);}
.preview-date{font-size:10px;color:var(--text3);margin-left:auto;}
.preview-link{font-size:10px;color:var(--accent);margin-left:6px;text-decoration:none;}
.preview-link:hover{text-decoration:underline;}
.iframe-wrap{position:relative;width:100%;height:520px;overflow:hidden;background:#fff;}
.iframe-wrap iframe{width:100%;height:100%;border:none;zoom:0.6;}
.iframe-overlay{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:var(--bg3);flex-direction:column;gap:10px;}
.iframe-overlay.hidden{display:none;}
.load-btn{background:linear-gradient(135deg,var(--accent),var(--accent2));color:#fff;border:none;border-radius:7px;padding:9px 20px;font-size:12px;font-weight:700;cursor:pointer;font-family:inherit;}
.load-btn:hover{opacity:.85;}
.spinner-sm{width:20px;height:20px;border:2px solid var(--border2);border-top-color:var(--accent);border-radius:50%;animation:spin .7s linear infinite;display:none;}
@keyframes spin{to{transform:rotate(360deg);}}
</style>
"""

JS = """
<script>
function tog(h){
  var b=h.nextElementSibling;
  var open=b.style.display==='block';
  b.style.display=open?'none':'block';
  h.querySelector('.arr').textContent=open?'▶':'▼';
}
function filt(f,btn){
  document.querySelectorAll('.fb').forEach(function(b){b.classList.remove('active');});
  btn.classList.add('active');
  window._filter=f;
  apply();
}
function apply(){
  var f=window._filter||'all';
  var q=(document.getElementById('fs').value||'').toLowerCase();
  document.querySelectorAll('.section').forEach(function(s){
    var t=s.dataset.type, k=s.dataset.key;
    var tm=f==='all'||(f==='added'&&t==='added')||(f==='removed'&&t==='removed')||(f==='changed'&&t==='changed')||(f==='same'&&t==='same');
    var km=!q||k.includes(q);
    s.style.display=(tm&&km)?'':'none';
  });
}
window._filter='all';

function loadPreview(side) {
  var wrap = document.getElementById('iframe-wrap-' + side);
  var overlay = document.getElementById('overlay-' + side);
  var spinner = document.getElementById('spinner-' + side);
  var url = overlay.dataset.url;
  overlay.querySelector('.load-btn').style.display = 'none';
  spinner.style.display = 'block';
  var iframe = document.createElement('iframe');
  iframe.src = url;
  iframe.setAttribute('allow', 'same-origin');
  iframe.onload = function() { overlay.classList.add('hidden'); };
  iframe.onerror = function() {
    spinner.style.display = 'none';
    overlay.querySelector('.load-btn').style.display = 'block';
    overlay.querySelector('.load-btn').textContent = 'Retry';
  };
  wrap.insertBefore(iframe, overlay);
  // Fallback: hide overlay after 12s even if onload doesn't fire
  setTimeout(function() { overlay.classList.add('hidden'); }, 12000);
}
</script>
"""

def render_section(sec: dict, label1: str, label2: str) -> str:
    t = sec["type"]
    key = sec["key"]
    tag_map = {"added": ("ta","Added"), "removed": ("tr","Removed"), "changed": ("tc","Changed"), "same": ("ts","Same")}
    tc, tl = tag_map[t]

    if t == "added":
        body = f"""
        <div class="sb">
          <div class="vb vn"><div class="vl">{escape(label1)}</div><em style="font-size:11px">(not present)</em></div>
          <div class="arr">→</div>
          <div class="vb va"><div class="vl">{escape(label2)}</div>{escape(sec['b'])}</div>
        </div>"""
    elif t == "removed":
        body = f"""
        <div class="sb">
          <div class="vb vr"><div class="vl">{escape(label1)}</div>{escape(sec['a'])}</div>
          <div class="arr">→</div>
          <div class="vb vn"><div class="vl">{escape(label2)}</div><em style="font-size:11px">(removed)</em></div>
        </div>"""
    elif t == "changed":
        ha, hb = word_diff_html(sec["a"], sec["b"])
        body = f"""
        <div class="sb">
          <div class="vb vr"><div class="vl">{escape(label1)}</div>{ha}</div>
          <div class="arr">→</div>
          <div class="vb va"><div class="vl">{escape(label2)}</div>{hb}</div>
        </div>"""
    else:
        body = f"""
        <div class="sb">
          <div class="vb" style="background:var(--bg3);border:1px solid var(--border);color:var(--text2);"><div class="vl">Both versions</div>{escape(sec['a'])}</div>
        </div>"""

    return f"""
<div class="section" data-type="{t}" data-key="{escape(key.lower())}">
  <div class="sh" onclick="tog(this)">
    <span class="tag {tc}">{tl}</span>
    <span class="sk">{escape(key)}</span>
    <span class="arr">▶</span>
  </div>
  <div class="sb-wrap" style="display:none">{body}</div>
</div>"""


def build_report(url, date1, date2, snap1, snap2, sections) -> str:
    counts = {"added": 0, "removed": 0, "changed": 0, "same": 0}
    for s in sections:
        counts[s["type"]] += 1

    label1 = format_ts(snap1["timestamp"])
    label2 = format_ts(snap2["timestamp"])

    # Sort: changed → added → removed → same
    order = {"changed": 0, "added": 1, "removed": 2, "same": 3}
    sorted_sections = sorted(sections, key=lambda s: order[s["type"]])

    sections_html = "\n".join(render_section(s, label1, label2) for s in sorted_sections)
    generated = datetime.datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC")

    snap_url_a = f"https://web.archive.org/web/{snap1['timestamp']}/{url}"
    snap_url_b = f"https://web.archive.org/web/{snap2['timestamp']}/{url}"

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Wayback Diff — {escape(url)}</title>
{CSS}
</head>
<body>
<header>
  <div class="logo">W∂</div>
  <div class="logo-text">Wayback<span>Diff</span></div>
</header>
<main>

<!-- ── Snapshot metadata ── -->
<div class="meta-grid">
  <div class="meta-card">
    <div class="snap-date">📅 Snapshot A</div>
    <div class="snap-info">Requested: {escape(date1[:4]+'-'+date1[4:6]+'-'+date1[6:8])}</div>
    <div class="snap-info">Actual: {escape(label1)}</div>
    <div class="snap-link">{escape(snap_url_a)}</div>
  </div>
  <div class="meta-card">
    <div class="snap-date b">📅 Snapshot B</div>
    <div class="snap-info">Requested: {escape(date2[:4]+'-'+date2[4:6]+'-'+date2[6:8])}</div>
    <div class="snap-info">Actual: {escape(label2)}</div>
    <div class="snap-link">{escape(snap_url_b)}</div>
  </div>
</div>

<!-- ── Visual Preview ── -->
<div class="preview-section">
  <h3>Visual Preview</h3>
  <div class="preview-grid">

    <!-- Pane A -->
    <div class="preview-pane">
      <div class="preview-bar">
        <span class="preview-dot a"></span>
        <span class="preview-label">Snapshot A</span>
        <span class="preview-date">{escape(label1)}</span>
        <a class="preview-link" href="{escape(snap_url_a)}" target="_blank">open ↗</a>
      </div>
      <div class="iframe-wrap" id="iframe-wrap-a">
        <div class="iframe-overlay" id="overlay-a" data-url="{escape(snap_url_a)}">
          <div id="spinner-a" class="spinner-sm"></div>
          <button class="load-btn" onclick="loadPreview('a')">Load Snapshot A</button>
          <span style="font-size:10px;color:var(--text3);margin-top:4px;">Loads from web.archive.org</span>
        </div>
      </div>
    </div>

    <!-- Pane B -->
    <div class="preview-pane">
      <div class="preview-bar">
        <span class="preview-dot b"></span>
        <span class="preview-label">Snapshot B</span>
        <span class="preview-date">{escape(label2)}</span>
        <a class="preview-link" href="{escape(snap_url_b)}" target="_blank">open ↗</a>
      </div>
      <div class="iframe-wrap" id="iframe-wrap-b">
        <div class="iframe-overlay" id="overlay-b" data-url="{escape(snap_url_b)}">
          <div id="spinner-b" class="spinner-sm"></div>
          <button class="load-btn" onclick="loadPreview('b')">Load Snapshot B</button>
          <span style="font-size:10px;color:var(--text3);margin-top:4px;">Loads from web.archive.org</span>
        </div>
      </div>
    </div>

  </div>
</div>

<!-- ── Diff Report ── -->
<div class="rh">
  <div>
    <h2>Diff Report</h2>
    <div class="url-tag">{escape(url)}</div>
  </div>
</div>

<div class="stats">
  <span class="pill add">+ {counts['added']} Added</span>
  <span class="pill del">− {counts['removed']} Removed</span>
  <span class="pill chg">~ {counts['changed']} Changed</span>
  <span class="pill sam">= {counts['same']} Unchanged</span>
</div>

<div class="filter-bar">
  <button class="fb active" onclick="filt('all',this)">All</button>
  <button class="fb" onclick="filt('added',this)">Added</button>
  <button class="fb" onclick="filt('removed',this)">Removed</button>
  <button class="fb" onclick="filt('changed',this)">Changed</button>
  <button class="fb" onclick="filt('same',this)">Same</button>
  <input id="fs" class="fs" type="text" placeholder="Filter by key…" oninput="apply()">
</div>

{sections_html}

<footer>
  <span>Generated: {generated}</span>
  <span>{len(sections)} elements compared</span>
  <span>Wayback Machine • Internet Archive</span>
</footer>

</main>
{JS}
</body>
</html>"""


# ─────────────────────────────────────────────
# MAIN
# ─────────────────────────────────────────────

def prompt(label: str, hint: str = "") -> str:
    """Print a styled prompt and return stripped input."""
    hint_str = f"  ({hint})" if hint else ""
    return input(f"  {label}{hint_str}: ").strip()


def ask_url() -> str:
    while True:
        url = prompt("Website URL", "e.g. https://example.com")
        if not url:
            print("  ✗  URL cannot be empty.\n")
            continue
        if not re.match(r"https?://", url, re.I):
            url = "https://" + url
            print(f"  ↳  Assuming https → {url}")
        return url


def ask_date(label: str) -> str:
    while True:
        d = prompt(label, "YYYYMMDD  e.g. 20180101")
        if re.match(r"^\d{8}$", d):
            return d
        print("  ✗  Please enter exactly 8 digits, e.g. 20200101\n")


def ask_output(default: str) -> str:
    val = prompt(f"Save report as", f"press Enter for '{default}'")
    return val if val else default


def ask_open() -> bool:
    val = prompt("Open report in browser when done?", "Y/n").lower()
    return val not in ("n", "no")


def main():
    print()
    print("  ╔══════════════════════════════════════╗")
    print("  ║         W A Y B A C K  D I F F       ║")
    print("  ║    Web Archive Snapshot Comparator   ║")
    print("  ╚══════════════════════════════════════╝")
    print()
    print("  Compare any two archived versions of a website.")
    print("  Nothing is saved except the final HTML diff report.")
    print()
    print("  ── Step 1 of 2 : Enter details ─────────────────\n")

    url   = ask_url()
    print()
    date1 = ask_date("Date A — older snapshot")
    date2 = ask_date("Date B — newer snapshot")

    # Make sure date1 < date2
    while date1 >= date2:
        print("  ✗  Date A must be earlier than Date B.\n")
        date1 = ask_date("Date A — older snapshot (re-enter)")
        date2 = ask_date("Date B — newer snapshot (re-enter)")

    print()
    safe = re.sub(r"https?://", "", url)
    safe = re.sub(r"[^a-zA-Z0-9]", "_", safe)[:40]
    default_out = f"wayback_diff_{safe}_{date1}_vs_{date2}.html"
    out_path   = ask_output(default_out)
    open_after = ask_open()

    print()
    print("  ── Step 2 of 2 : Running ───────────────────────\n")
    print(f"  URL   : {url}")
    print(f"  Date A: {date1}   Date B: {date2}")
    print(f"  Output: {out_path}\n")

    print("[1/4] Finding snapshots…")
    try:
        snap1 = find_snapshot(url, date1)
        snap2 = find_snapshot(url, date2)
    except Exception as e:
        sys.exit(f"\n  ✗  Could not find snapshots: {e}")

    print("\n[2/4] Downloading snapshots…")
    try:
        html1 = fetch_snapshot(url, snap1["timestamp"])
        html2 = fetch_snapshot(url, snap2["timestamp"])
    except Exception as e:
        sys.exit(f"\n  ✗  Could not download snapshots: {e}")

    print("\n[3/4] Extracting & diffing…")
    map1 = extract_structure(html1)
    map2 = extract_structure(html2)
    sections = diff_maps(map1, map2)

    counts = {"added": 0, "removed": 0, "changed": 0, "same": 0}
    for s in sections:
        counts[s["type"]] += 1

    print(f"  + {counts['added']} added   "
          f"− {counts['removed']} removed   "
          f"~ {counts['changed']} changed   "
          f"= {counts['same']} same")
    print(f"  Total elements compared: {len(sections)}")

    print("\n[4/4] Building report…")
    report_html = build_report(url, date1, date2, snap1, snap2, sections)

    with open(out_path, "w", encoding="utf-8") as f:
        f.write(report_html)

    print(f"\n{'─'*55}")
    print(f"  ✓  Report saved → {out_path}")
    print(f"{'─'*55}\n")

    if open_after:
        webbrowser.open("file://" + os.path.abspath(out_path))
        print("  Opening in browser…\n")

    # Offer to run again
    again = prompt("Run another diff?", "y/N").lower()
    if again in ("y", "yes"):
        main()


if __name__ == "__main__":
    main()