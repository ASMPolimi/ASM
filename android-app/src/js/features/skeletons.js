// Shimmer skeleton loaders for async events & prayers
    // ------------------------------------------------------------------
    // Shimmer Skeleton Loaders for Async Events & Prayer Times
    // ------------------------------------------------------------------
    function initSkeletonLoaders() {
        const eventsBox = document.getElementById('dynamic-events-container');
        if (eventsBox && eventsBox.children.length === 0) {
            eventsBox.innerHTML = `
                <div class="asm-skeleton-card" aria-hidden="true">
                    <div class="asm-skeleton-line asm-skeleton-pill"></div>
                    <div class="asm-skeleton-line asm-skeleton-title"></div>
                    <div class="asm-skeleton-line asm-skeleton-text"></div>
                    <div class="asm-skeleton-line asm-skeleton-text short"></div>
                </div>
                <div class="asm-skeleton-card" aria-hidden="true">
                    <div class="asm-skeleton-line asm-skeleton-pill"></div>
                    <div class="asm-skeleton-line asm-skeleton-title"></div>
                    <div class="asm-skeleton-line asm-skeleton-text"></div>
                    <div class="asm-skeleton-line asm-skeleton-text short"></div>
                </div>
            `;
        }

        const prayerEls = document.querySelectorAll('.prayer-time');
        prayerEls.forEach((el) => {
            if ((el.textContent || '').includes('--:--')) {
                el.classList.add('asm-time-skeleton');
                const obs = new MutationObserver(() => {
                    if (!(el.textContent || '').includes('--:--')) {
                        el.classList.remove('asm-time-skeleton');
                        obs.disconnect();
                    }
                });
                obs.observe(el, { childList: true, characterData: true, subtree: true });
                setTimeout(() => {
                    el.classList.remove('asm-time-skeleton');
                    obs.disconnect();
                }, 6000);
            }
        });
    }

