// eQuant homepage

(() => {
    'use strict';

    document.getElementById('year').textContent = new Date().getFullYear();

    // Mobile menu
    const menuBtn = document.querySelector('.menu-btn');
    const menu = document.getElementById('mobile-menu');
    const setMenu = open => {
        document.documentElement.classList.toggle('menu-open', open);
        menu.hidden = !open;
        menuBtn.setAttribute('aria-expanded', String(open));
        menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    menuBtn.addEventListener('click', () => setMenu(menu.hidden));
    menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
    addEventListener('keydown', e => {
        if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); }
    });
    matchMedia('(min-width: 981px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

    // Dialogs
    // Enlarged images open fitted to the screen and are never stretched past their real
    // size (no blur). When the image is larger than the screen, tapping it toggles actual
    // size (every pixel sharp, pan to look around) and back to fit.
    const sizeLightbox = dialog => {
        const media = dialog.querySelector('.lightbox-media');
        const img = media.querySelector('img');
        const hint = dialog.querySelector('.lightbox-hint');
        if (!img.naturalWidth) return;
        dialog.classList.remove('is-wide', 'is-actual');
        img.style.width = '';
        const fits = img.naturalWidth <= media.clientWidth - 32 && img.naturalHeight <= window.innerHeight - 110;
        dialog.classList.toggle('can-zoom', !fits);
        if (hint) hint.textContent = fits ? '' : 'Tap the image for full size.';
        media.scrollLeft = 0;
        media.scrollTop = 0;
    };
    const toggleActual = (dialog, e) => {
        if (!dialog.classList.contains('can-zoom')) return;
        const media = dialog.querySelector('.lightbox-media');
        const img = media.querySelector('img');
        const hint = dialog.querySelector('.lightbox-hint');
        const box = img.getBoundingClientRect();
        // Keep the tapped spot in view when zooming in.
        const fx = Math.min(Math.max((e.clientX - box.left) / box.width, 0), 1);
        const fy = Math.min(Math.max((e.clientY - box.top) / box.height, 0), 1);
        const actual = dialog.classList.toggle('is-actual');
        if (hint) hint.textContent = actual ? 'Drag or scroll to look around. Tap to fit.' : 'Tap the image for full size.';
        media.scrollLeft = actual ? Math.max(0, img.naturalWidth * fx - media.clientWidth / 2) : 0;
        media.scrollTop = actual ? Math.max(0, img.naturalHeight * fy - media.clientHeight / 2) : 0;
    };
    const openDialog = dialog => {
        dialog.showModal();
        const img = dialog.querySelector('.lightbox-media img');
        if (img.complete) sizeLightbox(dialog);
        else img.addEventListener('load', () => sizeLightbox(dialog), { once: true });
    };
    document.querySelectorAll('dialog.lightbox').forEach(dialog => {
        dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
        dialog.addEventListener('click', e => {
            if (e.target === dialog || e.target.classList.contains('lightbox-media')) dialog.close();
        });
        dialog.querySelector('.lightbox-media img').addEventListener('click', e => toggleActual(dialog, e));
    });

    // Tap a screenshot to see it full size
    const lightbox = document.getElementById('lightbox');
    const lightImg = lightbox.querySelector('img');
    document.querySelectorAll('[data-zoom]').forEach(img => {
        img.tabIndex = 0;
        img.setAttribute('role', 'button');
        const open = () => { lightImg.src = img.src; lightImg.alt = img.alt; openDialog(lightbox); };
        img.addEventListener('click', open);
        img.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
        });
    });

    // Links that open a dialog (the cheat sheet). Without dialog support they open the image.
    document.querySelectorAll('[data-dialog]').forEach(trigger => {
        const dialog = document.getElementById(trigger.dataset.dialog);
        if (!dialog || typeof dialog.showModal !== 'function') return;
        trigger.addEventListener('click', e => { e.preventDefault(); openDialog(dialog); });
    });

    // Getting started checklist, saved in this browser
    const STORAGE_KEY = 'aplab-progress';
    const steps = [...document.querySelectorAll('[data-step]')];
    const progressBar = document.getElementById('progress');
    const progressText = document.getElementById('progress-text');
    let saved = [];
    try {
        saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        if (!Array.isArray(saved)) saved = [];
    } catch {
        saved = [];
    }
    const updateProgress = () => {
        const done = steps.filter(step => step.checked).map(step => step.dataset.step);
        progressBar.max = steps.length;
        progressBar.value = done.length;
        progressText.textContent = `${done.length} of ${steps.length} steps completed`;
        steps.forEach(step => step.closest('.row').classList.toggle('done', step.checked));
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(done));
        } catch {
            // Storage is blocked in some private browsers.
        }
    };
    steps.forEach(step => {
        step.checked = saved.includes(step.dataset.step);
        step.addEventListener('change', updateProgress);
    });
    updateProgress();

})();
