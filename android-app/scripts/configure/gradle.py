"""app/build.gradle version and release signing configuration."""

from __future__ import annotations

import json
import os
import re

from . import ANDROID_DIR, APP_DIR


def update_build_gradle() -> None:
    gradle_path = ANDROID_DIR / "app" / "build.gradle"
    if not gradle_path.exists():
        raise FileNotFoundError(f"Missing {gradle_path}")

    content = gradle_path.read_text(encoding="utf-8")

    version_code = os.environ.get("APP_VERSION_CODE")
    version_name = (os.environ.get("APP_VERSION_NAME") or "").strip()
    if not version_name:
        pkg_json_path = APP_DIR / "package.json"
        if pkg_json_path.exists():
            try:
                version_name = str(json.loads(pkg_json_path.read_text(encoding="utf-8")).get("version") or "").strip()
            except Exception:
                version_name = ""
    if version_code and version_code.isdigit():
        content = re.sub(r"versionCode\s+\d+", f"versionCode {version_code}", content, count=1)
    if version_name:
        content = re.sub(r'versionName\s+"[^"]+"', f'versionName "{version_name}"', content, count=1)
        print(f"[configure_android] Set versionName={version_name}")

    if "signingConfigs" not in content:
        signing_block = """    signingConfigs {
        release {
            def ksPath = System.getenv("ANDROID_KEYSTORE_PATH")
            if (ksPath) {
                storeFile file(ksPath)
                storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
                keyAlias System.getenv("ANDROID_KEY_ALIAS")
                keyPassword System.getenv("ANDROID_KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        release {
            def ksPath = System.getenv("ANDROID_KEYSTORE_PATH")
            if (ksPath) {
                signingConfig signingConfigs.release
            }"""
        content, replaced = re.subn(
            r"^[ \t]*buildTypes[ \t]*\{\s*release[ \t]*\{",
            signing_block,
            content,
            count=1,
            flags=re.MULTILINE,
        )
        if not replaced:
            print("[configure_android] Warning: could not match buildTypes.release block for signing config")

    gradle_path.write_text(content, encoding="utf-8")
    print("[configure_android] Updated app/build.gradle")
