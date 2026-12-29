"""AndroidManifest.xml updater driven by config/widgets.json and config/routes.json."""

from __future__ import annotations

import xml.etree.ElementTree as ET

from . import APP_DIR, APP_MAIN_DIR, load_json_config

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

    widgets_cfg = load_json_config("widgets.json")
    routes_cfg = load_json_config("routes.json")
    app_link_prefixes = routes_cfg.get("appLinkPrefixes", [])

    tree = ET.parse(manifest_path)
    root = tree.getroot()

    existing_perms = {el.get(android_attr("name")) for el in root.findall("uses-permission")}
    for perm, extras in REQUIRED_PERMISSIONS:
        if perm not in existing_perms:
            root.append(ET.Element("uses-permission", {android_attr("name"): perm, **extras}))

    existing_feats = {el.get(android_attr("name")) for el in root.findall("uses-feature")}
    for feat, required in REQUIRED_FEATURES:
        if feat not in existing_feats:
            root.append(
                ET.Element("uses-feature", {android_attr("name"): feat, android_attr("required"): required})
            )

    app_el = root.find("application")
    if app_el is not None:
        existing_meta = {el.get(android_attr("name")) for el in app_el.findall("meta-data")}
        if "com.google.mlkit.vision.DEPENDENCIES" not in existing_meta:
            app_el.append(
                ET.Element(
                    "meta-data",
                    {android_attr("name"): "com.google.mlkit.vision.DEPENDENCIES", android_attr("value"): "barcode_ui"},
                )
            )

        app_el.set(android_attr("usesCleartextTraffic"), "false")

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

        existing_receivers = {el.get(android_attr("name")) for el in app_el.findall("receiver")}
        for w in widgets_cfg:
            cls_name = f".{w['className']}"
            fq_name = f"it.asmpolimi.app{cls_name}"
            if cls_name not in existing_receivers and fq_name not in existing_receivers:
                receiver = ET.Element(
                    "receiver",
                    {
                        android_attr("name"): cls_name,
                        android_attr("exported"): "true",
                        android_attr("label"): w["label"],
                    },
                )
                r_intent = ET.SubElement(receiver, "intent-filter")
                ET.SubElement(r_intent, "action", {android_attr("name"): "android.appwidget.action.APPWIDGET_UPDATE"})
                ET.SubElement(
                    receiver,
                    "meta-data",
                    {android_attr("name"): "android.appwidget.provider", android_attr("resource"): w["providerXml"]},
                )
                app_el.append(receiver)

        # Register WidgetConfigActivity (in .ui subpackage); remove legacy root entry if present
        for act in list(app_el.findall("activity")):
            name = act.get(android_attr("name")) or ""
            if name in (".WidgetConfigActivity", "it.asmpolimi.app.WidgetConfigActivity"):
                app_el.remove(act)

        existing_activities = {el.get(android_attr("name")) for el in app_el.findall("activity")}
        if ".ui.WidgetConfigActivity" not in existing_activities and "it.asmpolimi.app.ui.WidgetConfigActivity" not in existing_activities:
            cfg_act = ET.Element(
                "activity",
                {
                    android_attr("name"): ".ui.WidgetConfigActivity",
                    android_attr("exported"): "true",
                    android_attr("label"): "Customize ASM Widget",
                    android_attr("theme"): "@android:style/Theme.Material.Light.NoActionBar",
                },
            )
            cfg_intent = ET.SubElement(cfg_act, "intent-filter")
            ET.SubElement(cfg_intent, "action", {android_attr("name"): "android.appwidget.action.APPWIDGET_CONFIGURE"})
            app_el.append(cfg_act)

        for activity in app_el.findall("activity"):
            act_name = activity.get(android_attr("name")) or ""
            if act_name.endswith("MainActivity"):
                has_app_link = any(
                    data_el.get(android_attr("host")) == "asmpolimi.it"
                    for intent_f in activity.findall("intent-filter")
                    for data_el in intent_f.findall("data")
                )
                if not has_app_link:
                    dl_filter = ET.SubElement(activity, "intent-filter", {android_attr("autoVerify"): "true"})
                    ET.SubElement(dl_filter, "action", {android_attr("name"): "android.intent.action.VIEW"})
                    ET.SubElement(dl_filter, "category", {android_attr("name"): "android.intent.category.DEFAULT"})
                    ET.SubElement(dl_filter, "category", {android_attr("name"): "android.intent.category.BROWSABLE"})
                    for host in ("asmpolimi.it", "www.asmpolimi.it"):
                        ET.SubElement(dl_filter, "data", {android_attr("scheme"): "https", android_attr("host"): host})
                    for prefix in app_link_prefixes:
                        ET.SubElement(dl_filter, "data", {android_attr("pathPrefix"): prefix})
                    ET.SubElement(dl_filter, "data", {android_attr("path"): "/"})
                break

    ET.indent(tree, space="    ")
    tree.write(manifest_path, encoding="utf-8", xml_declaration=True)
    print(f"[configure_android] Updated {manifest_path.relative_to(APP_DIR)}")
