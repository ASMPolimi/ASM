const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const APP_DIR = path.join(__dirname, '..', 'android-app');
const WWW_DIR = path.join(APP_DIR, 'www');
const SRC_DIR = path.join(APP_DIR, 'src');

test('routes.json and widgets.json are valid single sources of truth', () => {
    const routes = JSON.parse(fs.readFileSync(path.join(APP_DIR, 'config', 'routes.json'), 'utf8'));
    const widgets = JSON.parse(fs.readFileSync(path.join(APP_DIR, 'config', 'widgets.json'), 'utf8'));

    assert.ok(Array.isArray(routes.publicPages) && routes.publicPages.length >= 10);
    assert.ok(Array.isArray(routes.extensionlessRoutes) && routes.extensionlessRoutes.includes('widgets'));
    assert.deepEqual(Object.keys(routes.tabs), ['home', 'halal', 'events', 'jumuah']);
    for (const [tabKey, cfg] of Object.entries(routes.tabs)) {
        assert.equal(cfg.titleEn, 'ASM POLIMI', `Tab ${tabKey} top bar should stay 'ASM POLIMI' to avoid hero title duplication`);
    }
    assert.equal(widgets.length, 8);
});

test('shell.js does not reference undeclared subpageFrame', () => {
    const shellJs = fs.readFileSync(path.join(SRC_DIR, 'shell', 'shell.js'), 'utf8');
    assert.doesNotMatch(shellJs, /\bsubpageFrame\b/);
    assert.match(shellJs, /getSubpageFrame\(\)/);
    assert.match(shellJs, /ASMHandleBack/);
    assert.match(shellJs, /asm-subpage-no-dup-title/);
});

test('study-mode.js does not leak duplicate asmLanguageChanged listeners inside setItem hook', () => {
    const studyJs = fs.readFileSync(path.join(SRC_DIR, 'js', 'services', 'study-mode.js'), 'utf8');
    assert.doesNotMatch(studyJs, /addEventListener\(['"]asmLanguageChanged['"]/);
});

test('widgets.js uses ASMNativeApp.showToast fallback safely', () => {
    const widgetsJs = fs.readFileSync(path.join(SRC_DIR, 'pages', 'widgets', 'widgets.js'), 'utf8');
    assert.match(widgetsJs, /ASMNativeApp\.showToast/);
    const bootJs = fs.readFileSync(path.join(SRC_DIR, 'js', 'app', 'boot.js'), 'utf8');
    assert.match(bootJs, /\bshowToast,/);
});

test('cookie banner is hidden inside native Android app', () => {
    const baseCss = fs.readFileSync(path.join(SRC_DIR, 'css', '01-base-shell.css'), 'utf8');
    assert.match(baseCss, /html\.asm-native-app\s+\.cookie-banner-wrap[\s\S]*?display:\s*none\s*!important/);
});

test('bundled www/js/app-bridge.js injects routes and replaces version placeholder', () => {
    const bundle = fs.readFileSync(path.join(WWW_DIR, 'js', 'app-bridge.js'), 'utf8');
    const pkg = JSON.parse(fs.readFileSync(path.join(APP_DIR, 'package.json'), 'utf8'));
    assert.doesNotMatch(bundle, /__ASM_APP_VERSION__/);
    assert.match(bundle, new RegExp(`appDisplayVersion\\s*=\\s*'${pkg.version.replace(/\./g, '\\.')}'`));
    assert.match(bundle, /window\.__ASM_ROUTES__\s*=/);
    assert.doesNotMatch(bundle, /\bsubpageFrame\b/);
});

test('native Java subpackages are clean with no leftover flat store/config classes', () => {
    const javaRoot = path.join(APP_DIR, 'native-android', 'java', 'it', 'asmpolimi', 'app');
    assert.equal(fs.existsSync(path.join(javaRoot, 'PrayerTimesStore.java')), false);
    assert.equal(fs.existsSync(path.join(javaRoot, 'WidgetStyleStore.java')), false);
    assert.equal(fs.existsSync(path.join(javaRoot, 'WidgetConfigActivity.java')), false);

    assert.equal(fs.existsSync(path.join(javaRoot, 'data', 'PrayerTimesStore.java')), true);
    assert.equal(fs.existsSync(path.join(javaRoot, 'data', 'WidgetStyleStore.java')), true);
    assert.equal(fs.existsSync(path.join(javaRoot, 'ui', 'WidgetConfigActivity.java')), true);
    assert.equal(fs.existsSync(path.join(javaRoot, 'ui', 'WidgetPreviewRenderer.java')), true);
    assert.equal(fs.existsSync(path.join(javaRoot, 'util', 'PrayerTimeMath.java')), true);
});

test('UI/IA: Prayer dock label, grouped More sheet (no duplicate top-bar controls), Cookies & My Ticket links', () => {
    const i18n = fs.readFileSync(path.join(SRC_DIR, 'js', 'core', '02-i18n.js'), 'utf8');
    assert.match(i18n, /tab_jumuah:\s*'Prayer'/);
    assert.match(i18n, /tab_jumuah:\s*'Preghiera'/);
    assert.match(i18n, /more_group_worship:/);
    assert.match(i18n, /more_group_community:/);
    assert.match(i18n, /more_group_app:/);
    assert.match(i18n, /more_cookies:/);
    assert.match(i18n, /more_ticket:/);

    const sheets = fs.readFileSync(path.join(SRC_DIR, 'js', 'ui', 'sheets.js'), 'utf8');
    assert.doesNotMatch(sheets, /asm-quick-prefs/);
    assert.match(sheets, /\/ticket\.html/);
    assert.match(sheets, /\/cookies\.html/);
});

test('UI/IA: Home dashboard has 4 unique shortcuts (no bottom-dock duplicates) & segmented tabs exist', () => {
    const dash = fs.readFileSync(path.join(SRC_DIR, 'js', 'features', 'dashboard.js'), 'utf8');
    assert.match(dash, /asm-dash-quick-grid--four/);
    assert.match(dash, /asm-dash-alerts-btn/);
    assert.match(dash, /asm-dash-ramadan-pill/);
    assert.doesNotMatch(dash, /href="\/halal\.html"\s+class="asm-dash-quick-tile/);

    const seg = fs.readFileSync(path.join(SRC_DIR, 'js', 'features', 'segmented-tabs.js'), 'utf8');
    assert.match(seg, /asm-events-seg-bar/);
    assert.match(seg, /asm-prayer-seg-bar/);
    assert.match(seg, /asm-ramadan-seg-bar/);
    assert.match(seg, /initHalalFaqAccordion/);
});

test('UI/IA: Adhkar uses 5 primary tabs with contextual sub-chips', () => {
    const adhkar = fs.readFileSync(path.join(__dirname, '..', 'templates', 'adhkar.html'), 'utf8');
    assert.match(adhkar, /ak-primary-tabs/);
    const primaryBtns = adhkar.match(/class="ak-primary-btn/g) || [];
    assert.equal(primaryBtns.length, 5);
    assert.match(adhkar, /data-cat="ramadan"/);
    assert.match(adhkar, /ASMHandleBack/);
});

test('Daily Ayah widget and preview use non-mirrored RTL ornate brackets (U+FD3F start, U+FD3E end)', () => {
    const widgetJava = fs.readFileSync(path.join(APP_DIR, 'native-android', 'java', 'it', 'asmpolimi', 'app', 'DailyAyahWidget.java'), 'utf8');
    const previewJava = fs.readFileSync(path.join(APP_DIR, 'native-android', 'java', 'it', 'asmpolimi', 'app', 'ui', 'WidgetPreviewRenderer.java'), 'utf8');
    assert.match(widgetJava, /"\\uFD3F "\s*\+\s*ayah\[0\]\s*\+\s*" \\uFD3E"/);
    assert.match(previewJava, /"\\uFD3F [^"]+ \\uFD3E"/);
});
