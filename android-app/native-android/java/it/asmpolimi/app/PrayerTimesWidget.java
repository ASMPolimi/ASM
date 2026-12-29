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
import android.view.View;
import android.widget.RemoteViews;

/**
 * Full 4x2 Milan Prayer Times Home Screen Widget with customizable background,
 * opacity, corners, text color, accent, text size, clean/minimal mode, and free resizing.
 */
public class PrayerTimesWidget extends AppWidgetProvider {
    private static final int[] CELL_VIEW_IDS = {
            R.id.widget_fajr_cell,
            R.id.widget_dhuhr_cell,
            R.id.widget_asr_cell,
            R.id.widget_maghrib_cell,
            R.id.widget_isha_cell
    };
    private static final int[] LABEL_VIEW_IDS = {
            R.id.widget_fajr_label,
            R.id.widget_dhuhr_label,
            R.id.widget_asr_label,
            R.id.widget_maghrib_label,
            R.id.widget_isha_label
    };
    private static final int[] TIME_VIEW_IDS = {
            R.id.widget_fajr_time,
            R.id.widget_dhuhr_time,
            R.id.widget_asr_time,
            R.id.widget_maghrib_time,
            R.id.widget_isha_time
    };
    private static final int[] DOT_VIEW_IDS = {
            R.id.widget_fajr_dot,
            R.id.widget_dhuhr_dot,
            R.id.widget_asr_dot,
            R.id.widget_maghrib_dot,
            R.id.widget_isha_dot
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
        ComponentName component = new ComponentName(context, PrayerTimesWidget.class);
        int[] ids = manager.getAppWidgetIds(component);
        for (int id : ids) {
            renderWidget(context, manager, id);
        }
    }

    private static void renderWidget(Context context, AppWidgetManager manager, int widgetId) {
        PrayerTimesStore.Snapshot snap = PrayerTimesStore.readSnapshot(context);
        WidgetStyleStore.Style style = WidgetStyleStore.load(context, widgetId, WidgetStyleStore.BG_OCEAN, 96);
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_prayer_times);

        WidgetStyleStore.applyBackground(context, manager, widgetId, views, style, 320, 140);

        float scale = style.textScaleFactor();
        int primary = style.primaryTextColor();
        int secondary = style.secondaryTextColor();
        int accent = style.accentColor();

        views.setViewVisibility(R.id.widget_header_row, style.cleanMode ? View.GONE : View.VISIBLE);
        views.setViewVisibility(R.id.widget_divider, style.cleanMode ? View.GONE : View.VISIBLE);
        views.setTextViewText(R.id.widget_title, style.customTitle.isEmpty() ? "ASM Polimi · Milan" : style.customTitle);
        views.setTextColor(R.id.widget_title, primary);
        views.setTextViewTextSize(R.id.widget_title, TypedValue.COMPLEX_UNIT_SP, 13f * scale);

        views.setTextViewText(R.id.widget_hijri_date, snap.hijriDate);
        views.setTextColor(R.id.widget_hijri_date, secondary);
        views.setTextViewTextSize(R.id.widget_hijri_date, TypedValue.COMPLEX_UNIT_SP, 10f * scale);

        views.setTextViewText(R.id.widget_next_pill, snap.countdownPill);
        views.setTextColor(R.id.widget_next_pill, accent);
        views.setTextViewTextSize(R.id.widget_next_pill, TypedValue.COMPLEX_UNIT_SP, 11f * scale);

        boolean useCellBg = !style.cleanMode && !WidgetStyleStore.BG_TRANSPARENT.equals(style.bgTheme) && style.bgOpacity >= 25;

        for (int i = 0; i < PrayerTimesStore.PRAYER_KEYS.length; i++) {
            boolean isNext = snap.hasTimes && (i == snap.nextIndex);
            views.setTextViewText(TIME_VIEW_IDS[i], snap.times[i]);
            int bgRes = useCellBg ? (isNext ? R.drawable.widget_active_cell_bg : R.drawable.widget_cell_bg) : 0;
            views.setInt(CELL_VIEW_IDS[i], "setBackgroundResource", bgRes);
            views.setTextColor(LABEL_VIEW_IDS[i], isNext ? accent : secondary);
            views.setTextColor(TIME_VIEW_IDS[i], isNext ? accent : primary);
            views.setTextViewTextSize(LABEL_VIEW_IDS[i], TypedValue.COMPLEX_UNIT_SP, 10.5f * scale);
            views.setTextViewTextSize(TIME_VIEW_IDS[i], TypedValue.COMPLEX_UNIT_SP, 14f * scale);
            views.setViewVisibility(DOT_VIEW_IDS[i], isNext ? View.VISIBLE : View.INVISIBLE);
        }

        PendingIntent openPending = PrayerTimesStore.createOpenAppIntent(context, widgetId, "/");
        views.setOnClickPendingIntent(R.id.widget_root, openPending);

        PendingIntent refreshPending = PrayerTimesStore.createRefreshIntent(context, widgetId + 1000, PrayerTimesWidget.class);
        views.setOnClickPendingIntent(R.id.widget_next_pill, refreshPending);

        manager.updateAppWidget(widgetId, views);
    }
}
