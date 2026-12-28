package it.asmpolimi.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.view.View;
import android.widget.RemoteViews;

/**
 * Full 4x2 Milan Prayer Times Home Screen Widget with Hijri date,
 * upcoming prayer countdown, tonal prayer cards, and active gold indicator.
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

    private static final int COLOR_LABEL_DEFAULT = 0xFFA7CBD9;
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
        ComponentName component = new ComponentName(context, PrayerTimesWidget.class);
        int[] ids = manager.getAppWidgetIds(component);
        for (int id : ids) {
            renderWidget(context, manager, id);
        }
    }

    private static void renderWidget(Context context, AppWidgetManager manager, int widgetId) {
        PrayerTimesStore.Snapshot snap = PrayerTimesStore.readSnapshot(context);
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_prayer_times);

        views.setTextViewText(R.id.widget_hijri_date, snap.hijriDate);
        views.setTextViewText(R.id.widget_next_pill, snap.countdownPill);

        for (int i = 0; i < PrayerTimesStore.PRAYER_KEYS.length; i++) {
            boolean isNext = snap.hasTimes && (i == snap.nextIndex);
            views.setTextViewText(TIME_VIEW_IDS[i], snap.times[i]);
            views.setInt(
                    CELL_VIEW_IDS[i],
                    "setBackgroundResource",
                    isNext ? R.drawable.widget_active_cell_bg : R.drawable.widget_cell_bg
            );
            views.setTextColor(LABEL_VIEW_IDS[i], isNext ? COLOR_LABEL_ACTIVE : COLOR_LABEL_DEFAULT);
            views.setTextColor(TIME_VIEW_IDS[i], isNext ? COLOR_TIME_ACTIVE : COLOR_TIME_DEFAULT);
            views.setViewVisibility(DOT_VIEW_IDS[i], isNext ? View.VISIBLE : View.INVISIBLE);
        }

        PendingIntent openPending = PrayerTimesStore.createOpenAppIntent(context, widgetId, "/");
        views.setOnClickPendingIntent(R.id.widget_root, openPending);

        PendingIntent refreshPending = PrayerTimesStore.createRefreshIntent(context, widgetId + 1000, PrayerTimesWidget.class);
        views.setOnClickPendingIntent(R.id.widget_next_pill, refreshPending);
        views.setOnClickPendingIntent(R.id.widget_refresh_btn, refreshPending);

        manager.updateAppWidget(widgetId, views);
    }
}
