// Search page: filters apply as soon as they change, and up to three results can be ticked for comparison.
// Ticked results are kept for the session, so they survive a new search.
(function () {
    const form = document.getElementById('filters');
    form.querySelectorAll('select').forEach(s => s.addEventListener('change', () => form.submit()));
    // Keeps empty filters out of the address.
    form.addEventListener('formdata', (e) => [...e.formData.entries()].forEach(([k, v]) => { if (!v) e.formData.delete(k); }));

    let picked = [];
    try { picked = JSON.parse(sessionStorage.getItem('compare')) || []; } catch (e) { /* start empty */ }

    const bar = document.getElementById('compare-bar');
    const boxes = document.querySelectorAll('[data-compare]');

    function render() {
        sessionStorage.setItem('compare', JSON.stringify(picked));
        boxes.forEach(box => {
            box.checked = picked.some(p => p.key === box.dataset.compare);
            box.disabled = !box.checked && picked.length >= 3;
        });
        bar.hidden = !picked.length;
        document.getElementById('compare-names').textContent = picked.length < 2
            ? picked.map(p => p.name) + ' (tick one more to compare)'
            : picked.map(p => p.name).join(' vs ');
        const go = document.getElementById('compare-go');
        go.hidden = picked.length < 2;
        go.href = '/compare?items=' + picked.map(p => encodeURIComponent(p.key)).join(',');
    }

    boxes.forEach(box => box.addEventListener('change', () => {
        picked = picked.filter(p => p.key !== box.dataset.compare);
        if (box.checked) picked.push({ key: box.dataset.compare, name: box.dataset.name });
        render();
    }));
    document.getElementById('compare-clear').addEventListener('click', () => { picked = []; render(); });
    render();
})();
