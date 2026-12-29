package it.asmpolimi.app;

import it.asmpolimi.app.data.PrayerTimesStore;
import it.asmpolimi.app.data.WidgetStyleStore;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.util.TypedValue;
import android.widget.RemoteViews;

/**
 * Translucent 4x1 Glass Minimal Prayer Bar Widget with customizable background,
 * opacity, corners, text color, accent, text size, and free resizing.
 */
public class MinimalPrayerWidget extends AppWidgetProvider {
    private static final int[] CELL_VIEW_IDS = {
            R.id.min_fajr_cell,
            R.id.min_dhuhr_cell,
            R.id.min_asr_cell,
            R.id.min_maghrib_cell,
            R.id.min_isha_cell
    };
    private static final int[] LABEL_VIEW_IDS = {
            R.id.min_fajr_label,
            R.id.min_dhuhr_label,
            R.id.min_asr_label,
            R.id.min_maghrib_label,
            R.id.min_isha_label
    };
    private static final int[] TIME_VIEW_IDS = {
            R.id.min_fajr_time,
            R.id.min_dhuhr_time,
            R.id.min_asr_time,
            R.id.min_maghrib_time,
            R.id.min_isha_time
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
        ComponentName component = new ComponentName(context, MinimalPrayerWidget.class);
        int[] ids = manager.getAppWidgetIds(component);
        for (int id : ids) {
            renderWidget(context, manager, id);
        }
    }

    private static void renderWidget(Context context, AppWidgetManager manager, int widgetId) {
        PrayerTimesStore.Snapshot snap = PrayerTimesStore.readSnapshot(context);
        WidgetStyleStore.Style style = WidgetStyleStore.load(context, widgetId, WidgetStyleStore.BG_GLASS_DARK, 74);
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_minimal_prayer);

        WidgetStyleStore.applyBackground(context, manager, widgetId, views, style, 320, 72);

        float scale = style.textScaleFactor();
        int primary = style.primaryTextColor();
        int secondary = style.secondaryTextColor();
        int accent = style.accentColor();

        for (int i = 0; i < PrayerTimesStore.PRAYER_KEYS.length; i++) {
            boolean isNext = snap.hasTimes && (i == snap.nextIndex);
            views.setTextViewText(TIME_VIEW_IDS[i], snap.times[i]);
            views.setInt(
                    CELL_VIEW_IDS[i],
                    "setBackgroundResource",
                    (isNext && !style.cleanMode) ? R.drawable.widget_active_cell_bg : 0
            );
            views.setTextColor(LABEL_VIEW_IDS[i], isNext ? accent : secondary);
            views.setTextColor(TIME_VIEW_IDS[i], isNext ? accent : primary);
            views.setTextViewTextSize(LABEL_VIEW_IDS[i], TypedValue.COMPLEX_UNIT_SP, 9.5f * scale);
            views.setTextViewTextSize(TIME_VIEW_IDS[i], TypedValue.COMPLEX_UNIT_SP, 13f * scale);
        }

        PendingIntent openPending = PrayerTimesStore.createOpenAppIntent(context, widgetId + 3000, "/");
        views.setOnClickPendingIntent(R.id.min_widget_root, openPending);

        manager.updateAppWidget(widgetId, views);
    }
}
