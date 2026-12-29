package it.asmpolimi.app.ui;

import it.asmpolimi.app.R;
import it.asmpolimi.app.data.WidgetStyleStore;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProviderInfo;
import android.content.Intent;
import android.graphics.Color;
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
            RemoteViews rv = WidgetPreviewRenderer.build(this, activeWidgetType, draft);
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
