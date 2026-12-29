"""Modular Android project configuration helpers for ASM Polimi."""

from __future__ import annotations

import json
import shutil
from pathlib import Path

APP_DIR = Path(__file__).resolve().parent.parent.parent
REPO_ROOT = APP_DIR.parent
ANDROID_DIR = APP_DIR / "android"
APP_MAIN_DIR = ANDROID_DIR / "app" / "src" / "main"
RES_DIR = APP_MAIN_DIR / "res"
ASSETS_DIR = REPO_ROOT / "assets"
NATIVE_SRC_DIR = APP_DIR / "native-android"
CONFIG_DIR = APP_DIR / "config"

BRAND_PRIMARY = "#124a61"
BRAND_ACCENT = "#f59e0b"


def load_json_config(name: str):
    path = CONFIG_DIR / name
    if not path.exists():
        raise FileNotFoundError(f"Missing config file: {path}")
    return json.loads(path.read_text(encoding="utf-8"))


def copy_native_sources() -> None:
    """Copy custom native Android widget Java and XML resources into app/src/main/."""
    if not NATIVE_SRC_DIR.exists():
        print("[configure_android] No native-android/ directory found; skipping")
        return
    # Remove stale flat copies if a previous run populated app/src/main/java before refactor
    java_dst_root = APP_MAIN_DIR / "java" / "it" / "asmpolimi" / "app"
    for stale in ("PrayerTimesStore.java", "WidgetStyleStore.java", "WidgetConfigActivity.java"):
        stale_path = java_dst_root / stale
        if stale_path.exists():
            stale_path.unlink()
    for sub in ("java", "res"):
        src = NATIVE_SRC_DIR / sub
        dst = APP_MAIN_DIR / sub
        if src.exists():
            shutil.copytree(src, dst, dirs_exist_ok=True)
    print("[configure_android] Copied native widget sources and resources")
