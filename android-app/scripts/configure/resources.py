"""Android colors.xml, strings.xml, and edge-to-edge styles.xml configuration."""

from __future__ import annotations

import xml.etree.ElementTree as ET

from . import BRAND_ACCENT, BRAND_PRIMARY, RES_DIR, load_json_config


def update_colors_and_styles() -> None:
    values_dir = RES_DIR / "values"
    values_dir.mkdir(parents=True, exist_ok=True)

    (values_dir / "colors.xml").write_text(
        f"""<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="colorPrimary">{BRAND_PRIMARY}</color>
    <color name="colorPrimaryDark">#0d3748</color>
    <color name="colorAccent">{BRAND_ACCENT}</color>
    <color name="splash_background">{BRAND_PRIMARY}</color>
</resources>
""",
        encoding="utf-8",
    )

    (values_dir / "ic_launcher_background.xml").write_text(
        f"""<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">{BRAND_PRIMARY}</color>
</resources>
""",
        encoding="utf-8",
    )

    widgets_cfg = load_json_config("widgets.json")
    strings_path = values_dir / "strings.xml"
    if strings_path.exists():
        stree = ET.parse(strings_path)
        sroot = stree.getroot()
        existing_strings = {el.get("name"): el for el in sroot.findall("string") if el.get("name")}
        for key in ("app_name", "title_activity_main"):
            if key in existing_strings:
                existing_strings[key].text = "ASM Polimi"
        for w in widgets_cfg:
            s_key = w["descriptionKey"]
            s_val = w["descriptionText"]
            if s_key not in existing_strings:
                el = ET.SubElement(sroot, "string", {"name": s_key})
                el.text = s_val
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
    (values_v31_dir / "styles.xml").write_text(
        """<?xml version="1.0" encoding="utf-8"?>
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
""",
        encoding="utf-8",
    )

    print("[configure_android] Updated colors.xml, strings.xml, styles.xml, and values-v31/styles.xml")
