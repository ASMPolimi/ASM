package it.asmpolimi.app.data;

import it.asmpolimi.app.CalligraphyDayWidget;
import it.asmpolimi.app.CalligraphyMonthWidget;
import it.asmpolimi.app.DailyAyahWidget;
import it.asmpolimi.app.MinimalPrayerWidget;
import it.asmpolimi.app.NextPrayerWidget;
import it.asmpolimi.app.PrayerRingWidget;
import it.asmpolimi.app.PrayerTimesWidget;
import it.asmpolimi.app.QuickActionsWidget;
import it.asmpolimi.app.R;

import android.appwidget.AppWidgetManager;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.Typeface;
import android.os.Bundle;
import android.text.Layout;
import android.text.StaticLayout;
import android.text.TextDirectionHeuristics;
import android.text.TextPaint;
import android.util.TypedValue;
import android.view.View;
import android.widget.RemoteViews;

import androidx.core.content.res.ResourcesCompat;

/**
 * Per-widget and global style customization store for all ASM Polimi
 * Android home screen widgets, plus aspect-matched rounded background rendering
 * and true custom-TTF Arabic calligraphy Bitmap rendering for RemoteViews.
 */
public final class WidgetStyleStore {
    private static final String PREFS_NAME = "asm_widget_styles_v1";

    public static final String BG_OCEAN = "ocean";
    public static final String BG_MIDNIGHT = "midnight";
    public static final String BG_EMERALD = "emerald";
    public static final String BG_FROSTED = "frosted";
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
        public int bgOpacity;
        public int cornerRadiusDp;
        public String textTheme;
        public String accentTheme;
        public int textScaleIndex;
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
            if (BG_MIDNIGHT.equals(bgTheme)) return new int[]{0xFF181B22, 0xFF111318};
            if (BG_EMERALD.equals(bgTheme)) return new int[]{0xFF065F46, 0xFF022C22};
            if (BG_FROSTED.equals(bgTheme)) return new int[]{0xFFCBD5E1, 0xFF334155};
            if (BG_GLASS_DARK.equals(bgTheme)) return new int[]{0xFF151922, 0xFF1E2430};
            if (BG_GLASS_LIGHT.equals(bgTheme)) return new int[]{0xFFFFFFFF, 0xFFF1F5F9};
            if (BG_WHITE.equals(bgTheme)) return new int[]{0xFFFFFFFF, 0xFFF8FAFC};
            if (BG_TRANSPARENT.equals(bgTheme)) return new int[]{0x00000000, 0x00000000};
            return new int[]{0xFF124A61, 0xFF0B2F3F};
        }

        public boolean isGlassStyle() {
            return BG_FROSTED.equals(bgTheme) || BG_GLASS_DARK.equals(bgTheme) || BG_GLASS_LIGHT.equals(bgTheme);
        }
    }

    public static Style defaultForWidget(String defaultBg, int defaultOpacity) {
        return new Style(defaultBg, defaultOpacity, 22, TEXT_AUTO, ACCENT_GOLD, 1, false, "");
    }

    public static Style load(Context context, int widgetId, String defaultBg, int defaultOpacity) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        String prefix = "w_" + widgetId + "_";
        if (!prefs.contains(prefix + "bg")) {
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

    public static void applyBackground(Context context, RemoteViews views, Style style) {
        applyBackground(context, null, AppWidgetManager.INVALID_APPWIDGET_ID, views, style, 300, 150);
    }

    /**
     * Render an aspect-ratio-matched rounded-rect gradient background bitmap using
     * the widget's real launcher dimensions so corners are always perfectly circular.
     */
    public static void applyBackground(
            Context context,
            AppWidgetManager manager,
            int widgetId,
            RemoteViews views,
            Style style,
            int fallbackWidthDp,
            int fallbackHeightDp
    ) {
        if (BG_TRANSPARENT.equals(style.bgTheme) || style.bgOpacity <= 0) {
            views.setViewVisibility(R.id.widget_bg_image, View.GONE);
            return;
        }
        int wDp = fallbackWidthDp;
        int hDp = fallbackHeightDp;
        if (manager != null && widgetId != AppWidgetManager.INVALID_APPWIDGET_ID) {
            try {
                Bundle opts = manager.getAppWidgetOptions(widgetId);
                if (opts != null) {
                    int mw = opts.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0);
                    int mh = opts.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0);
                    if (mw >= 60) wDp = mw;
                    if (mh >= 40) hDp = mh;
                }
            } catch (Exception ignored) {
            }
        }
        views.setViewVisibility(R.id.widget_bg_image, View.VISIBLE);
        views.setImageViewBitmap(R.id.widget_bg_image, buildBackgroundBitmap(style, wDp, hDp));
    }

    public static Bitmap buildBackgroundBitmap(Style style) {
        return buildBackgroundBitmap(style, 300, 150);
    }

    public static Bitmap buildBackgroundBitmap(Style style, int widthDp, int heightDp) {
        final float scale = 1.6f;
        final int w = Math.max(120, Math.min(640, Math.round(widthDp * scale)));
        final int h = Math.max(80, Math.min(640, Math.round(heightDp * scale)));
        Bitmap bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bmp);

        int alpha = Math.round((style.bgOpacity / 100f) * 255f);
        if (alpha <= 0) return bmp;

        int[] base = style.gradientColors();
        int cStart = Color.argb(alpha, Color.red(base[0]), Color.green(base[0]), Color.blue(base[0]));
        int cEnd = Color.argb(alpha, Color.red(base[1]), Color.green(base[1]), Color.blue(base[1]));

        float radius = style.cornerRadiusDp * scale;
        RectF rect = new RectF(1.5f, 1.5f, w - 1.5f, h - 1.5f);

        Paint fill = new Paint(Paint.ANTI_ALIAS_FLAG);
        fill.setShader(new LinearGradient(0f, 0f, w, h, cStart, cEnd, Shader.TileMode.CLAMP));
        canvas.drawRoundRect(rect, radius, radius, fill);

        // Realistic frosted glass top-left specular sheen & bright rim highlight
        if (style.isGlassStyle()) {
            Paint sheen = new Paint(Paint.ANTI_ALIAS_FLAG);
            int sheenTop = style.isLightSurface() ? Color.argb(Math.min(alpha, 90), 255, 255, 255)
                    : Color.argb(Math.min(alpha, 64), 255, 255, 255);
            int sheenMid = Color.argb(0, 255, 255, 255);
            sheen.setShader(new LinearGradient(0f, 0f, w * 0.55f, h * 0.65f, sheenTop, sheenMid, Shader.TileMode.CLAMP));
            canvas.drawRoundRect(rect, radius, radius, sheen);
        }

        Paint stroke = new Paint(Paint.ANTI_ALIAS_FLAG);
        stroke.setStyle(Paint.Style.STROKE);
        stroke.setStrokeWidth(style.isGlassStyle() ? 2.6f : 2f);
        if (style.isGlassStyle()) {
            int rimTop = style.isLightSurface()
                    ? Color.argb(Math.min(alpha + 40, 140), 255, 255, 255)
                    : Color.argb(Math.min(alpha + 55, 130), 255, 255, 255);
            int rimBottom = style.isLightSurface()
                    ? Color.argb(Math.min(alpha, 45), 15, 23, 42)
                    : Color.argb(Math.min(alpha, 34), 255, 255, 255);
            stroke.setShader(new LinearGradient(0f, 0f, w, h, rimTop, rimBottom, Shader.TileMode.CLAMP));
        } else {
            int borderAlpha = Math.min(alpha, style.isLightSurface() ? 45 : 42);
            stroke.setColor(style.isLightSurface()
                    ? Color.argb(borderAlpha, 15, 23, 42)
                    : Color.argb(borderAlpha, 255, 255, 255));
        }
        canvas.drawRoundRect(rect, radius, radius, stroke);

        return bmp;
    }

    /**
     * Render Arabic calligraphy using a bundled TTF font (Amiri Quran / Aref Ruqaa)
     * onto a crisp high-DPI transparent Bitmap so RemoteViews displays the true font
     * on every Android launcher.
     */
    public static Bitmap renderCalligraphyBitmap(
            Context context,
            int fontResId,
            String text,
            float textSizeSp,
            int textColor,
            int maxWidthDp,
            int maxLines,
            boolean addShadow
    ) {
        Typeface tf = null;
        try {
            tf = ResourcesCompat.getFont(context, fontResId);
        } catch (Exception ignored) {
        }
        float density = context.getResources().getDisplayMetrics().density;
        if (density <= 0f) density = 2f;
        // Cap render scale so bitmaps stay crisp and well within RemoteViews memory limits
        float renderScale = Math.min(density, 2.75f);

        TextPaint paint = new TextPaint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        paint.setColor(textColor);
        paint.setTextSize(TypedValue.applyDimension(
                TypedValue.COMPLEX_UNIT_SP, textSizeSp, context.getResources().getDisplayMetrics()
        ) * (renderScale / density));
        if (tf != null) {
            paint.setTypeface(tf);
        }
        if (addShadow) {
            paint.setShadowLayer(4f, 0f, 2f, 0x66000000);
        }

        int widthPx = Math.max(120, Math.round(maxWidthDp * renderScale));
        StaticLayout layout = StaticLayout.Builder
                .obtain(text, 0, text.length(), paint, widthPx)
                .setAlignment(Layout.Alignment.ALIGN_CENTER)
                .setTextDirection(TextDirectionHeuristics.RTL)
                .setLineSpacing(0f, 1.15f)
                .setIncludePad(true)
                .setMaxLines(Math.max(1, maxLines))
                .build();

        int padV = Math.round(2 * renderScale);
        int bmpW = Math.max(1, layout.getWidth());
        int bmpH = Math.max(1, layout.getHeight() + padV * 2);
        Bitmap bmp = Bitmap.createBitmap(bmpW, bmpH, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bmp);
        canvas.save();
        canvas.translate(0f, padV);
        layout.draw(canvas);
        canvas.restore();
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
