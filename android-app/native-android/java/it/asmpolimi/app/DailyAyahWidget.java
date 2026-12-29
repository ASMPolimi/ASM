package it.asmpolimi.app;

import it.asmpolimi.app.data.PrayerTimesStore;
import it.asmpolimi.app.data.WidgetStyleStore;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.util.TypedValue;
import android.view.View;
import android.widget.RemoteViews;

import java.util.Calendar;
import java.util.TimeZone;

/**
 * Offline-first 4x2 Daily Ayah Home Screen Widget displaying an authentic
 * Quranic verse in Arabic with English translation and Surah reference.
 * Rotates automatically each day; tap shuffle to cycle immediately.
 */
public class DailyAyahWidget extends AppWidgetProvider {
        private static final String PREFS_NAME = "asm_daily_ayah_widget_prefs";
        private static final String KEY_OFFSET = "shuffle_offset";
        private static final String ACTION_SHUFFLE = "it.asmpolimi.app.ACTION_SHUFFLE_DAILY_AYAH";

        private static final String[][] AYAHS = {
                        {
                                        "وَاصْبِرُوا إِنَّ اللَّهَ مَعَ الصَّابِرِينَ",
                                        "And be patient. Indeed, Allah is with the patient.",
                                        "Surah Al-Anfal · 8:46"
                        },
                        {
                                        "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا",
                                        "For indeed, with hardship comes ease.",
                                        "Surah Ash-Sharh · 94:5"
                        },
                        {
                                        "وَقُل رَّبِّ زِدْنِي عِلْمًا",
                                        "And say: My Lord, increase me in knowledge.",
                                        "Surah Taha · 20:114"
                        },
                        {
                                        "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ",
                                        "Verily, in the remembrance of Allah do hearts find rest.",
                                        "Surah Ar-Ra'd · 13:28"
                        },
                        {
                                        "وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ",
                                        "And whoever relies upon Allah — then He is sufficient for him.",
                                        "Surah At-Talaq · 65:3"
                        },
                        {
                                        "لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا",
                                        "Allah does not burden a soul beyond that it can bear.",
                                        "Surah Al-Baqarah · 2:286"
                        },
                        {
                                        "فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي",
                                        "So remember Me; I will remember you. And be grateful to Me.",
                                        "Surah Al-Baqarah · 2:152"
                        },
                        {
                                        "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً",
                                        "Our Lord, give us good in this world and good in the Hereafter.",
                                        "Surah Al-Baqarah · 2:201"
                        },
                        {
                                        "وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ",
                                        "And when My servants ask you concerning Me — indeed I am near.",
                                        "Surah Al-Baqarah · 2:186"
                        },
                        {
                                        "إِنَّ اللَّهَ مَعَ الصَّابِرِينَ",
                                        "Indeed, Allah is with the patient.",
                                        "Surah Al-Baqarah · 2:153"
                        },
                        {
                                        "وَمَا تَوْفِيقِي إِلَّا بِاللَّهِ ۚ عَلَيْهِ تَوَكَّلْتُ",
                                        "My success is only through Allah. Upon Him I have relied.",
                                        "Surah Hud · 11:88"
                        },
                        {
                                        "لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ",
                                        "If you are grateful, I will surely increase you in favor.",
                                        "Surah Ibrahim · 14:7"
                        },
                        {
                                        "رَبِّ اشْرَحْ لِي صَدْرِي ۝ وَيَسِّرْ لِي أَمْرِي",
                                        "My Lord, expand for me my chest and ease for me my task.",
                                        "Surah Taha · 20:25-26"
                        },
                        {
                                        "وَهُوَ مَعَكُمْ أَيْنَ مَا كُنتُمْ",
                                        "And He is with you wherever you are.",
                                        "Surah Al-Hadid · 57:4"
                        },
                        {
                                        "حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ",
                                        "Sufficient for us is Allah, and He is the best Disposer of affairs.",
                                        "Surah Aal-E-Imran · 3:173"
                        },
                        {
                                        "إِنَّ رَحْمَتَ اللَّهِ قَرِيبٌ مِّنَ الْمُحْسِنِينَ",
                                        "Indeed, the mercy of Allah is near to the doers of good.",
                                        "Surah Al-A'raf · 7:56"
                        }
        };

        @Override
        public void onUpdate(Context context, AppWidgetManager manager, int[] appWidgetIds) {
                for (int widgetId : appWidgetIds) {
                        renderWidget(context, manager, widgetId);
                }
        }

        @Override
        public void onAppWidgetOptionsChanged(Context context, AppWidgetManager manager, int appWidgetId,
                        Bundle newOptions) {
                renderWidget(context, manager, appWidgetId);
        }

        @Override
        public void onReceive(Context context, Intent intent) {
                super.onReceive(context, intent);
                if (intent != null && ACTION_SHUFFLE.equals(intent.getAction())) {
                        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
                        int nextOffset = (prefs.getInt(KEY_OFFSET, 0) + 1) % AYAHS.length;
                        prefs.edit().putInt(KEY_OFFSET, nextOffset).apply();
                        updateAllWidgets(context);
                }
        }

        public static void updateAllWidgets(Context context) {
                AppWidgetManager manager = AppWidgetManager.getInstance(context);
                ComponentName component = new ComponentName(context, DailyAyahWidget.class);
                int[] ids = manager.getAppWidgetIds(component);
                for (int id : ids) {
                        renderWidget(context, manager, id);
                }
        }

        private static void renderWidget(Context context, AppWidgetManager manager, int widgetId) {
                SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
                int dayOfYear = Calendar.getInstance(TimeZone.getTimeZone("Europe/Rome")).get(Calendar.DAY_OF_YEAR);
                int offset = prefs.getInt(KEY_OFFSET, 0);
                int index = (dayOfYear + offset) % AYAHS.length;
                String[] ayah = AYAHS[index];

                WidgetStyleStore.Style style = WidgetStyleStore.load(context, widgetId, WidgetStyleStore.BG_OCEAN, 96);
                RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_daily_ayah);
                WidgetStyleStore.applyBackground(context, manager, widgetId, views, style, 320, 140);

                float scale = style.textScaleFactor();
                int primary = style.primaryTextColor();
                int secondary = style.secondaryTextColor();
                int accent = style.accentColor();

                views.setViewVisibility(R.id.ayah_header_row, style.cleanMode ? View.GONE : View.VISIBLE);
                views.setTextViewText(R.id.ayah_header_title,
                                style.customTitle.isEmpty() ? "DAILY AYAH · ASM POLIMI" : style.customTitle);
                views.setTextColor(R.id.ayah_header_title, accent);

                // Render true Amiri Quran Mushaf calligraphy with inward ornate brackets
                // (U+FD3F opening on right, U+FD3E closing on left in RTL; mirrored=0)
                String framedAyah = "\uFD3F " + ayah[0] + " \uFD3E";
                views.setImageViewBitmap(
                                R.id.ayah_arabic_image,
                                WidgetStyleStore.renderCalligraphyBitmap(
                                                context, R.font.amiri_quran, framedAyah, 24f * scale, primary, 320, 2,
                                                true));

                views.setTextViewText(R.id.ayah_translation, ayah[1]);
                views.setTextColor(R.id.ayah_translation, secondary);
                views.setTextViewTextSize(R.id.ayah_translation, TypedValue.COMPLEX_UNIT_SP, 14f * scale);

                views.setViewVisibility(R.id.ayah_reference, style.cleanMode ? View.GONE : View.VISIBLE);
                views.setTextViewText(R.id.ayah_reference, ayah[2]);
                views.setTextColor(R.id.ayah_reference, accent);
                views.setTextViewTextSize(R.id.ayah_reference, TypedValue.COMPLEX_UNIT_SP, 10f * scale);

                PendingIntent openPending = PrayerTimesStore.createOpenAppIntent(context, widgetId + 4000, "/adhkar");
                views.setOnClickPendingIntent(R.id.ayah_widget_root, openPending);

                Intent shuffleIntent = new Intent(context, DailyAyahWidget.class);
                shuffleIntent.setAction(ACTION_SHUFFLE);
                PendingIntent shufflePending = PendingIntent.getBroadcast(
                                context,
                                widgetId + 4500,
                                shuffleIntent,
                                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                views.setOnClickPendingIntent(R.id.ayah_shuffle_btn, shufflePending);

                manager.updateAppWidget(widgetId, views);
        }
}
