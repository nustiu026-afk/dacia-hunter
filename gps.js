// GPS independent de biblioteca hărții: butonul funcționează chiar dacă Leaflet nu se încarcă.
(() => {
  const button = document.getElementById('locateBtn');
  const status = document.getElementById('gpsStatus');
  const nearby = document.getElementById('nearbyBtn');
  if (!button || !status) return;
  window.__DACIA_GPS_HANDLER_INSTALLED__ = true;
  button.addEventListener('click', () => {
    status.textContent = 'Butonul GPS a fost apăsat. Verific permisiunea și caut poziția…';
    if (!window.isSecureContext) {
      status.textContent = 'GPS-ul necesită HTTPS. Deschide adresa care începe cu https://.';
      return;
    }
    if (!navigator.geolocation) {
      status.textContent = 'Chrome nu oferă localizarea în această filă. Închide fila și redeschide site-ul în Chrome.';
      return;
    }
    const success = p => {
      const c = p.coords;
      window.DACIA_HUNTER_POSITION = { latitude:c.latitude, longitude:c.longitude, accuracy:c.accuracy };
      if (nearby) nearby.disabled = false;
      status.textContent = 'GPS activ! Precizie aproximativă ±' + Math.round(c.accuracy) + ' m. Poți căuta patrimoniul din apropiere.';
      if (typeof window.DACIA_HUNTER_SHOW_POSITION === 'function') window.DACIA_HUNTER_SHOW_POSITION(c);
    };
    const failure = e => {
      const m = {
        1:'Chrome a refuzat accesul la locație pentru această pagină. Verifică permisiunea site-ului.',
        2:'Android nu a putut determina poziția. Activează Locația și încearcă afară.',
        3:'GPS-ul răspunde prea lent. Încerc o localizare mai puțin precisă…'
      };
      if (e.code === 3) {
        navigator.geolocation.getCurrentPosition(success, e2 => {
          status.textContent = (e2.code===1 ? 'Permisiunea de localizare este blocată.' : e2.code===2 ? 'Telefonul nu a găsit poziția.' : 'Localizarea a expirat și la a doua încercare.') + ' Verifică setările GPS ale Androidului.';
        }, {enableHighAccuracy:false, timeout:30000, maximumAge:60000});
      } else status.textContent = m[e.code] || 'Eroare GPS: ' + e.message;
    };
    navigator.geolocation.getCurrentPosition(success, failure, {enableHighAccuracy:true, timeout:20000, maximumAge:10000});
  });
})();