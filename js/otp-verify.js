/**
 * ASM Polimi — Inline WhatsApp OTP Verification (with Automatic Email Fallback)
 * Shared by /event-register and /register.
 */
(function () {
    'use strict';

    function getApiBases() {
        const host = window.location.hostname || '';
        const isLocal = host === 'localhost' || host === '127.0.0.1';
        return isLocal
            ? ['', 'https://admin.asmpolimi.it']
            : ['https://admin.asmpolimi.it', '', 'https://asmpolimi.onrender.com'];
    }

    async function apiFetchJson(path, options) {
        const bases = getApiBases();
        let lastResp = null;
        for (const base of bases) {
            const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
            const timer = controller ? setTimeout(() => controller.abort(), 10000) : null;
            try {
                const res = await fetch(base + path, Object.assign({}, options, controller ? { signal: controller.signal } : {}));
                const data = await res.json().catch(() => null);
                if (data) return { ok: res.ok, status: res.status, data };
                lastResp = { ok: res.ok, status: res.status, data: null };
            } catch (e) { }
            finally { if (timer) clearTimeout(timer); }
        }
        return lastResp || { ok: false, status: 0, data: { success: false, message: 'Network error. Please try again.' } };
    }

    window.createAsmOtpVerifier = function createAsmOtpVerifier(opts) {
        const container = document.getElementById(opts.containerId);
        const phoneEl = document.getElementById(opts.phoneInputId);
        const emailEl = document.getElementById(opts.emailInputId);
        const purpose = opts.purpose || 'event_register';
        const getLang = opts.getLang || (() => window.currentLang || localStorage.getItem('site_lang') || 'en');

        let enabled = false;
        let whatsappAvailable = false;
        let activeChannel = 'whatsapp';
        let verifiedToken = '';
        let verifiedChannel = '';
        let verifiedContact = '';
        let editingContact = false;
        let cooldownSec = 0;
        let cooldownTimer = null;

        const t = () => {
            const isIt = String(getLang()).toLowerCase().startsWith('it');
            if (isIt) {
                return {
                    title: whatsappAvailable ? '📲 Verifica rapida richiesta' : '✉️ Verifica Email richiesta',
                    sub: whatsappAvailable
                        ? 'Conferma il tuo numero WhatsApp con un codice a 6 cifre (oppure verifica via Email).'
                        : 'Conferma il tuo indirizzo email con un codice di verifica a 6 cifre.',
                    btnWa: '📲 Invia codice WhatsApp',
                    btnEm: '✉️ Invia codice via Email',
                    altEm: 'Usa invece verifica via Email',
                    altWa: 'Usa invece WhatsApp',
                    codePlaceholder: 'Codice a 6 cifre',
                    btnVerify: 'Verifica',
                    verifiedWa: '✅ Numero WhatsApp verificato',
                    verifiedEm: '✅ Email verificata',
                    change: 'Cambia',
                    sendingTo: 'Invio a:',
                    edit: '✏️ Modifica',
                    save: 'Salva',
                    missingContact: '(non inserito)',
                    errNeedVerify: whatsappAvailable
                        ? 'Verifica il tuo numero WhatsApp (o la tua email) con il codice a 6 cifre prima di continuare.'
                        : 'Verifica il tuo indirizzo email con il codice a 6 cifre prima di continuare.',
                    sending: 'Invio...',
                    verifying: 'Verifica...'
                };
            }
            return {
                title: whatsappAvailable ? '📲 Quick Verification Required' : '✉️ Email Verification Required',
                sub: whatsappAvailable
                    ? 'Confirm your WhatsApp number with a 6-digit code (or use Email verification instead).'
                    : 'Confirm your email address with a 6-digit verification code.',
                btnWa: '📲 Send WhatsApp Code',
                btnEm: '✉️ Send Email Code',
                altEm: 'Verify via Email instead',
                altWa: 'Use WhatsApp instead',
                codePlaceholder: '6-digit code',
                btnVerify: 'Verify',
                verifiedWa: '✅ WhatsApp number verified',
                verifiedEm: '✅ Email verified',
                change: 'Change',
                sendingTo: 'Sending to:',
                edit: '✏️ Edit',
                save: 'Save',
                missingContact: '(not entered)',
                errNeedVerify: whatsappAvailable
                    ? 'Please verify your WhatsApp number (or email) with the 6-digit code before continuing.'
                    : 'Please verify your email address with the 6-digit code before continuing.',
                sending: 'Sending...',
                verifying: 'Verifying...'
            };
        };

        function resetVerification(silent) {
            if (!verifiedToken) return;
            verifiedToken = '';
            verifiedChannel = '';
            verifiedContact = '';
            if (!silent) render();
        }

        function startCooldown(sec) {
            cooldownSec = Math.max(0, Number(sec) || 60);
            if (cooldownTimer) clearInterval(cooldownTimer);
            cooldownTimer = setInterval(() => {
                cooldownSec -= 1;
                if (cooldownSec <= 0) {
                    clearInterval(cooldownTimer);
                    cooldownTimer = null;
                }
                updateSendButtonState();
            }, 1000);
            updateSendButtonState();
        }

        function updateSendButtonState() {
            if (!container) return;
            const btn = container.querySelector('.asm-otp-send-btn');
            if (!btn) return;
            const tr = t();
            if (cooldownSec > 0) {
                btn.disabled = true;
                btn.textContent = `${activeChannel === 'whatsapp' ? '📲' : '✉️'} ${cooldownSec}s`;
            } else {
                btn.disabled = false;
                btn.textContent = activeChannel === 'whatsapp' ? tr.btnWa : tr.btnEm;
            }
        }

        function setStatus(msg, isError) {
            if (!container) return;
            const el = container.querySelector('.asm-otp-status');
            if (!el) return;
            el.textContent = msg || '';
            el.classList.toggle('is-error', Boolean(isError));
            el.classList.toggle('is-success', !isError && Boolean(msg));
            el.style.display = msg ? 'block' : 'none';
        }

        function render() {
            if (!container) return;
            if (!enabled) {
                container.classList.add('hidden');
                container.innerHTML = '';
                return;
            }
            container.classList.remove('hidden');
            const tr = t();

            if (verifiedToken) {
                const badgeText = verifiedChannel === 'whatsapp' ? tr.verifiedWa : tr.verifiedEm;
                container.innerHTML = `
                    <div class="asm-otp-verified-box">
                        <span class="asm-otp-verified-text">${badgeText}</span>
                        <button type="button" class="asm-otp-reset-btn">${tr.change}</button>
                    </div>
                `;
                container.querySelector('.asm-otp-reset-btn')?.addEventListener('click', () => resetVerification(false));
                return;
            }

            const sendLabel = activeChannel === 'whatsapp' ? tr.btnWa : tr.btnEm;
            const altLabel = activeChannel === 'whatsapp' ? tr.altEm : (whatsappAvailable ? tr.altWa : '');
            const targetInput = activeChannel === 'whatsapp' ? phoneEl : emailEl;
            const currentTargetVal = (targetInput ? targetInput.value.trim() : '');
            const safeVal = currentTargetVal.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

            const contactHtml = editingContact
                ? `<div class="asm-otp-edit-row">
                        <input type="${activeChannel === 'whatsapp' ? 'tel' : 'email'}" class="asm-otp-edit-input" aria-label="${activeChannel === 'whatsapp' ? 'WhatsApp number' : 'Email address'}" value="${safeVal}" placeholder="${activeChannel === 'whatsapp' ? '+39 340 123 4567' : 'name@mail.polimi.it'}">
                        <button type="button" class="asm-otp-save-contact-btn btn btn-primary">${tr.save}</button>
                   </div>`
                : `<div class="asm-otp-dest-row">
                        <span class="asm-otp-dest-label">
                            <span class="asm-otp-dest-prefix">${tr.sendingTo}</span>
                            <strong class="asm-otp-dest-val">${safeVal || tr.missingContact}</strong>
                        </span>
                        <button type="button" class="asm-otp-edit-contact-btn">${tr.edit}</button>
                   </div>`;

            container.innerHTML = `
                <div class="asm-otp-card">
                    <div class="asm-otp-title">${tr.title}</div>
                    <div class="asm-otp-sub">${tr.sub}</div>
                    ${contactHtml}
                    <div class="asm-otp-actions">
                        <button type="button" class="asm-otp-send-btn btn btn-primary">${sendLabel}</button>
                        ${altLabel ? `<button type="button" class="asm-otp-switch-btn">${altLabel}</button>` : ''}
                    </div>
                    <div class="asm-otp-code-row" style="display:none;">
                        <input type="text" class="asm-otp-code-input" aria-label="${tr.codePlaceholder}" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="${tr.codePlaceholder}">
                        <button type="button" class="asm-otp-verify-btn btn">${tr.btnVerify}</button>
                    </div>
                    <div class="asm-otp-status" role="status" aria-live="polite" style="display:none;"></div>
                </div>
            `;

            container.querySelector('.asm-otp-edit-contact-btn')?.addEventListener('click', () => {
                editingContact = true;
                render();
                container.querySelector('.asm-otp-edit-input')?.focus();
            });
            const commitContactEdit = () => {
                const inp = container.querySelector('.asm-otp-edit-input');
                if (inp && targetInput) {
                    targetInput.value = inp.value.trim();
                    targetInput.dispatchEvent(new Event('input', { bubbles: true }));
                    targetInput.dispatchEvent(new Event('change', { bubbles: true }));
                    if (typeof opts.onContactUpdated === 'function') opts.onContactUpdated();
                }
                editingContact = false;
                render();
            };
            container.querySelector('.asm-otp-save-contact-btn')?.addEventListener('click', commitContactEdit);
            container.querySelector('.asm-otp-edit-input')?.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') { e.preventDefault(); commitContactEdit(); }
            });

            container.querySelector('.asm-otp-switch-btn')?.addEventListener('click', () => {
                activeChannel = activeChannel === 'whatsapp' ? 'email' : 'whatsapp';
                editingContact = false;
                render();
            });

            container.querySelector('.asm-otp-send-btn')?.addEventListener('click', async () => {
                const sendBtn = container.querySelector('.asm-otp-send-btn');
                const trNow = t();
                if (sendBtn) { sendBtn.disabled = true; sendBtn.textContent = trNow.sending; }
                setStatus('', false);

                const res = await apiFetchJson('/api/otp/send', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        purpose,
                        channel: activeChannel,
                        phone: phoneEl ? phoneEl.value.trim() : '',
                        email: emailEl ? emailEl.value.trim() : '',
                        lang: getLang()
                    })
                });

                if (res.ok && res.data && res.data.success) {
                    activeChannel = res.data.channel || activeChannel;
                    const row = container.querySelector('.asm-otp-code-row');
                    if (row) row.style.display = 'flex';
                    container.querySelector('.asm-otp-code-input')?.focus();
                    setStatus(res.data.message || 'Code sent!', false);
                    startCooldown(res.data.cooldown || 60);
                } else {
                    if (sendBtn) sendBtn.disabled = false;
                    updateSendButtonState();
                    setStatus((res.data && res.data.message) || 'Could not send verification code.', true);
                    if (res.data && res.data.retry_after) startCooldown(res.data.retry_after);
                }
            });

            container.querySelector('.asm-otp-verify-btn')?.addEventListener('click', async () => {
                const verifyBtn = container.querySelector('.asm-otp-verify-btn');
                const codeInp = container.querySelector('.asm-otp-code-input');
                const code = (codeInp ? codeInp.value : '').replace(/\D/g, '');
                const trNow = t();
                if (verifyBtn) { verifyBtn.disabled = true; verifyBtn.textContent = trNow.verifying; }
                setStatus('', false);

                const res = await apiFetchJson('/api/otp/verify', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        purpose,
                        channel: activeChannel,
                        phone: phoneEl ? phoneEl.value.trim() : '',
                        email: emailEl ? emailEl.value.trim() : '',
                        code,
                        lang: getLang()
                    })
                });

                if (res.ok && res.data && res.data.success && res.data.verified_token) {
                    verifiedToken = res.data.verified_token;
                    verifiedChannel = res.data.channel || activeChannel;
                    verifiedContact = res.data.destination || '';
                    render();
                } else {
                    if (verifyBtn) { verifyBtn.disabled = false; verifyBtn.textContent = trNow.btnVerify; }
                    setStatus((res.data && res.data.message) || 'Invalid code.', true);
                }
            });

            updateSendButtonState();
        }

        function syncDisplayedContact() {
            if (!container || !enabled || editingContact) return;
            const destVal = container.querySelector('.asm-otp-dest-val');
            if (!destVal) return;
            const targetInput = activeChannel === 'whatsapp' ? phoneEl : emailEl;
            const val = targetInput ? targetInput.value.trim() : '';
            destVal.textContent = val || t().missingContact;
        }

        // Invalidate verified token or refresh displayed destination without wiping open code input
        phoneEl?.addEventListener('input', () => {
            if (verifiedChannel === 'whatsapp') resetVerification(false);
            else if (activeChannel === 'whatsapp') syncDisplayedContact();
        });
        emailEl?.addEventListener('input', () => {
            if (verifiedChannel === 'email') resetVerification(false);
            else if (activeChannel === 'email') syncDisplayedContact();
        });

        async function init() {
            const res = await apiFetchJson('/api/otp/config', { cache: 'no-store' });
            if (res.ok && res.data && res.data.success) {
                enabled = Boolean(res.data.enabled);
                whatsappAvailable = Boolean(res.data.whatsapp_available);
                activeChannel = whatsappAvailable ? 'whatsapp' : 'email';
                render();
            }
        }

        init();

        return {
            isRequired: () => enabled,
            isSatisfied: () => !enabled || Boolean(verifiedToken),
            getToken: () => verifiedToken,
            getErrorMessage: () => t().errNeedVerify,
            refreshLanguage: () => render(),
            refreshContact: () => { if (!editingContact) render(); }
        };
    };
})();
