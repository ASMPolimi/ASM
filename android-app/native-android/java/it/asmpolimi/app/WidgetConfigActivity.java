package it.asmpolimi.app;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProviderInfo;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.RemoteViews;
import android.widget.ScrollView;
import android.widget.SeekBar;
import android.widget.Switch;
import android.widget.TextView;
import android.widget.Toast;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Locale;
import java.util.TimeZone;

/**
 * Native Android Widget Customizer Activity.
 * Detects the exact widget being edited and renders its ACTUAL RemoteViews
 * layout live as you customize background, opacity, corners, text, accent,
 * text size, clean mode, and custom title.
 */
public class WidgetConfigActivity extends Activity {
    private int appWidgetId = AppWidgetManager.INVALID_APPWIDGET_ID;
    private boolean launchedFromApp = false;
    private String activeWidgetType = "PrayerTimesWidget";
    private WidgetStyleStore.Style draft;

    private FrameLayout previewHost;
    private TextView opacityValueLabel;
    private SeekBar opacityBarRef;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setResult(RESULT_CANCELED);

        Intent intent = getIntent();
        Bundle extras = intent != null ? intent.getExtras() : null;
        if (extras != null) {
            appWidgetId = extras.getInt(
                    AppWidgetManager.EXTRA_APPWIDGET_ID,
                    AppWidgetManager.INVALID_APPWIDGET_ID
            );
            launchedFromApp = extras.getBoolean("from_app", false);
        }

        // Detect the exact widget provider class for this widgetId
        if (appWidgetId != AppWidgetManager.INVALID_APPWIDGET_ID) {
            try {
                AppWidgetProviderInfo info = AppWidgetManager.getInstance(this).getAppWidgetInfo(appWidgetId);
                if (info != null && info.provider != null) {
                    String cls = info.provider.getClassName();
                    int dot = cls.lastIndexOf('.');
                    activeWidgetType = dot >= 0 ? cls.substring(dot + 1) : cls;
                }
            } catch (Exception ignored) {
            }
        }

        int storeId = (appWidgetId == AppWidgetManager.INVALID_APPWIDGET_ID) ? 0 : appWidgetId;
        String defaultBg = isCalligraphyType(activeWidgetType)
                ? WidgetStyleStore.BG_MIDNIGHT
                : ("MinimalPrayerWidget".equals(activeWidgetType) ? WidgetStyleStore.BG_GLASS_DARK : WidgetStyleStore.BG_OCEAN);
        int defaultOpacity = "MinimalPrayerWidget".equals(activeWidgetType) ? 74 : 94;
        draft = WidgetStyleStore.load(this, storeId, defaultBg, defaultOpacity);

        buildUi();
        refreshPreview();
    }

    private boolean isCalligraphyType(String type) {
        return "PrayerRingWidget".equals(type)
                || "CalligraphyDayWidget".equals(type)
                || "CalligraphyMonthWidget".equals(type);
    }

    private String friendlyWidgetName(String type) {
        if ("PrayerRingWidget".equals(type)) return "Prayer Simple";
        if ("CalligraphyDayWidget".equals(type)) return "Date Days";
        if ("CalligraphyMonthWidget".equals(type)) return "Date Months";
        if ("DailyAyahWidget".equals(type)) return "Daily Ayah";
        if ("NextPrayerWidget".equals(type)) return "Next Prayer";
        if ("MinimalPrayerWidget".equals(type)) return "Glass Prayer Bar";
        if ("QuickActionsWidget".equals(type)) return "Quick Actions";
        return "Prayer Times";
    }

    private int dp(int v) {
        return Math.round(TypedValue.applyDimension(
                TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics()
        ));
    }

    private void buildUi() {
        ScrollView scroll = new ScrollView(this);
        scroll.setBackgroundColor(0xFFF4F7F9);
        scroll.setFillViewport(true);

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(dp(18), dp(42), dp(18), dp(28));
        scroll.addView(root);

        TextView title = new TextView(this);
        title.setText(launchedFromApp
                ? "Widget Style Editor"
                : "Edit " + friendlyWidgetName(activeWidgetType));
        title.setTextColor(0xFF124A61);
        title.setTextSize(21f);
        title.setTypeface(Typeface.DEFAULT_BOLD);
        root.addView(title);

        TextView subtitle = new TextView(this);
        subtitle.setText(launchedFromApp
                ? "Preview any widget below and apply your style to all ASM Polimi widgets."
                : "Live preview of your widget — changes update immediately.");
        subtitle.setTextColor(0xFF475569);
        subtitle.setTextSize(12.5f);
        subtitle.setPadding(0, dp(3), 0, dp(12));
        root.addView(subtitle);

        // When launched from inside the app, let the user switch which widget to preview
        if (launchedFromApp || appWidgetId == AppWidgetManager.INVALID_APPWIDGET_ID) {
            final String[][] previewTypes = {
                    {"PrayerTimesWidget", "Prayers"},
                    {"PrayerRingWidget", "Circle"},
                    {"CalligraphyDayWidget", "Day"},
                    {"CalligraphyMonthWidget", "Month"},
                    {"DailyAyahWidget", "Ayah"},
                    {"NextPrayerWidget", "Next"},
                    {"MinimalPrayerWidget", "Glass"},
                    {"QuickActionsWidget", "Actions"}
            };
            root.addView(buildChoiceRow(previewTypes, () -> activeWidgetType, val -> {
                activeWidgetType = val;
                refreshPreview();
            }));
            View spacer = new View(this);
            root.addView(spacer, new LinearLayout.LayoutParams(1, dp(10)));
        }

        // Real Widget Live Preview Backdrop
        FrameLayout previewWrap = new FrameLayout(this);
        previewWrap.setPadding(dp(16), dp(16), dp(16), dp(16));
        GradientDrawable wrapBg = new GradientDrawable(
                GradientDrawable.Orientation.TL_BR,
                new int[]{0xFF334155, 0xFF0F172A}
        );
        wrapBg.setCornerRadius(dp(20));
        previewWrap.setBackground(wrapBg);

        previewHost = new FrameLayout(this);
        FrameLayout.LayoutParams hostLp = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.CENTER);
        previewWrap.addView(previewHost, hostLp);
        root.addView(previewWrap);

        // Background Theme Section (including true Frosted Glass)
        root.addView(sectionLabel("Background Style"));
        final String[][] bgOptions = {
                {WidgetStyleStore.BG_FROSTED, "Glass"},
                {WidgetStyleStore.BG_GLASS_DARK, "Dark Glass"},
                {WidgetStyleStore.BG_GLASS_LIGHT, "Light Glass"},
                {WidgetStyleStore.BG_OCEAN, "Ocean"},
                {WidgetStyleStore.BG_MIDNIGHT, "Midnight"},
                {WidgetStyleStore.BG_EMERALD, "Emerald"},
                {WidgetStyleStore.BG_WHITE, "White"},
                {WidgetStyleStore.BG_TRANSPARENT, "None"}
        };
        root.addView(buildChoiceRow(bgOptions, () -> draft.bgTheme, val -> {
            draft.bgTheme = val;
            if (WidgetStyleStore.BG_TRANSPARENT.equals(val)) {
                draft.bgOpacity = 0;
            } else if (WidgetStyleStore.BG_FROSTED.equals(val)) {
                draft.bgOpacity = 38;
            } else if (WidgetStyleStore.BG_GLASS_DARK.equals(val) || WidgetStyleStore.BG_GLASS_LIGHT.equals(val)) {
                draft.bgOpacity = 68;
            } else if (draft.bgOpacity < 40) {
                draft.bgOpacity = 94;
            }
            if (opacityBarRef != null) opacityBarRef.setProgress(draft.bgOpacity);
            refreshPreview();
        }));

        // Background Opacity Slider
        LinearLayout opRow = new LinearLayout(this);
        opRow.setOrientation(LinearLayout.HORIZONTAL);
        opRow.setPadding(0, dp(14), 0, dp(4));
        TextView opLbl = new TextView(this);
        opLbl.setText("Background Opacity");
        opLbl.setTextColor(0xFF1E293B);
        opLbl.setTextSize(13f);
        opLbl.setTypeface(Typeface.DEFAULT_BOLD);
        opRow.addView(opLbl, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));

        opacityValueLabel = new TextView(this);
        opacityValueLabel.setTextColor(0xFF124A61);
        opacityValueLabel.setTextSize(13f);
        opacityValueLabel.setTypeface(Typeface.DEFAULT_BOLD);
        opRow.addView(opacityValueLabel);
        root.addView(opRow);

        SeekBar opacityBar = new SeekBar(this);
        opacityBarRef = opacityBar;
        opacityBar.setMax(100);
        opacityBar.setProgress(draft.bgOpacity);
        opacityBar.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            @Override
            public void onProgressChanged(SeekBar seekBar, int progress, boolean fromUser) {
                if (fromUser) {
                    draft.bgOpacity = progress;
                    if (progress > 0 && WidgetStyleStore.BG_TRANSPARENT.equals(draft.bgTheme)) {
                        draft.bgTheme = WidgetStyleStore.BG_GLASS_DARK;
                    }
                    refreshPreview();
                }
            }
            @Override public void onStartTrackingTouch(SeekBar seekBar) {}
            @Override public void onStopTrackingTouch(SeekBar seekBar) {}
        });
        root.addView(opacityBar);

        // Corner Radius
        root.addView(sectionLabel("Corners"));
        final String[][] cornerOptions = {
                {"0", "Sharp"},
                {"14", "Soft"},
                {"24", "Rounded"}
        };
        root.addView(buildChoiceRow(cornerOptions, () -> String.valueOf(draft.cornerRadiusDp), val -> {
            draft.cornerRadiusDp = Integer.parseInt(val);
            refreshPreview();
        }));

        // Text Color
        root.addView(sectionLabel("Text Color"));
        final String[][] textOptions = {
                {WidgetStyleStore.TEXT_AUTO, "Auto"},
                {WidgetStyleStore.TEXT_WHITE, "White"},
                {WidgetStyleStore.TEXT_DARK, "Dark"},
                {WidgetStyleStore.TEXT_GOLD, "Gold"},
                {WidgetStyleStore.TEXT_TEAL, "Teal"}
        };
        root.addView(buildChoiceRow(textOptions, () -> draft.textTheme, val -> {
            draft.textTheme = val;
            refreshPreview();
        }));

        // Accent Color
        root.addView(sectionLabel("Accent / Highlight"));
        final String[][] accentOptions = {
                {WidgetStyleStore.ACCENT_GOLD, "Gold"},
                {WidgetStyleStore.ACCENT_SKY, "Sky"},
                {WidgetStyleStore.ACCENT_EMERALD, "Emerald"},
                {WidgetStyleStore.ACCENT_TEAL, "Teal"},
                {WidgetStyleStore.ACCENT_WHITE, "White"}
        };
        root.addView(buildChoiceRow(accentOptions, () -> draft.accentTheme, val -> {
            draft.accentTheme = val;
            refreshPreview();
        }));

        // Text Size
        root.addView(sectionLabel("Text Size"));
        final String[][] scaleOptions = {
                {"0", "Small"},
                {"1", "Normal"},
                {"2", "Large"}
        };
        root.addView(buildChoiceRow(scaleOptions, () -> String.valueOf(draft.textScaleIndex), val -> {
            draft.textScaleIndex = Integer.parseInt(val);
            refreshPreview();
        }));

        // Clean / Minimal Mode Switch
        LinearLayout cleanRow = new LinearLayout(this);
        cleanRow.setOrientation(LinearLayout.HORIZONTAL);
        cleanRow.setGravity(Gravity.CENTER_VERTICAL);
        cleanRow.setPadding(dp(12), dp(12), dp(12), dp(12));
        LinearLayout.LayoutParams cleanLp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        cleanLp.topMargin = dp(14);
        GradientDrawable cardBg = new GradientDrawable();
        cardBg.setColor(0xFFFFFFFF);
        cardBg.setCornerRadius(dp(14));
        cardBg.setStroke(dp(1), 0xFFE2E8F0);
        cleanRow.setBackground(cardBg);

        LinearLayout cleanTextCol = new LinearLayout(this);
        cleanTextCol.setOrientation(LinearLayout.VERTICAL);
        TextView cleanTitle = new TextView(this);
        cleanTitle.setText("Clean / Minimal Mode");
        cleanTitle.setTextColor(0xFF0F172A);
        cleanTitle.setTextSize(14f);
        cleanTitle.setTypeface(Typeface.DEFAULT_BOLD);
        cleanTextCol.addView(cleanTitle);

        TextView cleanDesc = new TextView(this);
        cleanDesc.setText("Hide extra headers, Hijri subtitle, and card boxes");
        cleanDesc.setTextColor(0xFF64748B);
        cleanDesc.setTextSize(11.5f);
        cleanTextCol.addView(cleanDesc);
        cleanRow.addView(cleanTextCol, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));

        Switch cleanSwitch = new Switch(this);
        cleanSwitch.setChecked(draft.cleanMode);
        cleanSwitch.setOnCheckedChangeListener((btn, checked) -> {
            draft.cleanMode = checked;
            refreshPreview();
        });
        cleanRow.addView(cleanSwitch);
        root.addView(cleanRow, cleanLp);

        // Custom Header Title
        root.addView(sectionLabel("Custom Title (Optional)"));
        EditText titleInput = new EditText(this);
        titleInput.setHint("Default: ASM Polimi · Milan");
        titleInput.setText(draft.customTitle);
        titleInput.setSingleLine(true);
        titleInput.setTextSize(14f);
        titleInput.setTextColor(0xFF0F172A);
        titleInput.setHintTextColor(0xFF94A3B8);
        titleInput.setPadding(dp(14), dp(11), dp(14), dp(11));
        GradientDrawable inputBg = new GradientDrawable();
        inputBg.setColor(0xFFFFFFFF);
        inputBg.setCornerRadius(dp(12));
        inputBg.setStroke(dp(1), 0xFFCBD5E1);
        titleInput.setBackground(inputBg);
        titleInput.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int start, int count, int after) {}
            @Override public void onTextChanged(CharSequence s, int start, int before, int count) {
                draft.customTitle = s != null ? s.toString().trim() : "";
                refreshPreview();
            }
            @Override public void afterTextChanged(Editable s) {}
        });
        root.addView(titleInput);

        // Action Buttons Row
        LinearLayout actions = new LinearLayout(this);
        actions.setOrientation(LinearLayout.HORIZONTAL);
        LinearLayout.LayoutParams actLp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        actLp.topMargin = dp(20);

        Button resetBtn = new Button(this);
        resetBtn.setText("Reset");
        resetBtn.setAllCaps(false);
        resetBtn.setTextColor(0xFF334155);
        GradientDrawable resetBg = new GradientDrawable();
        resetBg.setColor(0xFFE2E8F0);
        resetBg.setCornerRadius(dp(14));
        resetBtn.setBackground(resetBg);
        resetBtn.setOnClickListener(v -> {
            int sid = (appWidgetId == AppWidgetManager.INVALID_APPWIDGET_ID) ? 0 : appWidgetId;
            WidgetStyleStore.reset(this, sid);
            String defBg = isCalligraphyType(activeWidgetType) ? WidgetStyleStore.BG_MIDNIGHT : WidgetStyleStore.BG_OCEAN;
            draft = WidgetStyleStore.defaultForWidget(defBg, 94);
            opacityBar.setProgress(draft.bgOpacity);
            cleanSwitch.setChecked(false);
            titleInput.setText("");
            refreshPreview();
            Toast.makeText(this, "Reset to default style", Toast.LENGTH_SHORT).show();
        });
        LinearLayout.LayoutParams rLp = new LinearLayout.LayoutParams(0, dp(48), 1f);
        rLp.rightMargin = dp(8);
        actions.addView(resetBtn, rLp);

        Button applyBtn = new Button(this);
        applyBtn.setText("Save & Apply");
        applyBtn.setAllCaps(false);
        applyBtn.setTextColor(Color.WHITE);
        applyBtn.setTypeface(Typeface.DEFAULT_BOLD);
        GradientDrawable applyBg = new GradientDrawable();
        applyBg.setColor(0xFF124A61);
        applyBg.setCornerRadius(dp(14));
        applyBtn.setBackground(applyBg);
        applyBtn.setOnClickListener(v -> saveAndClose());
        LinearLayout.LayoutParams aLp = new LinearLayout.LayoutParams(0, dp(48), 2f);
        actions.addView(applyBtn, aLp);

        root.addView(actions, actLp);
        setContentView(scroll);
    }

    private TextView sectionLabel(String text) {
        TextView tv = new TextView(this);
        tv.setText(text);
        tv.setTextColor(0xFF1E293B);
        tv.setTextSize(13f);
        tv.setTypeface(Typeface.DEFAULT_BOLD);
        tv.setPadding(0, dp(14), 0, dp(6));
        return tv;
    }

    private interface Getter { String get(); }
    private interface Setter { void set(String value); }

    private View buildChoiceRow(String[][] options, Getter getter, Setter setter) {
        LinearLayout wrap = new LinearLayout(this);
        wrap.setOrientation(LinearLayout.VERTICAL);

        final int perRow = options.length <= 3 ? options.length : 4;
        final Button[] buttons = new Button[options.length];

        LinearLayout currentRow = null;
        for (int i = 0; i < options.length; i++) {
            if (i % perRow == 0) {
                currentRow = new LinearLayout(this);
                currentRow.setOrientation(LinearLayout.HORIZONTAL);
                LinearLayout.LayoutParams rowLp = new LinearLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
                if (i > 0) rowLp.topMargin = dp(6);
                wrap.addView(currentRow, rowLp);
            }
            final String val = options[i][0];
            final String label = options[i][1];
            Button btn = new Button(this);
            btn.setText(label);
            btn.setAllCaps(false);
            btn.setTextSize(12f);
            btn.setPadding(dp(4), dp(6), dp(4), dp(6));
            btn.setMinimumHeight(dp(36));
            btn.setMinHeight(dp(36));
            buttons[i] = btn;

            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, dp(36), 1f);
            if (i % perRow != perRow - 1 && i != options.length - 1) {
                lp.rightMargin = dp(6);
            }
            currentRow.addView(btn, lp);

            btn.setOnClickListener(v -> {
                setter.set(val);
                styleChoiceButtons(buttons, options, getter.get());
            });
        }
        styleChoiceButtons(buttons, options, getter.get());
        return wrap;
    }

    private void styleChoiceButtons(Button[] buttons, String[][] options, String active) {
        for (int i = 0; i < buttons.length; i++) {
            boolean selected = options[i][0].equals(active);
            GradientDrawable bg = new GradientDrawable();
            bg.setCornerRadius(dp(10));
            if (selected) {
                bg.setColor(0xFF124A61);
                buttons[i].setTextColor(Color.WHITE);
                buttons[i].setTypeface(Typeface.DEFAULT_BOLD);
            } else {
                bg.setColor(0xFFFFFFFF);
                bg.setStroke(dp(1), 0xFFCBD5E1);
                buttons[i].setTextColor(0xFF334155);
                buttons[i].setTypeface(Typeface.DEFAULT);
            }
            buttons[i].setBackground(bg);
        }
    }

    /**
     * Inflate and render the ACTUAL RemoteViews layout for activeWidgetType
     * so the editor preview matches the Home Screen widget pixel-for-pixel.
     */
    private void refreshPreview() {
        if (opacityValueLabel != null) {
            opacityValueLabel.setText(draft.bgOpacity + "%");
        }
        if (previewHost == null) return;
        previewHost.removeAllViews();

        try {
            RemoteViews rv = buildLivePreviewRemoteViews(activeWidgetType, draft);
            View inflated = rv.apply(this, previewHost);
            boolean isSquare = "PrayerRingWidget".equals(activeWidgetType)
                    || "CalligraphyDayWidget".equals(activeWidgetType)
                    || "CalligraphyMonthWidget".equals(activeWidgetType)
                    || "NextPrayerWidget".equals(activeWidgetType);
            int w = isSquare ? dp(170) : ViewGroup.LayoutParams.MATCH_PARENT;
            int h = isSquare ? dp(170)
                    : (("MinimalPrayerWidget".equals(activeWidgetType) || "QuickActionsWidget".equals(activeWidgetType))
                        ? dp(78) : dp(148));
            FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(w, h, Gravity.CENTER);
            previewHost.addView(inflated, lp);
        } catch (Exception ignored) {
        }
    }

    private RemoteViews buildLivePreviewRemoteViews(String type, WidgetStyleStore.Style style) {
        PrayerTimesStore.Snapshot snap = PrayerTimesStore.readSnapshot(this);
        float scale = style.textScaleFactor();
        int primary = style.primaryTextColor();
        int secondary = style.secondaryTextColor();
        int accent = style.accentColor();

        if ("DailyAyahWidget".equals(type)) {
            RemoteViews v = new RemoteViews(getPackageName(), R.layout.widget_daily_ayah);
            WidgetStyleStore.applyBackground(this, null, -1, v, style, 310, 148);
            v.setViewVisibility(R.id.ayah_header_row, style.cleanMode ? View.GONE : View.VISIBLE);
            v.setTextViewText(R.id.ayah_header_title, style.customTitle.isEmpty() ? "DAILY AYAH · ASM POLIMI" : style.customTitle);
            v.setTextColor(R.id.ayah_header_title, accent);
            v.setImageViewBitmap(
                    R.id.ayah_arabic_image,
                    WidgetStyleStore.renderCalligraphyBitmap(
                            this, R.font.amiri_quran, "\uFD3E وَاصْبِرُوا إِنَّ اللَّهَ مَعَ الصَّابِرِينَ \uFD3F",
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
            RemoteViews v = new RemoteViews(getPackageName(), R.layout.widget_calligraphy_day);
            WidgetStyleStore.applyBackground(this, null, -1, v, style, 170, 170);
            String[] days = {"", "الأَحَدُ", "الإِثْنَيْنُ", "الثُّلَاثَاءُ", "الأَرْبِعَاءُ", "الخَمِيسُ", "الجُمُعَةُ", "السَّبْتُ"};
            Calendar now = Calendar.getInstance(TimeZone.getTimeZone("Europe/Rome"));
            String dayAr = days[now.get(Calendar.DAY_OF_WEEK)];
            SimpleDateFormat fmt = new SimpleDateFormat("MMM d", Locale.ENGLISH);
            fmt.setTimeZone(TimeZone.getTimeZone("Europe/Rome"));
            v.setImageViewBitmap(R.id.cday_arabic_image,
                    WidgetStyleStore.renderCalligraphyBitmap(this, R.font.aref_ruqaa, dayAr, 34f * scale, primary, 155, 1, true));
            v.setViewVisibility(R.id.cday_date_sub, style.cleanMode ? View.GONE : View.VISIBLE);
            v.setTextViewText(R.id.cday_date_sub, style.customTitle.isEmpty() ? fmt.format(now.getTime()).toUpperCase(Locale.ENGLISH) : style.customTitle);
            v.setTextColor(R.id.cday_date_sub, secondary);
            return v;
        }

        if ("CalligraphyMonthWidget".equals(type)) {
            RemoteViews v = new RemoteViews(getPackageName(), R.layout.widget_calligraphy_month);
            WidgetStyleStore.applyBackground(this, null, -1, v, style, 170, 170);
            String[] months = {"يَنَايِر", "فِبْرَايِر", "مَارِس", "أَبْرِيل", "مَايُو", "يُونْيُو", "يُولْيُو", "أَغُسْطُس", "سِبْتَمْبِر", "أُكْتُوبَر", "نُوفَمْبِر", "دِيسَمْبِر"};
            Calendar now = Calendar.getInstance(TimeZone.getTimeZone("Europe/Rome"));
            v.setTextViewText(R.id.cmonth_bg_day, String.valueOf(now.get(Calendar.DAY_OF_MONTH)));
            v.setTextColor(R.id.cmonth_bg_day, (primary & 0x00FFFFFF) | 0x22000000);
            v.setImageViewBitmap(R.id.cmonth_arabic_image,
                    WidgetStyleStore.renderCalligraphyBitmap(this, R.font.aref_ruqaa, months[now.get(Calendar.MONTH)], 32f * scale, primary, 155, 1, true));
            return v;
        }

        if ("PrayerRingWidget".equals(type)) {
            RemoteViews v = new RemoteViews(getPackageName(), R.layout.widget_prayer_ring);
            WidgetStyleStore.applyBackground(this, null, -1, v, style, 170, 170);
            int ringColor = WidgetStyleStore.ACCENT_GOLD.equals(style.accentTheme) ? primary : accent;
            v.setImageViewBitmap(R.id.ring_progress_image, buildPreviewRing(0.68f, ringColor, secondary));
            v.setTextViewText(R.id.ring_countdown, snap.hasTimes ? snap.countdownShort.replace("in ", "") : "1:42");
            v.setTextColor(R.id.ring_countdown, primary);
            String[] arNames = {"الفَجْر", "الظُّهْر", "العَصْر", "المَغْرِب", "العِشَاء"};
            v.setImageViewBitmap(R.id.ring_prayer_arabic_image,
                    WidgetStyleStore.renderCalligraphyBitmap(this, R.font.aref_ruqaa, arNames[snap.nextIndex], 24f * scale, primary, 125, 1, false));
            v.setTextViewText(R.id.ring_prayer_time, snap.hasTimes ? snap.nextTime : "16:48");
            v.setTextColor(R.id.ring_prayer_time, secondary);
            return v;
        }

        if ("NextPrayerWidget".equals(type)) {
            RemoteViews v = new RemoteViews(getPackageName(), R.layout.widget_next_prayer);
            WidgetStyleStore.applyBackground(this, null, -1, v, style, 170, 170);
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
            RemoteViews v = new RemoteViews(getPackageName(), R.layout.widget_minimal_prayer);
            WidgetStyleStore.applyBackground(this, null, -1, v, style, 310, 78);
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
            RemoteViews v = new RemoteViews(getPackageName(), R.layout.widget_quick_actions);
            WidgetStyleStore.applyBackground(this, null, -1, v, style, 310, 78);
            int bgA = style.cleanMode ? 0 : R.drawable.widget_action_tile_accent_bg;
            int bgB = style.cleanMode ? 0 : R.drawable.widget_action_tile_bg;
            v.setInt(R.id.qa_btn_halal, "setBackgroundResource", bgA);
            v.setInt(R.id.qa_btn_jumuah, "setBackgroundResource", bgB);
            v.setInt(R.id.qa_btn_adhkar, "setBackgroundResource", bgB);
            v.setInt(R.id.qa_btn_events, "setBackgroundResource", bgB);
            return v;
        }

        // Default: PrayerTimesWidget
        RemoteViews v = new RemoteViews(getPackageName(), R.layout.widget_prayer_times);
        WidgetStyleStore.applyBackground(this, null, -1, v, style, 310, 148);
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

    private Bitmap buildPreviewRing(float progress, int activeColor, int trackColor) {
        int size = 240;
        Bitmap bmp = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(bmp);
        RectF oval = new RectF(18f, 18f, size - 18f, size - 18f);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(13f);
        p.setColor((trackColor & 0x00FFFFFF) | 0x33000000);
        c.drawOval(oval, p);
        p.setStrokeCap(Paint.Cap.ROUND);
        p.setColor(activeColor);
        c.drawArc(oval, -90f, 360f * progress, false, p);
        return bmp;
    }

    private void saveAndClose() {
        int storeId = (appWidgetId == AppWidgetManager.INVALID_APPWIDGET_ID) ? 0 : appWidgetId;
        WidgetStyleStore.save(this, storeId, draft);
        if (launchedFromApp || appWidgetId == AppWidgetManager.INVALID_APPWIDGET_ID) {
            WidgetStyleStore.save(this, 0, draft);
        }
        WidgetStyleStore.refreshAllWidgets(this);

        if (appWidgetId != AppWidgetManager.INVALID_APPWIDGET_ID) {
            Intent result = new Intent();
            result.putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId);
            setResult(RESULT_OK, result);
        }
        Toast.makeText(this, "Widget updated!", Toast.LENGTH_SHORT).show();
        finish();
    }
}
