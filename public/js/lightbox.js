// In-page image viewer. Any link to an uploaded image (hosted on Cloudinary, or marked a[data-lightbox]) opens
// full size in an overlay instead of a new tab. Click the picture, the backdrop or press Esc to close.
(function () {
  let overlay = null;

  function close() {
    if (!overlay) return;
    overlay.remove();
    overlay = null;
    document.removeEventListener('keydown', onKey);
  }

  function onKey(e) { if (e.key === 'Escape') close(); }

  function open(src, alt) {
    close();
    overlay = document.createElement('div');
    overlay.className = 'lightbox';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML = '<button type="button" class="lightbox__close" aria-label="Close">&times;</button><img class="lightbox__img" alt="">';
    overlay.querySelector('img').src = src;
    overlay.querySelector('img').alt = alt || '';
    overlay.addEventListener('click', close);
    document.body.appendChild(overlay);
    document.addEventListener('keydown', onKey);
  }

  document.addEventListener('click', (e) => {
    const link = e.target.closest && e.target.closest('a[data-lightbox], a[href^="https://res.cloudinary.com/"]');
    if (!link) return;
    e.preventDefault();
    const img = link.querySelector('img');
    open(link.getAttribute('href'), img ? img.alt : '');
  });

  const style = document.createElement('style');
  style.textContent = '.lightbox{position:fixed;inset:0;z-index:20000;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.88);cursor:zoom-out}'
    + '.lightbox__img{max-width:100%;max-height:100%;object-fit:contain;border-radius:8px;box-shadow:0 20px 60px rgba(0,0,0,.6)}'
    + '.lightbox__close{position:absolute;top:14px;right:20px;border:0;background:none;color:#fff;font-size:2.2rem;line-height:1;cursor:pointer}';
  document.head.appendChild(style);
})();
