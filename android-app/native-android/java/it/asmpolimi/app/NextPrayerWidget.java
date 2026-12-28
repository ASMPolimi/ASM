package it.asmpolimi.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;

/**
 * Compact 2x2 Next Prayer Focus Widget displaying the upcoming Milan prayer,
 * large tabular time, warm-gold countdown pill, and Hijri date.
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
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_next_prayer);

        views.setTextViewText(R.id.np_prayer_name, snap.nextName);
        views.setTextViewText(R.id.np_prayer_time, snap.nextTime);
        views.setTextViewText(R.id.np_countdown_pill, snap.countdownShort);
        views.setTextViewText(R.id.np_hijri_date, snap.hijriDate);

        PendingIntent openPending = PrayerTimesStore.createOpenAppIntent(context, widgetId + 2000, "/");
        views.setOnClickPendingIntent(R.id.np_widget_root, openPending);

        PendingIntent refreshPending = PrayerTimesStore.createRefreshIntent(context, widgetId + 2500, NextPrayerWidget.class);
        views.setOnClickPendingIntent(R.id.np_countdown_pill, refreshPending);

        manager.updateAppWidget(widgetId, views);
    }
}
