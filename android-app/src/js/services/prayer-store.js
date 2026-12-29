// Prayer notification preferences
    // ------------------------------------------------------------------
    // Prayer notification preferences
    // ------------------------------------------------------------------
    const DEFAULT_PRAYER_SETTINGS = {
        enabled: false,
        offsetMin: 0,
        prayers: { Fajr: true, Dhuhr: true, Asr: true, Maghrib: true, Isha: true },
        jumuahEnabled: true,
        jumuahTime: '12:30',
        ramadanSuhoorEnabled: true,
        ramadanIftarEnabled: true
    };

    function loadPrayerSettings() {
        try {
            const raw = localStorage.getItem(PRAYER_SETTINGS_KEY);
            if (!raw) return JSON.parse(JSON.stringify(DEFAULT_PRAYER_SETTINGS));
            const parsed = JSON.parse(raw);
            return {
                enabled: !!parsed.enabled,
                offsetMin: [0, 5, 10, 15].includes(Number(parsed.offsetMin)) ? Number(parsed.offsetMin) : 0,
                prayers: { ...DEFAULT_PRAYER_SETTINGS.prayers, ...(parsed.prayers || {}) },
                jumuahEnabled: parsed.jumuahEnabled !== false,
                jumuahTime: parsed.jumuahTime || '12:30',
                ramadanSuhoorEnabled: parsed.ramadanSuhoorEnabled !== false,
                ramadanIftarEnabled: parsed.ramadanIftarEnabled !== false
            };
        } catch (e) {
            return JSON.parse(JSON.stringify(DEFAULT_PRAYER_SETTINGS));
        }
    }

    function savePrayerSettings(settings) {
        try {
            localStorage.setItem(PRAYER_SETTINGS_KEY, JSON.stringify(settings));
        } catch (e) { }
    }

