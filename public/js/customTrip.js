// Custom trip wizard. The page gives window.TRIP (what can be chosen) and window.PLAN (a saved plan being edited, or null).
// The price shown here is a preview; the server works it out again (utils/trip.js).
const LAST_STEP = 5;
const MAX_DAYS = 14;
const DAY_MS = 86400000;

const $ = (id) => document.getElementById(id);
const egp = (n) => 'EGP ' + Math.round(n).toLocaleString();
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const find = (list, id) => list.find((x) => x._id === id);
const isoDay = (date) => new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const addDays = (day, n) => new Date(new Date(day).getTime() + n * DAY_MS).toISOString().slice(0, 10);

let currentStep = 0;
// True once the traveller changed which place a day is spent in, so we stop spreading the days for them.
let daysEdited = false;
const plan = {
    id: null,
    destinations: [],
    days: [],   // [{ destinationId, activities: [id], notes }]
    stays: {},  // destinationId -> { hotelId, room }
};

document.addEventListener('DOMContentLoaded', () => {
    if (window.LoginGate && !LoginGate.requireLogin()) return;
    loadPlan();

    const today = isoDay(new Date());
    $('trip-start').min = today;
    $('trip-end').min = today;
    $('trip-start').addEventListener('change', onDateChange);
    $('trip-end').addEventListener('change', onDateChange);
    $('traveler-count').addEventListener('input', recalcPrice);
    $('day-list').addEventListener('change', onDayChange);
    $('day-list').addEventListener('input', (e) => { if (e.target.dataset.notes) plan.days[e.target.dataset.notes].notes = e.target.value; });
    $('stay-list').addEventListener('change', onStayChange);
    $('save-plan').addEventListener('click', async () => {
        if (await savePlan()) $('save-status').textContent = 'Saved. You can find it under My Saved Plans.';
    });
    document.querySelectorAll('[data-delete-plan]').forEach((b) => b.addEventListener('click', () => deletePlan(b)));
    document.querySelectorAll('.stepper-step').forEach((el, i) => el.addEventListener('click', () => { if (i < currentStep) showStep(i); }));

    buildDestinations();
    onDateChange();
    showStep(0);
});

// Fills the wizard from a saved plan, or from ?destination= on the address. Choices that no longer exist are left out.
function loadPlan() {
    const saved = window.PLAN;
    if (!saved) {
        const wanted = new URLSearchParams(location.search).get('destination');
        if (find(TRIP.destinations, wanted)) plan.destinations = [wanted];
        return;
    }
    plan.id = saved._id;
    plan.destinations = saved.destinations.map((d) => d._id || d).filter((id) => find(TRIP.destinations, id));
    plan.days = saved.days.map((d) => ({ destinationId: d.destinationId, activities: d.activities.slice(), notes: d.notes || '' }));
    saved.stays.forEach((s) => { if (find(TRIP.hotels, s.hotelId)) plan.stays[s.destinationId] = { hotelId: s.hotelId, room: s.room }; });
    daysEdited = plan.days.length > 0;
    $('trip-title').value = saved.title;
    $('trip-start').value = saved.startDate;
    $('trip-end').value = saved.endDate;
    $('traveler-count').value = saved.travelers;
    $('acc-requests').value = saved.specialRequests;
}

// ------------------------------------------------------------ steps
function showStep(n) {
    currentStep = n;
    document.querySelectorAll('.wizard-step').forEach((el, i) => el.classList.toggle('active', i === n));
    document.querySelectorAll('.stepper-step').forEach((el, i) => {
        el.classList.toggle('active', i === n);
        el.classList.toggle('completed', i < n);
    });
    syncDays();
    if (n === 2) buildDays();
    if (n === 3) buildStays();
    if (n === LAST_STEP) buildReview();
    recalcPrice();
}

function nextStep() {
    if (validateStep(currentStep) && currentStep < LAST_STEP) showStep(currentStep + 1);
}

function prevStep() {
    if (currentStep > 0) showStep(currentStep - 1);
}

function validateStep(step) {
    document.querySelectorAll('.error-msg').forEach((el) => { el.classList.remove('show'); el.textContent = ''; });
    const fail = (id, msg) => { $(id).textContent = msg; $(id).classList.add('show'); return false; };

    if (step === 0 && !plan.destinations.length) return fail('dest-error', 'Please select at least 1 destination.');
    if (step === 1) {
        const days = dayCount();
        if (!$('trip-start').value) return fail('date-error', 'Please select a start date.');
        if (!$('trip-end').value) return fail('date-error', 'Please select an end date.');
        if ($('trip-start').value < isoDay(new Date())) return fail('date-error', 'The start date has passed. Please choose a new one.');
        if (days < 2) return fail('date-error', 'End date must be after start date.');
        if (days > MAX_DAYS) return fail('date-error', `Maximum trip duration is ${MAX_DAYS} days.`);
        if (days < plan.destinations.length) return fail('date-error', `You chose ${plan.destinations.length} destinations, so plan at least ${plan.destinations.length} days.`);
    }
    if (step === 2) {
        const missing = plan.destinations.find((id) => !plan.days.some((d) => d.destinationId === id));
        if (missing) return fail('days-error', `Give ${find(TRIP.destinations, missing).name} at least one day, or remove it in step 1.`);
    }
    if (step === 4) {
        const n = Number($('traveler-count').value);
        if (!Number.isInteger(n) || n < 1 || n > 15) return fail('traveler-error', 'Please choose between 1 and 15 travelers.');
    }
    if (step === LAST_STEP && !$('terms-check').checked) return fail('review-error', 'Please accept the terms and conditions.');
    return true;
}

// ------------------------------------------------------------ 1. destinations
function buildDestinations() {
    $('dest-grid').innerHTML = TRIP.destinations.map((d) =>
        `<button type="button" class="dest-card" data-id="${d._id}"><strong>${esc(d.name)}</strong><br>${egp(d.tripPrice)}</button>`).join('');
    $('dest-grid').addEventListener('click', (e) => {
        const card = e.target.closest('.dest-card');
        if (card) toggleDestination(card.dataset.id);
    });
    paintDestinations();
}

function toggleDestination(id) {
    if (plan.destinations.includes(id)) plan.destinations = plan.destinations.filter((x) => x !== id);
    else if (plan.destinations.length < 5) plan.destinations.push(id);
    paintDestinations();
    syncDays();
    recalcPrice();
}

function paintDestinations() {
    document.querySelectorAll('.dest-card').forEach((card) => {
        const on = plan.destinations.includes(card.dataset.id);
        card.classList.toggle('selected', on);
        card.setAttribute('aria-pressed', on);
        card.disabled = !on && plan.destinations.length >= 5;
    });
    $('dest-counter').textContent = plan.destinations.length + ' of 5 selected (min 1)';
}

// ------------------------------------------------------------ 2. dates
function dayCount() {
    const start = $('trip-start').value;
    const end = $('trip-end').value;
    if (!start || !end) return 0;
    return Math.max(0, Math.round((new Date(end) - new Date(start)) / DAY_MS) + 1);
}

function onDateChange() {
    const start = $('trip-start').value;
    if (start) {
        $('trip-end').min = addDays(start, 1);
        $('trip-end').max = addDays(start, MAX_DAYS - 1);
    }
    const days = dayCount();
    $('duration-display').textContent = days > 1 ? `${days} days / ${days - 1} night${days > 2 ? 's' : ''}` : 'Select dates above';
    syncDays();
    recalcPrice();
}

// ------------------------------------------------------------ 3. day by day
// Keeps plan.days in step with the dates and destinations.
function syncDays() {
    const count = dayCount();
    if (count < 2 || count > MAX_DAYS || !plan.destinations.length) return;
    const spread = (i) => plan.destinations[Math.floor(i * plan.destinations.length / count)];

    plan.days = Array.from({ length: count }, (_, i) => {
        const day = plan.days[i] || { activities: [], notes: '' };
        const keep = daysEdited && plan.destinations.includes(day.destinationId);
        const destinationId = keep ? day.destinationId : spread(i);
        const here = activitiesIn(destinationId).map((a) => a._id);
        return { destinationId, activities: day.activities.filter((id) => here.includes(id)), notes: day.notes };
    });
}

const servicesIn = (list, destinationId) => list.filter((s) => s.city === find(TRIP.destinations, destinationId).name);
const activitiesIn = (destinationId) => servicesIn(TRIP.activities, destinationId);

function dayLabel(i) {
    const date = new Date(addDays($('trip-start').value, i));
    return `Day ${i + 1} · ` + date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
}

function buildDays() {
    $('day-list').innerHTML = plan.days.map((day, i) => {
        const activities = activitiesIn(day.destinationId);
        return `
        <fieldset class="day-card">
            <legend>${dayLabel(i)}</legend>
            <select data-place="${i}" aria-label="Place on day ${i + 1}">
                ${plan.destinations.map((id) => `<option value="${id}"${id === day.destinationId ? ' selected' : ''}>${esc(find(TRIP.destinations, id).name)}</option>`).join('')}
            </select>
            ${activities.length ? activities.map((a) => `
            <label class="day-activity">
                <input type="checkbox" data-day="${i}" value="${a._id}"${day.activities.includes(a._id) ? ' checked' : ''}>
                <span>${esc(a.name)}${a.duration ? ` <small>${a.duration} h</small>` : ''}</span>
                <span>${egp(a.price)}</span>
            </label>`).join('') : '<p class="day-empty">No bookable activities here yet. Add your own plan below.</p>'}
            <input type="text" data-notes="${i}" maxlength="300" value="${esc(day.notes)}" placeholder="Your own plan, e.g. 9:00 walk along the Corniche" aria-label="Notes for day ${i + 1}">
        </fieldset>`;
    }).join('');
}

function onDayChange(e) {
    const { place, day } = e.target.dataset;
    if (place) {
        daysEdited = true;
        plan.days[place] = { ...plan.days[place], destinationId: e.target.value, activities: [] };
        buildDays();
    } else if (day) {
        const chosen = plan.days[day];
        chosen.activities = chosen.activities.filter((id) => id !== e.target.value);
        if (e.target.checked) chosen.activities.push(e.target.value);
    }
    recalcPrice();
}

// ------------------------------------------------------------ 4. hotels
// The last day is the journey home, so it has no night.
const nightsIn = (destinationId) => plan.days.slice(0, -1).filter((d) => d.destinationId === destinationId).length;

function buildStays() {
    $('stay-list').innerHTML = plan.destinations.map((id) => {
        const nights = nightsIn(id);
        const name = esc(find(TRIP.destinations, id).name);
        const hotels = servicesIn(TRIP.hotels, id);
        const stay = plan.stays[id] || {};
        if (!nights) return `<p class="day-empty">${name}: no nights, so no hotel needed.</p>`;
        if (!hotels.length) return `<p class="day-empty">${name}: no hotels available yet.</p>`;
        return `
        <fieldset class="day-card">
            <legend>${name} · ${nights} night${nights > 1 ? 's' : ''}</legend>
            <div class="form-row">
                <select data-hotel="${id}" aria-label="Hotel in ${name}">
                    <option value="">No hotel</option>
                    ${hotels.map((h) => `<option value="${h._id}"${h._id === stay.hotelId ? ' selected' : ''}>${esc(h.name)}${h.stars ? ` (${h.stars}★)` : ''} - ${egp(h.price)}/night</option>`).join('')}
                </select>
                <select data-room="${id}" aria-label="Room in ${name}"${stay.hotelId ? '' : ' disabled'}>
                    ${TRIP.rooms.map((r) => `<option value="${r.optId}"${r.optId === stay.room ? ' selected' : ''}>${esc(r.name)}</option>`).join('')}
                </select>
            </div>
        </fieldset>`;
    }).join('');
}

function onStayChange(e) {
    const id = e.target.dataset.hotel || e.target.dataset.room;
    const hotelId = document.querySelector(`[data-hotel="${id}"]`).value;
    const room = document.querySelector(`[data-room="${id}"]`);
    room.disabled = !hotelId;
    if (hotelId) plan.stays[id] = { hotelId, room: room.value };
    else delete plan.stays[id];
    recalcPrice();
}

// ------------------------------------------------------------ price
const travelers = () => Math.max(1, Math.min(15, parseInt($('traveler-count').value, 10) || 1));

function recalcPrice() {
    const dest = plan.destinations.reduce((sum, id) => sum + find(TRIP.destinations, id).tripPrice, 0);

    const stays = plan.destinations.reduce((sum, id) => {
        const stay = plan.stays[id];
        if (!stay) return sum;
        const room = TRIP.rooms.find((r) => r.optId === stay.room);
        return sum + find(TRIP.hotels, stay.hotelId).price * (room ? room.mult : 1) * nightsIn(id);
    }, 0);

    const activities = plan.days.reduce((sum, d) => sum + d.activities.reduce((n, id) => n + find(TRIP.activities, id).price, 0), 0);

    $('price-dest').textContent = egp(dest);
    $('price-acc').textContent = egp(stays);
    $('price-activities').textContent = egp(activities);
    $('price-travelers').textContent = 'x ' + travelers();
    $('price-total').textContent = egp(Math.round(dest + stays + activities) * travelers());
}

// ------------------------------------------------------------ 6. review
function buildReview() {
    const n = travelers();
    $('review-body').innerHTML = `
        <h3>Trip</h3>
        <p>${esc($('trip-start').value)} to ${esc($('trip-end').value)} (${dayCount()} days), ${n} traveler${n > 1 ? 's' : ''}</p>
        <h3>Itinerary</h3>
        <ol class="review-days">${plan.days.map((day, i) => {
            const stay = plan.stays[day.destinationId];
            const details = day.activities.map((id) => find(TRIP.activities, id).name);
            if (day.notes) details.push(day.notes);
            if (stay && i < plan.days.length - 1) details.push('Night at ' + find(TRIP.hotels, stay.hotelId).name);
            return `<li><strong>${dayLabel(i)}: ${esc(find(TRIP.destinations, day.destinationId).name)}</strong>${details.map((x) => `<br>${esc(x)}`).join('')}</li>`;
        }).join('')}</ol>`;
}

// ------------------------------------------------------------ save and book
async function send(method, url, body) {
    const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Something went wrong. Please try again.');
    return data.data;
}

// Saves the plan and returns true. Reports a problem next to the save button.
async function savePlan() {
    const button = $('save-plan');
    button.disabled = true;
    $('save-status').textContent = '';
    try {
        syncDays();
        const { itinerary } = await send(plan.id ? 'PUT' : 'POST', '/api/itineraries' + (plan.id ? '/' + plan.id : ''), {
            title: $('trip-title').value,
            destinations: plan.destinations,
            startDate: $('trip-start').value,
            endDate: $('trip-end').value,
            travelers: travelers(),
            days: plan.days,
            stays: Object.entries(plan.stays).map(([destinationId, s]) => ({ destinationId, ...s })),
            specialRequests: $('acc-requests').value,
        });
        plan.id = itinerary._id;
        $('trip-title').value = itinerary.title;
        history.replaceState(null, '', '/custom-trip?plan=' + plan.id);
        return true;
    } catch (err) {
        $('save-status').textContent = err.message;
        return false;
    } finally {
        button.disabled = false;
    }
}

async function submitTrip() {
    if (!validateStep(LAST_STEP)) return;
    const button = $('book-trip');
    button.disabled = true;
    try {
        if (!await savePlan()) throw new Error($('save-status').textContent);
        const { draftId } = await send('POST', '/api/bookings/draft', { itineraryId: plan.id });
        window.location.href = '/booking/travellers?draftId=' + draftId;
    } catch (err) {
        $('review-error').textContent = err.message;
        $('review-error').classList.add('show');
        button.disabled = false;
    }
}

async function deletePlan(button) {
    if (!confirm('Delete this saved plan?')) return;
    try {
        await send('DELETE', '/api/itineraries/' + button.dataset.deletePlan);
        window.location.href = '/custom-trip';
    } catch (err) {
        $('save-status').textContent = err.message;
    }
}
