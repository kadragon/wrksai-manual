"""index.html -> single-file HTML (assets inlined as data URIs).

`index.html` is the single source of truth. This script produces a standalone
copy for hosts that cannot serve the `assets/` directory (e.g. Claude Artifacts,
mail attachments). Output goes to `dist/wrks-manual.single.html`.

    python tools/build-artifact.py [--fragment]

--fragment  strip <!doctype>/<html>/<head>/<body> wrappers, emitting only the
            head links/styles plus body content (the form Claude Artifacts wants).
"""
import base64
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MIME = {".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
        ".svg": "image/svg+xml", ".webp": "image/webp"}


def inline(match: "re.Match[str]") -> str:
    rel = match.group(1)
    path = ROOT / rel
    data = base64.b64encode(path.read_bytes()).decode()
    return f'src="data:{MIME[path.suffix.lower()]};base64,{data}"'


def main() -> None:
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    html = re.sub(r'src="(assets/[^"]+)"', inline, html)

    if "--fragment" in sys.argv:
        head = html[html.index("<head>") + len("<head>"):html.index("</head>")]
        body = html[html.index("<body>") + len("<body>"):html.index("</body>")]
        head = re.sub(r"<meta[^>]*>\s*", "", head)  # artifact host supplies its own meta
        html = head.strip() + "\n" + body.strip() + "\n"

    out = ROOT / "dist" / "wrks-manual.single.html"
    out.parent.mkdir(exist_ok=True)
    out.write_text(html, encoding="utf-8")
    print(f"{out} ({len(html) / 1e6:.2f} MB)")


if __name__ == "__main__":
    main()
