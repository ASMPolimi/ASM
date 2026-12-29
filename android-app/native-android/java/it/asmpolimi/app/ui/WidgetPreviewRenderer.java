package it.asmpolimi.app.ui;

import android.content.Context;
import android.util.TypedValue;
import android.view.View;
import android.widget.RemoteViews;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Locale;
import java.util.TimeZone;

import it.asmpolimi.app.R;
import it.asmpolimi.app.data.PrayerTimesStore;
import it.asmpolimi.app.data.WidgetStyleStore;
import it.asmpolimi.app.util.PrayerTimeMath;

/**
 * Inflates the actual RemoteViews layout for any ASM Polimi widget so the
 * Widget Style Editor preview matches the Home Screen pixel-for-pixel.
 */
public final class WidgetPreviewRenderer {
    private WidgetPreviewRenderer() {
    }

    public static RemoteViews build(Context context, String type, WidgetStyleStore.Style style) {
        PrayerTimesStore.Snapshot snap = PrayerTimesStore.readSnapshot(context);
        float scale = style.textScaleFactor();
        int primary = style.primaryTextColor();
        int secondary = style.secondaryTextColor();
        int accent = style.accentColor();

        if ("DailyAyahWidget".equals(type)) {
            RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.widget_daily_ayah);
            WidgetStyleStore.applyBackground(context, null, -1, v, style, 310, 148);
            v.setViewVisibility(R.id.ayah_header_row, style.cleanMode ? View.GONE : View.VISIBLE);
            v.setTextViewText(R.id.ayah_header_title, style.customTitle.isEmpty() ? "DAILY AYAH · ASM POLIMI" : style.customTitle);
            v.setTextColor(R.id.ayah_header_title, accent);
            v.setImageViewBitmap(
                    R.id.ayah_arabic_image,
                    WidgetStyleStore.renderCalligraphyBitmap(
                            context, R.font.amiri_quran, "\uFD3E وَاصْبِرُوا إِنَّ اللَّهَ مَعَ الصَّابِرِينَ \uFD3F",
                            20f * scale, primary, 290, 2, true)
            );
            v.setTextViewText(R.id.ayah_translation, "And be patient. Indeed, Allah is with the patient.");
            v.setTextColor(R.id.ayah_translation, secondary);
            v.setTextViewTextSize(R.id.ayah_translation, TypedValue.COMPLEX_UNIT_SP, 12.5f * scale);
            v.setViewVisibility(R.id.ayah_reference, style.cleanMode ? View.GONE : View.VISIBLE);
            v.setTextViewText(R.id.ayah_reference, "Surah Al-Anfal · 8:46");
            v.setTextColor(R.id.ayah_reference, accent);
            return v;
        }

        if ("CalligraphyDayWidget".equals(type)) {
            RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.widget_calligraphy_day);
            WidgetStyleStore.applyBackground(context, null, -1, v, style, 170, 170);
            String[] days = {"", "الأَحَدُ", "الإِثْنَيْنُ", "الثُّلَاثَاءُ", "الأَرْبِعَاءُ", "الخَمِيسُ", "الجُمُعَةُ", "السَّبْتُ"};
            Calendar now = Calendar.getInstance(TimeZone.getTimeZone("Europe/Rome"));
            String dayAr = days[now.get(Calendar.DAY_OF_WEEK)];
            SimpleDateFormat fmt = new SimpleDateFormat("MMM d", Locale.ENGLISH);
            fmt.setTimeZone(TimeZone.getTimeZone("Europe/Rome"));
            v.setImageViewBitmap(R.id.cday_arabic_image,
                    WidgetStyleStore.renderCalligraphyBitmap(context, R.font.aref_ruqaa, dayAr, 34f * scale, primary, 155, 1, true));
            v.setViewVisibility(R.id.cday_date_sub, style.cleanMode ? View.GONE : View.VISIBLE);
            v.setTextViewText(R.id.cday_date_sub, style.customTitle.isEmpty() ? fmt.format(now.getTime()).toUpperCase(Locale.ENGLISH) : style.customTitle);
            v.setTextColor(R.id.cday_date_sub, secondary);
            return v;
        }

        if ("CalligraphyMonthWidget".equals(type)) {
            RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.widget_calligraphy_month);
            WidgetStyleStore.applyBackground(context, null, -1, v, style, 170, 170);
            String[] months = {"يَنَايِر", "فِبْرَايِر", "مَارِس", "أَبْرِيل", "مَايُو", "يُونْيُو", "يُولْيُو", "أَغُسْطُس", "سِبْتَمْبِر", "أُكْتُوبَر", "نُوفَمْبِر", "دِيسَمْبِر"};
            Calendar now = Calendar.getInstance(TimeZone.getTimeZone("Europe/Rome"));
            v.setTextViewText(R.id.cmonth_bg_day, String.valueOf(now.get(Calendar.DAY_OF_MONTH)));
            v.setTextColor(R.id.cmonth_bg_day, (primary & 0x00FFFFFF) | 0x22000000);
            v.setImageViewBitmap(R.id.cmonth_arabic_image,
                    WidgetStyleStore.renderCalligraphyBitmap(context, R.font.aref_ruqaa, months[now.get(Calendar.MONTH)], 32f * scale, primary, 155, 1, true));
            return v;
        }

        if ("PrayerRingWidget".equals(type)) {
            RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.widget_prayer_ring);
            WidgetStyleStore.applyBackground(context, null, -1, v, style, 170, 170);
            int ringColor = WidgetStyleStore.ACCENT_GOLD.equals(style.accentTheme) ? primary : accent;
            v.setImageViewBitmap(R.id.ring_progress_image, PrayerTimeMath.buildRingBitmap(240, 13f, 18f, 0.68f, ringColor, secondary));
            v.setTextViewText(R.id.ring_countdown, snap.hasTimes ? snap.countdownShort.replace("in ", "") : "1:42");
            v.setTextColor(R.id.ring_countdown, primary);
            String[] arNames = {"الفَجْر", "الظُّهْر", "العَصْر", "المَغْرِب", "العِشَاء"};
            v.setImageViewBitmap(R.id.ring_prayer_arabic_image,
                    WidgetStyleStore.renderCalligraphyBitmap(context, R.font.aref_ruqaa, arNames[snap.nextIndex], 24f * scale, primary, 125, 1, false));
            v.setTextViewText(R.id.ring_prayer_time, snap.hasTimes ? snap.nextTime : "16:48");
            v.setTextColor(R.id.ring_prayer_time, secondary);
            return v;
        }

        if ("NextPrayerWidget".equals(type)) {
            RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.widget_next_prayer);
            WidgetStyleStore.applyBackground(context, null, -1, v, style, 170, 170);
            v.setViewVisibility(R.id.np_header_row, style.cleanMode ? View.GONE : View.VISIBLE);
            v.setViewVisibility(R.id.np_hijri_date, style.cleanMode ? View.GONE : View.VISIBLE);
            v.setTextViewText(R.id.np_eyebrow, style.customTitle.isEmpty() ? "NEXT PRAYER" : style.customTitle);
            v.setTextColor(R.id.np_eyebrow, secondary);
            v.setTextViewText(R.id.np_prayer_name, snap.nextName);
            v.setTextColor(R.id.np_prayer_name, primary);
            v.setTextViewText(R.id.np_prayer_time, snap.hasTimes ? snap.nextTime : "16:48");
            v.setTextColor(R.id.np_prayer_time, accent);
            v.setTextViewText(R.id.np_countdown_pill, snap.hasTimes ? snap.countdownShort : "in 1h 20m");
            v.setTextColor(R.id.np_countdown_pill, accent);
            v.setTextViewText(R.id.np_hijri_date, snap.hijriDate);
            v.setTextColor(R.id.np_hijri_date, secondary);
            return v;
        }

        if ("MinimalPrayerWidget".equals(type)) {
            RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.widget_minimal_prayer);
            WidgetStyleStore.applyBackground(context, null, -1, v, style, 310, 78);
            int[] labels = {R.id.min_fajr_label, R.id.min_dhuhr_label, R.id.min_asr_label, R.id.min_maghrib_label, R.id.min_isha_label};
            int[] times = {R.id.min_fajr_time, R.id.min_dhuhr_time, R.id.min_asr_time, R.id.min_maghrib_time, R.id.min_isha_time};
            int[] cells = {R.id.min_fajr_cell, R.id.min_dhuhr_cell, R.id.min_asr_cell, R.id.min_maghrib_cell, R.id.min_isha_cell};
            String[] sample = {"06:12", "12:24", "14:32", "16:48", "18:24"};
            for (int i = 0; i < 5; i++) {
                boolean isNext = i == snap.nextIndex;
                v.setTextViewText(times[i], snap.hasTimes ? snap.times[i] : sample[i]);
                v.setInt(cells[i], "setBackgroundResource", (isNext && !style.cleanMode) ? R.drawable.widget_active_cell_bg : 0);
                v.setTextColor(labels[i], isNext ? accent : secondary);
                v.setTextColor(times[i], isNext ? accent : primary);
            }
            return v;
        }

        if ("QuickActionsWidget".equals(type)) {
            RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.widget_quick_actions);
            WidgetStyleStore.applyBackground(context, null, -1, v, style, 310, 78);
            int bgA = style.cleanMode ? 0 : R.drawable.widget_action_tile_accent_bg;
            int bgB = style.cleanMode ? 0 : R.drawable.widget_action_tile_bg;
            v.setInt(R.id.qa_btn_halal, "setBackgroundResource", bgA);
            v.setInt(R.id.qa_btn_jumuah, "setBackgroundResource", bgB);
            v.setInt(R.id.qa_btn_adhkar, "setBackgroundResource", bgB);
            v.setInt(R.id.qa_btn_events, "setBackgroundResource", bgB);
            return v;
        }

        // Default: PrayerTimesWidget
        RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.widget_prayer_times);
        WidgetStyleStore.applyBackground(context, null, -1, v, style, 310, 148);
        v.setViewVisibility(R.id.widget_header_row, style.cleanMode ? View.GONE : View.VISIBLE);
        v.setViewVisibility(R.id.widget_divider, style.cleanMode ? View.GONE : View.VISIBLE);
        v.setTextViewText(R.id.widget_title, style.customTitle.isEmpty() ? "ASM Polimi · Milan" : style.customTitle);
        v.setTextColor(R.id.widget_title, primary);
        v.setTextViewText(R.id.widget_hijri_date, snap.hijriDate);
        v.setTextColor(R.id.widget_hijri_date, secondary);
        v.setTextViewText(R.id.widget_next_pill, snap.hasTimes ? snap.countdownPill : "Asr in 1h 20m");
        v.setTextColor(R.id.widget_next_pill, accent);
        int[] labels = {R.id.widget_fajr_label, R.id.widget_dhuhr_label, R.id.widget_asr_label, R.id.widget_maghrib_label, R.id.widget_isha_label};
        int[] times = {R.id.widget_fajr_time, R.id.widget_dhuhr_time, R.id.widget_asr_time, R.id.widget_maghrib_time, R.id.widget_isha_time};
        int[] cells = {R.id.widget_fajr_cell, R.id.widget_dhuhr_cell, R.id.widget_asr_cell, R.id.widget_maghrib_cell, R.id.widget_isha_cell};
        int[] dots = {R.id.widget_fajr_dot, R.id.widget_dhuhr_dot, R.id.widget_asr_dot, R.id.widget_maghrib_dot, R.id.widget_isha_dot};
        String[] sample = {"06:12", "12:24", "14:32", "16:48", "18:24"};
        boolean useCellBg = !style.cleanMode && !WidgetStyleStore.BG_TRANSPARENT.equals(style.bgTheme) && style.bgOpacity >= 25;
        for (int i = 0; i < 5; i++) {
            boolean isNext = i == snap.nextIndex;
            v.setTextViewText(times[i], snap.hasTimes ? snap.times[i] : sample[i]);
            v.setInt(cells[i], "setBackgroundResource", useCellBg ? (isNext ? R.drawable.widget_active_cell_bg : R.drawable.widget_cell_bg) : 0);
            v.setTextColor(labels[i], isNext ? accent : secondary);
            v.setTextColor(times[i], isNext ? accent : primary);
            v.setViewVisibility(dots[i], isNext ? View.VISIBLE : View.INVISIBLE);
        }
        return v;
    }
}
