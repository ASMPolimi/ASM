// Notification channels, permissions, calendar cache & 7-day scheduler
    // ------------------------------------------------------------------
    // Notification Channels & Permissions
    // ------------------------------------------------------------------
    async function ensureNotificationChannels() {
        if (!LocalNotifications) return;
        try {
            await LocalNotifications.createChannel({
                id: 'asm_prayers',
                name: "Prayer & Jumu'ah Alerts",
                description: "Scheduled Milan daily prayer and Friday Jumu'ah reminders",
                importance: 4,
                visibility: 1,
                vibration: true
            });
            await LocalNotifications.createChannel({
                id: 'asm_study',
                name: 'Study Mode Timer',
                description: 'Background study focus and break timer alerts',
                importance: 4,
                visibility: 1,
                vibration: true
            });
        } catch (e) { }
    }

    async function ensureNotificationPermission(requestIfNeeded) {
        if (!LocalNotifications) return false;
        try {
            let status = await LocalNotifications.checkPermissions();
            if (status && status.display === 'granted') return true;
            if (!requestIfNeeded) return false;
            status = await LocalNotifications.requestPermissions();
            return !!(status && status.display === 'granted');
        } catch (e) {
            return false;
        }
    }

    // ------------------------------------------------------------------
    // Milan Monthly Prayer Calendar Fetch & Cache
    // ------------------------------------------------------------------
    function monthKey(year, month1) {
        return `${year}-${String(month1).padStart(2, '0')}`;
    }

    function loadCalendarCache() {
        try {
            return JSON.parse(localStorage.getItem(PRAYER_CAL_CACHE_KEY) || '{}') || {};
        } catch (e) {
            return {};
        }
    }

    function saveCalendarCache(cache) {
        try {
            const keys = Object.keys(cache).sort().slice(-3);
            const trimmed = {};
            keys.forEach((k) => { trimmed[k] = cache[k]; });
            localStorage.setItem(PRAYER_CAL_CACHE_KEY, JSON.stringify(trimmed));
        } catch (e) { }
    }

    async function fetchMonthCalendar(year, month1) {
        const key = monthKey(year, month1);
        const cache = loadCalendarCache();
        if (cache[key] && Array.isArray(cache[key]) && cache[key].length >= 28) {
            return cache[key];
        }
        try {
            const url = `https://api.aladhan.com/v1/calendarByCity/${year}/${month1}?city=Milan&country=Italy&method=2`;
            const res = await fetch(url);
            if (!res.ok) return cache[key] || [];
            const json = await res.json();
            if (json && Array.isArray(json.data)) {
                const days = json.data.map((entry) => {
                    const timings = entry.timings || {};
                    const g = (entry.date && entry.date.gregorian) || {};
                    const h = (entry.date && entry.date.hijri) || {};
                    return {
                        date: g.date || '',
                        hijriMonth: h.month && h.month.number ? Number(h.month.number) : 0,
                        hijriDay: h.day ? parseInt(h.day, 10) : 0,
                        Fajr: String(timings.Fajr || '').slice(0, 5),
                        Dhuhr: String(timings.Dhuhr || '').slice(0, 5),
                        Asr: String(timings.Asr || '').slice(0, 5),
                        Maghrib: String(timings.Maghrib || '').slice(0, 5),
                        Isha: String(timings.Isha || '').slice(0, 5)
                    };
                });
                cache[key] = days;
                saveCalendarCache(cache);
                return days;
            }
        } catch (e) { }
        return cache[key] || [];
    }

    function parseDayMonthYear(ddMmYyyy) {
        const parts = String(ddMmYyyy || '').split('-');
        if (parts.length !== 3) return null;
        return {
            day: parseInt(parts[0], 10),
            month: parseInt(parts[1], 10),
            year: parseInt(parts[2], 10)
        };
    }

    async function cancelPrayerNotifications() {
        if (!LocalNotifications) return;
        try {
            const pending = await LocalNotifications.getPending();
            const toCancel = (pending.notifications || [])
                .filter((n) => n.id >= PRAYER_ID_BASE && n.id < PRAYER_ID_BASE + 5000)
                .map((n) => ({ id: n.id }));
            if (toCancel.length > 0) {
                await LocalNotifications.cancel({ notifications: toCancel });
            }
        } catch (e) { }
    }

    async function syncPrayerNotifications(options) {
        const opts = options || {};
        const settings = loadPrayerSettings();
        if (!LocalNotifications) return { ok: false, count: 0, reason: 'unavailable' };

        await ensureNotificationChannels();

        if (!settings.enabled) {
            await cancelPrayerNotifications();
            return { ok: true, count: 0, reason: 'disabled' };
        }

        const granted = await ensureNotificationPermission(!!opts.requestPermission);
        if (!granted) {
            return { ok: false, count: 0, reason: 'denied' };
        }

        const now = new Date();
        const year = now.getFullYear();
        const month1 = now.getMonth() + 1;
        const days = await fetchMonthCalendar(year, month1);

        let allDays = [...days];
        if (now.getDate() >= 20) {
            const nextMonthDate = new Date(year, month1, 1);
            const nextDays = await fetchMonthCalendar(nextMonthDate.getFullYear(), nextMonthDate.getMonth() + 1);
            allDays = allDays.concat(nextDays);
        }

        await cancelPrayerNotifications();

        const cutoff = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        const prayerNames = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
        const scheduled = [];
        let idCursor = PRAYER_ID_BASE;

        for (const dayEntry of allDays) {
            const dmy = parseDayMonthYear(dayEntry.date);
            if (!dmy) continue;

            for (const pName of prayerNames) {
                if (!settings.prayers[pName]) continue;
                const hhmm = dayEntry[pName];
                if (!hhmm || !hhmm.includes(':')) continue;
                const [hh, mm] = hhmm.split(':').map((n) => parseInt(n, 10));
                if (Number.isNaN(hh) || Number.isNaN(mm)) continue;

                const fireAt = new Date(dmy.year, dmy.month - 1, dmy.day, hh, mm, 0);
                if (settings.offsetMin > 0) {
                    fireAt.setMinutes(fireAt.getMinutes() - settings.offsetMin);
                }

                if (fireAt <= now || fireAt > cutoff) continue;

                scheduled.push({
                    id: idCursor++,
                    title: t('prayer_alert_title')(pName, settings.offsetMin),
                    body: t('prayer_alert_body')(hhmm),
                    channelId: 'asm_prayers',
                    smallIcon: 'ic_stat_asm',
                    iconColor: '#124a61',
                    schedule: { at: fireAt, allowWhileIdle: true },
                    extra: { route: '/index.html#prayer-times' }
                });
            }

            if (dayEntry.hijriMonth === 9) {
                const isIt = (window.currentLang || localStorage.getItem('site_lang') || 'en') === 'it';
                if (settings.ramadanSuhoorEnabled && dayEntry.Fajr && dayEntry.Fajr.includes(':')) {
                    const [fh, fm] = dayEntry.Fajr.split(':').map((n) => parseInt(n, 10));
                    const suhoorAt = new Date(dmy.year, dmy.month - 1, dmy.day, fh, fm, 0);
                    suhoorAt.setMinutes(suhoorAt.getMinutes() - 30);
                    if (suhoorAt > now && suhoorAt <= cutoff) {
                        scheduled.push({
                            id: idCursor++,
                            title: isIt ? '🌙 Suhoor finisce tra 30 minuti' : '🌙 Suhoor ends in 30 minutes',
                            body: isIt
                                ? `Fajr a Milano alle ${dayEntry.Fajr} · Giorno ${dayEntry.hijriDay || ''} di Ramadan`
                                : `Fajr in Milan at ${dayEntry.Fajr} · Ramadan Day ${dayEntry.hijriDay || ''}`,
                            channelId: 'asm_prayers',
                            smallIcon: 'ic_stat_asm',
                            iconColor: '#124a61',
                            schedule: { at: suhoorAt, allowWhileIdle: true },
                            extra: { route: '/islamic-events/ramadan/index.html#ramadan-calendar' }
                        });
                    }
                }
                if (settings.ramadanIftarEnabled && dayEntry.Maghrib && dayEntry.Maghrib.includes(':')) {
                    const [mh, mm] = dayEntry.Maghrib.split(':').map((n) => parseInt(n, 10));
                    const iftarAt = new Date(dmy.year, dmy.month - 1, dmy.day, mh, mm, 0);
                    iftarAt.setMinutes(iftarAt.getMinutes() - 10);
                    if (iftarAt > now && iftarAt <= cutoff) {
                        scheduled.push({
                            id: idCursor++,
                            title: isIt ? '🌇 Iftar tra 10 minuti' : '🌇 Iftar in 10 minutes',
                            body: isIt
                                ? `Maghrib a Milano alle ${dayEntry.Maghrib} · Prepara il tuo dua`
                                : `Maghrib in Milan at ${dayEntry.Maghrib} · Time for Dua before breaking fast`,
                            channelId: 'asm_prayers',
                            smallIcon: 'ic_stat_asm',
                            iconColor: '#124a61',
                            schedule: { at: iftarAt, allowWhileIdle: true },
                            extra: { route: '/adhkar.html?tab=ramadan' }
                        });
                    }
                }
            }

            if (settings.jumuahEnabled) {
                const probe = new Date(dmy.year, dmy.month - 1, dmy.day, 12, 0, 0);
                if (probe.getDay() === 5) {
                    const [jh, jm] = String(settings.jumuahTime || '12:30').split(':').map((n) => parseInt(n, 10));
                    const jumuahAt = new Date(dmy.year, dmy.month - 1, dmy.day, jh || 12, jm || 30, 0);
                    if (jumuahAt > now && jumuahAt <= cutoff) {
                        scheduled.push({
                            id: idCursor++,
                            title: t('jumuah_alert_title'),
                            body: t('jumuah_alert_body'),
                            channelId: 'asm_prayers',
                            smallIcon: 'ic_stat_asm',
                            iconColor: '#124a61',
                            schedule: { at: jumuahAt, allowWhileIdle: true },
                            extra: { route: '/jumuah.html' }
                        });
                    }
                }
            }
        }

        if (scheduled.length > 0) {
            try {
                await LocalNotifications.schedule({ notifications: scheduled });
            } catch (e) {
                return { ok: false, count: 0, reason: 'error' };
            }
        }

        return { ok: true, count: scheduled.length, reason: 'ok' };
    }

