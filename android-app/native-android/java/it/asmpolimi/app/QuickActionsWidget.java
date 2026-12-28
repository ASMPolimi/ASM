package it.asmpolimi.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.widget.RemoteViews;

/**
 * 4x1 Quick Actions Campus Hub Widget offering 1-tap deep links directly into
 * Halal Scanner, Jumu'ah Prayers, Daily Adhkar, and Community Events.
 */
public class QuickActionsWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] appWidgetIds) {
        for (int widgetId : appWidgetIds) {
            renderWidget(context, manager, widgetId);
        }
    }

    private static void renderWidget(Context context, AppWidgetManager manager, int widgetId) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_quick_actions);

        views.setOnClickPendingIntent(
                R.id.qa_btn_halal,
                PrayerTimesStore.createOpenAppIntent(context, widgetId + 5100, "/halal")
        );
        views.setOnClickPendingIntent(
                R.id.qa_btn_jumuah,
                PrayerTimesStore.createOpenAppIntent(context, widgetId + 5200, "/jumuah")
        );
        views.setOnClickPendingIntent(
                R.id.qa_btn_adhkar,
                PrayerTimesStore.createOpenAppIntent(context, widgetId + 5300, "/adhkar")
        );
        views.setOnClickPendingIntent(
                R.id.qa_btn_events,
                PrayerTimesStore.createOpenAppIntent(context, widgetId + 5400, "/events")
        );

        manager.updateAppWidget(widgetId, views);
    }
}
