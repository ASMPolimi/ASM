package it.asmpolimi.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;

/**
 * Translucent 4x1 Glass Minimal Prayer Bar Widget designed to blend cleanly
 * over any home screen wallpaper while highlighting the upcoming prayer.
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

    private static final int COLOR_LABEL_DEFAULT = 0xCCCAE4EF;
    private static final int COLOR_LABEL_ACTIVE = 0xFFFDE68A;
    private static final int COLOR_TIME_DEFAULT = 0xFFFFFFFF;
    private static final int COLOR_TIME_ACTIVE = 0xFFFBBF24;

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
        ComponentName component = new ComponentName(context, MinimalPrayerWidget.class);
        int[] ids = manager.getAppWidgetIds(component);
        for (int id : ids) {
            renderWidget(context, manager, id);
        }
    }

    private static void renderWidget(Context context, AppWidgetManager manager, int widgetId) {
        PrayerTimesStore.Snapshot snap = PrayerTimesStore.readSnapshot(context);
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_minimal_prayer);

        for (int i = 0; i < PrayerTimesStore.PRAYER_KEYS.length; i++) {
            boolean isNext = snap.hasTimes && (i == snap.nextIndex);
            views.setTextViewText(TIME_VIEW_IDS[i], snap.times[i]);
            views.setInt(
                    CELL_VIEW_IDS[i],
                    "setBackgroundResource",
                    isNext ? R.drawable.widget_active_cell_bg : 0
            );
            views.setTextColor(LABEL_VIEW_IDS[i], isNext ? COLOR_LABEL_ACTIVE : COLOR_LABEL_DEFAULT);
            views.setTextColor(TIME_VIEW_IDS[i], isNext ? COLOR_TIME_ACTIVE : COLOR_TIME_DEFAULT);
        }

        PendingIntent openPending = PrayerTimesStore.createOpenAppIntent(context, widgetId + 3000, "/");
        views.setOnClickPendingIntent(R.id.min_widget_root, openPending);

        manager.updateAppWidget(widgetId, views);
    }
}
