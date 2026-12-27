"""Check generated HTML and internal root-relative links after a genuine Jekyll build."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import json
import sys

root = Path(sys.argv[1] if len(sys.argv)>1 else "_site")
base = sys.argv[2] if len(sys.argv)>2 else ""
class Parser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links, self.ids = [], []
    def handle_starttag(self, tag, attrs):
        for k,v in attrs:
            if k in {"href","src","data-bib","data-search","data-publications"} and v and v.startswith("/") and not v.startswith("//"):
                self.links.append(v)
            if k=="id":self.ids.append(v)

def require_path(url):
    path=unquote(urlsplit(url).path)
    if base and not path.startswith(base+"/"):raise AssertionError("Incorrect baseurl: "+url)
    target=root/path[len(base):].lstrip("/")
    if target.is_dir():target=target/"index.html"
    assert target.is_file(), "Missing internal target: "+url

pages=list(root.rglob("*.html"))
assert pages, "No built HTML"
for page in pages:
    parser=Parser()
    parser.feed(page.read_text(encoding="utf-8"))
    assert len(parser.ids)==len(set(parser.ids)), "Duplicate ID: "+str(page)
    for url in parser.links:require_path(url)
index=json.loads((root/"search.json").read_text(encoding="utf-8"))
for item in index:require_path(item["url"])
print(f"Checked {len(pages)} pages and {len(index)} search documents at {base or '/'}")
