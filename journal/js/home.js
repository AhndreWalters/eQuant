// eQuant Trade Journal homepage

document.getElementById('year').textContent = new Date().getFullYear();

// Header border on scroll
const header = document.querySelector('.site-header');
const onScroll = () => header.classList.toggle('scrolled', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// Flatten the hero screenshot as it scrolls into view
const heroWindow = document.getElementById('hero-window');
const flatten = () => heroWindow.classList.toggle('flat', scrollY > 60);
addEventListener('scroll', flatten, { passive: true }); flatten();


// Mobile menu
const menuBtn = document.querySelector('.menu-btn');
const menu = document.getElementById('mobile-menu');
const setMenu = open => {
    document.body.classList.toggle('menu-open', open);
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    header.classList.toggle('scrolled', open || scrollY > 8);
};
menuBtn.addEventListener('click', () => setMenu(menu.hidden));
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); } });
matchMedia('(min-width: 981px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

// Tap a screenshot to see it full size
const lightbox = document.getElementById('lightbox');
const lightImg = lightbox.querySelector('img');
document.querySelectorAll('[data-zoom]').forEach(img => {
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    const open = () => {
        lightImg.src = img.src; lightImg.alt = img.alt;
        lightbox.showModal();
        const media = lightbox.querySelector('.lightbox-media'); media.scrollLeft = 0; media.scrollTop = 0;
    };
    img.addEventListener('click', open);
    img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
});
lightbox.querySelector('[data-close]').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', e => { if (e.target === lightbox || e.target.classList.contains('lightbox-media')) lightbox.close(); });

// Reveal on scroll
const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el, i) => { el.style.transitionDelay = (el.classList.contains('feature') || el.classList.contains('step') ? (i % 3) * 70 : 0) + 'ms'; io.observe(el); });
} else reveals.forEach(el => el.classList.add('in'));

// Spotlight on feature cards
document.querySelectorAll('.feature').forEach(card => card.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    card.style.setProperty('--my', (e.clientY - r.top) + 'px');
}));

// Returning visitors: if a journal already exists in this browser, say so
(async () => {
    try {
        if (!indexedDB.databases) return;
        const dbs = await indexedDB.databases();
        if (dbs.some(d => d.name === 'equantdb-community-journal-v1')) {
            document.getElementById('returning').classList.add('show');
            document.querySelectorAll('.journal-label').forEach(el => el.textContent = 'Continue to your journal');
        }
    } catch {}
})();
