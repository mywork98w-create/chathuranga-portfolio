import os, json, re, html, hashlib
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import urlencode

def listing(folder):
    out = []
    page = None
    while True:
        params = dict(q=f"'{folder}' in parents and trashed = false", fields="nextPageToken,incompleteSearch,files(id,name,mimeType)", pageSize=100)
        if page:
            params["pageToken"] = page
        req = Request("https://www.googleapis.com/drive/v3/files?" + urlencode(params), headers={"Authorization": "Bearer " + os.environ["ACCESS_TOKEN"]})
        with urlopen(req, timeout=60) as response:
            data = json.load(response)
        if data.get("incompleteSearch"):
            raise RuntimeError("Incomplete Drive listing")
        out.extend(data["files"])
        page = data.get("nextPageToken")
        if not page:
            return sorted(out, key=lambda x: (x["name"].casefold(), x["id"]))

bts = listing("1xtzASZ80IYJ19wn8G0MtBF-s_WZDmvaq")
work = listing("13TJVts4WRP_EWGf0H51TSbBqhDkxIr2e")
if not bts or not work:
    raise RuntimeError("Empty folder; refusing to overwrite portfolio")
js = Path("portfolio-data.js")
index = Path("index.html")
source = js.read_text()
page = index.read_text()
match = re.search(r'const items=(\[.*?\]);', source)
if not match:
    raise RuntimeError("BTS data marker missing")
old = json.loads(match.group(1))
entries = [dict(id=f["id"], type="photo" if f["mimeType"].startswith("image/") else "video", url=f"https://drive.google.com/file/d/{f['id']}/view?usp=drivesdk", filename=f["name"]) for f in bts if f["mimeType"].startswith(("image/","video/"))]
if not entries or len(entries) < len(old)*0.75:
    raise RuntimeError("Unexpected BTS count reduction")
# Keep existing order for stable display; append newly discovered items.
by_id = {x["id"]:x for x in entries}
ordered = [by_id.pop(x["id"]) for x in old if x["id"] in by_id]
ordered.extend(by_id.values())
new_source = source[:match.start(1)] + json.dumps(ordered, ensure_ascii=False, separators=(",",":")) + source[match.end(1):]
# Existing curated work cards remain untouched. New videos go to an unclassified collection.
known = set(re.findall(r'data-drive-id="([^"]+)"', page))
new = [f for f in work if f["mimeType"].startswith("video/") and f["id"] not in known]
cards = []
for f in new:
    fid = html.escape(f["id"], quote=True)
    title = html.escape(Path(f["name"]).stem, quote=True)
    url = f"https://drive.google.com/file/d/{fid}/view"
    cards.append(f'<article class="edit-card"><a class="edit-media" href="{url}" target="_blank" rel="noopener noreferrer" data-drive-id="{fid}" aria-label="Watch {title}"><span class="edit-placeholder">▶</span><img loading="lazy" alt="" src="https://drive.google.com/thumbnail?id={fid}&amp;sz=w600" onerror="this.hidden=true"><span class="edit-play">▶</span></a><div class="edit-copy"><h4>{title}</h4><small>VIDEO EDITOR</small><a href="{url}" target="_blank" rel="noopener noreferrer">WATCH VIDEO ↗</a></div></article>')
if cards:
    marker = '<!-- drive-sync-new-work -->'
    if marker in page:
        page = page.replace(marker, "".join(cards)+marker, 1)
    else:
        section = '<section class="work-video-collection edit-collection" id="drive-new-projects"><div class="collection-heading"><h3>Additional Editing Projects</h3></div><div class="edit-track">'+ "".join(cards)+marker+'</div></section>'
        # Insert before the closing work section, after the last existing work collection.
        pos = page.rfind('</section>', 0, page.index('id="behind-the-scenes"'))
        if pos < 0:
            raise RuntimeError("Work insertion point missing")
        # Avoid guessing nesting: insert directly before the next section opening.
        start = page.rfind('<section', 0, page.index('id="behind-the-scenes"'))
        page = page[:start]+section+page[start:]
if new_source != source:
    page, count = re.subn(r'portfolio-data\.js\?v=[^"]+', 'portfolio-data.js?v=drive-sync-'+hashlib.sha256(new_source.encode()).hexdigest()[:12], page)
    if count != 1:
        raise RuntimeError("Cache version marker missing")
    js.write_text(new_source)
index.write_text(page)
print(f"BTS: {len(ordered)}; Work: {len(work)}; new work cards: {len(new)}")
