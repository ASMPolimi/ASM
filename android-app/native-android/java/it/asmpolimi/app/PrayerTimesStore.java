package it.asmpolimi.app;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;

import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Shared offline-first Milan prayer times & Hijri date store used by all
 * ASM Polimi prayer home screen widgets.
 */
public final class PrayerTimesStore {
    public static final String PREFS_NAME = "asm_prayer_widget_prefs";
    public static final String ACTION_REFRESH_ALL = "it.asmpolimi.app.ACTION_REFRESH_PRAYER_WIDGET";
    public static final String[] PRAYER_KEYS = {"Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"};

    private static final String ALADHAN_URL =
            "https://api.aladhan.com/v1/timingsByCity?city=Milan&country=Italy&method=2";

    private static final ExecutorService EXECUTOR = Executors.newSingleThreadExecutor();
    private static final Handler MAIN_HANDLER = new Handler(Looper.getMainLooper());

    private PrayerTimesStore() {
    }

    public static final class Snapshot {
        public final String[] times;
        public final String hijriDate;
        public final int nextIndex;
        public final String nextName;
        public final String nextTime;
        public final String countdownPill;
        public final String countdownShort;
        public final boolean hasTimes;

        public Snapshot(
                String[] times,
                String hijriDate,
                int nextIndex,
                String nextName,
                String nextTime,
                String countdownPill,
                String countdownShort,
                boolean hasTimes
        ) {
            this.times = times;
            this.hijriDate = hijriDate;
            this.nextIndex = nextIndex;
            this.nextName = nextName;
            this.nextTime = nextTime;
            this.countdownPill = countdownPill;
            this.countdownShort = countdownShort;
            this.hasTimes = hasTimes;
        }
    }

    public static Snapshot readSnapshot(Context context) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        Calendar now = Calendar.getInstance(TimeZone.getTimeZone("Europe/Rome"));
        int nowMinutes = now.get(Calendar.HOUR_OF_DAY) * 60 + now.get(Calendar.MINUTE);

        String[] times = new String[PRAYER_KEYS.length];
        int nextIndex = 0;
        int nextMinutes = -1;
        String nextName = "Fajr";
        String nextTime = prefs.getString("Fajr", "--:--");

        for (int i = 0; i < PRAYER_KEYS.length; i++) {
            String key = PRAYER_KEYS[i];
            String timeStr = prefs.getString(key, "--:--");
            times[i] = timeStr;
            int parsed = parseMinutes(timeStr);
            if (parsed >= 0 && parsed > nowMinutes && nextMinutes < 0) {
                nextMinutes = parsed;
                nextIndex = i;
                nextName = key;
                nextTime = timeStr;
            }
        }

        boolean hasTimes = !"--:--".equals(nextTime);
        String countdownPill;
        String countdownShort;
        if (nextMinutes >= 0) {
            int diff = nextMinutes - nowMinutes;
            String remStr = formatRemaining(diff);
            countdownPill = nextName + " in " + remStr;
            countdownShort = "in " + remStr;
        } else if (hasTimes) {
            int fajrMin = parseMinutes(nextTime);
            if (fajrMin >= 0) {
                int diff = (24 * 60 - nowMinutes) + fajrMin;
                String remStr = formatRemaining(diff);
                countdownPill = "Fajr in " + remStr;
                countdownShort = "in " + remStr;
            } else {
                countdownPill = "Fajr " + nextTime;
                countdownShort = "at " + nextTime;
            }
        } else {
            countdownPill = "Tap to sync";
            countdownShort = "Tap to sync";
        }

        String hijri = prefs.getString("hijri_date", "Milan, Italy");
        if (hijri == null || hijri.trim().isEmpty()) {
            hijri = "Milan, Italy";
        }

        return new Snapshot(times, hijri, nextIndex, nextName, nextTime, countdownPill, countdownShort, hasTimes);
    }

    public static void fetchAndRefreshAll(Context context, boolean force) {
        final Context appContext = context.getApplicationContext();
        final SharedPreferences prefs = appContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        final SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
        sdf.setTimeZone(TimeZone.getTimeZone("Europe/Rome"));
        final String todayKey = sdf.format(new Date());
        final String cachedDate = prefs.getString("date", "");
        final long lastFetch = prefs.getLong("last_fetch_ms", 0L);

        if (!force && todayKey.equals(cachedDate) && (System.currentTimeMillis() - lastFetch) < 30L * 60L * 1000L) {
            updateAllPrayerWidgets(appContext);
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

                        // Parse Hijri date (e.g. "18 Rajab 1448")
                        JSONObject dateObj = data.optJSONObject("date");
                        JSONObject hijriObj = dateObj != null ? dateObj.optJSONObject("hijri") : null;
                        if (hijriObj != null) {
                            String hDay = hijriObj.optString("day", "").trim();
                            JSONObject hMonthObj = hijriObj.optJSONObject("month");
                            String hMonth = hMonthObj != null ? hMonthObj.optString("en", "").trim() : "";
                            String hYear = hijriObj.optString("year", "").trim();
                            if (!hDay.isEmpty() && !hMonth.isEmpty()) {
                                String formatted = hDay + " " + hMonth + (hYear.isEmpty() ? "" : (" " + hYear));
                                ed.putString("hijri_date", formatted);
                            }
                        }
                        ed.apply();
                    }
                }
            } catch (Exception ignored) {
                // Keep cached prayer times offline
            } finally {
                if (conn != null) {
                    conn.disconnect();
                }
            }
            MAIN_HANDLER.post(() -> updateAllPrayerWidgets(appContext));
        });
    }

    public static void updateAllPrayerWidgets(Context context) {
        PrayerTimesWidget.updateAllWidgets(context);
        NextPrayerWidget.updateAllWidgets(context);
        MinimalPrayerWidget.updateAllWidgets(context);
        PrayerRingWidget.updateAllWidgets(context);
    }

    public static PendingIntent createOpenAppIntent(Context context, int requestCode, String path) {
        Intent intent;
        if (path != null && !path.isEmpty() && !"/".equals(path)) {
            intent = new Intent(Intent.ACTION_VIEW, Uri.parse("https://asmpolimi.it" + path));
            intent.setClass(context, MainActivity.class);
        } else {
            intent = new Intent(context, MainActivity.class);
        }
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        return PendingIntent.getActivity(
                context,
                requestCode,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
    }

    public static PendingIntent createRefreshIntent(Context context, int requestCode, Class<?> receiverClass) {
        Intent refreshIntent = new Intent(context, receiverClass);
        refreshIntent.setAction(ACTION_REFRESH_ALL);
        return PendingIntent.getBroadcast(
                context,
                requestCode,
                refreshIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
    }

    private static String formatRemaining(int totalMinutes) {
        if (totalMinutes <= 0) return "now";
        int h = totalMinutes / 60;
        int m = totalMinutes % 60;
        if (h > 0 && m > 0) return h + "h " + m + "m";
        if (h > 0) return h + "h";
        return m + "m";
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
