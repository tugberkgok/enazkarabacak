// Randevu formu: tarih seçici (takvim popover) ve saat stepper
(function() {
  const trigger = document.getElementById('date-trigger');
  if (!trigger) return;

  const popover = document.getElementById('cal-popover');
  const dateVal = document.getElementById('date-val');
  const monthLabel = document.getElementById('cal-month-label');
  const daysGrid = document.getElementById('cal-days');
  const summary = document.getElementById('datetime-summary');
  const dateInput = document.getElementById('appt-date');
  const timeInput = document.getElementById('appt-time');

  const monthNames = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
  const dayNamesShort = ['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'];

  const today = new Date(); today.setHours(0,0,0,0);
  const minDate = new Date(today);
  minDate.setDate(today.getDate() + 2);
  let viewYear = today.getFullYear();
  let viewMonth = today.getMonth();
  let selectedDate = null;
  let hour = 10, min = 0;

  function formatISO(d) {
    return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
  }

  function renderCalendar() {
    monthLabel.textContent = monthNames[viewMonth] + ' ' + viewYear;
    daysGrid.innerHTML = '';

    const firstDay = new Date(viewYear, viewMonth, 1);
    let startOffset = firstDay.getDay() - 1;
    if (startOffset < 0) startOffset = 6;

    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    for (let i = 0; i < startOffset; i++) {
      const empty = document.createElement('div');
      empty.className = 'cal-day empty';
      daysGrid.appendChild(empty);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(viewYear, viewMonth, day);
      d.setHours(0,0,0,0);
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'cal-day';
      cell.textContent = day;
      cell.setAttribute('aria-label', day + ' ' + monthNames[viewMonth] + ' ' + viewYear);

      if (d < minDate) {
        cell.classList.add('disabled');
        cell.disabled = true;
      } else {
        const isSelected = selectedDate && d.getTime() === selectedDate.getTime();
        cell.classList.toggle('selected', !!isSelected);
        cell.setAttribute('aria-pressed', String(!!isSelected));
        cell.addEventListener('click', () => {
          selectedDate = d;
          dateVal.textContent = day + ' ' + monthNames[viewMonth].slice(0,3);
          dateVal.classList.remove('placeholder');
          dateInput.value = formatISO(d);
          renderCalendar();
          updateSummary();
          setOpen(false, true);
        });
      }
      daysGrid.appendChild(cell);
    }
  }

  document.getElementById('cal-prev').addEventListener('click', (e) => {
    e.stopPropagation();
    viewMonth--; if (viewMonth < 0) { viewMonth = 11; viewYear--; }
    renderCalendar();
  });
  document.getElementById('cal-next').addEventListener('click', (e) => {
    e.stopPropagation();
    viewMonth++; if (viewMonth > 11) { viewMonth = 0; viewYear++; }
    renderCalendar();
  });
  document.getElementById('cal-clear').addEventListener('click', (e) => {
    e.stopPropagation();
    selectedDate = null;
    dateVal.textContent = 'Tarih seçin';
    dateVal.classList.add('placeholder');
    dateInput.value = '';
    renderCalendar();
    updateSummary();
  });
  document.getElementById('cal-today').addEventListener('click', (e) => {
    e.stopPropagation();
    viewYear = today.getFullYear(); viewMonth = today.getMonth();
    renderCalendar();
  });

  // Aç/kapat. Açılınca odak seçili güne (yoksa ilk uygun güne) gider;
  // kapanınca (gerekirse) tarih alanına geri döner.
  function setOpen(open, returnFocus) {
    popover.classList.toggle('open', open);
    trigger.classList.toggle('active', open);
    trigger.setAttribute('aria-expanded', String(open));
    if (open) {
      const target = daysGrid.querySelector('.cal-day.selected') || daysGrid.querySelector('button.cal-day:not(:disabled)');
      if (target) target.focus();
    } else if (returnFocus) {
      trigger.focus();
    }
  }

  trigger.addEventListener('click', () => setOpen(!popover.classList.contains('open'), false));
  trigger.addEventListener('keydown', (e) => {
    // Enter/Space yalnızca tarih alanının kendisindeyken (takvim içindeki butonlar kendi işini yapar)
    if (e.target === trigger && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      setOpen(!popover.classList.contains('open'), false);
    } else if (e.key === 'Escape' && popover.classList.contains('open')) {
      e.preventDefault();
      setOpen(false, true);
    }
  });
  document.addEventListener('click', (e) => {
    if (!trigger.contains(e.target)) setOpen(false, false);
  });
  // Tab ile takvimin dışına çıkılınca kapanır
  trigger.addEventListener('focusout', (e) => {
    if (e.relatedTarget && !trigger.contains(e.relatedTarget)) setOpen(false, false);
  });
  popover.addEventListener('click', (e) => e.stopPropagation());

  // Günler arasında ok tuşlarıyla gezinme (← → bir gün, ↑ ↓ bir hafta)
  daysGrid.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!step) return;
    const cells = [...daysGrid.querySelectorAll('.cal-day:not(.empty)')];
    const i = cells.indexOf(document.activeElement);
    if (i === -1) return;
    e.preventDefault();
    const next = cells[i + step];
    if (next && !next.disabled) next.focus();
  });

  function updateSummary() {
    timeInput.value = String(hour).padStart(2,'0') + ':' + String(min).padStart(2,'0');
    if (!selectedDate) { summary.textContent = 'Henüz tarih seçilmedi.'; return; }
    const dn = dayNamesShort[(selectedDate.getDay() + 6) % 7];
    summary.innerHTML = `Seçili randevu: <strong>${selectedDate.getDate()} ${monthNames[selectedDate.getMonth()]} ${selectedDate.getFullYear()}, ${dn} — ${String(hour).padStart(2,'0')}:${String(min).padStart(2,'0')}</strong>`;
  }

  function updateStepper() {
    document.getElementById('hourVal').textContent = String(hour).padStart(2,'0');
    document.getElementById('minVal').textContent = String(min).padStart(2,'0');
    updateSummary();
  }
  document.getElementById('hourUp').addEventListener('click', () => { hour = hour >= 21 ? 10 : hour + 1; updateStepper(); });
  document.getElementById('hourDown').addEventListener('click', () => { hour = hour <= 10 ? 21 : hour - 1; updateStepper(); });
  document.getElementById('minUp').addEventListener('click', () => { min = min === 0 ? 30 : 0; updateStepper(); });
  document.getElementById('minDown').addEventListener('click', () => { min = min === 0 ? 30 : 0; updateStepper(); });

  // Form sıfırlandığında (başarılı gönderim sonrası) tarih/saat seçimini de temizle.
  // form.reset() gizli input'ları ve bu bileşenin iç durumunu sıfırlamaz.
  trigger.closest('form').addEventListener('reset', () => {
    selectedDate = null;
    hour = 10; min = 0;
    dateVal.textContent = 'Tarih seçin';
    dateVal.classList.add('placeholder');
    dateInput.value = '';
    viewYear = today.getFullYear(); viewMonth = today.getMonth();
    renderCalendar();
    updateStepper();
  });

  updateSummary();
  renderCalendar();
})();

