package it.asmpolimi.app;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.BitmapDrawable;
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
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.SeekBar;
import android.widget.Switch;
import android.widget.TextView;
import android.widget.Toast;

/**
 * Native Android Widget Customizer Activity.
 * Triggered automatically when long-pressing a placed widget -> Settings/Edit
 * OR from inside the ASM Polimi app (More -> Customize Widgets).
 */
public class WidgetConfigActivity extends Activity {
    private int appWidgetId = AppWidgetManager.INVALID_APPWIDGET_ID;
    private boolean launchedFromApp = false;
    private WidgetStyleStore.Style draft;

    // Live preview views
    private LinearLayout previewCard;
    private TextView previewHeader;
    private TextView previewSub;
    private TextView previewTime;
    private TextView previewAccent;
    private TextView opacityValueLabel;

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

        int storeId = (appWidgetId == AppWidgetManager.INVALID_APPWIDGET_ID) ? 0 : appWidgetId;
        draft = WidgetStyleStore.load(this, storeId, WidgetStyleStore.BG_OCEAN, 96);

        buildUi();
        refreshPreview();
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

        // Title
        TextView title = new TextView(this);
        title.setText(launchedFromApp ? "Customize Widgets" : "Edit Widget");
        title.setTextColor(0xFF124A61);
        title.setTextSize(22f);
        title.setTypeface(Typeface.DEFAULT_BOLD);
        root.addView(title);

        TextView subtitle = new TextView(this);
        subtitle.setText(launchedFromApp
                ? "Changes apply to all ASM Polimi widgets. You can also resize any widget freely on your home screen."
                : "Customize background, opacity, corners, text color, and minimal mode.");
        subtitle.setTextColor(0xFF475569);
        subtitle.setTextSize(13f);
        subtitle.setPadding(0, dp(4), 0, dp(14));
        root.addView(subtitle);

        // Live Preview Wrapper (checkerboard-like backdrop so transparency is visible)
        LinearLayout previewWrap = new LinearLayout(this);
        previewWrap.setOrientation(LinearLayout.VERTICAL);
        previewWrap.setPadding(dp(14), dp(14), dp(14), dp(14));
        GradientDrawable wrapBg = new GradientDrawable(
                GradientDrawable.Orientation.TL_BR,
                new int[]{0xFFCBD5E1, 0xFF94A3B8}
        );
        wrapBg.setCornerRadius(dp(18));
        previewWrap.setBackground(wrapBg);

        previewCard = new LinearLayout(this);
        previewCard.setOrientation(LinearLayout.VERTICAL);
        previewCard.setPadding(dp(16), dp(14), dp(16), dp(14));

        previewHeader = new TextView(this);
        previewHeader.setTypeface(Typeface.DEFAULT_BOLD);
        previewCard.addView(previewHeader);

        previewSub = new TextView(this);
        previewSub.setPadding(0, dp(2), 0, dp(8));
        previewCard.addView(previewSub);

        LinearLayout sampleRow = new LinearLayout(this);
        sampleRow.setOrientation(LinearLayout.HORIZONTAL);
        sampleRow.setGravity(Gravity.CENTER_VERTICAL);

        previewTime = new TextView(this);
        previewTime.setText("Dhuhr  12:38");
        previewTime.setTypeface(Typeface.DEFAULT_BOLD);
        LinearLayout.LayoutParams lpTime = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        sampleRow.addView(previewTime, lpTime);

        previewAccent = new TextView(this);
        previewAccent.setText("Next: Asr 15:14");
        previewAccent.setTypeface(Typeface.DEFAULT_BOLD);
        sampleRow.addView(previewAccent);

        previewCard.addView(sampleRow);
        previewWrap.addView(previewCard);
        root.addView(previewWrap);

        // Background Theme Section
        root.addView(sectionLabel("Background Style"));
        final String[][] bgOptions = {
                {WidgetStyleStore.BG_OCEAN, "Ocean"},
                {WidgetStyleStore.BG_MIDNIGHT, "Midnight"},
                {WidgetStyleStore.BG_EMERALD, "Emerald"},
                {WidgetStyleStore.BG_GLASS_DARK, "Dark Glass"},
                {WidgetStyleStore.BG_GLASS_LIGHT, "Light Glass"},
                {WidgetStyleStore.BG_WHITE, "White"},
                {WidgetStyleStore.BG_TRANSPARENT, "None"}
        };
        root.addView(buildChoiceRow(bgOptions, () -> draft.bgTheme, val -> {
            draft.bgTheme = val;
            if (WidgetStyleStore.BG_TRANSPARENT.equals(val)) {
                draft.bgOpacity = 0;
            } else if (WidgetStyleStore.BG_GLASS_DARK.equals(val) || WidgetStyleStore.BG_GLASS_LIGHT.equals(val)) {
                if (draft.bgOpacity == 0 || draft.bgOpacity > 88) draft.bgOpacity = 76;
            } else if (draft.bgOpacity < 25) {
                draft.bgOpacity = 96;
            }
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
        cleanDesc.setText("Hide extra headers, Hijri subtitle, and refresh buttons");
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
            draft = WidgetStyleStore.defaultForWidget(WidgetStyleStore.BG_OCEAN, 96);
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
            btn.setPadding(dp(6), dp(6), dp(6), dp(6));
            btn.setMinimumHeight(dp(38));
            btn.setMinHeight(dp(38));
            buttons[i] = btn;

            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, dp(38), 1f);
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

    private void refreshPreview() {
        if (opacityValueLabel != null) {
            opacityValueLabel.setText(draft.bgOpacity + "%");
        }
        if (previewCard == null) return;

        if (WidgetStyleStore.BG_TRANSPARENT.equals(draft.bgTheme) || draft.bgOpacity <= 0) {
            previewCard.setBackground(null);
        } else {
            previewCard.setBackground(new BitmapDrawable(
                    getResources(), WidgetStyleStore.buildBackgroundBitmap(draft)));
        }

        float s = draft.textScaleFactor();
        int primary = draft.primaryTextColor();
        int secondary = draft.secondaryTextColor();
        int accent = draft.accentColor();

        previewHeader.setVisibility(draft.cleanMode ? View.GONE : View.VISIBLE);
        previewSub.setVisibility(draft.cleanMode ? View.GONE : View.VISIBLE);
        previewHeader.setText(draft.customTitle.isEmpty() ? "ASM Polimi · Milan" : draft.customTitle);
        previewHeader.setTextColor(primary);
        previewHeader.setTextSize(13f * s);

        previewSub.setText("28 Rajab 1448 · Milan, Italy");
        previewSub.setTextColor(secondary);
        previewSub.setTextSize(10.5f * s);

        previewTime.setTextColor(primary);
        previewTime.setTextSize(15f * s);

        previewAccent.setTextColor(accent);
        previewAccent.setTextSize(12f * s);
    }

    private void saveAndClose() {
        int storeId = (appWidgetId == AppWidgetManager.INVALID_APPWIDGET_ID) ? 0 : appWidgetId;
        WidgetStyleStore.save(this, storeId, draft);
        // Also save as global default when launched from inside the app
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
