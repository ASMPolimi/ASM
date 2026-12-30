// Native Share polyfill & reliable ticket QR saver
    // ------------------------------------------------------------------
    // Native Share Sheet & Reliable Ticket QR Saving
    // ------------------------------------------------------------------
    function toPublicShareUrl(rawUrl) {
        if (!rawUrl) return undefined;
        try {
            const u = new URL(rawUrl, window.location.href);
            if (u.hostname === APP_HOST) {
                u.protocol = 'https:';
                u.hostname = 'asmpolimi.it';
                u.port = '';
                let p = u.pathname.replace(/\/index\.html$/i, '/').replace(/\.html$/i, '');
                if (p === '/index') p = '/';
                const sp = new URLSearchParams(u.search);
                if (p === '/event' && sp.has('slug')) {
                    const slug = sp.get('slug');
                    sp.delete('slug');
                    p = `/event/${encodeURIComponent(slug)}`;
                    const rem = sp.toString();
                    u.search = rem ? `?${rem}` : '';
                }
                u.pathname = p || '/';
            }
            return u.href;
        } catch (e) {
            return rawUrl;
        }
    }

    async function nativeShare(data) {
        try {
            if (SharePlugin && typeof SharePlugin.share === 'function') {
                await SharePlugin.share({
                    title: data.title || 'ASM Polimi',
                    text: data.text || '',
                    url: toPublicShareUrl(data.url),
                    files: data.files || undefined,
                    dialogTitle: data.title || 'Share'
                });
                return true;
            }
        } catch (e) {
            const msg = String((e && (e.message || e)) || '').toLowerCase();
            if (msg.includes('cancel')) return true;
        }
        return false;
    }

    function installNativeSharePolyfill() {
        if (!SharePlugin || typeof SharePlugin.share !== 'function') return;
        try {
            navigator.canShare = function (data) {
                if (!data || typeof data !== 'object') return false;
                if (Array.isArray(data.files) && data.files.length > 0) {
                    return !!(FilesystemPlugin && typeof FilesystemPlugin.writeFile === 'function');
                }
                return !!(data.title || data.text || data.url);
            };
            navigator.share = async function (data) {
                const payload = data || {};
                const shareOpts = {
                    title: payload.title || document.title || 'ASM Polimi',
                    text: payload.text || '',
                    dialogTitle: payload.title || 'Share'
                };
                if (Array.isArray(payload.files) && payload.files.length > 0 &&
                    FilesystemPlugin && typeof FilesystemPlugin.writeFile === 'function') {
                    const uris = [];
                    for (let i = 0; i < payload.files.length; i++) {
                        const file = payload.files[i];
                        if (!file) continue;
                        const b64 = await blobToBase64Data(file);
                        const rawName = String(file.name || `asm-share-${i}.png`).replace(/[^a-zA-Z0-9._-]/g, '_');
                        const cacheRes = await FilesystemPlugin.writeFile({
                            path: `${Date.now()}-${rawName}`,
                            data: b64,
                            directory: 'CACHE'
                        });
                        if (cacheRes && cacheRes.uri) uris.push(cacheRes.uri);
                    }
                    if (uris.length > 0) {
                        shareOpts.files = uris;
                        if (payload.url) {
                            const pubUrl = toPublicShareUrl(payload.url);
                            if (pubUrl && !shareOpts.text.includes(pubUrl)) {
                                shareOpts.text = shareOpts.text ? `${shareOpts.text}\n${pubUrl}` : pubUrl;
                            }
                        }
                    } else if (payload.url) {
                        shareOpts.url = toPublicShareUrl(payload.url);
                    }
                } else if (payload.url || !payload.files) {
                    shareOpts.url = toPublicShareUrl(payload.url || window.location.href);
                }
                await SharePlugin.share(shareOpts);
            };
        } catch (e) { }
    }

    async function saveImageBlob(blob, filename) {
        if (!blob) return false;
        const safeName = String(filename || `ASM-Polimi-${Date.now()}.png`).replace(/[^a-zA-Z0-9._-]/g, '_');
        try {
            const base64 = await blobToBase64Data(blob);
            if (FilesystemPlugin && typeof FilesystemPlugin.writeFile === 'function') {
                try {
                    await FilesystemPlugin.writeFile({
                        path: safeName,
                        data: base64,
                        directory: 'DOCUMENTS'
                    });
                } catch (e) { }
                const cacheRes = await FilesystemPlugin.writeFile({
                    path: `${Date.now()}-${safeName}`,
                    data: base64,
                    directory: 'CACHE'
                });
                triggerHaptic('success');
                showToast(currentLang === 'it' ? '✓ Immagine salvata!' : '✓ Image saved!', 2600);
                if (SharePlugin && cacheRes && cacheRes.uri) {
                    await SharePlugin.share({
                        title: 'ASM Polimi',
                        files: [cacheRes.uri],
                        dialogTitle: currentLang === 'it' ? 'Salva o Condividi' : 'Save or Share'
                    }).catch(() => { });
                }
                return true;
            }
        } catch (e) { }
        return false;
    }

    async function blobToBase64Data(blob) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                const res = String(reader.result || '');
                const comma = res.indexOf(',');
                resolve(comma >= 0 ? res.slice(comma + 1) : res);
            };
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
    }

    async function renderTicketCardBase64(info) {
        const img = info && info.qrImgEl && info.qrImgEl.complete && info.qrImgEl.naturalWidth > 0
            ? info.qrImgEl
            : null;
        if (!img) return null;
        try {
            const canvas = document.createElement('canvas');
            canvas.width = 760;
            canvas.height = 980;
            const ctx = canvas.getContext('2d');
            if (!ctx) return null;

            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(0, 0, 760, 980);
            ctx.fillStyle = '#124a61';
            ctx.fillRect(40, 40, 680, 170);
            ctx.fillStyle = '#fbbf24';
            ctx.font = 'bold 20px sans-serif';
            ctx.fillText('ASM POLIMI • EVENT PASS', 76, 92);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 30px sans-serif';
            ctx.fillText(String(info.eventTitle || 'ASM Event').slice(0, 38), 76, 140);
            ctx.fillStyle = '#cbd5e1';
            ctx.font = '18px sans-serif';
            ctx.fillText(String(info.eventDetails || '').slice(0, 54), 76, 178);

            ctx.fillStyle = '#ffffff';
            ctx.fillRect(40, 210, 680, 720);
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 2;
            ctx.strokeRect(40, 40, 680, 890);

            ctx.drawImage(img, 170, 260, 420, 420);

            ctx.fillStyle = '#0f172a';
            ctx.textAlign = 'center';
            ctx.font = 'bold 28px sans-serif';
            ctx.fillText(String(info.personLabel || info.attendeeName || '').slice(0, 40), 380, 740);
            if (info.codeLabel || info.token) {
                ctx.fillStyle = '#475569';
                ctx.font = 'bold 22px monospace';
                ctx.fillText(String(info.codeLabel || info.token), 380, 785);
            }
            ctx.fillStyle = '#64748b';
            ctx.font = '17px sans-serif';
            ctx.fillText('Present this QR code at ASM Polimi check-in', 380, 855);

            const dataUrl = canvas.toDataURL('image/png');
            const comma = dataUrl.indexOf(',');
            return comma >= 0 ? dataUrl.slice(comma + 1) : null;
        } catch (e) {
            return null;
        }
    }

    async function saveTicketImageNative(info) {
        if (!info || (!info.qrUrl && !info.qrImgEl)) return 'error';
        try {
            const safeToken = String(info.token || 'ticket').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'ticket';
            const filename = `ASM-Ticket-${safeToken}.png`;

            let base64 = await renderTicketCardBase64(info);
            if (!base64 && info.qrUrl) {
                const res = await fetch(info.qrUrl);
                if (!res.ok) throw new Error('QR fetch failed');
                const blob = await res.blob();
                base64 = await blobToBase64Data(blob);
            }
            if (!base64) throw new Error('Ticket render unavailable');

            if (FilesystemPlugin && typeof FilesystemPlugin.writeFile === 'function') {
                // Save permanent copy to Documents/
                try {
                    await FilesystemPlugin.writeFile({
                        path: filename,
                        data: base64,
                        directory: 'DOCUMENTS'
                    });
                } catch (e) { }

                // Write temp file in Cache/ and open native Share sheet so user can Save to Photos or share
                const cacheRes = await FilesystemPlugin.writeFile({
                    path: filename,
                    data: base64,
                    directory: 'CACHE'
                });
                triggerHaptic('success');
                showToast(t('ticket_saved_native'), 3200);
                if (SharePlugin && cacheRes && cacheRes.uri) {
                    await SharePlugin.share({
                        title: info.eventTitle || 'ASM Polimi Ticket',
                        text: [info.eventTitle, info.eventDetails, info.personLabel].filter(Boolean).join('\n'),
                        files: [cacheRes.uri],
                        dialogTitle: 'Save or Share Ticket'
                    }).catch(() => {});
                }
                return 'downloaded';
            }
        } catch (err) {
            showToast(t('ticket_save_fail'), 2800);
            return 'error';
        }
        return 'error';
    }

    function installNativeTicketSaver() {
        const path = (window.location.pathname || '').toLowerCase();
        if (!path.includes('ticket') && !path.includes('event-register')) return;
        const applyOverride = () => {
            if (window.saveEventTicketImage && window.saveEventTicketImage._asmNativeWrapped) return;
            const wrapped = async function (info) {
                return saveTicketImageNative(info);
            };
            wrapped._asmNativeWrapped = true;
            window.saveEventTicketImage = wrapped;
        };
        applyOverride();
        setTimeout(applyOverride, 300);
        setTimeout(applyOverride, 1200);
    }

