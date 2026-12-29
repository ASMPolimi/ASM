package it.asmpolimi.app.util;

import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.RectF;

/**
 * Shared prayer-time parsing, formatting, and circular progress ring drawing helpers.
 */
public final class PrayerTimeMath {
    private PrayerTimeMath() {
    }

    public static String formatRemaining(int totalMinutes) {
        if (totalMinutes <= 0) return "now";
        int h = totalMinutes / 60;
        int m = totalMinutes % 60;
        if (h > 0 && m > 0) return h + "h " + m + "m";
        if (h > 0) return h + "h";
        return m + "m";
    }

    public static int parseMinutes(String hhmm) {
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

    public static Bitmap buildRingBitmap(
            int size,
            float strokeWidth,
            float pad,
            float progress,
            int activeColor,
            int trackBaseColor
    ) {
        Bitmap bmp = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bmp);
        RectF oval = new RectF(pad, pad, size - pad, size - pad);

        Paint track = new Paint(Paint.ANTI_ALIAS_FLAG);
        track.setStyle(Paint.Style.STROKE);
        track.setStrokeWidth(strokeWidth);
        track.setColor((trackBaseColor & 0x00FFFFFF) | 0x33000000);
        canvas.drawOval(oval, track);

        Paint arc = new Paint(Paint.ANTI_ALIAS_FLAG);
        arc.setStyle(Paint.Style.STROKE);
        arc.setStrokeWidth(strokeWidth);
        arc.setStrokeCap(Paint.Cap.ROUND);
        arc.setColor(activeColor);
        canvas.drawArc(oval, -90f, 360f * progress, false, arc);

        return bmp;
    }
}
