#!/usr/bin/env python3
"""
Configure the generated Capacitor Android project (android-app/android/).

Idempotently applies:
1. Required Android permissions & ML Kit metadata in AndroidManifest.xml
2. Branded launcher icons, adaptive icon, notification small icon, and splash screen
   reusing existing assets from the repo (requires Pillow; skips cleanly if missing)
3. Release signing configuration reading environment variables in app/build.gradle
4. Brand colors in values/colors.xml and values/styles.xml
5. Safe versionName / versionCode overrides from env vars (APP_VERSION_NAME / APP_VERSION_CODE)
"""

from __future__ import annotations

import json
import os
import re
import shutil
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

APP_DIR = Path(__file__).resolve().parent.parent
REPO_ROOT = APP_DIR.parent
ANDROID_DIR = APP_DIR / "android"
APP_MAIN_DIR = ANDROID_DIR / "app" / "src" / "main"
RES_DIR = APP_MAIN_DIR / "res"
ASSETS_DIR = REPO_ROOT / "assets"
NATIVE_SRC_DIR = APP_DIR / "native-android"

BRAND_PRIMARY = "#124a61"
BRAND_ACCENT = "#f59e0b"

REQUIRED_PERMISSIONS = [
    ("android.permission.INTERNET", {}),
    ("android.permission.CAMERA", {}),
    ("android.permission.POST_NOTIFICATIONS", {}),
    ("android.permission.RECEIVE_BOOT_COMPLETED", {}),
    ("android.permission.WAKE_LOCK", {}),
    ("android.permission.VIBRATE", {}),
    ("android.permission.SCHEDULE_EXACT_ALARM", {}),
]

REQUIRED_FEATURES = [
    ("android.hardware.camera", "false"),
    ("android.hardware.camera.autofocus", "false"),
]

ANDROID_NS = "http://schemas.android.com/apk/res/android"
ET.register_namespace("android", ANDROID_NS)


def android_attr(name: str) -> str:
    return f"{{{ANDROID_NS}}}{name}"


def update_manifest() -> None:
    manifest_path = APP_MAIN_DIR / "AndroidManifest.xml"
    if not manifest_path.exists():
        raise FileNotFoundError(f"Missing {manifest_path}")

    tree = ET.parse(manifest_path)
    root = tree.getroot()

    existing_perms = {
        el.get(android_attr("name")) for el in root.findall("uses-permission")
    }
    for perm, extras in REQUIRED_PERMISSIONS:
        if perm not in existing_perms:
            el = ET.Element("uses-permission", {android_attr("name"): perm, **extras})
            root.append(el)

    existing_feats = {
        el.get(android_attr("name")) for el in root.findall("uses-feature")
    }
    for feat, required in REQUIRED_FEATURES:
        if feat not in existing_feats:
            el = ET.Element(
                "uses-feature",
                {android_attr("name"): feat, android_attr("required"): required},
            )
            root.append(el)

    app_el = root.find("application")
    if app_el is not None:
        # Ensure ML Kit Barcode UI module metadata is declared for Google Play Services auto-download
        existing_meta = {
            el.get(android_attr("name")) for el in app_el.findall("meta-data")
        }
        if "com.google.mlkit.vision.DEPENDENCIES" not in existing_meta:
            meta = ET.Element(
                "meta-data",
                {
                    android_attr("name"): "com.google.mlkit.vision.DEPENDENCIES",
                    android_attr("value"): "barcode_ui",
                },
            )
            app_el.append(meta)

        # Explicitly disable cleartext HTTP traffic
        app_el.set(android_attr("usesCleartextTraffic"), "false")

        # Branded Firebase / FCM default notification icon & color
        if "com.google.firebase.messaging.default_notification_icon" not in existing_meta:
            app_el.append(
                ET.Element(
                    "meta-data",
                    {
                        android_attr("name"): "com.google.firebase.messaging.default_notification_icon",
                        android_attr("resource"): "@drawable/ic_stat_asm",
                    },
                )
            )
        if "com.google.firebase.messaging.default_notification_color" not in existing_meta:
            app_el.append(
                ET.Element(
                    "meta-data",
                    {
                        android_attr("name"): "com.google.firebase.messaging.default_notification_color",
                        android_attr("resource"): "@color/colorPrimary",
                    },
                )
            )

        # Register all ASM Polimi Home Screen Widget receivers
        existing_receivers = {
            el.get(android_attr("name")) for el in app_el.findall("receiver")
        }
        widget_specs = [
            (".PrayerTimesWidget", "ASM Polimi · Prayer Times", "@xml/prayer_times_widget_info"),
            (".NextPrayerWidget", "ASM Polimi · Next Prayer", "@xml/next_prayer_widget_info"),
            (".PrayerRingWidget", "ASM Polimi · Prayer Circle", "@xml/prayer_ring_widget_info"),
            (".CalligraphyDayWidget", "ASM Polimi · Arabic Day", "@xml/calligraphy_day_widget_info"),
            (".CalligraphyMonthWidget", "ASM Polimi · Arabic Month", "@xml/calligraphy_month_widget_info"),
            (".DailyAyahWidget", "ASM Polimi · Daily Ayah", "@xml/daily_ayah_widget_info"),
            (".QuickActionsWidget", "ASM Polimi · Quick Actions", "@xml/quick_actions_widget_info"),
            (".MinimalPrayerWidget", "ASM Polimi · Glass Prayer Bar", "@xml/minimal_prayer_widget_info"),
        ]
        for cls_name, label, provider_res in widget_specs:
            fq_name = f"it.asmpolimi.app{cls_name}"
            if cls_name not in existing_receivers and fq_name not in existing_receivers:
                receiver = ET.Element(
                    "receiver",
                    {
                        android_attr("name"): cls_name,
                        android_attr("exported"): "true",
                        android_attr("label"): label,
                    },
                )
                r_intent = ET.SubElement(receiver, "intent-filter")
                ET.SubElement(
                    r_intent,
                    "action",
                    {android_attr("name"): "android.appwidget.action.APPWIDGET_UPDATE"},
                )
                ET.SubElement(
                    receiver,
                    "meta-data",
                    {
                        android_attr("name"): "android.appwidget.provider",
                        android_attr("resource"): provider_res,
                    },
                )
                app_el.append(receiver)

        # Register WidgetConfigActivity so users can edit/customize any placed widget
        existing_activities = {
            el.get(android_attr("name")) for el in app_el.findall("activity")
        }
        if ".WidgetConfigActivity" not in existing_activities and "it.asmpolimi.app.WidgetConfigActivity" not in existing_activities:
            cfg_act = ET.Element(
                "activity",
                {
                    android_attr("name"): ".WidgetConfigActivity",
                    android_attr("exported"): "true",
                    android_attr("label"): "Customize ASM Widget",
                    android_attr("theme"): "@android:style/Theme.Material.Light.NoActionBar",
                },
            )
            cfg_intent = ET.SubElement(cfg_act, "intent-filter")
            ET.SubElement(
                cfg_intent,
                "action",
                {android_attr("name"): "android.appwidget.action.APPWIDGET_CONFIGURE"},
            )
            app_el.append(cfg_act)

        # Register Android App Links (deep linking for https://asmpolimi.it)
        for activity in app_el.findall("activity"):
            act_name = activity.get(android_attr("name")) or ""
            if act_name.endswith("MainActivity"):
                has_app_link = False
                for intent_f in activity.findall("intent-filter"):
                    for data_el in intent_f.findall("data"):
                        if data_el.get(android_attr("host")) == "asmpolimi.it":
                            has_app_link = True
                if not has_app_link:
                    dl_filter = ET.SubElement(
                        activity,
                        "intent-filter",
                        {android_attr("autoVerify"): "true"},
                    )
                    ET.SubElement(
                        dl_filter,
                        "action",
                        {android_attr("name"): "android.intent.action.VIEW"},
                    )
                    ET.SubElement(
                        dl_filter,
                        "category",
                        {android_attr("name"): "android.intent.category.DEFAULT"},
                    )
                    ET.SubElement(
                        dl_filter,
                        "category",
                        {android_attr("name"): "android.intent.category.BROWSABLE"},
                    )
                    for host in ("asmpolimi.it", "www.asmpolimi.it"):
                        ET.SubElement(
                            dl_filter,
                            "data",
                            {android_attr("scheme"): "https", android_attr("host"): host},
                        )
                    for prefix in (
                        "/events",
                        "/event",
                        "/ticket",
                        "/halal",
                        "/jumuah",
                        "/adhkar",
                        "/gallery",
                        "/support",
                        "/register",
                        "/islamic-events",
                    ):
                        ET.SubElement(
                            dl_filter,
                            "data",
                            {android_attr("pathPrefix"): prefix},
                        )
                    ET.SubElement(
                        dl_filter,
                        "data",
                        {android_attr("path"): "/"},
                    )
                break

    ET.indent(tree, space="    ")
    tree.write(manifest_path, encoding="utf-8", xml_declaration=True)
    print(f"[configure_android] Updated {manifest_path.relative_to(APP_DIR)}")


def copy_native_sources() -> None:
    """Copy custom native Android widget Java and XML resources into app/src/main/."""
    if not NATIVE_SRC_DIR.exists():
        print("[configure_android] No native-android/ directory found; skipping")
        return
    for sub in ("java", "res"):
        src = NATIVE_SRC_DIR / sub
        dst = APP_MAIN_DIR / sub
        if src.exists():
            shutil.copytree(src, dst, dirs_exist_ok=True)
    print("[configure_android] Copied native widget sources and resources")


def update_colors_and_styles() -> None:
    values_dir = RES_DIR / "values"
    values_dir.mkdir(parents=True, exist_ok=True)

    colors_path = values_dir / "colors.xml"
    colors_xml = f"""<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="colorPrimary">{BRAND_PRIMARY}</color>
    <color name="colorPrimaryDark">#0d3748</color>
    <color name="colorAccent">{BRAND_ACCENT}</color>
    <color name="splash_background">{BRAND_PRIMARY}</color>
</resources>
"""
    colors_path.write_text(colors_xml, encoding="utf-8")

    # Capacitor already defines ic_launcher_background in its own file — update it instead of duplicating
    ic_bg_path = values_dir / "ic_launcher_background.xml"
    ic_bg_xml = f"""<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">{BRAND_PRIMARY}</color>
</resources>
"""
    ic_bg_path.write_text(ic_bg_xml, encoding="utf-8")

    # Update strings.xml app_name and widget description safely (no unescaped apostrophes for aapt2!)
    strings_path = values_dir / "strings.xml"
    if strings_path.exists():
        stree = ET.parse(strings_path)
        sroot = stree.getroot()
        existing_strings = {}
        for el in sroot.findall("string"):
            name = el.get("name")
            if name:
                existing_strings[name] = el
        for key in ("app_name", "title_activity_main"):
            if key in existing_strings:
                existing_strings[key].text = "ASM Polimi"
        widget_strings = {
            "widget_prayer_desc": "Milan daily prayer times, Hijri date, and next prayer countdown",
            "widget_next_prayer_desc": "Compact 2x2 card showing the next Milan prayer time and countdown",
            "widget_daily_ayah_desc": "Daily Quranic Ayah in Arabic and English with tap-to-shuffle",
            "widget_quick_actions_desc": "One-tap shortcuts for Halal Scanner, Jumuah, Adhkar, and Events",
            "widget_minimal_prayer_desc": "Translucent glass prayer bar designed for clean home screens",
            "widget_prayer_ring_desc": "Circular progress ring with Arabic calligraphy prayer name and countdown",
            "widget_calligraphy_day_desc": "Arabic calligraphy weekday and clean date widget",
            "widget_calligraphy_month_desc": "Arabic calligraphy month layered over subtle day number",
        }
        for s_key, s_val in widget_strings.items():
            if s_key not in existing_strings:
                desc_el = ET.SubElement(sroot, "string", {"name": s_key})
                desc_el.text = s_val
            else:
                existing_strings[s_key].text = s_val
        ET.indent(stree, space="    ")
        stree.write(strings_path, encoding="utf-8", xml_declaration=True)

    # True edge-to-edge transparent system bars (no gray/dark margin strips above navbar or below dock)
    styles_path = values_dir / "styles.xml"
    if styles_path.exists():
        style_tree = ET.parse(styles_path)
        style_root = style_tree.getroot()
        desired_items = {
            "android:statusBarColor": "@android:color/transparent",
            "android:navigationBarColor": "@android:color/transparent",
            "android:windowLightStatusBar": "true",
            "android:windowLightNavigationBar": "true",
            "android:enforceStatusBarContrast": "false",
            "android:enforceNavigationBarContrast": "false",
        }
        for style_el in style_root.findall("style"):
            sname = style_el.get("name") or ""
            if sname in ("AppTheme", "AppTheme.NoActionBar"):
                present = {it.get("name"): it for it in style_el.findall("item")}
                for item_name, item_val in desired_items.items():
                    if item_name in present:
                        present[item_name].text = item_val
                    else:
                        new_it = ET.SubElement(style_el, "item", {"name": item_name})
                        new_it.text = item_val
        ET.indent(style_tree, space="    ")
        style_tree.write(styles_path, encoding="utf-8", xml_declaration=True)

    # Android 12+ (API 31+) native splash screen background with transparent edge-to-edge bars
    values_v31_dir = RES_DIR / "values-v31"
    values_v31_dir.mkdir(parents=True, exist_ok=True)
    v31_styles_path = values_v31_dir / "styles.xml"
    v31_styles_xml = """<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">
        <item name="android:windowSplashScreenBackground">@color/splash_background</item>
        <item name="android:windowSplashScreenIconBackgroundColor">@color/splash_background</item>
        <item name="android:statusBarColor">@android:color/transparent</item>
        <item name="android:navigationBarColor">@android:color/transparent</item>
        <item name="android:windowLightStatusBar">false</item>
        <item name="android:enforceStatusBarContrast">false</item>
        <item name="android:enforceNavigationBarContrast">false</item>
    </style>
</resources>
"""
    v31_styles_path.write_text(v31_styles_xml, encoding="utf-8")

    print("[configure_android] Updated colors.xml, strings.xml, styles.xml, and values-v31/styles.xml")


def generate_icons_and_splash() -> None:
    try:
        from PIL import Image, ImageOps
    except ImportError:
        print("[configure_android] Pillow not installed; skipping icon & splash generation")
        return

    icon_src = ASSETS_DIR / "icon-512x512.png"
    maskable_src = ASSETS_DIR / "icon-512x512-maskable.png"
    logo_src = ASSETS_DIR / "asm_logo.png"

    if not icon_src.exists():
        print(f"[configure_android] Missing {icon_src}; skipping icon generation")
        return

    base_icon = Image.open(icon_src).convert("RGBA")
    fg_source = Image.open(maskable_src if maskable_src.exists() else icon_src).convert("RGBA")

    mipmap_sizes = {
        "mipmap-mdpi": 48,
        "mipmap-hdpi": 72,
        "mipmap-xhdpi": 96,
        "mipmap-xxhdpi": 144,
        "mipmap-xxxhdpi": 192,
    }
    fg_sizes = {
        "mipmap-mdpi": 108,
        "mipmap-hdpi": 162,
        "mipmap-xhdpi": 216,
        "mipmap-xxhdpi": 324,
        "mipmap-xxxhdpi": 432,
    }

    for folder, size in mipmap_sizes.items():
        out_dir = RES_DIR / folder
        out_dir.mkdir(parents=True, exist_ok=True)
        resized = base_icon.resize((size, size), Image.Resampling.LANCZOS)
        resized.save(out_dir / "ic_launcher.png")
        # Round icon copy
        round_icon = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        mask = Image.new("L", (size, size), 0)
        from PIL import ImageDraw
        draw = ImageDraw.Draw(mask)
        draw.ellipse((0, 0, size - 1, size - 1), fill=255)
        round_icon.paste(resized, (0, 0), mask)
        round_icon.save(out_dir / "ic_launcher_round.png")

    for folder, size in fg_sizes.items():
        out_dir = RES_DIR / folder
        out_dir.mkdir(parents=True, exist_ok=True)
        canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        inner = int(size * 0.72)
        fg_resized = fg_source.resize((inner, inner), Image.Resampling.LANCZOS)
        offset = (size - inner) // 2
        canvas.paste(fg_resized, (offset, offset), fg_resized)
        canvas.save(out_dir / "ic_launcher_foreground.png")

    # Small monochrome notification icon (Android status bar requires white alpha silhouette)
    # Extract foreground emblem contrast from asm_logo.png's solid teal disc so it never renders as a blank circle
    notif_source = Image.open(logo_src if logo_src.exists() else icon_src).convert("RGBA")
    src_w, src_h = notif_source.size
    bg_sample = notif_source.getpixel((max(1, int(src_w * 0.18)), src_h // 2))
    bg_r, bg_g, bg_b = bg_sample[0], bg_sample[1], bg_sample[2]

    silhouette_full = Image.new("RGBA", (src_w, src_h), (255, 255, 255, 0))
    src_px = notif_source.load()
    dst_px = silhouette_full.load()
    for y in range(src_h):
        for x in range(src_w):
            r, g, b, a = src_px[x, y]
            if a < 24:
                continue
            dist = ((r - bg_r) ** 2 + (g - bg_g) ** 2 + (b - bg_b) ** 2) ** 0.5
            if dist > 38:
                fg_alpha = min(255, int((dist - 38) * 2.4))
                dst_px[x, y] = (255, 255, 255, int((fg_alpha * a) / 255))

    notif_sizes = {
        "drawable-mdpi": 24,
        "drawable-hdpi": 36,
        "drawable-xhdpi": 48,
        "drawable-xxhdpi": 72,
        "drawable-xxxhdpi": 96,
    }
    for folder, size in notif_sizes.items():
        out_dir = RES_DIR / folder
        out_dir.mkdir(parents=True, exist_ok=True)
        resized = ImageOps.contain(silhouette_full, (size, size), Image.Resampling.LANCZOS)
        mono = Image.new("RGBA", (size, size), (255, 255, 255, 0))
        offset = ((size - resized.width) // 2, (size - resized.height) // 2)
        mono.paste(resized, offset, resized)
        mono.save(out_dir / "ic_stat_asm.png")

    # Branded Material 3 gradient splash screens with ambient glow & gold accent bar
    from PIL import ImageDraw, ImageFilter

    splash_source = Image.open(logo_src if logo_src.exists() else icon_src).convert("RGBA")
    splash_specs = {
        "drawable": (480, 800),
        "drawable-port-mdpi": (320, 480),
        "drawable-port-hdpi": (480, 800),
        "drawable-port-xhdpi": (720, 1280),
        "drawable-port-xxhdpi": (960, 1600),
        "drawable-port-xxxhdpi": (1280, 1920),
        "drawable-land-mdpi": (480, 320),
        "drawable-land-hdpi": (800, 480),
        "drawable-land-xhdpi": (1280, 720),
        "drawable-land-xxhdpi": (1600, 960),
        "drawable-land-xxxhdpi": (1920, 1280),
    }

    top_rgb = (22, 90, 117)      # #165a75
    mid_rgb = (18, 74, 97)       # #124a61
    bot_rgb = (9, 40, 54)        # #092836

    for folder, (w, h) in splash_specs.items():
        out_dir = RES_DIR / folder
        out_dir.mkdir(parents=True, exist_ok=True)

        # Build smooth 3-stop vertical gradient (1px wide strip stretched horizontally)
        grad_strip = Image.new("RGBA", (1, h))
        grad_pixels = grad_strip.load()
        for y in range(h):
            t = y / max(1, h - 1)
            if t < 0.5:
                k = t * 2.0
                r = int(top_rgb[0] + (mid_rgb[0] - top_rgb[0]) * k)
                g = int(top_rgb[1] + (mid_rgb[1] - top_rgb[1]) * k)
                b = int(top_rgb[2] + (mid_rgb[2] - top_rgb[2]) * k)
            else:
                k = (t - 0.5) * 2.0
                r = int(mid_rgb[0] + (bot_rgb[0] - mid_rgb[0]) * k)
                g = int(mid_rgb[1] + (bot_rgb[1] - mid_rgb[1]) * k)
                b = int(mid_rgb[2] + (bot_rgb[2] - mid_rgb[2]) * k)
            grad_pixels[0, y] = (r, g, b, 255)
        canvas = grad_strip.resize((w, h), Image.Resampling.BILINEAR)

        # Subtle radial ambient glow behind the centered logo
        glow_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        glow_draw = ImageDraw.Draw(glow_layer)
        glow_r = int(min(w, h) * 0.28)
        cx, cy = w // 2, int(h * 0.48)
        glow_draw.ellipse(
            (cx - glow_r, cy - glow_r, cx + glow_r, cy + glow_r),
            fill=(56, 189, 248, 42),
        )
        glow_layer = glow_layer.filter(ImageFilter.GaussianBlur(radius=max(12, glow_r // 2)))
        canvas = Image.alpha_composite(canvas, glow_layer)

        # Centered ASM Polimi logo
        logo_box = int(min(w, h) * 0.34)
        logo_resized = ImageOps.contain(splash_source, (logo_box, logo_box), Image.Resampling.LANCZOS)
        ox = (w - logo_resized.width) // 2
        oy = cy - (logo_resized.height // 2)
        canvas.paste(logo_resized, (ox, oy), logo_resized)

        # Crisp warm-gold accent pill below logo
        bar_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        bar_draw = ImageDraw.Draw(bar_layer)
        bar_w = max(36, int(min(w, h) * 0.14))
        bar_h = max(3, int(min(w, h) * 0.008))
        bar_x0 = (w - bar_w) // 2
        bar_y0 = oy + logo_resized.height + max(14, int(min(w, h) * 0.045))
        bar_draw.rounded_rectangle(
            (bar_x0, bar_y0, bar_x0 + bar_w, bar_y0 + bar_h),
            radius=bar_h // 2,
            fill=(245, 158, 11, 225),
        )
        canvas = Image.alpha_composite(canvas, bar_layer)

        canvas.convert("RGB").save(out_dir / "splash.png", format="PNG")

    print("[configure_android] Generated launcher icons, notification icon, and splash screens")


def update_build_gradle() -> None:
    gradle_path = ANDROID_DIR / "app" / "build.gradle"
    if not gradle_path.exists():
        raise FileNotFoundError(f"Missing {gradle_path}")

    content = gradle_path.read_text(encoding="utf-8")

    # Apply versionCode / versionName overrides from CI (default versionName to package.json)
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

    # Ensure compileOptions match Java 21 (Capacitor 7)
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


def main() -> int:
    if not ANDROID_DIR.exists():
        print("[configure_android] ERROR: android-app/android/ does not exist yet. Run 'npx cap add android' first.", file=sys.stderr)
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
