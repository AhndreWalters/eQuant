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

    // Getting started: four steps, ticked off in place and saved in this browser.
    const STORAGE_KEY = 'equant-start';
    const OLD_KEY = 'aplab-progress';
    const startSteps = [...document.querySelectorAll('.start-step')];
    let doneSteps = [];
    try {
        const savedNew = localStorage.getItem(STORAGE_KEY);
        if (savedNew) doneSteps = JSON.parse(savedNew);
        else {
            // Carry over progress from the old nine-step checklist.
            const old = JSON.parse(localStorage.getItem(OLD_KEY) || '[]');
            const has = ids => Array.isArray(old) && ids.every(id => old.includes(id));
            doneSteps = [['s1', ['01']], ['s2', ['02', '03', '04']], ['s3', ['06', '07']], ['s4', ['08', '09']]]
                .filter(([, ids]) => has(ids)).map(([id]) => id);
        }
        if (!Array.isArray(doneSteps)) doneSteps = [];
    } catch {
        doneSteps = [];
    }
    const renderStart = () => {
        const next = startSteps.find(el => !doneSteps.includes(el.dataset.step));
        startSteps.forEach(el => {
            const isDone = doneSteps.includes(el.dataset.step);
            el.classList.toggle('is-done', isDone);
            el.classList.toggle('is-next', el === next);
            el.querySelector('.start-node').setAttribute('aria-pressed', String(isDone));
        });
    };
    const saveStart = () => {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(doneSteps)); } catch { /* storage blocked */ }
        renderStart();
    };
    // Links opened per step, so a step with two links ticks off only once both are opened.
    const LINKS_KEY = 'equant-start-links';
    let openedLinks = {};
    try {
        openedLinks = JSON.parse(localStorage.getItem(LINKS_KEY) || '{}');
        if (!openedLinks || typeof openedLinks !== 'object' || Array.isArray(openedLinks)) openedLinks = {};
    } catch {
        openedLinks = {};
    }
    const saveLinks = () => {
        try { localStorage.setItem(LINKS_KEY, JSON.stringify(openedLinks)); } catch { /* storage blocked */ }
    };
    startSteps.forEach(el => {
        const id = el.dataset.step;
        const links = [...el.querySelectorAll('.start-links a')];
        // Manual: the numbered circle still ticks a step on or off at any time.
        el.querySelector('.start-node').addEventListener('click', () => {
            if (doneSteps.includes(id)) {
                doneSteps = doneSteps.filter(x => x !== id);
                // Unticked by hand: its links must be opened again to tick it automatically.
                delete openedLinks[id];
                saveLinks();
            } else {
                doneSteps = [...doneSteps, id];
            }
            saveStart();
        });
        // Automatic: the step ticks off once every one of its links has been opened (never unticks it).
        links.forEach((a, i) => {
            const opened = e => {
                if (e.type === 'auxclick' && e.button !== 1) return;
                const seen = new Set(openedLinks[id] || []);
                seen.add(i);
                openedLinks[id] = [...seen];
                saveLinks();
                if (!doneSteps.includes(id) && links.every((_, j) => seen.has(j))) {
                    doneSteps = [...doneSteps, id];
                    saveStart();
                }
            };
            a.addEventListener('click', opened);
            a.addEventListener('auxclick', opened);
        });
    });
    renderStart();

    // One section per screen: dots to jump between sections, highlight the current one,
    // and fade each section in as it arrives.
    const sections = [...document.querySelectorAll('main > section')];
    const labelOf = sec => sec.id ? (sec.querySelector('.eyebrow')?.textContent.trim() || sec.id) : 'Home';
    const dots = document.createElement('nav');
    dots.className = 'section-dots';
    dots.setAttribute('aria-label', 'Page sections');
    sections.forEach((sec, i) => {
        if (!sec.id) sec.id = 'top';
        const a = document.createElement('a');
        a.href = '#' + sec.id;
        a.innerHTML = `<span>${labelOf(sec)}</span>`;
        a.setAttribute('aria-label', labelOf(sec));
        dots.appendChild(a);
    });
    document.body.appendChild(dots);

    const navLinks = [...document.querySelectorAll('.nav-links a')];
    const setActive = id => {
        dots.querySelectorAll('a').forEach(a => a.classList.toggle('active', a.hash === '#' + id));
        navLinks.forEach(a => a.classList.toggle('active', a.hash === '#' + id));
    };
    if ('IntersectionObserver' in window) {
        document.documentElement.classList.add('snap-ready');
        // Current section: whichever crosses the middle of the screen.
        const current = new IntersectionObserver(entries => {
            entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); });
        }, { rootMargin: '-50% 0px -50% 0px' });
        // Fade in once a section is a little way on screen.
        const reveal = new IntersectionObserver(entries => {
            entries.forEach(e => {
                if (e.isIntersecting) { e.target.classList.add('is-in'); reveal.unobserve(e.target); }
            });
        }, { threshold: 0.12 });
        sections.forEach(sec => { current.observe(sec); reveal.observe(sec); });
    } else {
        setActive(sections[0].id);
    }


})();
