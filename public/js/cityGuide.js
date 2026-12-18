'use strict';

// Travel guide reader. Shows the guide as a booklet of pages and keeps the floating
// counter / toolbar (and the arrow keys) in step with the page being read. Logged-out visitors see a lock.
(function () {
    const esc = App.escapeHtml;
    const reader = document.getElementById('guide-reader');
    const { guide, pageCount: total, essentials, others, packages } = window.GUIDE_DATA;
    const typeLabel = { day: 'Day Package', week: 'Week Package', single: 'Single Location' };

    function itemsPage(p, n, total) {
        return `
        <li class="guide-page" id="page-${n}">
            <article class="guide-sheet">
                <p class="guide-sheet__kicker"><i class="fas ${p.icon}"></i> ${esc(guide.name)}</p>
                <h2 class="guide-sheet__title">${esc(p.title)}</h2>
                ${p.lead ? `<p class="guide-sheet__lead">${esc(p.lead)}</p>` : ''}
                <ul class="guide-items">
                    ${p.items.map(it => `<li><strong>${esc(it.h)}</strong><span>${esc(it.p)}</span></li>`).join('')}
                </ul>
                <span class="guide-sheet__num">${n} / ${total}</span>
            </article>
        </li>`;
    }

    const overview = () => `
        <li class="guide-page" id="page-1">
            <article class="guide-sheet guide-sheet--cover">
                <div class="guide-cover" style="background-image:url('${esc(guide.cover)}')"></div>
                <p class="guide-sheet__kicker"><i class="fas fa-book-open"></i> Travel guide</p>
                <h2 class="guide-sheet__title">${esc(guide.name)}</h2>
                <p class="guide-sheet__lead">${esc(guide.tagline)}</p>
                <p class="guide-sheet__text">${esc(guide.lead)}</p>
                <dl class="guide-facts">
                    ${guide.facts.map(f => `<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join('')}
                </dl>
                <span class="guide-sheet__num">1 / ${total}</span>
            </article>
        </li>`;

    const bookPage = () => `
        <li class="guide-page" id="page-${total}">
            <article class="guide-sheet">
                <p class="guide-sheet__kicker"><i class="fas fa-ticket"></i> ${esc(guide.name)}</p>
                <h2 class="guide-sheet__title">Experience it with us</h2>
                <p class="guide-sheet__lead">${packages.length ? 'Packages that visit ' + esc(guide.name) + '.' : 'No packages visit ' + esc(guide.name) + ' right now. Build your own trip instead.'}</p>
                ${packages.length ? `<ul class="guide-packages">
                    ${packages.map(p => `
                    <li>
                        <a class="guide-package" href="/packages/${esc(p._id)}">
                            <span class="guide-package__img" style="background-image:url('${esc(p.image)}')">${Fav.button(p._id)}</span>
                            <span class="guide-package__body">
                                <strong>${esc(p.name)}</strong>
                                <span>${esc(typeLabel[p.type] || 'Package')} &middot; EGP ${App.money(p.discountedPrice || p.price)}</span>
                            </span>
                        </a>
                    </li>`).join('')}
                </ul>` : ''}
                <a href="/custom-trip" class="btn btn--outline">Build a custom trip</a>
                <span class="guide-sheet__num">${total} / ${total}</span>
            </article>
        </li>`;

    function shelf(list) {
        return `<ul class="guide-shelf">${list.map(g => `
            <li>
                <a class="guide-card" href="/guides/${esc(g.slug)}">
                    <span class="guide-card__cover"><img src="${esc(g.cover)}" alt="Cover of the ${esc(g.name)} guide" loading="lazy">
                        <span class="guide-card__pages"><i class="fas fa-book-open"></i> ${g.pageCount} pages</span></span>
                    <span class="guide-card__body">
                        <span class="guide-card__name">${esc(g.name)}</span>
                        <span class="guide-card__cta">Open guide <i class="fas fa-arrow-right"></i></span>
                    </span>
                </a>
            </li>`).join('')}</ul>`;
    }

    const loggedIn = !!App.user;

    reader.innerHTML = `
        <header class="guide-reader__head">
            <a href="/#city-guides" class="guide-reader__back"><i class="fas fa-arrow-left"></i> All guides</a>
            <p class="guide-reader__eyebrow">Travel guide</p>
            <h1 class="guide-reader__title">${esc(guide.name)}</h1>
            <p class="guide-reader__meta"><i class="fas fa-book-open"></i> ${total} pages</p>
        </header>

        ${loggedIn ? `
        <ol class="guide-reader__pages" aria-label="${esc(guide.name)} guide pages">
            ${overview()}
            ${guide.pages.map((p, i) => itemsPage(p, i + 2, total)).join('')}
            ${itemsPage(essentials, total - 1, total)}
            ${bookPage()}
        </ol>

        <nav class="guide-toolbar" aria-label="Guide navigation">
            <button type="button" class="guide-toolbar__btn" data-go="prev" aria-label="Previous page" disabled><i class="fas fa-chevron-up"></i></button>
            <span class="guide-toolbar__count" aria-live="polite">Page <span data-current>1</span> of ${total}</span>
            <button type="button" class="guide-toolbar__btn" data-go="next" aria-label="Next page"><i class="fas fa-chevron-down"></i></button>
            <span class="guide-toolbar__divider" aria-hidden="true"></span>
            <button type="button" class="guide-toolbar__btn" data-go="top" aria-label="Back to top"><i class="fas fa-arrow-up"></i></button>
        </nav>` : `
        <div class="cityguide-lock">
            <i class="fas fa-lock"></i>
            <p class="cityguide-lock__text">Log in to read the ${esc(guide.name)} guide.</p>
            <a href="${App.loginUrl()}" class="btn btn--primary btn--small">Log In</a>
        </div>`}

        <section class="guide-reader__more">
            <h2 class="guide-reader__more-title">More travel guides</h2>
            ${shelf(others)}
        </section>`;

    if (!loggedIn) return;

    // ---- reader behaviour
    const pages = Array.from(document.querySelectorAll('.guide-page'));
    const current = document.querySelector('[data-current]');
    const toolbar = document.querySelector('.guide-toolbar');
    const prevBtn = toolbar.querySelector('[data-go="prev"]');
    const nextBtn = toolbar.querySelector('[data-go="next"]');
    const topBtn = toolbar.querySelector('[data-go="top"]');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let index = -1;

    const setIndex = (i, updateHash) => {
        if (i === index) return;
        index = i;
        current.textContent = String(i + 1);
        prevBtn.disabled = i === 0;
        nextBtn.disabled = i === pages.length - 1;
        // Remember the page so a refresh or a shared link opens at the same spot.
        if (updateHash) history.replaceState(null, '', i === 0 ? location.pathname + location.search : location.search + '#page-' + (i + 1));
    };

    // The page crossing the middle of the viewport is the one being read.
    const pageInView = () => {
        const mid = window.innerHeight / 2;
        let best = 0;
        let bestDistance = Infinity;
        pages.forEach((page, i) => {
            const rect = page.getBoundingClientRect();
            const distance = rect.top <= mid && rect.bottom >= mid ? 0 : Math.min(Math.abs(rect.top - mid), Math.abs(rect.bottom - mid));
            if (distance < bestDistance) { bestDistance = distance; best = i; }
        });
        return best;
    };

    const goTo = (i) => {
        const target = pages[Math.max(0, Math.min(pages.length - 1, i))];
        target.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
    };

    let ticking = false;
    let userScrolled = false;
    window.addEventListener('scroll', () => {
        userScrolled = true;
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => { ticking = false; setIndex(pageInView(), userScrolled); });
    }, { passive: true });

    prevBtn.addEventListener('click', () => goTo(index - 1));
    nextBtn.addEventListener('click', () => goTo(index + 1));
    topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' }));

    document.addEventListener('keydown', (e) => {
        if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input, textarea, select, [contenteditable]')) return;
        if (e.key === 'ArrowRight') { e.preventDefault(); goTo(index + 1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(index - 1); }
    });

    const hash = /^#page-(\d+)$/.exec(location.hash);
    if (hash) requestAnimationFrame(() => goTo(parseInt(hash[1], 10) - 1));
    setIndex(pageInView(), false);
})();
