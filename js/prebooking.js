// Ücretsiz ön görüşme pop-up'ı ve Google Takvim randevu butonu
(function () {
  const overlay = document.getElementById('prebooking-overlay');
  const modal = overlay.querySelector('[role="dialog"]');
  const openBtn = document.getElementById('open-prebooking-btn');
  const closeBtn = document.getElementById('prebooking-close');
  let calendarLoaded = false;
  let lastFocused = null;

  function loadGoogleCalendarButton() {
    if (calendarLoaded) return;
    calendarLoaded = true;

    const link = document.createElement('link');
    link.href = 'https://calendar.google.com/calendar/scheduling-button-script.css';
    link.rel = 'stylesheet';
    document.head.appendChild(link);

    const script = document.createElement('script');
    script.src = 'https://calendar.google.com/calendar/scheduling-button-script.js';
    script.async = true;
    script.onload = function () {
      window.calendar.schedulingButton.load({
        url: 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ1PE0y5v5dGo7IJ8q7_Z9eUKVyx9beQ92qDJi1h4VajSIvbIk716FfojQ6zux3lckzt7NVfsTqc?gv=true',
        color: '#4A7050', // beyaz yazıyla okunur kontrast (--forest-mid)
        label: 'Randevu Oluşturun',
        target: document.getElementById('prebooking-calendar-btn'),
      });
    };
    document.body.appendChild(script);
  }

  function focusables() {
    return [...modal.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      .filter(el => el.offsetParent !== null);
  }

  function openPrebooking() {
    lastFocused = document.activeElement;
    overlay.hidden = false;
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    loadGoogleCalendarButton();
    closeBtn.focus();
  }

  function closePrebooking() {
    overlay.classList.remove('open');
    overlay.hidden = true;
    document.body.style.overflow = '';
    if (lastFocused) lastFocused.focus();
  }

  openBtn.addEventListener('click', openPrebooking);
  closeBtn.addEventListener('click', closePrebooking);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closePrebooking();
  });

  // Esc ile kapanır; Tab pop-up'ın dışına çıkmaz
  document.addEventListener('keydown', (e) => {
    if (overlay.hidden) return;
    if (e.key === 'Escape') {
      closePrebooking();
    } else if (e.key === 'Tab') {
      const items = focusables();
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
