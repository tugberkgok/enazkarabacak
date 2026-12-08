// Randevu talep formu: doğrulama ve Web3Forms'a gönderim
(function () {
  const form = document.getElementById('appointment-form');
  if (!form) return;

  const submitBtn = document.getElementById('appt-submit-btn');
  const statusEl = document.getElementById('appt-status');
  const phoneInput = document.getElementById('appt-phone');

  const PHONE_ERROR = 'Lütfen geçerli bir telefon numarası girin (ör. 0532 123 45 67). Yurt dışı numaralar için + ile başlayın.';

  // Telefon numarasını doğrular ve okunur biçime çevirir; geçersizse null döner.
  // Türkiye: 0532 123 45 67, 532 123 45 67, +90 532 123 45 67, 0212 123 45 67
  // Yurt dışı: + ile başlayan, 8–15 haneli numaralar (online danışanlar için)
  function normalizePhone(raw) {
    const trimmed = raw.trim();
    if (!/^[+\d\s()\-.]+$/.test(trimmed)) return null;
    const digits = trimmed.replace(/\D/g, '');

    if (trimmed.startsWith('+') && !digits.startsWith('90')) {
      return digits.length >= 8 && digits.length <= 15 ? '+' + digits : null;
    }

    let national = digits;
    if (national.startsWith('90') && national.length === 12) national = national.slice(2);
    else if (national.startsWith('0') && national.length === 11) national = national.slice(1);

    // Türkiye numaraları 10 hanedir; sabit hat 2/3/4, cep 5 ile başlar.
    if (!/^[2-5]\d{9}$/.test(national)) return null;
    return '0' + national.slice(0, 3) + ' ' + national.slice(3, 6) + ' ' +
           national.slice(6, 8) + ' ' + national.slice(8);
  }

  function validatePhone() {
    const ok = normalizePhone(phoneInput.value) !== null;
    phoneInput.setCustomValidity(ok ? '' : PHONE_ERROR);
    return ok;
  }

  // Hata mesajı yazarken değil, alandan çıkınca ve gönderirken gösterilir.
  phoneInput.addEventListener('input', () => phoneInput.setCustomValidity(''));
  phoneInput.addEventListener('blur', () => {
    if (phoneInput.value.trim() && !validatePhone()) phoneInput.reportValidity();
  });

  function showStatus(type, message) {
    statusEl.textContent = message;
    statusEl.className = 'appt-status show ' + type;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validatePhone()) {
      phoneInput.reportValidity();
      return;
    }

    const date = document.getElementById('appt-date').value;
    const time = document.getElementById('appt-time').value;
    const formData = new FormData(form);
    formData.set('appt-phone', normalizePhone(phoneInput.value));
    formData.append('Tercih Edilen Tarih', date || 'Belirtilmedi');
    formData.append('Tercih Edilen Saat', time || 'Belirtilmedi');
    formData.append('İletişim Tercihi', 'E-posta');

    submitBtn.disabled = true;
    submitBtn.textContent = 'Gönderiliyor...';
    statusEl.className = 'appt-status';

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: formData
      });
      const result = await response.json();

      if (result.success) {
        showStatus('success', 'Randevu talebiniz başarıyla iletildi. En kısa sürede sizinle iletişime geçilecektir.');
        form.reset();
      } else {
        showStatus('error', 'Bir sorun oluştu, lütfen tekrar deneyin veya doğrudan e-posta ile ulaşın.');
      }
    } catch (err) {
      showStatus('error', 'Bağlantı hatası oluştu. Lütfen tekrar deneyin veya doğrudan e-posta ile ulaşın.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Randevu Talebini Gönder';
    }
  });
})();
