package it.asmpolimi.app;

import it.asmpolimi.app.data.PrayerTimesStore;
import it.asmpolimi.app.data.WidgetStyleStore;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.os.Bundle;
import android.widget.RemoteViews;

/**
 * 4x1 Quick Actions Campus Hub Widget offering 1-tap deep links directly into
 * Halal Scanner, Jumu'ah Prayers, Daily Adhkar, and Community Events, with
 * customizable background, opacity, corners, clean mode, and free resizing.
 */
public class QuickActionsWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] appWidgetIds) {
        for (int widgetId : appWidgetIds) {
            renderWidget(context, manager, widgetId);
        }
    }

    @Override
    public void onAppWidgetOptionsChanged(Context context, AppWidgetManager manager, int appWidgetId, Bundle newOptions) {
        renderWidget(context, manager, appWidgetId);
    }

    public static void updateAllWidgets(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        ComponentName component = new ComponentName(context, QuickActionsWidget.class);
        int[] ids = manager.getAppWidgetIds(component);
        for (int id : ids) {
            renderWidget(context, manager, id);
        }
    }

    private static void renderWidget(Context context, AppWidgetManager manager, int widgetId) {
        WidgetStyleStore.Style style = WidgetStyleStore.load(context, widgetId, WidgetStyleStore.BG_OCEAN, 96);
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_quick_actions);
        WidgetStyleStore.applyBackground(context, manager, widgetId, views, style, 320, 76);

        if (style.cleanMode) {
            views.setInt(R.id.qa_btn_halal, "setBackgroundResource", 0);
            views.setInt(R.id.qa_btn_jumuah, "setBackgroundResource", 0);
            views.setInt(R.id.qa_btn_adhkar, "setBackgroundResource", 0);
            views.setInt(R.id.qa_btn_events, "setBackgroundResource", 0);
        } else {
            views.setInt(R.id.qa_btn_halal, "setBackgroundResource", R.drawable.widget_action_tile_accent_bg);
            views.setInt(R.id.qa_btn_jumuah, "setBackgroundResource", R.drawable.widget_action_tile_bg);
            views.setInt(R.id.qa_btn_adhkar, "setBackgroundResource", R.drawable.widget_action_tile_bg);
            views.setInt(R.id.qa_btn_events, "setBackgroundResource", R.drawable.widget_action_tile_bg);
        }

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
