#!/usr/bin/env python3
"""
Copy the public static ASM Polimi website into android-app/www/ for Capacitor.

- Excludes all admin panels, backend scripts, database files, spreadsheets, and sw.js.
- Normalizes bare relative assets/ paths so extensionless route copies work reliably.
- Creates extensionless route directories (e.g. /events -> events/index.html).
- Injects app-only bridge CSS and JS (bottom tab bar, notifications, Study Mode, scanner).
- Disables Service Worker registration inside the bundled Capacitor copy of js/main.js.
"""

from __future__ import annotations

import json
import re
import shutil
import sys
from pathlib import Path

APP_DIR = Path(__file__).resolve().parent.parent
REPO_ROOT = APP_DIR.parent
WWW_DIR = APP_DIR / "www"
SRC_DIR = APP_DIR / "src"

PUBLIC_HTML_PAGES = [
    "index.html",
    "events.html",
    "event.html",
    "event-register.html",
    "event-feedback.html",
    "ticket.html",
    "halal.html",
    "jumuah.html",
    "adhkar.html",
    "gallery.html",
    "support.html",
    "register.html",
    "privacy.html",
    "terms.html",
    "cookies.html",
    "halal-terms.html",
    "404.html",
]

# Extensionless routes that should resolve cleanly inside Capacitor WebView
EXTENSIONLESS_ROUTES = [
    "events",
    "event",
    "event-register",
    "event-feedback",
    "ticket",
    "halal",
    "jumuah",
    "adhkar",
    "gallery",
    "support",
    "register",
    "privacy",
    "terms",
    "cookies",
    "halal-terms",
    "widgets",
]

PUBLIC_DIRS = ["css", "js", "assets", "data", "event", "islamic-events"]
PUBLIC_API_FILES = ["content.json", "custom_barcodes.json", "featured_products.json"]
PUBLIC_ROOT_FILES = ["favicon.ico", "manifest.json"]

BRIDGE_HEAD_SNIPPET = (
    '\n    <!-- Capacitor Android App Bridge -->\n'
    '    <link rel="stylesheet" href="/css/app-bridge.css">\n'
    '    <script src="/js/app-bridge.js"></script>\n'
)


_ROUTES_PATTERN = "|".join(sorted(EXTENSIONLESS_ROUTES, key=len, reverse=True))
_EXT_HREF_RE = re.compile(rf'(href=["\'])/({_ROUTES_PATTERN})/?(?=[?#"\'])')
_EVENT_SLUG_HREF_RE = re.compile(r'(href=["\'])/event/([a-zA-Z0-9_-]+)/?(?=[?#"\'])')
_ISLAMIC_HREF_RE = re.compile(r'(href=["\'])/(islamic-events)/([a-zA-Z0-9_-]+)/?(?=[?#"\'])')
_LOC_REPLACE_RE = re.compile(rf'(location\.(?:replace|assign)\(\s*[`"\'])/({_ROUTES_PATTERN})/?(?=[?#"\'`])')


def rewrite_internal_routes(text: str) -> str:
    """Rewrite extensionless internal routes to concrete .html / index.html files for Capacitor WebView."""
    text = _EXT_HREF_RE.sub(lambda m: f"{m.group(1)}/{m.group(2)}.html", text)
    text = _EVENT_SLUG_HREF_RE.sub(lambda m: f"{m.group(1)}/event.html?slug={m.group(2)}", text)
    text = _ISLAMIC_HREF_RE.sub(lambda m: f"{m.group(1)}/{m.group(2)}/{m.group(3)}/index.html", text)
    text = _LOC_REPLACE_RE.sub(lambda m: f"{m.group(1)}/{m.group(2)}.html", text)
    return text


def patch_html(html: str, filename: str) -> str:
    """Normalize paths and inject the app-only bridge into a copied HTML file."""
    # Fix bare relative assets/ references (e.g., in gallery.html)
    html = re.sub(r'((?:src|href)=["\'])assets/', r'\1/assets/', html)

    # Use the patched unminified main.js inside Capacitor WebView so clean-URL & SW guards apply
    html = html.replace('/js/main.min.js', '/js/main.js')

    # Replace overflow-x: hidden on html/body (e.g., register.html) with clip so Android WebView scrolling never locks
    html = re.sub(r"overflow-x:\s*hidden\s*!important\s*;", "overflow-x: clip !important;", html)

    # Rewrite extensionless routes so Capacitor WebViewLocalServer never falls back to index.html
    html = rewrite_internal_routes(html)

    # Ensure viewport-fit=cover is present for edge-to-edge / safe-area insets
    if "viewport-fit=cover" not in html:
        html = re.sub(
            r'(<meta\s+name=["\']viewport["\']\s+content=["\'][^"\']+)(["\'])',
            r'\1, viewport-fit=cover\2',
            html,
            count=1,
            flags=re.IGNORECASE,
        )

    # Inject bridge stylesheet and script right before </head>
    if "/js/app-bridge.js" not in html:
        if "</head>" in html:
            html = html.replace("</head>", f"{BRIDGE_HEAD_SNIPPET}</head>", 1)
        elif "</HEAD>" in html:
            html = html.replace("</HEAD>", f"{BRIDGE_HEAD_SNIPPET}</HEAD>", 1)
        else:
            print(f"[sync_web] Warning: no </head> tag found in {filename}")

    return html


def patch_main_js(main_js_path: Path) -> None:
    """Disable web-only clean-URL .html stripping and Service Worker inside Capacitor."""
    if not main_js_path.exists():
        return
    content = main_js_path.read_text(encoding="utf-8")

    # 1. Keep .html in URLs inside Capacitor (stripping it causes reload/fallback loops)
    clean_url_target = "if (window.location.protocol.startsWith('http') && window.location.pathname.endsWith('.html'))"
    clean_url_replacement = (
        "if (false && window.location.protocol.startsWith('http') && window.location.pathname.endsWith('.html')) "
        "/* disabled inside Capacitor Android app */"
    )
    if clean_url_target in content:
        content = content.replace(clean_url_target, clean_url_replacement, 1)
        print("[sync_web] Disabled .html URL stripping in www/js/main.js")
    else:
        print("[sync_web] ERROR: clean-URL guard string not matched in js/main.js", file=sys.stderr)
        sys.exit(1)

    # 2. Disable Service Worker registration inside the bundled Capacitor copy
    sw_target = "if ('serviceWorker' in navigator && window.location.protocol.startsWith('http'))"
    sw_replacement = (
        "if (false && 'serviceWorker' in navigator && window.location.protocol.startsWith('http')) "
        "/* disabled inside Capacitor Android app */"
    )
    if sw_target in content:
        content = content.replace(sw_target, sw_replacement, 1)
        print("[sync_web] Disabled Service Worker registration in www/js/main.js")
    else:
        print("[sync_web] ERROR: Service Worker guard string not matched in js/main.js", file=sys.stderr)
        sys.exit(1)

    content = rewrite_internal_routes(content)
    main_js_path.write_text(content, encoding="utf-8")


def copy_directory(src: Path, dst: Path) -> None:
    if not src.exists():
        print(f"[sync_web] Skipping missing directory: {src.relative_to(REPO_ROOT)}")
        return
    excluded_assets = {"BotNormal.png", "BotSmile.png", "hero_bg.png"} if src.name == "assets" else set()
    def _ignore(_dir: str, names: list[str]) -> set[str]:
        return excluded_assets.intersection(names) if excluded_assets else set()
    shutil.copytree(src, dst, dirs_exist_ok=True, ignore=_ignore)


def main() -> int:
    if not (SRC_DIR / "app-bridge.js").exists() or not (SRC_DIR / "app-bridge.css").exists():
        print("[sync_web] ERROR: Missing android-app/src/app-bridge.js or app-bridge.css", file=sys.stderr)
        return 1

    # Clean output directory
    if WWW_DIR.exists():
        shutil.rmtree(WWW_DIR)
    WWW_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Copy public directories
    for d in PUBLIC_DIRS:
        copy_directory(REPO_ROOT / d, WWW_DIR / d)

    # 2. Copy public static API fallbacks only
    api_src = REPO_ROOT / "api"
    api_dst = WWW_DIR / "api"
    if api_src.exists():
        api_dst.mkdir(parents=True, exist_ok=True)
        for fname in PUBLIC_API_FILES:
            fpath = api_src / fname
            if fpath.exists():
                shutil.copy2(fpath, api_dst / fname)

    # 3. Copy root metadata files
    for fname in PUBLIC_ROOT_FILES:
        fpath = REPO_ROOT / fname
        if fpath.exists():
            shutil.copy2(fpath, WWW_DIR / fname)

    # 4. Copy app-only bridge files, app-only pages & bundled Arabic calligraphy fonts
    (WWW_DIR / "js").mkdir(parents=True, exist_ok=True)
    (WWW_DIR / "css").mkdir(parents=True, exist_ok=True)
    app_version = "1.0.0"
    pkg_json = APP_DIR / "package.json"
    if pkg_json.exists():
        try:
            app_version = str(json.loads(pkg_json.read_text(encoding="utf-8")).get("version") or app_version)
        except Exception:
            pass
    bridge_js_text = (SRC_DIR / "app-bridge.js").read_text(encoding="utf-8").replace("__ASM_APP_VERSION__", app_version)
    (WWW_DIR / "js" / "app-bridge.js").write_text(bridge_js_text, encoding="utf-8")
    shutil.copy2(SRC_DIR / "app-bridge.css", WWW_DIR / "css" / "app-bridge.css")
    (WWW_DIR / "assets").mkdir(parents=True, exist_ok=True)
    for font_name in ("amiri_quran.ttf", "aref_ruqaa.ttf"):
        font_path = APP_DIR / "native-android" / "res" / "font" / font_name
        if font_path.exists():
            shutil.copy2(font_path, WWW_DIR / "assets" / font_name)
    widgets_src = SRC_DIR / "widgets.html"
    if widgets_src.exists():
        shutil.copy2(widgets_src, WWW_DIR / "widgets.html")

    # 5. Patch www/js/main.js (never modifies repo root js/main.js)
    patch_main_js(WWW_DIR / "js" / "main.js")

    # 6. Copy & patch top-level public HTML pages
    # (index.html becomes home.html inside the persistent 4-tab native shell; app-shell.html becomes www/index.html)
    copied_html = 0
    for page in PUBLIC_HTML_PAGES:
        src_file = REPO_ROOT / page
        if not src_file.exists():
            print(f"[sync_web] Skipping missing HTML page: {page}")
            continue
        html = src_file.read_text(encoding="utf-8")
        patched = patch_html(html, page)
        dest_name = "home.html" if page == "index.html" else page
        (WWW_DIR / dest_name).write_text(patched, encoding="utf-8")
        copied_html += 1

    shell_src = SRC_DIR / "app-shell.html"
    if shell_src.exists():
        shutil.copy2(shell_src, WWW_DIR / "index.html")
        print("[sync_web] Installed persistent 4-tab Native App Shell as www/index.html")
    else:
        # Fallback if app-shell.html is absent
        shutil.copy2(WWW_DIR / "home.html", WWW_DIR / "index.html")

    # 7. Create extensionless route copies (e.g. /events -> www/events/index.html)
    for route in EXTENSIONLESS_ROUTES:
        src_html = WWW_DIR / f"{route}.html"
        if not src_html.exists():
            continue
        route_dir = WWW_DIR / route
        route_dir.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src_html, route_dir / "index.html")

    # 8. Patch nested static HTML pages under event/ and islamic-events/
    for nested_dir in ["event", "islamic-events"]:
        target_root = WWW_DIR / nested_dir
        if not target_root.exists():
            continue
        for html_file in target_root.rglob("*.html"):
            rel = str(html_file.relative_to(WWW_DIR))
            text = html_file.read_text(encoding="utf-8")
            html_file.write_text(patch_html(text, rel), encoding="utf-8")

    # Report summary & total size
    total_bytes = sum(p.stat().st_size for p in WWW_DIR.rglob("*") if p.is_file())
    print(f"[sync_web] Done: {copied_html} public pages copied to {WWW_DIR}")
    print(f"[sync_web] Extensionless routes created: {len(EXTENSIONLESS_ROUTES)}")
    print(f"[sync_web] Total bundle size: {total_bytes / (1024 * 1024):.2f} MB")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
