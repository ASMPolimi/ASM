package it.asmpolimi.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.Shader;
import android.view.View;
import android.widget.RemoteViews;

/**
 * Per-widget and global style customization store for all ASM Polimi
 * Android home screen widgets (background theme, opacity, corners, text color,
 * accent color, text scale, clean/minimal mode, and custom header title).
 */
public final class WidgetStyleStore {
    private static final String PREFS_NAME = "asm_widget_styles_v1";

    public static final String BG_OCEAN = "ocean";
    public static final String BG_MIDNIGHT = "midnight";
    public static final String BG_EMERALD = "emerald";
    public static final String BG_GLASS_DARK = "glass_dark";
    public static final String BG_GLASS_LIGHT = "glass_light";
    public static final String BG_WHITE = "white";
    public static final String BG_TRANSPARENT = "transparent";

    public static final String TEXT_AUTO = "auto";
    public static final String TEXT_WHITE = "white";
    public static final String TEXT_DARK = "dark";
    public static final String TEXT_GOLD = "gold";
    public static final String TEXT_TEAL = "teal";

    public static final String ACCENT_GOLD = "gold";
    public static final String ACCENT_SKY = "sky";
    public static final String ACCENT_EMERALD = "emerald";
    public static final String ACCENT_TEAL = "teal";
    public static final String ACCENT_WHITE = "white";

    private WidgetStyleStore() {
    }

    public static final class Style {
        public String bgTheme;
        public int bgOpacity; // 0..100
        public int cornerRadiusDp; // 0, 14, 24
        public String textTheme;
        public String accentTheme;
        public int textScaleIndex; // 0=small, 1=normal, 2=large
        public boolean cleanMode;
        public String customTitle;

        public Style(
                String bgTheme,
                int bgOpacity,
                int cornerRadiusDp,
                String textTheme,
                String accentTheme,
                int textScaleIndex,
                boolean cleanMode,
                String customTitle
        ) {
            this.bgTheme = bgTheme;
            this.bgOpacity = Math.max(0, Math.min(100, bgOpacity));
            this.cornerRadiusDp = Math.max(0, Math.min(32, cornerRadiusDp));
            this.textTheme = textTheme;
            this.accentTheme = accentTheme;
            this.textScaleIndex = Math.max(0, Math.min(2, textScaleIndex));
            this.cleanMode = cleanMode;
            this.customTitle = customTitle != null ? customTitle.trim() : "";
        }

        public float textScaleFactor() {
            if (textScaleIndex == 0) return 0.86f;
            if (textScaleIndex == 2) return 1.14f;
            return 1.0f;
        }

        public boolean isLightSurface() {
            return (BG_WHITE.equals(bgTheme) || BG_GLASS_LIGHT.equals(bgTheme)) && bgOpacity >= 35;
        }

        public int primaryTextColor() {
            if (TEXT_WHITE.equals(textTheme)) return 0xFFFFFFFF;
            if (TEXT_DARK.equals(textTheme)) return 0xFF0F172A;
            if (TEXT_GOLD.equals(textTheme)) return 0xFFFDE68A;
            if (TEXT_TEAL.equals(textTheme)) return 0xFF124A61;
            return isLightSurface() ? 0xFF0F172A : 0xFFFFFFFF;
        }

        public int secondaryTextColor() {
            int p = primaryTextColor();
            return (p & 0x00FFFFFF) | 0xB8000000;
        }

        public int accentColor() {
            if (ACCENT_SKY.equals(accentTheme)) return 0xFF38BDF8;
            if (ACCENT_EMERALD.equals(accentTheme)) return 0xFF34D399;
            if (ACCENT_TEAL.equals(accentTheme)) return 0xFF124A61;
            if (ACCENT_WHITE.equals(accentTheme)) return 0xFFFFFFFF;
            return isLightSurface() ? 0xFFD97706 : 0xFFFBBF24;
        }

        public int[] gradientColors() {
            if (BG_MIDNIGHT.equals(bgTheme)) return new int[]{0xFF0F172A, 0xFF020617};
            if (BG_EMERALD.equals(bgTheme)) return new int[]{0xFF065F46, 0xFF022C22};
            if (BG_GLASS_DARK.equals(bgTheme)) return new int[]{0xFF0F172A, 0xFF1E293B};
            if (BG_GLASS_LIGHT.equals(bgTheme)) return new int[]{0xFFFFFFFF, 0xFFF1F5F9};
            if (BG_WHITE.equals(bgTheme)) return new int[]{0xFFFFFFFF, 0xFFF8FAFC};
            if (BG_TRANSPARENT.equals(bgTheme)) return new int[]{0x00000000, 0x00000000};
            return new int[]{0xFF124A61, 0xFF0B2F3F}; // ocean default
        }
    }

    public static Style defaultForWidget(String defaultBg, int defaultOpacity) {
        return new Style(defaultBg, defaultOpacity, 22, TEXT_AUTO, ACCENT_GOLD, 1, false, "");
    }

    public static Style load(Context context, int widgetId, String defaultBg, int defaultOpacity) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        String prefix = "w_" + widgetId + "_";
        if (!prefs.contains(prefix + "bg")) {
            // Fall back to global customized default (id 0) if the user customized via Widget Studio
            prefix = "w_0_";
            if (!prefs.contains(prefix + "bg")) {
                return defaultForWidget(defaultBg, defaultOpacity);
            }
        }
        return new Style(
                prefs.getString(prefix + "bg", defaultBg),
                prefs.getInt(prefix + "opacity", defaultOpacity),
                prefs.getInt(prefix + "radius", 22),
                prefs.getString(prefix + "text", TEXT_AUTO),
                prefs.getString(prefix + "accent", ACCENT_GOLD),
                prefs.getInt(prefix + "scale", 1),
                prefs.getBoolean(prefix + "clean", false),
                prefs.getString(prefix + "title", "")
        );
    }

    public static void save(Context context, int widgetId, Style style) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        String prefix = "w_" + widgetId + "_";
        prefs.edit()
                .putString(prefix + "bg", style.bgTheme)
                .putInt(prefix + "opacity", style.bgOpacity)
                .putInt(prefix + "radius", style.cornerRadiusDp)
                .putString(prefix + "text", style.textTheme)
                .putString(prefix + "accent", style.accentTheme)
                .putInt(prefix + "scale", style.textScaleIndex)
                .putBoolean(prefix + "clean", style.cleanMode)
                .putString(prefix + "title", style.customTitle)
                .apply();
    }

    public static void reset(Context context, int widgetId) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        String prefix = "w_" + widgetId + "_";
        prefs.edit()
                .remove(prefix + "bg")
                .remove(prefix + "opacity")
                .remove(prefix + "radius")
                .remove(prefix + "text")
                .remove(prefix + "accent")
                .remove(prefix + "scale")
                .remove(prefix + "clean")
                .remove(prefix + "title")
                .apply();
    }

    /**
     * Render a crisp rounded-rect gradient background bitmap respecting theme,
     * opacity (0..100%), and corner radius, and apply it to R.id.widget_bg_image.
     */
    public static void applyBackground(Context context, RemoteViews views, Style style) {
        if (BG_TRANSPARENT.equals(style.bgTheme) || style.bgOpacity <= 0) {
            views.setViewVisibility(R.id.widget_bg_image, View.GONE);
            return;
        }
        views.setViewVisibility(R.id.widget_bg_image, View.VISIBLE);
        Bitmap bmp = buildBackgroundBitmap(style);
        views.setImageViewBitmap(R.id.widget_bg_image, bmp);
    }

    public static Bitmap buildBackgroundBitmap(Style style) {
        final int w = 360;
        final int h = 180;
        Bitmap bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bmp);

        int alpha = Math.round((style.bgOpacity / 100f) * 255f);
        if (alpha <= 0) return bmp;

        int[] base = style.gradientColors();
        int cStart = Color.argb(alpha, Color.red(base[0]), Color.green(base[0]), Color.blue(base[0]));
        int cEnd = Color.argb(alpha, Color.red(base[1]), Color.green(base[1]), Color.blue(base[1]));

        float radius = style.cornerRadiusDp * 1.4f;
        RectF rect = new RectF(1f, 1f, w - 1f, h - 1f);

        Paint fill = new Paint(Paint.ANTI_ALIAS_FLAG);
        fill.setShader(new LinearGradient(0f, 0f, w, h, cStart, cEnd, Shader.TileMode.CLAMP));
        canvas.drawRoundRect(rect, radius, radius, fill);

        // Subtle glass border
        Paint stroke = new Paint(Paint.ANTI_ALIAS_FLAG);
        stroke.setStyle(Paint.Style.STROKE);
        stroke.setStrokeWidth(2f);
        int borderAlpha = Math.min(alpha, style.isLightSurface() ? 45 : 55);
        stroke.setColor(style.isLightSurface()
                ? Color.argb(borderAlpha, 15, 23, 42)
                : Color.argb(borderAlpha, 255, 255, 255));
        canvas.drawRoundRect(rect, radius, radius, stroke);

        return bmp;
    }

    public static void refreshAllWidgets(Context context) {
        PrayerTimesWidget.updateAllWidgets(context);
        NextPrayerWidget.updateAllWidgets(context);
        DailyAyahWidget.updateAllWidgets(context);
        QuickActionsWidget.updateAllWidgets(context);
        MinimalPrayerWidget.updateAllWidgets(context);
        PrayerRingWidget.updateAllWidgets(context);
        CalligraphyDayWidget.updateAllWidgets(context);
        CalligraphyMonthWidget.updateAllWidgets(context);
    }
}
