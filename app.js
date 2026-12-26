// DACIA HUNTER — hartă și registru documentar.
// Aplicația afișează numai înregistrări prezente în data/records.example.json.
// Nu generează descoperiri, coordonate sau probabilități.
const romaniaBounds = L.latLngBounds(L.latLng(43.55,20.15),L.latLng(48.35,29.90));
const map = L.map('map',{scrollWheelZoom:true,minZoom:6,maxZoom:18,maxBounds:romaniaBounds.pad(.08),maxBoundsViscosity:.75}).setView([45.85,24.97],7);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
map.fitBounds(romaniaBounds,{padding:[8,8],maxZoom:7});
const gpsStatus=document.getElementById('gpsStatus');
let userMarker=null;
let userAccuracy=null;
document.getElementById('locateBtn').addEventListener('click',()=>{
  if(!('geolocation' in navigator)){
    gpsStatus.textContent='Acest browser nu oferă acces la GPS. Încearcă Chrome sau Safari pe telefon.';
    return;
  }
  gpsStatus.textContent='Se caută poziția GPS… Acceptă solicitarea de localizare a telefonului.';
  navigator.geolocation.getCurrentPosition(position=>{
    const {latitude,longitude,accuracy}=position.coords;
    const here=L.latLng(latitude,longitude);
    if(userMarker) map.removeLayer(userMarker);
    if(userAccuracy) map.removeLayer(userAccuracy);
    userMarker=L.circleMarker(here,{radius:9,color:'#fff',weight:3,fillColor:'#2878d0',fillOpacity:1})
      .bindPopup('Poziția telefonului tău<br>Precizie estimată: aproximativ '+Math.round(accuracy)+' m')
      .addTo(map);
    userAccuracy=L.circle(here,{radius:accuracy,color:'#2878d0',weight:1,fillColor:'#2878d0',fillOpacity:.10}).addTo(map);
    map.setView(here,Math.max(13,map.getZoom()),{animate:true});
    userMarker.openPopup();
    gpsStatus.textContent='Poziția GPS este afișată. Precizie estimată: ±'+Math.round(accuracy)+' m. Aceasta este poziția telefonului, nu detectarea unei comori.';
  },error=>{
    const messages={
      1:'Accesul la locație a fost refuzat. Permite localizarea pentru acest site din setările browserului.',
      2:'Telefonul nu a putut determina poziția. Activează serviciile de localizare și încearcă din nou.',
      3:'Căutarea poziției a expirat. Încearcă din nou într-un loc cu semnal GPS mai bun.'
    };
    gpsStatus.textContent=messages[error.code]||'Nu am putut obține poziția GPS. Verifică permisiunile telefonului.';
  },{enableHighAccuracy:true,timeout:15000,maximumAge:10000});
});

const boxes=[...document.querySelectorAll('#categories input')];
const status=document.getElementById('filterStatus');
const count=document.getElementById('recordCount');
const search=document.getElementById('recordSearch');
const markerLayer=L.layerGroup().addTo(map);
let records=[];
let loadError=false;

const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const categoriesOf=record=>Array.isArray(record.categories)?record.categories:[];
const selectedCategories=()=>boxes.filter(box=>box.checked).map(box=>box.value);
function searchableText(record){
  return [record.title,record.description,record.location?.display_name,record.period?.join(' '),categoriesOf(record).join(' ')].join(' ').toLocaleLowerCase('ro');
}
function geometryLayer(record){
  const geometry=record.location?.public_geometry;
  if(!geometry || record.location?.generalized!==true) return null;
  try{
    if(geometry.type==='Feature' || geometry.type==='FeatureCollection' || geometry.type==='Polygon' || geometry.type==='MultiPolygon' || geometry.type==='Point' || geometry.type==='MultiPoint' || geometry.type==='LineString' || geometry.type==='MultiLineString'){
      return L.geoJSON(geometry,{style:{color:'#247a56',weight:2,fillColor:'#5aab7c',fillOpacity:.22},pointToLayer:(feature,latlng)=>L.circleMarker(latlng,{radius:7,color:'#fff',weight:2,fillColor:'#268b61',fillOpacity:.95})});
    }
  }catch(error){console.warn('Geometrie ignorată:',error);}
  return null;
}
function popupFor(record){
  const source=record.source||{};
  const url=source.url && /^https:\/\//i.test(source.url)?source.url:null;
  return '<strong>'+esc(record.title||'Înregistrare fără titlu')+'</strong>'+
    '<p>'+esc(record.description||'Nu există descriere în registru.')+'</p>'+
    '<p><b>Localizare:</b> '+esc(record.location?.display_name||'nespecificată')+'</p>'+
    '<p><b>Perioadă:</b> '+esc((record.period||[]).join(', ')||'nespecificată')+'</p>'+
    '<p><b>Verificare:</b> '+esc(record.verification?.status||'neanalizată')+'</p>'+
    (url?'<p><a href="'+esc(url)+'" target="_blank" rel="noopener">Deschide sursa originală ↗</a></p>':'<p>Sursa originală nu are încă un link înregistrat.</p>');
}
function render(){
  const chosen=selectedCategories();
  const term=search.value.trim().toLocaleLowerCase('ro');
  const filtered=records.filter(record=>{
    const cats=categoriesOf(record);
    const categoryMatch=chosen.length===0?false:(cats.length===0?chosen.includes('unclassified'):cats.some(cat=>chosen.includes(cat)));
    return categoryMatch && (!term || searchableText(record).includes(term));
  });
  markerLayer.clearLayers();
  let mapped=0;
  filtered.forEach(record=>{
    const layer=geometryLayer(record);
    if(!layer) return;
    layer.bindPopup(popupFor(record)).addTo(markerLayer);
    mapped++;
  });
  count.textContent=records.length+' înregistrări în registru · '+filtered.length+' potrivite · '+mapped+' localizări publice pe hartă';
  status.textContent=chosen.length?chosen.length+' categorii active · '+filtered.length+' înregistrări găsite':'Nicio categorie selectată — activează cel puțin una.';
}
async function loadRecords(){
  try{
    const response=await fetch('data/records.example.json',{cache:'no-store'});
    if(!response.ok) throw new Error('HTTP '+response.status);
    const data=await response.json();
    records=Array.isArray(data?.dataset?.records)?data.dataset.records:[];
    count.textContent=records.length+' înregistrări încărcate';
    render();
    if(records.length===0){
      document.getElementById('analysisStatus').textContent='Registrul funcționează, dar este încă gol. Nu afișăm marcaje până la importul unor înregistrări verificate din surse oficiale.';
    }
  }catch(error){
    loadError=true;
    count.textContent='Registrul nu a putut fi încărcat';
    document.getElementById('analysisStatus').textContent='Eroare la citirea registrului local. Verifică dacă fișierul data/records.example.json este publicat.';
    console.error(error);
  }
}
function updateSelection(){render();}
boxes.forEach(box=>box.addEventListener('change',updateSelection));
document.getElementById('allBtn').addEventListener('click',()=>{boxes.forEach(box=>box.checked=true);render();});
document.getElementById('noneBtn').addEventListener('click',()=>{boxes.forEach(box=>box.checked=false);render();});
document.getElementById('applyBtn').addEventListener('click',render);
search.addEventListener('input',render);
document.getElementById('analyzeBtn').addEventListener('click',()=>{
  const mapped=markerLayer.getLayers().length;
  document.getElementById('analysisStatus').textContent=loadError
    ?'Analiza oprită: registrul de date nu s-a încărcat.'
    :'Verificare locală încheiată: '+records.length+' înregistrări în registru și '+mapped+' localizări publice afișate. Motorul AI și scanarea automată a surselor nu sunt conectate.';
});
loadRecords();
