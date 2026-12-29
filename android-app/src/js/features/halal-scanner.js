// ML Kit native barcode scanner + Recent Scans strip
    // ------------------------------------------------------------------
    // Halal Native Barcode Scanner (ML Kit with html5-qrcode fallback)
    // ------------------------------------------------------------------
    function initHalalNativeScanner() {
        const path = window.location.pathname.toLowerCase();
        if (!path.includes('halal') || path.includes('halal-terms')) return;

        const startBtn = document.getElementById('start-camera-btn');
        if (startBtn && BarcodeScanner && !startBtn.dataset.nativeHooked) {
            startBtn.dataset.nativeHooked = '1';
            let bypassNativeOnce = false;

            startBtn.addEventListener(
                'click',
                async function (e) {
                    if (bypassNativeOnce) {
                        bypassNativeOnce = false;
                        return;
                    }
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    triggerHaptic('light');

                    const errorEl = document.getElementById('scanner-error');
                    if (errorEl) errorEl.classList.add('hidden');

                    try {
                        const perm = await BarcodeScanner.requestPermissions();
                        if (!perm || (perm.camera !== 'granted' && perm.camera !== 'limited')) {
                            if (errorEl) {
                                errorEl.textContent = t('cam_denied');
                                errorEl.classList.remove('hidden');
                            }
                            return;
                        }

                        if (typeof BarcodeScanner.isGoogleBarcodeScannerModuleAvailable === 'function') {
                            const mod = await BarcodeScanner.isGoogleBarcodeScannerModuleAvailable();
                            if (!mod || !mod.available) {
                                if (typeof BarcodeScanner.installGoogleBarcodeScannerModule === 'function') {
                                    await BarcodeScanner.installGoogleBarcodeScannerModule();
                                } else {
                                    throw new Error('ML Kit module unavailable');
                                }
                            }
                        }

                        const result = await BarcodeScanner.scan();
                        const barcode =
                            result &&
                            Array.isArray(result.barcodes) &&
                            result.barcodes[0] &&
                            result.barcodes[0].rawValue;

                        if (barcode) {
                            triggerHaptic('success');
                            const input = document.getElementById('barcode-input');
                            if (input) input.value = barcode;
                            if (typeof window.fetchProductByBarcode === 'function') {
                                window.fetchProductByBarcode(barcode);
                            } else if (typeof window.handleBarcodeSubmit === 'function') {
                                window.handleBarcodeSubmit({ preventDefault() {} });
                            }
                        }
                    } catch (err) {
                        const msg = String((err && (err.message || err)) || '').toLowerCase();
                        if (msg.includes('cancel') || msg.includes('dismiss')) {
                            return;
                        }
                        bypassNativeOnce = true;
                        startBtn.click();
                    }
                },
                true
            );
        }

        ['btn-snap-photo', 'btn-retake-photo'].forEach((btnId) => {
            const camBtn = document.getElementById(btnId);
            if (camBtn && CameraPlugin && !camBtn.dataset.nativePermHooked) {
                camBtn.dataset.nativePermHooked = '1';
                let permVerified = false;
                camBtn.addEventListener(
                    'click',
                    async function (e) {
                        if (permVerified) return;
                        try {
                            const perm = await CameraPlugin.checkPermissions();
                            if (perm && perm.camera === 'granted') {
                                permVerified = true;
                                return;
                            }
                            e.preventDefault();
                            e.stopImmediatePropagation();
                            const req = await CameraPlugin.requestPermissions({ permissions: ['camera'] });
                            if (req && req.camera === 'granted') {
                                permVerified = true;
                                camBtn.click();
                            }
                        } catch (err) { }
                    },
                    true
                );
            }
        });

        initRecentHalalScansUI();
    }

    // ------------------------------------------------------------------
    // Halal Recent Scans Strip (local history for 1-tap grocery re-checks)
    // ------------------------------------------------------------------
    function loadRecentHalalScans() {
        try {
            const arr = JSON.parse(localStorage.getItem(RECENT_HALAL_KEY) || '[]');
            return Array.isArray(arr) ? arr : [];
        } catch (e) {
            return [];
        }
    }

    function saveRecentHalalScan(item) {
        if (!item || !item.code) return;
        try {
            const list = loadRecentHalalScans().filter((x) => x && x.code !== item.code);
            list.unshift(item);
            localStorage.setItem(RECENT_HALAL_KEY, JSON.stringify(list.slice(0, 14)));
        } catch (e) { }
    }

    function renderRecentHalalScansStrip() {
        const cameraTab = document.getElementById('camera-tab');
        if (!cameraTab) return;
        let wrap = document.getElementById('asm-recent-scans-wrap');
        const items = loadRecentHalalScans();
        if (items.length === 0) {
            if (wrap) wrap.remove();
            return;
        }
        if (!wrap) {
            wrap = document.createElement('div');
            wrap.id = 'asm-recent-scans-wrap';
            wrap.className = 'asm-recent-scans-wrap';
            cameraTab.appendChild(wrap);
        }
        const escape = (s) =>
            String(s || '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;');

        wrap.innerHTML = `
            <div class="asm-recent-scans-head">
                <span>${t('recent_scans_title')}</span>
                <button type="button" class="asm-recent-clear-btn" id="asm-recent-clear-btn">${t('recent_scans_clear')}</button>
            </div>
            <div class="asm-recent-scans-list">
                ${items
                    .map((it) => {
                        const dotClass =
                            it.status === 'halal'
                                ? 'is-halal'
                                : it.status === 'mashbuh'
                                ? 'is-mashbuh'
                                : it.status === 'haram'
                                ? 'is-haram'
                                : '';
                        const label = escape((it.name || it.code).slice(0, 26));
                        return `<button type="button" class="asm-recent-chip" data-barcode="${escape(it.code)}">
                            <span class="asm-recent-dot ${dotClass}"></span>
                            <span>${label}</span>
                        </button>`;
                    })
                    .join('')}
            </div>
        `;

        const clearBtn = wrap.querySelector('#asm-recent-clear-btn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                triggerHaptic('light');
                try {
                    localStorage.removeItem(RECENT_HALAL_KEY);
                } catch (e) { }
                wrap.remove();
            });
        }

        wrap.querySelectorAll('.asm-recent-chip').forEach((chip) => {
            chip.addEventListener('click', () => {
                const code = chip.getAttribute('data-barcode');
                if (!code) return;
                triggerHaptic('light');
                const input = document.getElementById('barcode-input');
                if (input) input.value = code;
                if (typeof window.fetchProductByBarcode === 'function') {
                    window.fetchProductByBarcode(code);
                } else if (typeof window.handleBarcodeSubmit === 'function') {
                    window.handleBarcodeSubmit({ preventDefault() {} });
                }
            });
        });
    }

    function initRecentHalalScansUI() {
        renderRecentHalalScansStrip();
        const resultsDiv = document.getElementById('scanner-results');
        if (!resultsDiv || resultsDiv.dataset.recentObserved) return;
        resultsDiv.dataset.recentObserved = '1';

        const observer = new MutationObserver(() => {
            if (resultsDiv.classList.contains('hidden')) return;
            const last = window._lastHalalResult && window._lastHalalResult.product;
            const code =
                (last && (last.code || last.barcode || last._id)) ||
                (document.getElementById('barcode-input') && document.getElementById('barcode-input').value.trim()) ||
                '';
            if (!code || !/^\d{4,32}$/.test(String(code))) return;
            const name = String((last && (last.product_name || last.product_name_it || last.product_name_en)) || code).trim();
            let status = 'unknown';
            if (resultsDiv.querySelector('.status-halal')) status = 'halal';
            else if (resultsDiv.querySelector('.status-mashbuh')) status = 'mashbuh';
            else if (resultsDiv.querySelector('.status-haram')) status = 'haram';

            saveRecentHalalScan({ code: String(code), name: name || String(code), status });
            renderRecentHalalScansStrip();
        });
        observer.observe(resultsDiv, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    }

