document.addEventListener('DOMContentLoaded', function () {
    renderWeekPackages();
    initFilters();
});

function renderWeekPackages() {
    const container = document.querySelector('.packages-container');
    if (!container) return;

    const allPkgs = window.SERVER_PACKAGES || [];
    if (!allPkgs.length) {
        container.innerHTML = '<p style="color:var(--text-muted);padding:2rem;">No packages available.</p>';
        return;
    }

    const weekPkgs = allPkgs.filter(p => p.type === 'week' && p.status !== 'inactive');

    if (weekPkgs.length === 0) {
        container.innerHTML = '<p style="color:var(--text-muted);padding:2rem;">No week packages available right now.</p>';
        return;
    }

    container.innerHTML = '';

    weekPkgs.forEach(pkg => {
        const durationDays = pkg.durationDays || 7;
        const nights = pkg.nights || (durationDays - 1);
        const price = pkg.discountedPrice || pkg.price || 0;
        const hasDiscount = pkg.discountedPrice && pkg.discountedPrice < pkg.price;
        const accomType = (pkg.hotelName || '').toLowerCase().includes('cruise') ? 'cruise' : 'hotel';
        const priceRange = price >= 20000 ? 'luxury' : 'budget';

        const card = document.createElement('article');
        card.className = 'card glass-card reveal-up';
        card.dataset.pkgId = pkg._id || pkg.id;
        card.dataset.duration = durationDays;
        card.dataset.price = priceRange;
        card.dataset.acc = accomType;

        card.innerHTML = `
            <div class="package-img-wrapper">
                ${Fav.button(pkg._id || pkg.id)}
                <img src="${pkg.image}" alt="${pkg.name}">
            </div>
            <div style="padding:1.25rem;">
                <h3>${pkg.name}</h3>
                <p class="duration"><strong>Duration:</strong> ${durationDays} Days / ${nights} Nights</p>
                <p class="highlights">${pkg.description}</p>
                ${hasDiscount
                    ? `<p class="price">EGP ${pkg.discountedPrice.toLocaleString()} <span style="opacity:.6;font-size:.85em;">/ EGP ${pkg.price.toLocaleString()}</span></p>`
                    : `<p class="price">EGP ${price.toLocaleString()}</p>`
                }
                ${pkg.hotelName ? `<p style="font-size:.8rem;opacity:.7;margin:.25rem 0;"><i class="fas fa-hotel"></i> ${pkg.hotelName}</p>` : ''}
                <div style="display: flex; gap: 0.5rem; margin-top: 1rem;">
                    <button class="details-btn btn btn--secondary btn--small" data-id="${pkg._id || pkg.id}" data-tier="standard" style="flex: 1; padding: 0.5rem;">Standard</button>
                    <button class="details-btn btn btn--primary btn--small" data-id="${pkg._id || pkg.id}" data-tier="deluxe" style="flex: 1; padding: 0.5rem;">Deluxe</button>
                </div>
            </div>
        `;
        container.appendChild(card);
    });

    document.querySelectorAll('.details-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            const card = this.closest('.card');
            const pkgId = card.dataset.pkgId;
            const tier = this.dataset.tier || 'standard';
            window.location.href = `/packages/${pkgId}?tier=${tier}`;
        });
    });

    if (typeof initRevealAnimations === 'function') {
        initRevealAnimations();
    } else {
        document.querySelectorAll('.reveal-up').forEach(el => {
            const obs = new IntersectionObserver((entries) => {
                entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('active'); obs.unobserve(e.target); } });
            }, { threshold: 0.1 });
            obs.observe(el);
        });
    }
}

function initFilters() {
    const durationFilter = document.getElementById('filter-duration');
    const priceFilter = document.getElementById('filter-price');
    const accFilter = document.getElementById('filter-acc');
    if (!durationFilter) return;

    function applyFilters() {
        const selDuration = durationFilter.value;
        const selPrice = priceFilter.value;
        const selAcc = accFilter.value;

        document.querySelectorAll('.card').forEach(card => {
            const matchDur = selDuration === 'all' || selDuration === card.dataset.duration;
            const matchPrice = selPrice === 'all' || selPrice === card.dataset.price;
            const matchAcc = selAcc === 'all' || selAcc === card.dataset.acc;
            card.style.display = (matchDur && matchPrice && matchAcc) ? '' : 'none';
        });
    }

    durationFilter.addEventListener('change', applyFilters);
    priceFilter.addEventListener('change', applyFilters);
    accFilter.addEventListener('change', applyFilters);
}
