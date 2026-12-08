// Ofis haritaları: Google Maps yalnızca ziyaretçi "Haritayı göster"e tıklayınca yüklenir.
// Her harita yüzlerce KB'lık script ve görsel indirir; sayfa açılışını yavaşlatmaması için ertelenir.
(function () {
  document.querySelectorAll('.map-embed-wrap[data-map-src]').forEach((wrap) => {
    const btn = wrap.querySelector('.map-load-btn');
    if (!btn) return;

    btn.addEventListener('click', () => {
      const iframe = document.createElement('iframe');
      iframe.src = wrap.dataset.mapSrc;
      iframe.title = wrap.dataset.mapTitle || 'Ofis konumu haritası';
      iframe.width = '100%';
      iframe.height = '100%';
      iframe.style.border = '0';
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = 'no-referrer-when-downgrade';
      wrap.replaceChildren(iframe);
    });
  });
})();
