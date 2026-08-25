/**
 * Calendly Booking Engine
 * Configured for:
 * - Host: Alex Mercer
 * - Event: Land-Based Wealth Planning Call
 * - Duration: 1 hr (60 min)
 * - Availability:
 *    * Thursdays: 2:00 PM – 4:00 PM IST (14:00 - 16:00)
 *    * Saturdays: 11:00 AM – 1:00 PM IST (11:00 - 13:00)
 * - Blocked Dates: September 24, 2026
 */

(function () {
  'use strict';

  const CONFIG = {
    hostName: 'Alex Mercer',
    eventName: 'Land-Based Wealth Planning Call',
    meetingDurationMin: 60,
    defaultTimezone: 'Asia/Kolkata',
    defaultTimezoneName: 'India Standard Time',
    blockedDates: ['2026-09-24'],
    availabilityRules: {
      4: [{ startH: 14, startM: 0, endH: 16, endM: 0 }], // Thursdays: 2 PM - 4 PM
      6: [{ startH: 11, startM: 0, endH: 13, endM: 0 }]  // Saturdays: 11 AM - 1 PM
    }
  };

  const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // State
  let viewDate = new Date(2026, 8, 1); // September 2026
  let selectedDateISO = null;
  let selectedSlotLabel = null;
  let selectedTimezone = CONFIG.defaultTimezone;
  let selectedTimezoneName = CONFIG.defaultTimezoneName;

  const TODAY = new Date(2026, 7, 25);

  // DOM Elements
  const mainCardEl = document.getElementById('mainCard');
  const monthDisplayEl = document.getElementById('monthDisplay');
  const calGridEl = document.getElementById('calGrid');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');

  const tzDropdownTriggerEl = document.getElementById('tzDropdownTrigger');
  const tzOptionsListEl = document.getElementById('tzOptionsList');
  const tzDisplayLabelEl = document.getElementById('tzDisplayLabel');
  const tzClockEl = document.getElementById('tzClock');

  const slotsBlockEl = document.getElementById('slotsBlock');
  const slotsDateTitleEl = document.getElementById('slotsDateTitle');
  const slotsContainerEl = document.getElementById('slotsContainer');

  const calendarPanelEl = document.getElementById('calendarPanel');
  const formPanelEl = document.getElementById('formPanel');
  const confirmPanelEl = document.getElementById('confirmPanel');

  const backBtnEl = document.getElementById('backBtn');
  const detailsTextEl = document.getElementById('detailsText');
  const slotInfoMetaEl = document.getElementById('slotInfoMeta');
  const slotDateTimeSummaryEl = document.getElementById('slotDateTimeSummary');
  const tzInfoMetaEl = document.getElementById('tzInfoMeta');
  const tzSummaryTextEl = document.getElementById('tzSummaryText');

  const bookingFormEl = document.getElementById('bookingForm');
  const guestsToggleBtnEl = document.getElementById('guestsToggleBtn');
  const guestsSectionEl = document.getElementById('guestsSection');

  const confirmSlotDetailsEl = document.getElementById('confirmSlotDetails');
  const confirmTzDetailsEl = document.getElementById('confirmTzDetails');
  const rebookBtnEl = document.getElementById('rebookBtn');

  // Helpers
  function toISODate(year, monthIdx, day) {
    const mm = String(monthIdx + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    return `${year}-${mm}-${dd}`;
  }

  function formatTime12h(hour, minute) {
    const ampm = hour >= 12 ? 'pm' : 'am';
    let h12 = hour % 12;
    if (h12 === 0) h12 = 12;
    const mStr = minute === 0 ? '00' : String(minute).padStart(2, '0');
    return `${h12}:${mStr}${ampm}`;
  }

  function updateClockDisplay() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', {
      timeZone: selectedTimezone,
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).toLowerCase();
    if (tzClockEl) {
      tzClockEl.textContent = timeStr;
    }
  }

  // Generate Slots
  function getSlotsForDate(year, monthIdx, day) {
    const cellDate = new Date(year, monthIdx, day);
    const dayOfWeek = cellDate.getDay();
    const iso = toISODate(year, monthIdx, day);

    // Blocked check
    if (CONFIG.blockedDates.includes(iso)) {
      return [];
    }

    const rules = CONFIG.availabilityRules[dayOfWeek];
    if (!rules) return [];

    const slots = [];
    rules.forEach(rule => {
      const startMin = rule.startH * 60 + rule.startM;
      const endMin = rule.endH * 60 + rule.endM;

      let current = startMin;
      while (current + CONFIG.meetingDurationMin <= endMin) {
        const sH = Math.floor(current / 60);
        const sM = current % 60;
        const eH = Math.floor((current + CONFIG.meetingDurationMin) / 60);
        const eM = (current + CONFIG.meetingDurationMin) % 60;

        const timeLabel = formatTime12h(sH, sM);
        const fullRange = `${timeLabel} - ${formatTime12h(eH, eM)}`;

        slots.push({
          timeLabel: timeLabel,
          fullRange: fullRange
        });

        current += CONFIG.meetingDurationMin;
      }
    });

    return slots;
  }

  // Render Calendar
  function renderCalendar() {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();

    monthDisplayEl.textContent = `${MONTH_NAMES[month]} ${year}`;

    const firstDay = new Date(year, month, 1);
    const mondayOffset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    calGridEl.innerHTML = '';
    let row = document.createElement('tr');

    for (let i = 0; i < mondayOffset; i++) {
      const td = document.createElement('td');
      row.appendChild(td);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const cellDate = new Date(year, month, day);
      const iso = toISODate(year, month, day);
      const slots = getSlotsForDate(year, month, day);
      const hasSlots = slots.length > 0;
      const isPast = cellDate < new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate());

      const td = document.createElement('td');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'day-cell-btn';
      btn.textContent = day;

      if (hasSlots && !isPast) {
        btn.classList.add('available');
        btn.setAttribute('aria-label', `${MONTH_NAMES[month]} ${day}, ${year} - Available`);
        btn.addEventListener('click', () => onDateClicked(iso, year, month, day));
      } else {
        btn.classList.add('disabled');
        btn.disabled = true;
      }

      if (iso === selectedDateISO) {
        btn.classList.add('selected');
      }

      td.appendChild(btn);
      row.appendChild(td);

      if ((mondayOffset + day) % 7 === 0) {
        calGridEl.appendChild(row);
        row = document.createElement('tr');
      }
    }

    if (row.children.length > 0) {
      calGridEl.appendChild(row);
    }
  }

  // Date selection
  function onDateClicked(iso, year, month, day) {
    selectedDateISO = iso;
    renderCalendar();

    const dateObj = new Date(year, month, day);
    const niceDate = dateObj.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

    // Expand card and show slots
    mainCardEl.classList.add('expanded');
    slotsBlockEl.classList.remove('hidden');
    slotsDateTitleEl.textContent = niceDate;

    renderSlotsList(year, month, day, niceDate);
  }

  function renderSlotsList(year, month, day, niceDate) {
    const slots = getSlotsForDate(year, month, day);
    slotsContainerEl.innerHTML = '';

    if (slots.length === 0) {
      slotsContainerEl.innerHTML = '<p class="optional-tag">No available times.</p>';
      return;
    }

    slots.forEach(slot => {
      const rowDiv = document.createElement('div');
      rowDiv.className = 'slot-row';

      const pillBtn = document.createElement('button');
      pillBtn.type = 'button';
      pillBtn.className = 'slot-pill-btn';
      pillBtn.textContent = slot.timeLabel;

      const confirmBtn = document.createElement('button');
      confirmBtn.type = 'button';
      confirmBtn.className = 'slot-confirm-btn hidden';
      confirmBtn.textContent = 'Next';

      pillBtn.addEventListener('click', () => {
        document.querySelectorAll('.slot-pill-btn').forEach(b => b.classList.remove('active-picked'));
        document.querySelectorAll('.slot-confirm-btn').forEach(b => b.classList.add('hidden'));

        pillBtn.classList.add('active-picked');
        confirmBtn.classList.remove('hidden');
      });

      confirmBtn.addEventListener('click', () => {
        selectedSlotLabel = slot.fullRange;
        openBookingForm(niceDate, slot.fullRange);
      });

      rowDiv.appendChild(pillBtn);
      rowDiv.appendChild(confirmBtn);
      slotsContainerEl.appendChild(rowDiv);
    });
  }

  function openBookingForm(niceDate, fullSlotRange) {
    calendarPanelEl.classList.add('hidden');
    formPanelEl.classList.remove('hidden');
    confirmPanelEl.classList.add('hidden');

    backBtnEl.classList.remove('hidden');
    detailsTextEl.classList.add('hidden');

    slotInfoMetaEl.classList.remove('hidden');
    slotDateTimeSummaryEl.textContent = `${fullSlotRange}, ${niceDate}`;

    tzInfoMetaEl.classList.remove('hidden');
    tzSummaryTextEl.textContent = selectedTimezoneName;
  }

  function goBackToCalendar() {
    formPanelEl.classList.add('hidden');
    confirmPanelEl.classList.add('hidden');
    calendarPanelEl.classList.remove('hidden');

    backBtnEl.classList.add('hidden');
    detailsTextEl.classList.remove('hidden');
    slotInfoMetaEl.classList.add('hidden');
    tzInfoMetaEl.classList.add('hidden');
  }

  // Form Validation
  function validateForm(formData) {
    let isValid = true;
    document.querySelectorAll('.field-row').forEach(row => row.classList.remove('has-error'));

    const name = (formData.get('name') || '').trim();
    if (!name) {
      document.querySelector('.field-row[data-field="name"]').classList.add('has-error');
      isValid = false;
    }

    const email = (formData.get('email') || '').trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailPattern.test(email)) {
      document.querySelector('.field-row[data-field="email"]').classList.add('has-error');
      isValid = false;
    }

    const capitalReady = formData.get('capitalReady');
    if (!capitalReady) {
      document.querySelector('.field-row[data-field="capitalReady"]').classList.add('has-error');
      isValid = false;
    }

    const source = formData.get('source');
    if (!source) {
      document.querySelector('.field-row[data-field="source"]').classList.add('has-error');
      isValid = false;
    }

    return isValid;
  }

  function onFormSubmit(e) {
    e.preventDefault();
    const formData = new FormData(bookingFormEl);

    if (!validateForm(formData)) {
      const firstErr = document.querySelector('.field-row.has-error');
      if (firstErr) {
        firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    formPanelEl.classList.add('hidden');
    confirmPanelEl.classList.remove('hidden');

    confirmSlotDetailsEl.textContent = slotDateTimeSummaryEl.textContent;
    confirmTzDetailsEl.textContent = selectedTimezoneName;
  }

  function resetBooking() {
    bookingFormEl.reset();
    document.querySelectorAll('.field-row').forEach(row => row.classList.remove('has-error'));
    selectedDateISO = null;
    selectedSlotLabel = null;

    mainCardEl.classList.remove('expanded');
    slotsBlockEl.classList.add('hidden');

    confirmPanelEl.classList.add('hidden');
    formPanelEl.classList.add('hidden');
    calendarPanelEl.classList.remove('hidden');

    backBtnEl.classList.add('hidden');
    detailsTextEl.classList.remove('hidden');
    slotInfoMetaEl.classList.add('hidden');
    tzInfoMetaEl.classList.add('hidden');

    renderCalendar();
  }

  // Timezone handler
  function toggleTzMenu() {
    tzOptionsListEl.classList.toggle('hidden');
  }

  function closeTzMenu(e) {
    if (!tzDropdownTriggerEl.contains(e.target) && !tzOptionsListEl.contains(e.target)) {
      tzOptionsListEl.classList.add('hidden');
    }
  }

  function selectTz(opt) {
    selectedTimezone = opt.getAttribute('data-tz');
    selectedTimezoneName = opt.getAttribute('data-name');

    document.querySelectorAll('.tz-choice').forEach(c => c.classList.remove('selected'));
    opt.classList.add('selected');

    tzDisplayLabelEl.innerHTML = `${selectedTimezoneName} (<span id="tzClock"></span>)`;
    updateClockDisplay();
    tzOptionsListEl.classList.add('hidden');

    if (selectedDateISO) {
      const [y, m, d] = selectedDateISO.split('-').map(Number);
      const dateObj = new Date(y, m - 1, d);
      const niceDate = dateObj.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
      renderSlotsList(y, m - 1, d, niceDate);
    }
  }

  // Listeners
  prevBtn.addEventListener('click', () => {
    viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1);
    renderCalendar();
  });

  nextBtn.addEventListener('click', () => {
    viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1);
    renderCalendar();
  });

  backBtnEl.addEventListener('click', goBackToCalendar);
  bookingFormEl.addEventListener('submit', onFormSubmit);
  rebookBtnEl.addEventListener('click', resetBooking);

  guestsToggleBtnEl.addEventListener('click', () => {
    guestsSectionEl.classList.toggle('hidden');
    if (!guestsSectionEl.classList.contains('hidden')) {
      guestsToggleBtnEl.textContent = '- Remove Guests';
      document.getElementById('fieldGuests').focus();
    } else {
      guestsToggleBtnEl.textContent = '+ Add Guests';
      document.getElementById('fieldGuests').value = '';
    }
  });

  tzDropdownTriggerEl.addEventListener('click', toggleTzMenu);
  document.addEventListener('click', closeTzMenu);

  document.querySelectorAll('.tz-choice').forEach(opt => {
    opt.addEventListener('click', () => selectTz(opt));
  });

  document.getElementById('cookieBtn').addEventListener('click', () => {
    alert('Cookie settings active.');
  });
  document.getElementById('privacyBtn').addEventListener('click', () => {
    alert('Privacy notice.');
  });

  // Init
  renderCalendar();
  updateClockDisplay();
  setInterval(updateClockDisplay, 30000);
})();
