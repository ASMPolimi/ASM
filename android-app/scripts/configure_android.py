#!/usr/bin/env python3
"""
Configure the generated Capacitor Android project (android-app/android/).
Thin CLI entrypoint delegating to scripts/configure/.
"""

from __future__ import annotations

import sys

from configure import ANDROID_DIR, copy_native_sources
from configure.gradle import update_build_gradle
from configure.icons import generate_icons_and_splash
from configure.manifest import update_manifest
from configure.resources import update_colors_and_styles


def main() -> int:
    if not ANDROID_DIR.exists():
        print(
            "[configure_android] ERROR: android-app/android/ does not exist yet. Run 'npx cap add android' first.",
            file=sys.stderr,
        )
        return 1

    copy_native_sources()
    update_manifest()
    update_colors_and_styles()
    generate_icons_and_splash()
    update_build_gradle()
    print("[configure_android] Configuration complete")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
