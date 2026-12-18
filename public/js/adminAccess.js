// The "Page access" table on the Menus page.
document.getElementById('access-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const status = document.getElementById('access-status');
    const access = {};
    e.target.querySelectorAll('tbody tr').forEach(row => {
        access[row.dataset.path] = [...row.querySelectorAll('input:checked')].map(box => box.value);
    });
    status.textContent = 'Saving...';
    try {
        const res = await fetch('/api/menu/access', {
            method: 'PUT', credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ access }),
        });
        if (!res.ok) throw new Error((await res.json()).message);
        status.textContent = 'Saved.';
    } catch (err) {
        status.textContent = err.message || 'Could not save. Please try again.';
    }
});
