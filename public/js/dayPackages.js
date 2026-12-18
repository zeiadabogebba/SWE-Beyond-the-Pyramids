document.addEventListener('DOMContentLoaded', function () {
    renderDayPackages();
});

function renderDayPackages() {
    const container = document.querySelector('.packages-container');
    if (!container) return;

    const dayPkgs = (window.SERVER_PACKAGES || []).filter(p => p.type === 'day' && p.status !== 'inactive');
    if (!dayPkgs.length) {
        container.innerHTML = '<p style="color:var(--text-muted);padding:2rem;">No day packages available right now.</p>';
        return;
    }

    container.innerHTML = '';

    dayPkgs.forEach(pkg => {
        const price       = pkg.discountedPrice || pkg.price || 0;
        const hasDiscount = pkg.discountedPrice && pkg.discountedPrice < pkg.price;
        const pkgId       = pkg._id || pkg.id;

        const card = document.createElement('article');
        card.className = 'card glass-card reveal-up';
        card.dataset.pkgId = pkgId;

        card.innerHTML = `
            <div class="package-img-wrapper">
                ${Fav.button(pkgId)}
                <img src="${pkg.image}" alt="${pkg.name}">
            </div>
            <div style="padding:1.25rem;">
                <h3>${pkg.name}</h3>
                <p class="duration"><strong>Location:</strong> ${pkg.city || 'Egypt'}</p>
                <p class="highlights">${pkg.description}</p>
                ${hasDiscount
                    ? `<p class="price">EGP ${pkg.discountedPrice.toLocaleString()} <span style="opacity:.6;font-size:.85em;">/ EGP ${pkg.price.toLocaleString()}</span></p>`
                    : `<p class="price">EGP ${price.toLocaleString()}</p>`
                }
                ${pkg.openingHours ? `<p style="font-size:.8rem;opacity:.7;margin:.25rem 0;"><i class="fas fa-clock"></i> ${pkg.openingHours}</p>` : ''}
                ${pkg.duration ? `<p style="font-size:.8rem;opacity:.7;margin:.25rem 0;"><i class="fas fa-hourglass-half"></i> About ${pkg.duration} hours</p>` : ''}
                ${pkg.includedServices ? `<p style="font-size:.8rem;opacity:.7;margin:.25rem 0;"><i class="fas fa-circle-check"></i> ${pkg.includedServices}</p>` : ''}
                <div style="display: flex; gap: 0.5rem; margin-top: 1rem;">
                    <button class="details-btn btn btn--secondary btn--small" data-id="${pkgId}" data-tier="standard" style="flex: 1; padding: 0.5rem;">Standard</button>
                    <button class="details-btn btn btn--primary btn--small" data-id="${pkgId}" data-tier="deluxe" style="flex: 1; padding: 0.5rem;">Deluxe</button>
                </div>
            </div>
        `;
        container.appendChild(card);
    });

    document.querySelectorAll('.details-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            const pkgId = this.closest('.card').dataset.pkgId;
            const tier = this.dataset.tier || 'standard';
            window.location.href = `/packages/${pkgId}?tier=${tier}`;
        });
    });

    document.querySelectorAll('.reveal-up').forEach(el => {
        const obs = new IntersectionObserver((entries) => {
            entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('active'); obs.unobserve(e.target); } });
        }, { threshold: 0.1 });
        obs.observe(el);
    });
}
