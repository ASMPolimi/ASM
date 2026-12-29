// Theme, language, and Qibla helpers
    // ------------------------------------------------------------------
    // Theme, Language, & Qibla Helpers (delegating to website controls)
    // ------------------------------------------------------------------
    function isDarkActive() {
        return document.body.classList.contains('dark-mode');
    }

    function toggleAppDarkMode() {
        triggerHaptic('light');
        const siteBtn = document.querySelector('.nav-links .theme-toggle-btn') || document.querySelector('.theme-toggle-btn');
        if (siteBtn) {
            siteBtn.click();
        } else {
            document.body.classList.toggle('dark-mode');
            try {
                localStorage.setItem('darkMode', String(document.body.classList.contains('dark-mode')));
            } catch (e) { }
        }
        syncTopBarActionsUI();
        if (isShellRoot && window.ASMShell) {
            window.ASMShell.broadcastAllFrames();
        }
    }

    function toggleAppLanguage() {
        triggerHaptic('light');
        const nextLang = getLang() === 'it' ? 'en' : 'it';
        const siteLangBtn = document.querySelector(`[data-lang-choice="${nextLang}"]`);
        if (siteLangBtn) {
            siteLangBtn.click();
        } else {
            try {
                localStorage.setItem('site_lang', nextLang);
                window.currentLang = nextLang;
                if (!isShellRoot) {
                    window.location.reload();
                    return;
                }
            } catch (e) { }
        }
        renderBottomNav();
        syncTopBarActionsUI();
        if (isShellRoot && window.ASMShell) {
            window.ASMShell.broadcastAllFrames();
        }
    }

    function openAppQiblaModal() {
        triggerHaptic('light');
        closeAllSheets();
        if (isShellRoot && window.ASMShell) {
            window.ASMShell.openQiblaInActiveFrame();
            return;
        }
        const trigger = document.getElementById('asm-top-qibla-btn') || document.querySelector('.open-qibla-modal-btn');
        if (trigger) {
            trigger.click();
            return;
        }
        const modal = document.getElementById('qibla-modal');
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

