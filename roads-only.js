// Hartă Leaflet stabilă restaurată; păstrează GPS-ul și straturile de cercetare.
(function(){
 const map=L.map('map',{scrollWheelZoom:true}).setView([45.64,23.10],12);
 const osm=L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap'});
 const satellite=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Imagery &copy; Esri, Maxar, Earthstar Geographics'});
 satellite.addTo(map);
 L.control.layers({'Satelit':satellite,'Hartă stradală':osm},{},{collapsed:true}).addTo(map);
 L.control.scale({metric:true,imperial:false}).addTo(map);
 const settlements=[
 ['Boșorod',45.6837,23.0910],['Chitid',45.70534,23.06693],['Bobaia',45.67934,23.11469],
 ['Luncani',45.62005,23.12099],['Ursici',45.60501,23.09071],['Cioclovina',45.58674,23.13694],
 ['Alun',45.60855,23.15970],['Prihodiște',45.61959,23.20702],['Târsa',45.63293,23.15729]
 ];
 settlements.forEach(([name,lat,lon])=>L.circleMarker([lat,lon],{radius:4,color:'#26372f',weight:1,fillColor:'#f4e5a1',fillOpacity:1}).bindTooltip(name).addTo(map));
 L.circleMarker([45.59317,23.19693],{radius:7,color:'#fff',weight:2,fillColor:'#a56b32',fillOpacity:1})
  .bindPopup('<strong>Poiana Omului</strong><br>Reper documentar; nu reprezintă traseul drumului.').addTo(map);
 let gpsMarker=null;
 const locateBtn=document.getElementById('locateBtn'),gpsStatus=document.getElementById('gpsStatus');
 if(locateBtn) locateBtn.addEventListener('click',()=>{
  if(!navigator.geolocation){gpsStatus.textContent='Browserul nu oferă localizare GPS.';return;}
  gpsStatus.textContent='Se caută poziția telefonului…';
  navigator.geolocation.getCurrentPosition(pos=>{
   const p=pos.coords, here=[p.latitude,p.longitude];
   if(gpsMarker)map.removeLayer(gpsMarker);
   gpsMarker=L.marker(here).addTo(map).bindPopup('Poziția ta · precizie ±'+Math.round(p.accuracy)+' m').openPopup();
   map.setView(here,Math.max(14,map.getZoom()));
   gpsStatus.textContent='GPS activ · precizie estimată ±'+Math.round(p.accuracy)+' m.';
  },err=>{gpsStatus.textContent=err.code===1?'Permisiunea GPS a fost refuzată.':err.code===2?'Poziția nu poate fi determinată.':'Căutarea GPS a expirat.';},{enableHighAccuracy:true,timeout:20000,maximumAge:10000});
 });
 const b2=document.getElementById('satellite2dBtn'),b3=document.getElementById('satellite3dBtn');
 if(b2)b2.addEventListener('click',()=>{if(!map.hasLayer(satellite))map.addLayer(satellite);if(map.hasLayer(osm))map.removeLayer(osm);b2.className='button primary';if(b3)b3.className='button secondary';});
 if(b3)b3.addEventListener('click',()=>{if(!map.hasLayer(satellite))map.addLayer(satellite);if(map.hasLayer(osm))map.removeLayer(osm);b3.className='button primary';if(b2)b2.className='button secondary';gpsStatus&&(gpsStatus.textContent='Relieful 3D înclinat nu este disponibil în modul Leaflet restaurat; harta satelitară rămâne funcțională.');});
 const layerSelect=document.getElementById('historicalLayerSelect'),layerStatus=document.getElementById('historicalLayerStatus');
 if(layerSelect&&layerStatus){
  fetch('https://services.geo-spatial.org/geoserver/eharta/ows?service=WMS&version=1.1.1&request=GetCapabilities')
   .then(r=>{if(!r.ok)throw Error();return r.text();})
   .then(t=>{const xml=new DOMParser().parseFromString(t,'text/xml'),layers=[...xml.querySelectorAll('Layer')],seen=new Set();layerSelect.innerHTML='<option value="">Alege o hartă istorică…</option>';layers.forEach(n=>{const nm=n.querySelector(':scope > Name')?.textContent?.trim(),title=n.querySelector(':scope > Title')?.textContent?.trim();if(nm&&title&&!seen.has(nm)){seen.add(nm);const o=document.createElement('option');o.value=nm;o.textContent=title;layerSelect.appendChild(o);}});layerStatus.textContent=seen.size+' straturi disponibile.';})
   .catch(()=>{layerSelect.innerHTML='<option value="">Catalog indisponibil automat</option>';layerStatus.textContent='Deschide eHarta pentru consultarea foilor istorice.';});
  let overlay=null;
  layerSelect.addEventListener('change',()=>{if(overlay)map.removeLayer(overlay);overlay=null;if(layerSelect.value){overlay=L.tileLayer.wms('https://services.geo-spatial.org/geoserver/eharta/wms',{layers:layerSelect.value,format:'image/png',transparent:true,version:'1.1.1',attribution:'eHarta / geo-spatial.org',opacity:.76});overlay.addTo(map);}});
 }
 const output=document.getElementById('roadAiOutput'),status=document.getElementById('roadLabStatus'),copy=document.getElementById('copyRoadAiBtn'),prepare=document.getElementById('prepareRoadAiBtn');
 if(prepare&&output)prepare.addEventListener('click',()=>{
  output.value='Analizează exclusiv comuna Boșorod și satele Boșorod, Chitid, Bobaia, Luncani, Ursici, Cioclovina, Alun, Prihodiște și Târsa. Identifică numai drumuri și poteci istorice dispărute, abandonate sau mutate. Compară fiecare hartă istorică cu rețeaua actuală. Nu inventa trasee, coordonate sau geometrii. Pentru fiecare segment indică foaia, anul, scara, reperele, statutul dovezii și incertitudinea. Generează GeoJSON doar pentru segmente trasabile din repere verificabile.';
  if(copy)copy.disabled=false;if(status)status.textContent='Instrucțiunile sunt pregătite pentru copiere în ChatGPT.';
 });
 if(copy&&output)copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(output.value);status.textContent='Instrucțiunile au fost copiate.';}catch(e){output.focus();output.select();status.textContent='Selectează textul și copiază manual.';}});
 window.addEventListener('resize',()=>map.invalidateSize());
 setTimeout(()=>map.invalidateSize(),250);
})();