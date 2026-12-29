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

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Locale;
import java.util.TimeZone;

/**
 * 2x2 Minimalist Arabic Calligraphy Day Widget ("Date Days") displaying
 * the Arabic weekday in flowing Aref Ruqaa calligraphy with tracked date below.
 */
public class CalligraphyDayWidget extends AppWidgetProvider {
    // Indexed by Calendar.DAY_OF_WEEK (1=Sunday .. 7=Saturday)
    private static final String[] ARABIC_DAYS = {
            "",
            "الأَحَدُ",
            "الإِثْنَيْنُ",
            "الثُّلَاثَاءُ",
            "الأَرْبِعَاءُ",
            "الخَمِيسُ",
            "الجُمُعَةُ",
            "السَّبْتُ"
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
        ComponentName component = new ComponentName(context, CalligraphyDayWidget.class);
        int[] ids = manager.getAppWidgetIds(component);
        for (int id : ids) {
            renderWidget(context, manager, id);
        }
    }

    private static void renderWidget(Context context, AppWidgetManager manager, int widgetId) {
        WidgetStyleStore.Style style = WidgetStyleStore.load(context, widgetId, WidgetStyleStore.BG_MIDNIGHT, 92);
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_calligraphy_day);
        WidgetStyleStore.applyBackground(context, manager, widgetId, views, style, 170, 170);

        Calendar now = Calendar.getInstance(TimeZone.getTimeZone("Europe/Rome"));
        int dow = now.get(Calendar.DAY_OF_WEEK);
        String dayArabic = (dow >= 1 && dow <= 7) ? ARABIC_DAYS[dow] : ARABIC_DAYS[1];

        SimpleDateFormat fmt = new SimpleDateFormat("MMM d", Locale.ENGLISH);
        fmt.setTimeZone(TimeZone.getTimeZone("Europe/Rome"));
        String shortDate = fmt.format(now.getTime()).toUpperCase(Locale.ENGLISH);

        float scale = style.textScaleFactor();
        int primary = style.primaryTextColor();
        int secondary = style.secondaryTextColor();

        views.setImageViewBitmap(
                R.id.cday_arabic_image,
                WidgetStyleStore.renderCalligraphyBitmap(
                        context, R.font.aref_ruqaa, dayArabic, 46f * scale, primary, 175, 1, true
                )
        );

        views.setViewVisibility(R.id.cday_date_sub, style.cleanMode ? View.GONE : View.VISIBLE);
        views.setTextViewText(R.id.cday_date_sub, style.customTitle.isEmpty() ? shortDate : style.customTitle);
        views.setTextColor(R.id.cday_date_sub, secondary);
        views.setTextViewTextSize(R.id.cday_date_sub, TypedValue.COMPLEX_UNIT_SP, 13f * scale);

        PendingIntent openPending = PrayerTimesStore.createOpenAppIntent(context, widgetId + 6200, "/");
        views.setOnClickPendingIntent(R.id.cday_widget_root, openPending);

        manager.updateAppWidget(widgetId, views);
    }
}
