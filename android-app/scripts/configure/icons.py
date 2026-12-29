"""Launcher icon, adaptive foreground, notification silhouette, and splash generator."""

from __future__ import annotations

from . import ASSETS_DIR, RES_DIR


def generate_icons_and_splash() -> None:
    try:
        from PIL import Image, ImageDraw, ImageFilter, ImageOps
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
        round_icon = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        mask = Image.new("L", (size, size), 0)
        ImageDraw.Draw(mask).ellipse((0, 0, size - 1, size - 1), fill=255)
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

    # Small monochrome notification icon silhouette
    notif_source = Image.open(logo_src if logo_src.exists() else icon_src).convert("RGBA")
    src_w, src_h = notif_source.size
    bg_r, bg_g, bg_b = notif_source.getpixel((max(1, int(src_w * 0.18)), src_h // 2))[:3]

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

    for folder, size in {
        "drawable-mdpi": 24,
        "drawable-hdpi": 36,
        "drawable-xhdpi": 48,
        "drawable-xxhdpi": 72,
        "drawable-xxxhdpi": 96,
    }.items():
        out_dir = RES_DIR / folder
        out_dir.mkdir(parents=True, exist_ok=True)
        resized = ImageOps.contain(silhouette_full, (size, size), Image.Resampling.LANCZOS)
        mono = Image.new("RGBA", (size, size), (255, 255, 255, 0))
        mono.paste(resized, ((size - resized.width) // 2, (size - resized.height) // 2), resized)
        mono.save(out_dir / "ic_stat_asm.png")

    # Branded Material 3 gradient splash screens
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

    top_rgb, mid_rgb, bot_rgb = (22, 90, 117), (18, 74, 97), (9, 40, 54)
    for folder, (w, h) in splash_specs.items():
        out_dir = RES_DIR / folder
        out_dir.mkdir(parents=True, exist_ok=True)

        grad_strip = Image.new("RGBA", (1, h))
        grad_pixels = grad_strip.load()
        for y in range(h):
            t = y / max(1, h - 1)
            a_rgb, b_rgb, k = (top_rgb, mid_rgb, t * 2.0) if t < 0.5 else (mid_rgb, bot_rgb, (t - 0.5) * 2.0)
            grad_pixels[0, y] = (
                int(a_rgb[0] + (b_rgb[0] - a_rgb[0]) * k),
                int(a_rgb[1] + (b_rgb[1] - a_rgb[1]) * k),
                int(a_rgb[2] + (b_rgb[2] - a_rgb[2]) * k),
                255,
            )
        canvas = grad_strip.resize((w, h), Image.Resampling.BILINEAR)

        glow_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        glow_r = int(min(w, h) * 0.28)
        cx, cy = w // 2, int(h * 0.48)
        ImageDraw.Draw(glow_layer).ellipse((cx - glow_r, cy - glow_r, cx + glow_r, cy + glow_r), fill=(56, 189, 248, 42))
        glow_layer = glow_layer.filter(ImageFilter.GaussianBlur(radius=max(12, glow_r // 2)))
        canvas = Image.alpha_composite(canvas, glow_layer)

        logo_box = int(min(w, h) * 0.34)
        logo_resized = ImageOps.contain(splash_source, (logo_box, logo_box), Image.Resampling.LANCZOS)
        ox = (w - logo_resized.width) // 2
        oy = cy - (logo_resized.height // 2)
        canvas.paste(logo_resized, (ox, oy), logo_resized)

        bar_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        bar_w = max(36, int(min(w, h) * 0.14))
        bar_h = max(3, int(min(w, h) * 0.008))
        bar_x0 = (w - bar_w) // 2
        bar_y0 = oy + logo_resized.height + max(14, int(min(w, h) * 0.045))
        ImageDraw.Draw(bar_layer).rounded_rectangle(
            (bar_x0, bar_y0, bar_x0 + bar_w, bar_y0 + bar_h),
            radius=bar_h // 2,
            fill=(245, 158, 11, 225),
        )
        canvas = Image.alpha_composite(canvas, bar_layer)
        canvas.convert("RGB").save(out_dir / "splash.png", format="PNG")

    print("[configure_android] Generated launcher icons, notification icon, and splash screens")
