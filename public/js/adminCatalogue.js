// Admin pages for destinations (with their travel guides), for hotels and activities, and for menus.
// The page sets window.CATALOGUE = { api, noun, items }.
(function () {
    const { api, noun, items } = CATALOGUE;
    const $ = (id) => document.getElementById(id);
    const form = $('edit-form');
    const hasGuide = !!$('g-pages');
    let editing = null;

    // ---- list filters
    function filter() {
        const q = $('search-input').value.trim().toLowerCase();
        const type = $('type-filter') ? $('type-filter').value : '';
        document.querySelectorAll('#grid > article').forEach(card => {
            card.style.display = card.dataset.search.includes(q) && (!type || card.dataset.type === type) ? '' : 'none';
        });
    }
    $('search-input').addEventListener('input', filter);
    if ($('type-filter')) $('type-filter').addEventListener('change', filter);

    // ---- "heading | text" lines
    const toLines = (rows, a, b) => rows.map(r => `${r[a] || ''} | ${r[b] || ''}`).join('\n');
    const fromLines = (text, a, b) => text.split('\n').map(l => l.trim()).filter(Boolean).map(l => {
        const [head, ...rest] = l.split('|');
        return { [a]: head.trim(), [b]: rest.join('|').trim() };
    });

    function addPage(page) {
        const row = document.createElement('div');
        row.className = 'daily-row';
        row.dataset.icon = page.icon || 'fa-lightbulb';
        row.innerHTML = `
            <div class="daily-row-top" style="display:flex;">
                <input type="text" class="page-title" placeholder="Page title, e.g. Do not miss" style="flex:1;">
                <button type="button" class="itin-remove-btn" title="Remove page" aria-label="Remove page"><i class="fas fa-times"></i></button>
            </div>
            <input type="text" class="page-lead" placeholder="Short introduction">
            <textarea class="page-items" rows="4" placeholder="Khan el-Khalili | The old bazaar, best in the evening"></textarea>`;
        row.querySelector('.page-title').value = page.title || '';
        row.querySelector('.page-lead').value = page.lead || '';
        row.querySelector('.page-items').value = toLines(page.items || [], 'h', 'p');
        row.querySelector('button').addEventListener('click', () => row.remove());
        $('g-pages').appendChild(row);
    }
    if (hasGuide) $('add-page').addEventListener('click', () => addPage({}));

    const readGuide = () => ({
        tagline: $('g-tagline').value.trim(),
        lead: $('g-lead').value.trim(),
        facts: fromLines($('g-facts').value, 'label', 'value'),
        pages: [...document.querySelectorAll('#g-pages .daily-row')].map(row => ({
            icon: row.dataset.icon,
            title: row.querySelector('.page-title').value.trim(),
            lead: row.querySelector('.page-lead').value.trim(),
            items: fromLines(row.querySelector('.page-items').value, 'h', 'p'),
        })).filter(p => p.title && p.items.length),
    });

    // ---- dialog
    function showTypeFields() {
        form.querySelectorAll('[data-for]').forEach(el => { el.style.display = el.dataset.for === form.elements.type.value ? '' : 'none'; });
    }
    if (form.elements.type) form.elements.type.addEventListener('change', showTypeFields);

    function open(item) {
        editing = item;
        form.reset();
        $('form-error').textContent = '';
        $('modal-title').textContent = (item ? 'Edit ' : 'Add ') + noun;
        if (item) form.querySelectorAll('[name]').forEach(input => {
            if (input.type === 'checkbox') input.checked = item[input.name].includes(input.value);
            else input.value = item[input.name] ?? '';
        });
        if (form.elements.type) showTypeFields();
        if (hasGuide) {
            const guide = (item && item.guide) || { facts: [], pages: [] };
            $('g-tagline').value = guide.tagline || '';
            $('g-lead').value = guide.lead || '';
            $('g-facts').value = toLines(guide.facts, 'label', 'value');
            $('g-pages').innerHTML = '';
            guide.pages.forEach(addPage);
        }
        $('edit-modal').classList.add('open');
    }
    const close = () => $('edit-modal').classList.remove('open');

    async function send(method, url, body) {
        const isFile = body instanceof FormData;
        const res = await fetch(url, {
            method,
            credentials: 'include',
            headers: isFile || !body ? {} : { 'Content-Type': 'application/json' },
            body: isFile || !body ? body : JSON.stringify(body),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Something went wrong.');
        return data;
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const body = Object.fromEntries(new FormData(form).entries());
        form.querySelectorAll('[type=checkbox]').forEach(box => { body[box.name] = new FormData(form).getAll(box.name); });
        if (hasGuide) body.guide = readGuide();
        $('save-btn').disabled = true;
        try {
            const data = await send(editing ? 'PUT' : 'POST', api + (editing ? '/' + editing._id : ''), body);
            editing = data.data.item; // if only the photo fails, saving again must not add a second one
            const file = $('f-image') && $('f-image').files[0];
            if (file) {
                const photo = new FormData();
                photo.append('image', file);
                await send('POST', `${api}/${editing._id}/image`, photo);
            }
            window.location.reload();
        } catch (err) {
            $('form-error').textContent = err.message;
            $('save-btn').disabled = false;
        }
    });

    $('create-btn').addEventListener('click', () => open(null));
    document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', close));
    $('grid').addEventListener('click', async (e) => {
        const btn = e.target.closest('[data-edit], [data-delete]');
        if (!btn) return;
        const item = items.find(i => i._id === (btn.dataset.edit || btn.dataset.delete));
        if (btn.dataset.edit) { open(item); return; }
        if (!confirm(`Delete ${item.name}? This cannot be undone.`)) return;
        try {
            await send('DELETE', `${api}/${item._id}`);
            window.location.reload();
        } catch (err) {
            alert(err.message);
        }
    });
})();
