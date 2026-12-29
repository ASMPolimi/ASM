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
 * Compact 2x2 Next Prayer Focus Widget with full visual customization & free resizing.
 */
public class NextPrayerWidget extends AppWidgetProvider {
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
        ComponentName component = new ComponentName(context, NextPrayerWidget.class);
        int[] ids = manager.getAppWidgetIds(component);
        for (int id : ids) {
            renderWidget(context, manager, id);
        }
    }

    private static void renderWidget(Context context, AppWidgetManager manager, int widgetId) {
        PrayerTimesStore.Snapshot snap = PrayerTimesStore.readSnapshot(context);
        WidgetStyleStore.Style style = WidgetStyleStore.load(context, widgetId, WidgetStyleStore.BG_OCEAN, 96);
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_next_prayer);

        WidgetStyleStore.applyBackground(context, manager, widgetId, views, style, 170, 170);

        float scale = style.textScaleFactor();
        int primary = style.primaryTextColor();
        int secondary = style.secondaryTextColor();
        int accent = style.accentColor();

        views.setViewVisibility(R.id.np_header_row, style.cleanMode ? View.GONE : View.VISIBLE);
        views.setViewVisibility(R.id.np_hijri_date, style.cleanMode ? View.GONE : View.VISIBLE);
        views.setTextViewText(R.id.np_eyebrow, style.customTitle.isEmpty() ? "NEXT PRAYER" : style.customTitle);
        views.setTextColor(R.id.np_eyebrow, secondary);
        views.setTextColor(R.id.np_city_label, secondary);

        views.setTextViewText(R.id.np_prayer_name, snap.nextName);
        views.setTextColor(R.id.np_prayer_name, primary);
        views.setTextViewTextSize(R.id.np_prayer_name, TypedValue.COMPLEX_UNIT_SP, 18f * scale);

        views.setTextViewText(R.id.np_prayer_time, snap.nextTime);
        views.setTextColor(R.id.np_prayer_time, accent);
        views.setTextViewTextSize(R.id.np_prayer_time, TypedValue.COMPLEX_UNIT_SP, 35f * scale);

        views.setTextViewText(R.id.np_countdown_pill, snap.countdownShort);
        views.setTextColor(R.id.np_countdown_pill, accent);
        views.setTextViewTextSize(R.id.np_countdown_pill, TypedValue.COMPLEX_UNIT_SP, 11.5f * scale);
        views.setInt(R.id.np_countdown_pill, "setBackgroundResource", style.cleanMode ? 0 : R.drawable.widget_pill_bg);

        views.setTextViewText(R.id.np_hijri_date, snap.hijriDate);
        views.setTextColor(R.id.np_hijri_date, secondary);
        views.setTextViewTextSize(R.id.np_hijri_date, TypedValue.COMPLEX_UNIT_SP, 9.5f * scale);

        PendingIntent openPending = PrayerTimesStore.createOpenAppIntent(context, widgetId + 2000, "/");
        views.setOnClickPendingIntent(R.id.np_widget_root, openPending);

        PendingIntent refreshPending = PrayerTimesStore.createRefreshIntent(context, widgetId + 2500, NextPrayerWidget.class);
        views.setOnClickPendingIntent(R.id.np_countdown_pill, refreshPending);

        manager.updateAppWidget(widgetId, views);
    }
}
