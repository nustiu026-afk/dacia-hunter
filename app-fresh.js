// DACIA HUNTER — hartă și registru documentar.
// Aplicația afișează numai înregistrări prezente în data/records.example.json.
// Nu generează descoperiri, coordonate sau probabilități.
if (!window.L) {
  const gps = document.getElementById('gpsStatus');
  const nearby = document.getElementById('nearbyStatus');
  if (gps) gps.textContent = 'Harta nu s-a încărcat. Verifică internetul și reîncarcă pagina.';
  if (nearby) nearby.textContent = 'Lipsește biblioteca hărții (Leaflet); butoanele de localizare nu pot porni.';
  throw new Error('Leaflet nu s-a încărcat');
}
const romaniaBounds = L.latLngBounds(L.latLng(43.55,20.15),L.latLng(48.35,29.90));
const map = L.map('map',{scrollWheelZoom:true,minZoom:6,maxZoom:18,maxBounds:romaniaBounds.pad(.08),maxBoundsViscosity:.75}).setView([45.64,23.10],11);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
// Deschide direct zona comunei Boșorod; utilizatorul poate micșora harta pentru context regional.
const gpsStatus=document.getElementById('gpsStatus');
let userMarker=null;
let userAccuracy=null;
let userPosition=null;
window.DACIA_HUNTER_SHOW_POSITION=coords=>{
  userPosition={latitude:coords.latitude,longitude:coords.longitude};
  const here=L.latLng(coords.latitude,coords.longitude);
  if(userMarker) map.removeLayer(userMarker);
  if(userAccuracy) map.removeLayer(userAccuracy);
  userMarker=L.circleMarker(here,{radius:9,color:'#fff',weight:3,fillColor:'#2878d0',fillOpacity:1}).bindPopup('Poziția telefonului tău<br>Precizie estimată: aproximativ '+Math.round(coords.accuracy)+' m').addTo(map);
  userAccuracy=L.circle(here,{radius:coords.accuracy,color:'#2878d0',weight:1,fillColor:'#2878d0',fillOpacity:.10}).addTo(map);
  map.setView(here,Math.max(13,map.getZoom()),{animate:true});
  userMarker.openPopup();
};
const nearbyLayer=L.layerGroup().addTo(map);
const nearbyBtn=document.getElementById('nearbyBtn');
const nearbyStatus=document.getElementById('nearbyStatus');
if (!window.__DACIA_GPS_HANDLER_INSTALLED__) document.getElementById('locateBtn').addEventListener('click',()=>{
  if(!window.isSecureContext){
    gpsStatus.textContent='GPS-ul cere o conexiune securizată HTTPS. Deschide site-ul care începe cu https://.';
    return;
  }
  if(!('geolocation' in navigator)){
    gpsStatus.textContent='Acest browser nu oferă acces la GPS. Încearcă Chrome sau Safari pe telefon.';
    return;
  }
  gpsStatus.textContent='Se caută poziția GPS… Acceptă solicitarea de localizare a telefonului.';
  const onSuccess=position=>{
    const {latitude,longitude,accuracy}=position.coords;
    userPosition={latitude,longitude};
    nearbyBtn.disabled=false;
    const here=L.latLng(latitude,longitude);
    if(userMarker) map.removeLayer(userMarker);
    if(userAccuracy) map.removeLayer(userAccuracy);
    userMarker=L.circleMarker(here,{radius:9,color:'#fff',weight:3,fillColor:'#2878d0',fillOpacity:1})
      .bindPopup('Poziția telefonului tău<br>Precizie estimată: aproximativ '+Math.round(accuracy)+' m')
      .addTo(map);
    userAccuracy=L.circle(here,{radius:accuracy,color:'#2878d0',weight:1,fillColor:'#2878d0',fillOpacity:.10}).addTo(map);
    map.setView(here,Math.max(13,map.getZoom()),{animate:true});
    userMarker.openPopup();
    gpsStatus.textContent='GPS activ. Precizie estimată: ±'+Math.round(accuracy)+' m. Acum poți căuta obiective istorice din apropiere.';
  };
  const onError=error=>{
    const messages={
      1:'Accesul la locație a fost refuzat. Permite localizarea pentru acest site din setările browserului.',
      2:'Telefonul nu a putut determina poziția. Activează serviciile de localizare și încearcă din nou.',
      3:'Căutarea poziției a expirat. Încearcă din nou într-un loc cu semnal GPS mai bun.'
    };
    gpsStatus.textContent=messages[error.code]||'Nu am putut obține poziția GPS. Verifică permisiunile telefonului.';
    if(error.code===3){
      gpsStatus.textContent='GPS-ul precis a întârziat. Încerc o localizare alternativă…';
      navigator.geolocation.getCurrentPosition(onSuccess,finalError=>{
        const fallbackMessages={1:'Permisiunea GPS este blocată. Activează locația pentru acest site în setările browserului.',2:'Telefonul nu a găsit locația. Activează serviciile de localizare și încearcă afară.',3:'Localizarea a expirat din nou. Verifică GPS-ul telefonului și încearcă din nou.'};
        gpsStatus.textContent=fallbackMessages[finalError.code]||'Localizarea nu a reușit. Verifică setările telefonului.';
      },{enableHighAccuracy:false,timeout:30000,maximumAge:60000});
    }
  };
  navigator.geolocation.getCurrentPosition(onSuccess,onError,{enableHighAccuracy:true,timeout:20000,maximumAge:10000});
});


function classifyHistoric(tags){
  const historic=tags.historic||'';
  if(historic==='archaeological_site') return 'Sit arheologic cartografiat';
  if(historic==='castle' || historic==='fort') return 'Fortificație / castel';
  if(historic==='ruins') return 'Ruine';
  if(historic==='monument') return 'Monument istoric';
  return 'Obiectiv istoric';
}
nearbyBtn.addEventListener('click',async()=>{
  if(!userPosition && window.DACIA_HUNTER_POSITION) userPosition=window.DACIA_HUNTER_POSITION;
  if(!userPosition){nearbyStatus.textContent='Mai întâi apasă butonul GPS ◎ și permite localizarea.';return;}
  nearbyBtn.disabled=true;
  nearbyStatus.textContent='Caut în baza OpenStreetMap obiective istorice dintr-o rază de maximum 3 km…';
  nearbyLayer.clearLayers();
  // Coarsen the location sent to the public query service to roughly 1 km.
  const lat=Math.round(userPosition.latitude*100)/100;
  const lon=Math.round(userPosition.longitude*100)/100;
  const query='[out:json][timeout:25];(node(around:3000,'+lat+','+lon+')["historic"~"^(archaeological_site|castle|ruins|fort|monument)$"];way(around:3000,'+lat+','+lon+')["historic"~"^(archaeological_site|castle|ruins|fort|monument)$"];relation(around:3000,'+lat+','+lon+')["historic"~"^(archaeological_site|castle|ruins|fort|monument)$"];);out center tags;';
  try{
    const response=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'},body:new URLSearchParams({data:query})});
    if(!response.ok) throw new Error('Serviciul de hartă a răspuns cu '+response.status);
    const data=await response.json();
    const elements=(data.elements||[]).slice(0,150);
    const seen=new Set();
    elements.forEach(item=>{
      const p=item.type==='node'?item:item.center;
      if(!p||!Number.isFinite(p.lat)||!Number.isFinite(p.lon)) return;
      // Display approximate 1 km grid cells, never exact archaeological coordinates.
      const displayLat=Math.round(p.lat*100)/100;
      const displayLon=Math.round(p.lon*100)/100;
      const key=displayLat+','+displayLon;
      if(seen.has(key)) return;
      seen.add(key);
      const tags=item.tags||{};
      const title=tags.name||tags['name:ro']||classifyHistoric(tags);
      const marker=L.circle([displayLat,displayLon],{radius:450,color:'#76539b',weight:2,fillColor:'#a98bc8',fillOpacity:.18})
        .bindPopup('<strong>'+esc(title)+'</strong><p>'+esc(classifyHistoric(tags))+'</p><p>Localizare aproximativă, generalizată. Informație cartografică OpenStreetMap, nu confirmare de comoară.</p><a href="https://www.openstreetmap.org/'+item.type+'/'+item.id+'" target="_blank" rel="noopener">Vezi înregistrarea OpenStreetMap ↗</a>');
      nearbyLayer.addLayer(marker);
    });
    nearbyStatus.textContent=elements.length
      ?'Au fost găsite '+elements.length+' obiective istorice cartografiate în raza de 3 km. Pe hartă sunt grupate și deplasate la o precizie aproximativă de 1 km. Datele OSM pot fi incomplete.'
      :'Nu au fost găsite obiective istorice cartografiate în raza de 3 km. Asta nu înseamnă că zona nu are istorie.';
  }catch(error){
    nearbyStatus.textContent='Căutarea nu a reușit: '+error.message+'. Încearcă din nou mai târziu; serviciul public poate fi aglomerat.';
  }finally{nearbyBtn.disabled=false;}
});

const boxes=[...document.querySelectorAll('#categories input')];
const status=document.getElementById('filterStatus');
const count=document.getElementById('recordCount');
const resultsList=document.getElementById('recordResults');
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
  if(resultsList){
    resultsList.innerHTML=filtered.length?filtered.map(record=>{
      const source=record.source||{};
      const url=source.url && /^https:\/\//i.test(source.url)?source.url:'https://ran.cimec.ro/';
      const period=(record.period||[]).join(', ')||'Perioadă nespecificată';
      const cats=categoriesOf(record).map(esc).join(' · ');
      return '<article class="record-card"><h3>'+esc(record.title||'Înregistrare fără titlu')+'</h3>'+
        '<p class="record-meta">'+esc(record.location?.display_name||'Localizare nespecificată')+' · '+esc(period)+'</p>'+
        '<p>'+esc(record.description||'Descriere indisponibilă.')+'</p>'+
        '<p class="record-categories">'+cats+'</p>'+
        '<div class="record-source"><span>Sursă declarată: '+esc(source.name||'nespecificată')+(source.record_id?' · ID '+esc(source.record_id):'')+'</span>'+
        '<a href="'+esc(url)+'" target="_blank" rel="noopener">Deschide sursa ↗</a></div>'+
        '<small class="record-warning">Localizare la nivel de localitate; nu reprezintă un punct de descoperire. Verifică fișa originală a sursei.</small></article>';
    }).join(''):'<p class="empty-records">Nu există înregistrări care să corespundă căutării și filtrelor selectate.</p>';
  }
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
      const analysisStatus=document.getElementById('analysisStatus'); if(analysisStatus) analysisStatus.textContent='Registrul funcționează, dar este încă gol.';
    }
  }catch(error){
    loadError=true;
    count.textContent='Registrul nu a putut fi încărcat';
    const analysisStatus=document.getElementById('analysisStatus'); if(analysisStatus) analysisStatus.textContent='Eroare la citirea registrului local. Verifică fișierul de date.';
    console.error(error);
  }
}
function updateSelection(){render();}
boxes.forEach(box=>box.addEventListener('change',updateSelection));
document.getElementById('allBtn').addEventListener('click',()=>{boxes.forEach(box=>box.checked=true);render();});
document.getElementById('noneBtn').addEventListener('click',()=>{boxes.forEach(box=>box.checked=false);render();});
document.getElementById('applyBtn').addEventListener('click',render);
search.addEventListener('input',render);
const analyzeBtn=document.getElementById('analyzeBtn');
if(analyzeBtn) analyzeBtn.addEventListener('click',()=>{
  const mapped=markerLayer.getLayers().length;
  document.getElementById('analysisStatus').textContent=loadError
    ?'Analiza oprită: registrul de date nu s-a încărcat.'
    :'Verificare locală încheiată: '+records.length+' înregistrări în registru și '+mapped+' localizări publice afișate. Motorul AI și scanarea automată a surselor nu sunt conectate.';
});

const aiQuestion=document.getElementById('aiQuestion');
const aiPromptOutput=document.getElementById('aiPromptOutput');
const aiPackStatus=document.getElementById('aiPackStatus');
const copyAiBtn=document.getElementById('copyAiBtn');
const openAiBtn=document.getElementById('openAiBtn');
function prepareAiDossier(){
  const question=(aiQuestion.value||'').trim();
  if(!question){aiPackStatus.textContent='Scrie mai întâi întrebarea sau tema cercetării.';return;}
  if(!records.length){aiPackStatus.textContent='Registrul nu este încărcat. Reîncarcă pagina și încearcă din nou.';return;}
  const words=question.toLocaleLowerCase('ro').match(/[\p{L}\p{N}]{3,}/gu)||[];
  const stop=new Set(['care','este','sunt','pentru','despre','toate','toată','comuna','satul','satele','din','care','avem','dovezi','vreau','caută','cauta','analizează','analizeaza','fă','fa','mai','mult','istoric','istorică','istorice']);
  const terms=[...new Set(words.filter(w=>!stop.has(w)))];
  const ranked=records.map(record=>{
    const hay=searchableText(record);
    const score=terms.reduce((n,term)=>n+(hay.includes(term)?1:0),0);
    return {record,score};
  }).sort((x,y)=>y.score-x.score);
  const matches=ranked.filter(x=>x.score>0);
  const chosen=(matches.length?matches:ranked).slice(0,12).map(x=>x.record);
  const evidence=chosen.map((r,index)=>{
    const src=r.source||{};
    return (index+1)+'. '+(r.title||'Fără titlu')+
      '\n   Localitate: '+(r.location?.display_name||'nespecificată')+
      '\n   Perioadă: '+((r.period||[]).join(', ')||'nespecificată')+
      '\n   Categorii: '+((r.categories||[]).join(', ')||'nespecificate')+
      '\n   Rezumat în registru: '+(r.description||'fără descriere')+
      '\n   Cod sursă: '+(src.record_id||'necunoscut')+
      '\n   URL: '+(src.url||'https://ran.cimec.ro/');
  }).join('\n\n');
  const prompt='Ești un asistent de cercetare istorică și arheologică. Analizează prudent documentele despre comuna Boșorod, județul Hunedoara.\n\nÎNTREBAREA UTILIZATORULUI:\n'+question+
    '\n\nDOSAR DOCUMENTAR LOCAL (date extrase din registrul DACIA HUNTER):\n'+evidence+
    '\n\nREGULI OBLIGATORII:\n- Separă faptele confirmate de ipoteze și întrebările încă deschise.\n- Nu inventa artefacte, date, situri, bibliografie sau coordonate.\n- Pentru fiecare afirmație importantă indică numărul fișei și linkul sursei.\n- Semnalează când descrierea din registru nu este suficientă și cere verificarea fișei originale/raportului.\n- Nu deduce probabilități de comori și nu recomanda săpături, detectare în situri protejate sau acces neautorizat.\n- Nu reproduce coordonate precise ori detalii care pot vulnerabiliza situri arheologice.\n- Dacă sursele se contrazic, prezintă contradicția în loc să alegi arbitrar o variantă.\n\nSTRUCTURA RĂSPUNSULUI:\n1. Rezumat; 2. Dovezi pe sate; 3. Cronologie; 4. Ce este confirmat; 5. Ce rămâne ipoteză; 6. Surse și pași de verificare.\n\nNotă: registrul DACIA HUNTER este un inventar de lucru, nu o bază exhaustivă. Localizările sunt generalizate la nivel de sat.';
  aiPromptOutput.value=prompt;
  copyAiBtn.disabled=false;
  openAiBtn.setAttribute('aria-disabled','false');
  openAiBtn.style.pointerEvents='auto';
  aiPackStatus.textContent='Dosar pregătit: '+chosen.length+' fișe incluse din '+records.length+'. '+(matches.length?'Fișele au fost selectate după potrivirea cu întrebarea.':'Nu s-au găsit termeni potriviți; am inclus primele fișe din registru.')+' Copiază textul și lipește-l în ChatGPT.';
}
document.getElementById('prepareAiBtn').addEventListener('click',prepareAiDossier);
copyAiBtn.addEventListener('click',async()=>{
  if(!aiPromptOutput.value)return;
  try{
    await navigator.clipboard.writeText(aiPromptOutput.value);
    aiPackStatus.textContent='Dosarul a fost copiat. Deschide ChatGPT și lipește-l într-o conversație.';
  }catch(error){
    aiPromptOutput.focus();aiPromptOutput.select();
    const ok=document.execCommand('copy');
    aiPackStatus.textContent=ok?'Dosarul a fost copiat.':'Nu am putut copia automat. Selectează textul și copiază-l manual.';
  }
});

/* Scaner documentar local: ordonează fișele după relevanța textului și tipul dovezii.
   Nu este detector de metale, nu folosește AI generativ și nu estimează probabilități. */
const scannerInput=document.getElementById('treasureQuestion');
const scannerBtn=document.getElementById('runScannerBtn');
const scannerStatus=document.getElementById('scannerStatus');
const scannerResults=document.getElementById('scannerResults');
function runDocumentaryScan(){
  if(!records.length){scannerStatus.textContent='Registrul nu este încărcat. Reîncarcă pagina și încearcă din nou.';return;}
  const q=(scannerInput.value||'').trim().toLocaleLowerCase('ro');
  const tokens=q.match(/[a-zăâîșț0-9]{3,}/gi)||[];
  const stop=new Set(['unde','sunt','este','sau','care','caut','cauta','găsesc','gasesc','comuna','satul','satele','istoric','istorice','urme','ceva','vreau','despre']);
  const aliases={comori:'tezaur',comoara:'tezaur',comoară:'tezaur',monede:'tezaur',moneda:'tezaur',monedă:'tezaur',aur:'tezaur'};
  const terms=[...new Set(tokens.filter(t=>!stop.has(t)).map(t=>aliases[t]||t))];
  const scored=records.map(record=>{
    const cats=categoriesOf(record);
    const text=searchableText(record);
    const direct=(record.title||'').toLocaleLowerCase('ro').includes('tezaur monetar') || cats.includes('Tezaure monetare');
    const site=/așezare|fortificație|sit arheologic|villa rustica|movile|drum roman/i.test(record.title||'');
    const matched=terms.filter(t=>text.includes(t));
    const relevance=matched.length*4+(direct?3:0)+(site?1:0);
    return {record,direct,site,matched,relevance};
  }).filter(x=>!terms.length||x.matched.length>0)
    .sort((x,y)=>y.relevance-x.relevance || (y.direct?1:0)-(x.direct?1:0));
  const top=scored.slice(0,8);
  if(!top.length){
    scannerStatus.textContent='Nu am găsit potriviri pentru termenii introduși în cele 26 de fișe. Încearcă „tezaur”, „monede”, „dacică”, „roman” sau numele unui sat.';
    scannerResults.innerHTML='<p class="empty-records">Nicio potrivire în registrul actual. Absența unei fișe nu dovedește absența vestigiilor.</p>';
    return;
  }
  scannerStatus.textContent='Scanare încheiată: '+top.length+' rezultate relevante din '+records.length+' fișe. Clasamentul indică potrivirea documentară, nu probabilitatea unei descoperiri.';
  scannerResults.innerHTML=top.map((item,i)=>{
    const r=item.record,src=r.source||{};
    const village=(r.location?.display_name||'Localitate nespecificată').split(',')[0];
    const kind=item.direct?'Indiciu direct în registru':item.site?'Sit documentat':'Context istoric';
    const url=src.url&&src.url.startsWith('https://')?src.url:'https://ran.cimec.ro/';
    return '<article class="scanner-result"><div class="scanner-result-top"><span class="scanner-rank">'+(i+1)+'</span><span class="scanner-kind">'+esc(kind)+'</span></div><h3>'+esc(r.title)+'</h3><p class="scanner-village">Localitate: <strong>'+esc(village)+'</strong></p><p>'+esc(r.description||'Fără descriere.')+'</p><p class="scanner-meta">'+esc((r.period||[]).join(', '))+' · RAN '+esc(src.record_id||'—')+'</p><a href="'+esc(url)+'" target="_blank" rel="noopener">Verifică fișa-sursă ↗</a></article>';
  }).join('');
}
if(scannerBtn) scannerBtn.addEventListener('click',runDocumentaryScan);
if(scannerInput) scannerInput.addEventListener('keydown',e=>{if(e.key==='Enter')runDocumentaryScan();});

loadRecords();


// Laboratorul drumurilor istorice: afișează numai poteci actuale din OpenStreetMap
// și pregătește un dosar de analiză AI fără a pretinde scanare automată.
(function initRoadResearch(){
  const status=document.getElementById('roadLabStatus');
  const showBtn=document.getElementById('showOsmPathsBtn');
  const prepareBtn=document.getElementById('prepareRoadAiBtn');
  const output=document.getElementById('roadAiOutput');
  const copyBtn=document.getElementById('copyRoadAiBtn');
  if(!status||!showBtn||!prepareBtn||!output||!copyBtn) return;
  let pathsLayer=null;
  showBtn.addEventListener('click',async()=>{
    showBtn.disabled=true;
    status.textContent='Caut drumuri de pământ, poteci și trasee pietonale cartografiate azi…';
    try{
      const bbox='45.55,22.98,45.74,23.25';
      const q='[out:json][timeout:35];(way["highway"~"^(track|path|footway|bridleway|steps)$"]('+bbox+'););out geom tags;';
      const response=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'},body:new URLSearchParams({data:q})});
      if(!response.ok) throw new Error('Serviciul OpenStreetMap a răspuns cu '+response.status);
      const data=await response.json();
      if(pathsLayer) map.removeLayer(pathsLayer);
      pathsLayer=L.layerGroup();
      let drawn=0;
      (data.elements||[]).forEach(item=>{
        if(!Array.isArray(item.geometry)||item.geometry.length<2) return;
        const pts=item.geometry.map(p=>[p.lat,p.lon]);
        const tags=item.tags||{};
        const kind=tags.highway==='track'?'Drum de pământ / exploatare':tags.highway==='bridleway'?'Traseu ecvestru':tags.highway==='footway'?'Potecă pietonală':tags.highway==='steps'?'Trepte':'Potecă';
        const line=L.polyline(pts,{color:tags.highway==='track'?'#a56b32':'#2878a0',weight:3,opacity:.8,dashArray:tags.highway==='path'?'5 5':null});
        const safeName=esc(tags.name||'Fără nume în OpenStreetMap');
        line.bindPopup('<strong>'+safeName+'</strong><p>'+kind+'</p><p>Traseu cartografiat în prezent. Nu dovedește vechimea istorică.</p><a href="https://www.openstreetmap.org/way/'+item.id+'" target="_blank" rel="noopener">Sursa OSM ↗</a>');
        pathsLayer.addLayer(line); drawn++;
      });
      pathsLayer.addTo(map);
      status.textContent='Au fost desenate '+drawn+' segmente actuale de drum/potecă din OpenStreetMap în zona de cercetare. Absența unui segment din OSM nu dovedește că drumul a dispărut.';
    }catch(error){status.textContent='Nu am putut încărca potecile actuale: '+error.message+'. Încearcă mai târziu.';}
    finally{showBtn.disabled=false;}
  });
  prepareBtn.addEventListener('click',()=>{
    const villages='Boșorod, Chitid, Bobaia, Luncani, Ursici, Cioclovina, Alun, Prihodiște și Târsa';
    output.value='Ești un cercetător de cartografie istorică. Analizează numai hărțile și imaginile pe care ți le voi atașa pentru comuna Boșorod, Hunedoara, incluzând satele: '+villages+'.\\n\\nOBIECTIV: identifică și compară drumuri și poteci din hărțile istorice (în special ridicarea iozefină 1769–1773 și a doua ridicare 1819–1869) cu drumurile și potecile actuale. Caută trasee care au dispărut, au fost abandonate, acoperite, mutate sau transformate în drumuri forestiere/poteci.\\n\\nPENTRU FIECARE TRASEU: dă un ID; sat(e) conectate; perioada hărții; descrierea traseului prin repere cartografice vizibile; dacă apare și pe harta următoare/actuală; statut (confirmat pe hartă, probabil, neclar); ce segment pare dispărut; sursa și pagina/foaia dacă se vede. Nu inventa coordonate, denumiri, drumuri sau legături. Dacă nu se poate georeferenția sigur, spune asta.\\n\\nDISTINGE clar: drum dacic/roman numai dacă există sursă istorică/arheologică explicită; drum medieval numai dacă există document sau hartă databilă; drum vechi fără datare; potecă pastorală; traseu modern. O linie veche pe hartă nu dovedește automat că este dacică.\\n\\nREZULTAT: tabel cu traseele, apoi o listă de segmente care merită verificate cartografic în continuare. Propune geometrie aproximativă doar când imaginea permite, marcând incertitudinea. Nu recomanda săpături și nu indica amplasamente vulnerabile. Citează fiecare afirmație la imaginea/foaia furnizată. Dacă lipsesc hărți pentru un sat, menționează explicit.\\n\\nÎncep prin a atașa capturi lizibile din fiecare hartă istorică, cu legenda și numărul foii vizibile.';
    copyBtn.disabled=false;
    status.textContent='Dosarul de analiză este pregătit. Deschide hărțile de mai sus, atașează capturile în ChatGPT și copiază instrucțiunile.';
  });
  copyBtn.addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(output.value);status.textContent='Dosarul a fost copiat. Îl poți lipi în ChatGPT.';}
    catch(e){output.focus();output.select();status.textContent='Selectează textul din casetă și copiază-l manual.';}
  });
})();
