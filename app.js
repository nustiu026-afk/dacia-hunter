// Harta este centrată pe România și pornește mai aproape, pentru a reduce
// etichetele orașelor din țările vecine. Utilizatorul poate mări și deplasa harta.
const romaniaBounds = L.latLngBounds(
  L.latLng(43.55, 20.15),
  L.latLng(48.35, 29.90)
);
const map = L.map('map', {
  scrollWheelZoom: true,
  minZoom: 6,
  maxZoom: 18,
  maxBounds: romaniaBounds.pad(0.08),
  maxBoundsViscosity: 0.75
}).setView([45.85, 24.97], 7);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map);

// Încadrare inițială mai strânsă pe România.
map.fitBounds(romaniaBounds, { padding: [8, 8], maxZoom: 7 });
document.getElementById('locateBtn').addEventListener('click', () => {
  map.fitBounds(romaniaBounds, { padding: [8, 8], maxZoom: 7 });
});

const boxes = [...document.querySelectorAll('#categories input')];
function updateCount() {
  const n = boxes.filter(b => b.checked).length;
  document.getElementById('filterStatus').textContent = `${n} ${n === 1 ? 'categorie selectată' : 'categorii selectate'}`;
}
boxes.forEach(b => b.addEventListener('change', updateCount));
document.getElementById('allBtn').addEventListener('click', () => { boxes.forEach(b => b.checked = true); updateCount(); });
document.getElementById('noneBtn').addEventListener('click', () => { boxes.forEach(b => b.checked = false); updateCount(); });
document.getElementById('applyBtn').addEventListener('click', () => {
  const selected = boxes.filter(b => b.checked).map(b => b.value);
  const status = document.getElementById('filterStatus');
  status.textContent = selected.length
    ? `Filtre pregătite: ${selected.join(', ')}. Datele istorice reale vor apărea după conectarea bazei de date.`
    : 'Selectează cel puțin o categorie.';
});
document.getElementById('analyzeBtn').addEventListener('click', () => {
  document.getElementById('analysisStatus').textContent = 'Motorul AI nu este conectat încă. Următoarea etapă este conectarea surselor de date, a procesării automate și a unui serviciu programat de actualizare.';
});
