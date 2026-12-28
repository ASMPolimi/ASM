package it.asmpolimi.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Handler;
import android.os.Looper;
import android.widget.RemoteViews;

import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Native Android Home Screen Widget displaying today's Milan prayer times
 * and the upcoming prayer countdown from Aladhan API (method=2), cached
 * locally in SharedPreferences so it works reliably offline.
 */
public class PrayerTimesWidget extends AppWidgetProvider {
    private static final String PREFS_NAME = "asm_prayer_widget_prefs";
    private static final String ACTION_REFRESH = "it.asmpolimi.app.ACTION_REFRESH_PRAYER_WIDGET";
    private static final String ALADHAN_URL =
            "https://api.aladhan.com/v1/timingsByCity?city=Milan&country=Italy&method=2";

    private static final String[] PRAYER_KEYS = {"Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"};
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
    private static final int COLOR_LABEL_DEFAULT = 0xFFA7CBD9;
    private static final int COLOR_LABEL_ACTIVE = 0xFFFDE68A;
    private static final int COLOR_TIME_DEFAULT = 0xFFFFFFFF;
    private static final int COLOR_TIME_ACTIVE = 0xFFFBBF24;

    private static final ExecutorService EXECUTOR = Executors.newSingleThreadExecutor();
    private static final Handler MAIN_HANDLER = new Handler(Looper.getMainLooper());

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] appWidgetIds) {
        for (int widgetId : appWidgetIds) {
            renderWidget(context, manager, widgetId);
        }
        fetchAndRefresh(context.getApplicationContext());
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (intent != null && ACTION_REFRESH.equals(intent.getAction())) {
            fetchAndRefresh(context.getApplicationContext());
        }
    }

    private static void fetchAndRefresh(Context appContext) {
        final SharedPreferences prefs = appContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        final String todayKey = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
        final String cachedDate = prefs.getString("date", "");
        final long lastFetch = prefs.getLong("last_fetch_ms", 0L);

        // Skip redundant network call if today's schedule was fetched within the last 30 minutes
        if (todayKey.equals(cachedDate) && (System.currentTimeMillis() - lastFetch) < 30L * 60L * 1000L) {
            updateAllWidgets(appContext);
            return;
        }

        EXECUTOR.execute(() -> {
            HttpURLConnection conn = null;
            try {
                URL url = new URL(ALADHAN_URL);
                conn = (HttpURLConnection) url.openConnection();
                conn.setRequestMethod("GET");
                conn.setConnectTimeout(8000);
                conn.setReadTimeout(8000);

                if (conn.getResponseCode() == HttpURLConnection.HTTP_OK) {
                    BufferedReader reader = new BufferedReader(new InputStreamReader(conn.getInputStream()));
                    StringBuilder sb = new StringBuilder();
                    String line;
                    while ((line = reader.readLine()) != null) {
                        sb.append(line);
                    }
                    reader.close();

                    JSONObject root = new JSONObject(sb.toString());
                    JSONObject data = root.optJSONObject("data");
                    JSONObject timings = data != null ? data.optJSONObject("timings") : null;
                    if (timings != null) {
                        SharedPreferences.Editor ed = prefs.edit();
                        ed.putString("date", todayKey);
                        ed.putLong("last_fetch_ms", System.currentTimeMillis());
                        for (String key : PRAYER_KEYS) {
                            String raw = timings.optString(key, "--:--");
                            ed.putString(key, raw.length() >= 5 ? raw.substring(0, 5) : raw);
                        }
                        ed.apply();
                    }
                }
            } catch (Exception ignored) {
                // Keep showing cached prayer times when offline
            } finally {
                if (conn != null) {
                    conn.disconnect();
                }
            }
            MAIN_HANDLER.post(() -> updateAllWidgets(appContext));
        });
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
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_prayer_times);

        // Compute next prayer & countdown
        Calendar now = Calendar.getInstance();
        int nowMinutes = now.get(Calendar.HOUR_OF_DAY) * 60 + now.get(Calendar.MINUTE);
        String nextLabel = "Fajr";
        int nextIndex = 0;
        int nextMinutes = -1;
        String nextTimeStr = prefs.getString("Fajr", "--:--");

        for (int i = 0; i < PRAYER_KEYS.length; i++) {
            String key = PRAYER_KEYS[i];
            String timeStr = prefs.getString(key, "--:--");
            views.setTextViewText(TIME_VIEW_IDS[i], timeStr);

            int parsed = parseMinutes(timeStr);
            if (parsed >= 0 && parsed > nowMinutes && nextMinutes < 0) {
                nextMinutes = parsed;
                nextIndex = i;
                nextLabel = key;
                nextTimeStr = timeStr;
            }
        }

        // Highlight the upcoming prayer column with Material 3 warm-gold pill
        boolean hasTimes = !"--:--".equals(nextTimeStr);
        for (int i = 0; i < PRAYER_KEYS.length; i++) {
            boolean isNext = hasTimes && (i == nextIndex);
            views.setInt(
                    CELL_VIEW_IDS[i],
                    "setBackgroundResource",
                    isNext ? R.drawable.widget_active_cell_bg : 0
            );
            views.setTextColor(LABEL_VIEW_IDS[i], isNext ? COLOR_LABEL_ACTIVE : COLOR_LABEL_DEFAULT);
            views.setTextColor(TIME_VIEW_IDS[i], isNext ? COLOR_TIME_ACTIVE : COLOR_TIME_DEFAULT);
        }

        String nextBadge;
        if (nextMinutes >= 0) {
            int diff = nextMinutes - nowMinutes;
            int h = diff / 60;
            int m = diff % 60;
            if (h > 0) {
                nextBadge = nextLabel + " in " + h + "h " + m + "m";
            } else {
                nextBadge = nextLabel + " in " + m + "m";
            }
        } else if (!"--:--".equals(nextTimeStr)) {
            nextBadge = "Next: Fajr " + nextTimeStr;
        } else {
            nextBadge = "Tap to load";
        }
        views.setTextViewText(R.id.widget_next_pill, nextBadge);

        // Tap anywhere on card → open ASM Polimi app
        Intent openIntent = new Intent(context, MainActivity.class);
        openIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent openPending = PendingIntent.getActivity(
                context,
                widgetId,
                openIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.widget_root, openPending);

        // Tap refresh badge → refresh prayer times immediately
        Intent refreshIntent = new Intent(context, PrayerTimesWidget.class);
        refreshIntent.setAction(ACTION_REFRESH);
        PendingIntent refreshPending = PendingIntent.getBroadcast(
                context,
                widgetId + 1000,
                refreshIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.widget_next_pill, refreshPending);

        manager.updateAppWidget(widgetId, views);
    }

    private static int parseMinutes(String hhmm) {
        if (hhmm == null || !hhmm.contains(":")) return -1;
        try {
            String[] parts = hhmm.trim().split(":");
            int h = Integer.parseInt(parts[0]);
            int m = Integer.parseInt(parts[1].substring(0, 2));
            return h * 60 + m;
        } catch (Exception e) {
            return -1;
        }
    }
}
