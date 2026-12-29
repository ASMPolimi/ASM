package it.asmpolimi.app;

import it.asmpolimi.app.data.PrayerTimesStore;
import it.asmpolimi.app.data.WidgetStyleStore;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.os.Bundle;
import android.util.TypedValue;
import android.widget.RemoteViews;

import java.util.Calendar;
import java.util.TimeZone;

/**
 * 2x2 Minimalist Arabic Calligraphy Month Widget ("Date Months") layering
 * the Arabic month name in Aref Ruqaa calligraphy over a bold subtle day number.
 */
public class CalligraphyMonthWidget extends AppWidgetProvider {
    private static final String[] ARABIC_MONTHS = {
            "يَنَايِر",
            "فِبْرَايِر",
            "مَارِس",
            "أَبْرِيل",
            "مَايُو",
            "يُونْيُو",
            "يُولْيُو",
            "أَغُسْطُس",
            "سِبْتَمْبِر",
            "أُكْتُوبَر",
            "نُوفَمْبِر",
            "دِيسَمْبِر"
    };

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
        ComponentName component = new ComponentName(context, CalligraphyMonthWidget.class);
        int[] ids = manager.getAppWidgetIds(component);
        for (int id : ids) {
            renderWidget(context, manager, id);
        }
    }

    private static void renderWidget(Context context, AppWidgetManager manager, int widgetId) {
        WidgetStyleStore.Style style = WidgetStyleStore.load(context, widgetId, WidgetStyleStore.BG_MIDNIGHT, 92);
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_calligraphy_month);
        WidgetStyleStore.applyBackground(context, manager, widgetId, views, style, 170, 170);

        Calendar now = Calendar.getInstance(TimeZone.getTimeZone("Europe/Rome"));
        int monthIdx = Math.max(0, Math.min(11, now.get(Calendar.MONTH)));
        int dayOfMonth = now.get(Calendar.DAY_OF_MONTH);

        float scale = style.textScaleFactor();
        int primary = style.primaryTextColor();
        int watermarkColor = (primary & 0x00FFFFFF) | 0x22000000;

        views.setTextViewText(R.id.cmonth_bg_day, String.valueOf(dayOfMonth));
        views.setTextColor(R.id.cmonth_bg_day, watermarkColor);

        views.setImageViewBitmap(
                R.id.cmonth_arabic_image,
                WidgetStyleStore.renderCalligraphyBitmap(
                        context, R.font.aref_ruqaa, ARABIC_MONTHS[monthIdx], 42f * scale, primary, 175, 1, true
                )
        );

        PendingIntent openPending = PrayerTimesStore.createOpenAppIntent(context, widgetId + 6300, "/");
        views.setOnClickPendingIntent(R.id.cmonth_widget_root, openPending);

        manager.updateAppWidget(widgetId, views);
    }
}
