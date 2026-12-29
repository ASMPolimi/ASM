#!/usr/bin/env python3
"""
Post-sync sanity verifier for android-app/www/.
Catches missing shell/widget files, broken route copies, unbalanced CSS,
JS syntax errors, unresolved placeholders, and forbidden Imsak references.
"""

from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

APP_DIR = Path(__file__).resolve().parent.parent
WWW_DIR = APP_DIR / "www"
CONFIG_DIR = APP_DIR / "config"
JAVA_DIR = APP_DIR / "native-android" / "java" / "it" / "asmpolimi" / "app"


def fail(msg: str) -> None:
    print(f"[verify_bundle] ERROR: {msg}", file=sys.stderr)
    raise SystemExit(1)


def check_css_braces(path: Path) -> None:
    text = path.read_text(encoding="utf-8")
    # Strip CSS comments before counting
    text = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
    opens = text.count("{")
    closes = text.count("}")
    if opens != closes:
        fail(f"Unbalanced CSS braces in {path.relative_to(APP_DIR)}: {opens} open vs {closes} close")


def main() -> int:
    if not WWW_DIR.exists():
        fail("android-app/www/ does not exist. Run scripts/sync_web.py first.")

    routes_cfg = json.loads((CONFIG_DIR / "routes.json").read_text(encoding="utf-8"))
    widgets_cfg = json.loads((CONFIG_DIR / "widgets.json").read_text(encoding="utf-8"))

    # 1. Required shell, widgets, bundle & calligraphy fonts
    required_files = [
        "index.html",
        "home.html",
        "widgets.html",
        "js/app-bridge.js",
        "js/shell.js",
        "js/widgets.js",
        "js/main.js",
        "css/app-bridge.css",
        "css/shell.css",
        "css/widgets.css",
        "assets/amiri_quran.ttf",
        "assets/aref_ruqaa.ttf",
    ]
    for rel in required_files:
        if not (WWW_DIR / rel).exists():
            fail(f"Missing required bundled file: www/{rel}")

    shell_html = (WWW_DIR / "index.html").read_text(encoding="utf-8")
    if "asm-shell-root" not in shell_html or "asm-shell-topbar" not in shell_html:
        fail("www/index.html is not the persistent ASMShell wrapper")

    # 2. Extensionless routes
    for route in routes_cfg["extensionlessRoutes"]:
        if not (WWW_DIR / f"{route}.html").exists():
            fail(f"Missing route HTML: www/{route}.html")
        if not (WWW_DIR / route / "index.html").exists():
            fail(f"Missing extensionless route copy: www/{route}/index.html")

    # 3. Unresolved placeholders & version check
    bridge_js = (WWW_DIR / "js" / "app-bridge.js").read_text(encoding="utf-8")
    if "__ASM_APP_VERSION__" in bridge_js:
        fail("Unresolved __ASM_APP_VERSION__ placeholder in www/js/app-bridge.js")
    if "window.__ASM_ROUTES__" not in bridge_js:
        fail("Missing injected window.__ASM_ROUTES__ config in www/js/app-bridge.js")

    # 4. CSS brace balance
    for css_rel in ("css/app-bridge.css", "css/shell.css", "css/widgets.css"):
        check_css_braces(WWW_DIR / css_rel)

    # 5. JS syntax checks via node --check
    for js_rel in ("js/app-bridge.js", "js/shell.js", "js/widgets.js", "js/main.js"):
        res = subprocess.run(["node", "--check", str(WWW_DIR / js_rel)], capture_output=True, text=True)
        if res.returncode != 0:
            fail(f"node --check failed on www/{js_rel}:\n{res.stderr}")

    # 6. Native widget receivers exist in root package matching widgets.json
    for w in widgets_cfg:
        cls_file = JAVA_DIR / f"{w['className']}.java"
        if not cls_file.exists():
            fail(f"Missing Java widget receiver for widgets.json entry: {cls_file.relative_to(APP_DIR)}")

    # 7. Ensure Ramadan page has no visible Imsak references
    ramadan_page = WWW_DIR / "islamic-events" / "ramadan" / "index.html"
    if ramadan_page.exists():
        visible = re.sub(r"<!--.*?-->", "", ramadan_page.read_text(encoding="utf-8"), flags=re.S)
        if re.search(r"\bimsak\b", visible, flags=re.I):
            fail("Found forbidden 'Imsak' text in www/islamic-events/ramadan/index.html")

    print(
        f"[verify_bundle] OK: {len(required_files)} core files, "
        f"{len(routes_cfg['extensionlessRoutes'])} routes, "
        f"{len(widgets_cfg)} widgets, JS/CSS checks passed."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
