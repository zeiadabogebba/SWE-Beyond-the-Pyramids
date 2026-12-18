// Favourite (heart) buttons for packages, shared by every page that lists or shows a package.
//   Fav.button(packageId, extraClass)  -> HTML of a heart button to put inside a card.
//   Buttons are kept in sync automatically (also for cards rendered later by page scripts).
//   A 'favourites:change' event ({ detail: { id, on } }) fires after every toggle.
// Needs js/app.js (window.SERVER_USER) and js/global.js (LoginGate) on the page.
(function () {
  let ids = new Set();
  let loaded = false;

  const loggedIn = () => !!(window.SERVER_USER && (window.SERVER_USER._id || window.SERVER_USER.email));

  function button(id, extraClass) {
    return `<button type="button" class="fav-btn ${extraClass || ''}" data-fav-id="${id}" aria-pressed="false" aria-label="Add to favourites" title="Add to favourites"><i class="far fa-heart" aria-hidden="true"></i></button>`;
  }

  function paint(btn, on) {
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.classList.toggle('is-fav', on);
    const label = on ? 'Remove from favourites' : 'Add to favourites';
    btn.setAttribute('aria-label', label);
    btn.title = label;
    const icon = btn.querySelector('i');
    if (icon) icon.className = (on ? 'fas' : 'far') + ' fa-heart';
    const text = btn.querySelector('.fav-btn__label');
    if (text) text.textContent = on ? 'Saved' : 'Save';
  }

  function sync() {
    document.querySelectorAll('.fav-btn[data-fav-id]').forEach(btn => paint(btn, ids.has(btn.dataset.favId)));
  }

  async function load() {
    if (loggedIn()) {
      try {
        const res = await fetch('/api/favourites', { credentials: 'include' });
        const data = await res.json();
        if (res.ok) ids = new Set(data.data.packages.map(p => p._id));
      } catch (e) { /* hearts simply stay empty */ }
    }
    loaded = true;
    sync();
  }

  async function toggle(btn) {
    const id = btn.dataset.favId;
    if (!loggedIn()) {
      if (window.LoginGate) LoginGate.show({ message: 'You must be logged in to save favourites.' });
      return;
    }
    if (btn.dataset.busy) return;
    btn.dataset.busy = '1';
    const turnOn = !ids.has(id);
    // Optimistic: show the new state at once, put it back if the request fails.
    if (turnOn) ids.add(id); else ids.delete(id);
    sync();
    try {
      const res = await fetch('/api/favourites/' + encodeURIComponent(id), { method: turnOn ? 'PUT' : 'DELETE', credentials: 'include' });
      if (!res.ok) throw new Error('failed');
      document.dispatchEvent(new CustomEvent('favourites:change', { detail: { id, on: turnOn } }));
    } catch (e) {
      if (turnOn) ids.delete(id); else ids.add(id);
      sync();
    } finally {
      delete btn.dataset.busy;
    }
  }

  // Capture phase, so a heart inside a card link never opens the link.
  document.addEventListener('click', (e) => {
    const btn = e.target.closest && e.target.closest('.fav-btn[data-fav-id]');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    toggle(btn);
  }, true);

  let queued = false;
  new MutationObserver(() => {
    if (!loaded || queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; sync(); });
  }).observe(document.documentElement, { childList: true, subtree: true });

  document.addEventListener('DOMContentLoaded', load);

  window.Fav = { button, has: (id) => ids.has(id) };
})();
