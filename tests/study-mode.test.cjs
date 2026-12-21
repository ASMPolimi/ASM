const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

process.env.TZ = 'Europe/Rome';
const root = path.join(__dirname, '..');

function createStudyMode(template, initialStorage = {}, initialTime = '2026-12-20T22:59:50Z') {
    const markup = readFileSync(path.join(root, 'templates', template), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
    const source = readFileSync(path.join(root, 'js', 'main.js'), 'utf8');
    const start = source.indexOf('    (function initStudyMode() {');
    const end = source.indexOf('\n    })();', start) + '\n    })();'.length;
    assert.ok(start >= 0 && end > start);
    let now = Date.parse(initialTime);
    const intervals = new Map();
    let nextTimer = 1;
    const storage = new Map(Object.entries(initialStorage));
    const localStorage = {
        getItem: key => storage.has(key) ? storage.get(key) : null,
        setItem: (key, value) => storage.set(key, String(value))
    };
    class FakeDate extends Date {
        constructor(...args) { super(...(args.length ? args : [now])); }
        static now() { return now; }
    }
    class Element {
        constructor(attributes = {}) {
            this.attributes = attributes;
            this.value = '';
            this.checked = false;
            this.dataset = {};
            this.style = { setProperty() {}, removeProperty() {} };
            this.listeners = {};
            const classes = new Set((attributes.class || '').split(/\s+/).filter(Boolean));
            this.classList = {
                contains: name => classes.has(name),
                add: name => classes.add(name),
                remove: name => classes.delete(name),
                toggle: (name, force) => {
                    if (force === undefined ? !classes.has(name) : force) classes.add(name);
                    else classes.delete(name);
                }
            };
        }
        addEventListener(type, callback) { this.listeners[type] = callback; }
        getAttribute(name) { return this.attributes[name] ?? null; }
        setAttribute(name, value) { this.attributes[name] = String(value); }
        removeAttribute(name) { delete this.attributes[name]; }
        querySelector() { return null; }
        replaceChildren() {}
        appendChild() {}
        contains() { return false; }
    }
    const elements = Object.fromEntries([...markup.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => [id, new Element()]));
    const settings = [...markup.matchAll(/<(?:input|select)\b[^>]*\bid="(study-set-[^"]+)"[^>]*>/g)]
        .map(([, id]) => elements[id]);
    const presets = [...markup.matchAll(/<button\b([^>]*class="[^"]*\bstudy-mode-preset\b[^"]*"[^>]*)>/g)]
        .map(([, attributes]) => new Element(Object.fromEntries(
            [...attributes.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value])
        )));
    const document = {
        title: 'Test',
        visibilityState: 'visible',
        body: { style: {} },
        getElementById: id => elements[id] || null,
        querySelectorAll: selector => {
            if (selector === '#study-settings-drawer input, #study-settings-drawer select') return settings;
            if (selector === '.study-mode-preset') return presets;
            if (selector === '.study-mode-preset[data-pomo-type="focus"]') return presets.filter(el => el.getAttribute('data-pomo-type') === 'focus');
            return [];
        },
        querySelector: selector => {
            if (selector === '.study-mode-preset[data-pomo-type="break"]:not([data-pomo-long="1"])') return presets.find(el => el.getAttribute('data-pomo-type') === 'break' && el.getAttribute('data-pomo-long') !== '1');
            if (selector === '.study-mode-preset[data-pomo-type="break"][data-pomo-long="1"]') return presets.find(el => el.getAttribute('data-pomo-long') === '1');
            return null;
        },
        addEventListener() {},
        createElement: () => new Element()
    };
    const window = { location: { search: '' }, addEventListener() {} };
    const context = vm.createContext({
        window, document, localStorage, navigator: {}, Date: FakeDate, Intl, URLSearchParams, console,
        setInterval: callback => { const id = nextTimer++; intervals.set(id, callback); return id; },
        clearInterval: id => intervals.delete(id),
        setTimeout: () => nextTimer++, clearTimeout() {}
    });
    vm.runInContext(source.slice(start, end), context);
    return {
        elements, storage, window, presets,
        setTime: value => { now = Date.parse(value); },
        tick: () => [...intervals.values()].forEach(callback => callback()),
        change: (id, value) => {
            elements[id].value = value;
            elements[id].listeners.change();
        }
    };
}

for (const template of ['index.html', 'jumuah.html']) {
    test(`${template}: settings preserve a paused timer and its saved progress`, () => {
        const saved = JSON.stringify({ running: false, remainingSec: 1200, durationSec: 1500, type: 'focus' });
        const study = createStudyMode(template, { asm_pomo_state: saved });
        assert.equal(study.elements['study-pomo-display'].textContent, '20:00');
        study.change('study-set-theme', 'indigo');
        assert.equal(study.elements['study-pomo-display'].textContent, '20:00');
        study.change('study-set-focus-min', '30');
        assert.equal(study.elements['study-pomo-display'].textContent, '20:00');
        assert.equal(JSON.parse(study.storage.get('asm_pomo_state')).remainingSec, 1200);
        const reloaded = createStudyMode(template, Object.fromEntries(study.storage));
        assert.equal(reloaded.elements['study-pomo-display'].textContent, '20:00');
    });

    test(`${template}: a new timer uses a changed duration and persists it`, () => {
        const study = createStudyMode(template);
        study.change('study-set-focus-min', '30');
        assert.equal(study.elements['study-pomo-display'].textContent, '30:00');
        assert.equal(JSON.parse(study.storage.get('asm_pomo_state')).durationSec, 1800);
        const reloaded = createStudyMode(template, Object.fromEntries(study.storage));
        assert.equal(reloaded.elements['study-pomo-display'].textContent, '30:00');
    });

    test(`${template}: appearance settings preserve an unstarted deep-focus preset`, () => {
        const study = createStudyMode(template);
        const deep = study.presets.find(el => el.getAttribute('data-pomo-min') === '50');
        deep.listeners.click();
        assert.equal(study.elements['study-pomo-display'].textContent, '50:00');
        study.change('study-set-theme', 'indigo');
        assert.equal(study.elements['study-pomo-display'].textContent, '50:00');
    });

    test(`${template}: daily totals refresh across midnight without completing a timer`, () => {
        const study = createStudyMode(template, {
            'asm_pomo_sessions_2026-12-20': '2',
            'asm_pomo_minutes_2026-12-20': '50'
        });
        assert.match(study.elements['study-sessions-count'].textContent, /2 sessions · 50m today/);
        study.setTime('2026-12-20T23:00:01Z');
        study.window.syncStudyModeLiveUI();
        assert.match(study.elements['study-sessions-count'].textContent, /0 sessions · 0m today/);
    });

    test(`${template}: completion after midnight updates the local day's counters`, () => {
        const saved = JSON.stringify({
            running: true, endAt: Date.parse('2026-12-20T23:00:10Z'),
            remainingSec: 20, durationSec: 1500, type: 'focus'
        });
        const study = createStudyMode(template, {
            asm_pomo_state: saved,
            'asm_pomo_sessions_2026-12-20': '4',
            'asm_pomo_minutes_2026-12-20': '100',
            'asm_pomo_cycle_2026-12-20': '3',
            'asm_pomo_sessions_2026-12-21': '2',
            'asm_pomo_minutes_2026-12-21': '50',
            'asm_pomo_cycle_2026-12-21': '1'
        });
        study.setTime('2026-12-20T23:00:11Z');
        study.tick();
        assert.equal(study.storage.get('asm_pomo_sessions_2026-12-20'), '4');
        assert.equal(study.storage.get('asm_pomo_sessions_2026-12-21'), '3');
        assert.equal(study.storage.get('asm_pomo_minutes_2026-12-21'), '75');
        assert.equal(study.storage.get('asm_pomo_cycle_2026-12-21'), '2');
        assert.equal(JSON.parse(study.storage.get('asm_pomo_history'))[0].date, '2026-12-21');
        assert.match(study.elements['study-sessions-count'].textContent, /3 sessions · 75m today/);
        const reloaded = createStudyMode(template, Object.fromEntries(study.storage), '2026-12-20T23:00:11Z');
        assert.match(reloaded.elements['study-sessions-count'].textContent, /3 sessions · 75m today/);
    });
}
