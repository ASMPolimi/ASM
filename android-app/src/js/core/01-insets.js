// Safe-area insets & haptic feedback
    // ------------------------------------------------------------------
    // Apply real Android status bar / notch / gesture-bar insets before first paint
    // (Android WebView often reports env(safe-area-inset-top) as 0px in edge-to-edge)
    // ------------------------------------------------------------------
    function applyNativeSafeAreaInsets() {
        try {
            const root = document.documentElement.style;
            if (window.ASMAndroidInsets && typeof window.ASMAndroidInsets.getInsets === 'function') {
                const raw = window.ASMAndroidInsets.getInsets();
                const parsed = JSON.parse(raw || '{}');
                const top = Number(parsed.top) || 0;
                const bottom = Number(parsed.bottom) || 0;
                const left = Number(parsed.left) || 0;
                const right = Number(parsed.right) || 0;
                root.setProperty('--asm-safe-top', `${top > 0 ? top : 28}px`);
                root.setProperty('--asm-safe-bottom', `${bottom}px`);
                root.setProperty('--asm-safe-left', `${left}px`);
                root.setProperty('--asm-safe-right', `${right}px`);
                return;
            }
            // Fallback if running on an older build without MainActivity inset bridge
            root.setProperty('--asm-safe-top', 'max(env(safe-area-inset-top, 0px), 28px)');
        } catch (e) { }
    }
    applyNativeSafeAreaInsets();

    // ------------------------------------------------------------------
    // Haptic Feedback Helper
    // ------------------------------------------------------------------
    function triggerHaptic(kind) {
        try {
            if (HapticsPlugin) {
                if (kind === 'success' && typeof HapticsPlugin.notification === 'function') {
                    HapticsPlugin.notification({ type: 'SUCCESS' }).catch(() => {});
                    return;
                }
                if (kind === 'medium' && typeof HapticsPlugin.impact === 'function') {
                    HapticsPlugin.impact({ style: 'MEDIUM' }).catch(() => {});
                    return;
                }
                if (typeof HapticsPlugin.impact === 'function') {
                    HapticsPlugin.impact({ style: 'LIGHT' }).catch(() => {});
                    return;
                }
            }
            if (navigator.vibrate) {
                navigator.vibrate(kind === 'medium' ? 18 : 8);
            }
        } catch (e) { }
    }

