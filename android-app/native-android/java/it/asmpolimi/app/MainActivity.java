package it.asmpolimi.app;

import it.asmpolimi.app.ui.WidgetConfigActivity;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;

import com.getcapacitor.BridgeActivity;

/**
 * Custom Capacitor BridgeActivity that exposes real Android system bar and
 * display cutout (notch / punch-hole) insets to the WebView as CSS variables
 * (--asm-safe-top, --asm-safe-bottom, --asm-safe-left, --asm-safe-right) and
 * via a synchronous JS bridge (window.ASMAndroidInsets.getInsets()).
 */
public class MainActivity extends BridgeActivity {
    private volatile int safeTopDp = 0;
    private volatile int safeBottomDp = 0;
    private volatile int safeLeftDp = 0;
    private volatile int safeRightDp = 0;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode =
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }

        // Seed initial top inset from Android's status_bar_height resource so frame 0 has no overlap
        seedDefaultStatusBarHeight();

        WebView webView = getBridge() != null ? getBridge().getWebView() : null;
        if (webView != null) {
            webView.addJavascriptInterface(new InsetsJsBridge(), "ASMAndroidInsets");
        }

        View decorView = getWindow().getDecorView();
        ViewCompat.setOnApplyWindowInsetsListener(decorView, (view, windowInsets) -> {
            Insets sys = windowInsets.getInsets(
                    WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()
            );
            float density = getResources().getDisplayMetrics().density;
            if (density <= 0f) density = 1f;

            safeTopDp = (int) Math.ceil(sys.top / density);
            safeBottomDp = (int) Math.ceil(sys.bottom / density);
            safeLeftDp = (int) Math.ceil(sys.left / density);
            safeRightDp = (int) Math.ceil(sys.right / density);

            pushInsetsToWebView();
            return windowInsets;
        });
        ViewCompat.requestApplyInsets(decorView);
    }

    @Override
    public void onResume() {
        super.onResume();
        pushInsetsToWebView();
    }

    private void seedDefaultStatusBarHeight() {
        try {
            int resId = getResources().getIdentifier("status_bar_height", "dimen", "android");
            if (resId > 0) {
                int px = getResources().getDimensionPixelSize(resId);
                float density = getResources().getDisplayMetrics().density;
                if (density > 0f && px > 0) {
                    safeTopDp = (int) Math.ceil(px / density);
                }
            }
        } catch (Exception ignored) {
        }
    }

    private void pushInsetsToWebView() {
        WebView webView = getBridge() != null ? getBridge().getWebView() : null;
        if (webView == null) return;
        final String js = "try{"
                + "var r=document.documentElement.style;"
                + "r.setProperty('--asm-safe-top','" + safeTopDp + "px');"
                + "r.setProperty('--asm-safe-bottom','" + safeBottomDp + "px');"
                + "r.setProperty('--asm-safe-left','" + safeLeftDp + "px');"
                + "r.setProperty('--asm-safe-right','" + safeRightDp + "px');"
                + "}catch(e){}";
        webView.post(() -> webView.evaluateJavascript(js, null));
    }

    private class InsetsJsBridge {
        @JavascriptInterface
        public String getInsets() {
            return "{\"top\":" + safeTopDp
                    + ",\"bottom\":" + safeBottomDp
                    + ",\"left\":" + safeLeftDp
                    + ",\"right\":" + safeRightDp + "}";
        }

        @JavascriptInterface
        public void openWidgetStudio() {
            runOnUiThread(() -> {
                try {
                    Intent intent = new Intent(MainActivity.this, WidgetConfigActivity.class);
                    intent.putExtra("from_app", true);
                    startActivity(intent);
                } catch (Exception ignored) {
                }
            });
        }

        @JavascriptInterface
        public boolean pinWidget(String simpleClassName) {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
                return false;
            }
            if (simpleClassName == null || !simpleClassName.matches("[A-Za-z0-9_]+")) {
                return false;
            }
            try {
                AppWidgetManager awm = AppWidgetManager.getInstance(MainActivity.this);
                if (awm == null || !awm.isRequestPinAppWidgetSupported()) {
                    return false;
                }
                ComponentName provider = new ComponentName(
                        getPackageName(),
                        "it.asmpolimi.app." + simpleClassName
                );
                return awm.requestPinAppWidget(provider, null, null);
            } catch (Exception e) {
                return false;
            }
        }
    }
}
