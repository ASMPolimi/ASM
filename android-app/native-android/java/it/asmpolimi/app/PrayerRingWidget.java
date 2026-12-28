package it.asmpolimi.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.RectF;
import android.os.Bundle;
import android.util.TypedValue;
import android.widget.RemoteViews;

import java.util.Calendar;
import java.util.TimeZone;

/**
 * 2x2 Circular Progress Prayer Widget ("Prayer Simple") featuring a crisp
 * circular progress ring, countdown, Aref Ruqaa Arabic calligraphy prayer name,
 * and Milan prayer time.
 */
public class PrayerRingWidget extends AppWidgetProvider {
    private static final String[] ARABIC_PRAYER_NAMES = {
            "الفَجْر",
            "الظُّهْر",
            "العَصْر",
            "المَغْرِب",
            "العِشَاء"
    };

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] appWidgetIds) {
        for (int widgetId : appWidgetIds) {
            renderWidget(context, manager, widgetId);
        }
        PrayerTimesStore.fetchAndRefreshAll(context, false);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context context, AppWidgetManager manager, int appWidgetId, Bundle newOptions) {
        renderWidget(context, manager, appWidgetId);
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (intent != null && PrayerTimesStore.ACTION_REFRESH_ALL.equals(intent.getAction())) {
            PrayerTimesStore.fetchAndRefreshAll(context, true);
        }
    }

    public static void updateAllWidgets(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        ComponentName component = new ComponentName(context, PrayerRingWidget.class);
        int[] ids = manager.getAppWidgetIds(component);
        for (int id : ids) {
            renderWidget(context, manager, id);
        }
    }

    private static void renderWidget(Context context, AppWidgetManager manager, int widgetId) {
        PrayerTimesStore.Snapshot snap = PrayerTimesStore.readSnapshot(context);
        WidgetStyleStore.Style style = WidgetStyleStore.load(context, widgetId, WidgetStyleStore.BG_MIDNIGHT, 92);
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_prayer_ring);

        WidgetStyleStore.applyBackground(context, manager, widgetId, views, style, 170, 170);

        float scale = style.textScaleFactor();
        int primary = style.primaryTextColor();
        int secondary = style.secondaryTextColor();
        int ringColor = WidgetStyleStore.ACCENT_GOLD.equals(style.accentTheme)
                ? primary
                : style.accentColor();

        int idx = Math.max(0, Math.min(ARABIC_PRAYER_NAMES.length - 1, snap.nextIndex));
        String arabicName = ARABIC_PRAYER_NAMES[idx];

        // Compute countdown & progress fraction between previous and next prayer
        Calendar now = Calendar.getInstance(TimeZone.getTimeZone("Europe/Rome"));
        int nowMin = now.get(Calendar.HOUR_OF_DAY) * 60 + now.get(Calendar.MINUTE);
        int nextMin = parseMinutes(snap.nextTime);
        int prevIdx = (idx - 1 + PrayerTimesStore.PRAYER_KEYS.length) % PrayerTimesStore.PRAYER_KEYS.length;
        int prevMin = parseMinutes(snap.times[prevIdx]);

        float progress = 0.65f;
        String countdownStr = snap.hasTimes ? snap.nextName : "Sync";

        if (nextMin >= 0) {
            int rem = nextMin - nowMin;
            if (rem < 0) rem += 24 * 60;
            int h = rem / 60;
            int m = rem % 60;
            countdownStr = h > 0
                    ? String.format("%d:%02d", h, m)
                    : String.format("0:%02d", m);

            if (prevMin >= 0) {
                int span = nextMin - prevMin;
                if (span <= 0) span += 24 * 60;
                int elapsed = span - rem;
                if (span > 0) {
                    progress = Math.max(0.06f, Math.min(0.98f, (float) elapsed / (float) span));
                }
            }
        }

        views.setImageViewBitmap(R.id.ring_progress_image, buildRingBitmap(progress, ringColor, secondary));
        views.setTextViewText(R.id.ring_countdown, countdownStr);
        views.setTextColor(R.id.ring_countdown, primary);
        views.setTextViewTextSize(R.id.ring_countdown, TypedValue.COMPLEX_UNIT_SP, 13f * scale);

        views.setImageViewBitmap(
                R.id.ring_prayer_arabic_image,
                WidgetStyleStore.renderCalligraphyBitmap(
                        context, R.font.aref_ruqaa, arabicName, 29f * scale, primary, 145, 1, false
                )
        );

        views.setTextViewText(R.id.ring_prayer_time, snap.nextTime);
        views.setTextColor(R.id.ring_prayer_time, secondary);
        views.setTextViewTextSize(R.id.ring_prayer_time, TypedValue.COMPLEX_UNIT_SP, 13f * scale);

        PendingIntent openPending = PrayerTimesStore.createOpenAppIntent(context, widgetId + 6100, "/");
        views.setOnClickPendingIntent(R.id.ring_widget_root, openPending);

        manager.updateAppWidget(widgetId, views);
    }

    private static Bitmap buildRingBitmap(float progress, int activeColor, int trackBaseColor) {
        final int size = 260;
        final float strokeWidth = 14f;
        Bitmap bmp = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bmp);

        float pad = strokeWidth + 6f;
        RectF oval = new RectF(pad, pad, size - pad, size - pad);

        Paint track = new Paint(Paint.ANTI_ALIAS_FLAG);
        track.setStyle(Paint.Style.STROKE);
        track.setStrokeWidth(strokeWidth);
        track.setColor((trackBaseColor & 0x00FFFFFF) | 0x33000000);
        canvas.drawOval(oval, track);

        Paint arc = new Paint(Paint.ANTI_ALIAS_FLAG);
        arc.setStyle(Paint.Style.STROKE);
        arc.setStrokeWidth(strokeWidth);
        arc.setStrokeCap(Paint.Cap.ROUND);
        arc.setColor(activeColor);
        canvas.drawArc(oval, -90f, 360f * progress, false, arc);

        return bmp;
    }

    private static int parseMinutes(String hhmm) {
        if (hhmm == null || !hhmm.contains(":")) return -1;
        try {
            String[] parts = hhmm.trim().split(":");
            int h = Integer.parseInt(parts[0]);
            int m = Integer.parseInt(parts[1].substring(0, 2));
            return h * 60 + m;
        } catch (Exception e) {
            return -1;
        }
    }
}
