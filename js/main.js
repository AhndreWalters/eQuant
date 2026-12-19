// eQuant site scripts

// Footer year
document.getElementById('footer-year').textContent = new Date().getFullYear();

(() => {
    'use strict';

    const menuToggle = document.getElementById('menu-toggle');
    const siteNav = document.getElementById('site-nav');
    const mobileMenu = window.matchMedia('(max-width: 960px)');

    function setMenu(open) {
        menuToggle.setAttribute('aria-expanded', String(open));
        menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        siteNav.classList.toggle('is-open', open);
        document.body.classList.toggle('menu-open', open);
    }

    menuToggle.addEventListener('click', () => {
        setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
    });

    siteNav.addEventListener('click', event => {
        if (event.target.closest('a')) {
            setMenu(false);
        }
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && siteNav.classList.contains('is-open')) {
            setMenu(false);
            menuToggle.focus();
        }
    });

    mobileMenu.addEventListener('change', () => setMenu(false));

    const STORAGE_KEY = 'aplab-progress';
    const steps = [...document.querySelectorAll('[data-step]')];
    const progressBar = document.getElementById('progress');
    const progressText = document.getElementById('progress-text');
    let saved = [];

    try {
        saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        if (!Array.isArray(saved)) {
            saved = [];
        }
    } catch {
        saved = [];
    }

    function updateProgress() {
        const done = steps.filter(step => step.checked).map(step => step.dataset.step);

        progressBar.max = steps.length;
        progressBar.value = done.length;
        progressText.textContent = `${done.length} of ${steps.length} steps completed`;

        steps.forEach(step => {
            step.closest('.accordion-row').classList.toggle('is-complete', step.checked);
        });

        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(done));
        } catch {
            // Ignore: storage is blocked in some private browsers.
        }
    }

    steps.forEach(step => {
        step.checked = saved.includes(step.dataset.step);
        step.addEventListener('change', updateProgress);
    });

    updateProgress();

    document.querySelectorAll('[data-dialog]').forEach(trigger => {
        const dialog = document.getElementById(trigger.dataset.dialog);

        if (!dialog || typeof dialog.showModal !== 'function') {
            return;
        }

        trigger.addEventListener('click', event => {
            event.preventDefault();
            dialog.showModal();
        });
    });

    document.querySelectorAll('.image-dialog').forEach(dialog => {
        dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());

        dialog.addEventListener('click', event => {
            if (event.target === dialog) {
                dialog.close();
            }
        });
    });

    const revealItems = document.querySelectorAll('.reveal');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!('IntersectionObserver' in window) || reduceMotion) {
        revealItems.forEach(item => item.classList.add('is-visible'));
        return;
    }

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    revealItems.forEach(item => observer.observe(item));
})();
