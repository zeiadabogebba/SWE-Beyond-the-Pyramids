// Booking form of one hotel or activity. The server works out the real price; the total here is a preview.
(function () {
    const el = (id) => document.getElementById(id);
    const isHotel = SERVICE.type === 'hotel';
    const DAY = 86400000;
    const day = (date) => new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    const nights = () => Math.round((new Date(el('book-end').value) - new Date(el('book-date').value)) / DAY);

    function refresh() {
        let each = SERVICE.price;
        if (isHotel) {
            if (el('book-date').value) el('book-end').min = new Date(new Date(el('book-date').value).getTime() + DAY).toISOString().slice(0, 10);
            const room = el('book-room').selectedOptions[0];
            each = Math.round(SERVICE.price * (room ? Number(room.dataset.mult) : 1) * Math.max(0, nights() || 0));
        }
        const people = Math.max(1, parseInt(el('book-people').value, 10) || 1);
        el('book-total').textContent = each ? 'EGP ' + App.money(each * people) : 'Choose your dates';
    }

    el('book-date').min = day(new Date());
    el('book-form').addEventListener('input', refresh);
    refresh();

    el('book-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!App.user) { LoginGate.show({ message: 'You must be logged in to book.' }); return; }
        const button = e.target.querySelector('button');
        el('book-error').textContent = '';
        button.disabled = true;
        try {
            const res = await fetch('/api/bookings/draft', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    serviceId: SERVICE._id,
                    date: el('book-date').value,
                    endDate: isHotel ? el('book-end').value : undefined,
                    room: isHotel ? el('book-room').value : undefined,
                    travelers: el('book-people').value,
                }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Something went wrong. Please try again.');
            window.location.href = '/booking/travellers?draftId=' + data.data.draftId;
        } catch (err) {
            el('book-error').textContent = err.message;
            button.disabled = false;
        }
    });
})();
