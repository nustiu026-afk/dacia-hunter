// Hartă MapLibre GL cu relief 3D real (DEM Terrarium), satelit, GPS și straturi istorice.
(function(){
 'use strict';
 const center=[23.10,45.64];
 const map=new maplibregl.Map({
  container:'map',
  style:{version:8,sources:{
   satellite:{type:'raster',tiles:['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],tileSize:256, maxzoom:19, attribution:'Imagery © Esri, Maxar, Earthstar Geographics'},
   terrain:{type:'raster-dem',tiles:['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],tileSize:256,encoding:'terrarium',maxzoom:15, attribution:'Elevation data © AWS Terrain Tiles'}
  },layers:[{id:'satellite',type:'raster',source:'satellite'}]},
  center,zoom:11.8,pitch:0,bearing:0,antialias:true,
  maxPitch:85, attributionControl:true
 });
 map.addControl(new maplibregl.NavigationControl({visualizePitch:true}), 'top-right');
 map.addControl(new maplibregl.ScaleControl({unit:'metric'}),'bottom-left');
 const status=document.getElementById('gpsStatus');
 const b2=document.getElementById('satellite2dBtn'),b3=document.getElementById('satellite3dBtn');
 const setMode=(mode)=>{
  const three=mode==='3d';
  if(three){
   map.setTerrain({source:'terrain',exaggeration:1.35});
   map.easeTo({pitch:62,bearing:-18,zoom:13,duration:1500});
   if(b3){b3.className='button primary';b3.setAttribute('aria-pressed','true');}
   if(b2){b2.className='button secondary';b2.setAttribute('aria-pressed','false');}
   if(status)status.textContent='Relief 3D activ · înclină și rotește harta cu comenzile din dreapta.';
  }else{
   map.setTerrain(null);
   map.easeTo({pitch:0,bearing:0,duration:1100});
   if(b2){b2.className='button primary';b2.setAttribute('aria-pressed','true');}
   if(b3){b3.className='button secondary';b3.setAttribute('aria-pressed','false');}
   if(status)status.textContent='Hartă satelitară 2D activă.';
  }
 };
 if(b2)b2.addEventListener('click',()=>setMode('2d'));
 if(b3)b3.addEventListener('click',()=>setMode('3d'));
 const settlements=[
  ['Boșorod',45.6837,23.0910],['Chitid',45.70534,23.06693],['Bobaia',45.67934,23.11469],
  ['Luncani',45.62005,23.12099],['Ursici',45.60501,23.09071],['Cioclovina',45.58674,23.13694],
  ['Alun',45.60855,23.15970],['Prihodiște',45.61959,23.20702],['Târsa',45.63293,23.15729]
 ];
 settlements.forEach(([name,lat,lon])=>{
  const el=document.createElement('div');
  el.className='village-marker';
  el.style.cssText='width:10px;height:10px;border:2px solid #26372f;border-radius:50%;background:#f4e5a1;box-shadow:0 1px 5px #0008';
  new maplibregl.Marker({element:el}).setLngLat([lon,lat]).setPopup(new maplibregl.Popup({offset:12}).setText(name)).addTo(map);
 });
 const poiana=document.createElement('div');
 poiana.style.cssText='width:14px;height:14px;border:2px solid white;border-radius:50%;background:#a56b32;box-shadow:0 1px 7px #0009';
 new maplibregl.Marker({element:poiana}).setLngLat([23.19693,45.59317]).setPopup(new maplibregl.Popup({offset:12}).setHTML('<strong>Poiana Omului</strong><br>Reper documentar; nu reprezintă traseul drumului.')).addTo(map);

 const studyPoint=document.createElement('div');
 studyPoint.style.cssText='width:16px;height:16px;border:3px solid #fff;border-radius:50%;background:#1677e8;box-shadow:0 0 0 5px #1677e855';
 new maplibregl.Marker({element:studyPoint}).setLngLat([23.113282,45.639408]).setPopup(new maplibregl.Popup({offset:14}).setText('45.639408, 23.113282 · punct verificat — fără confirmare arhivistică directă')).addTo(map);

 let gpsMarker=null;
 const locateBtn=document.getElementById('locateBtn');
 if(locateBtn)locateBtn.addEventListener('click',()=>{
  if(!navigator.geolocation){if(status)status.textContent='Browserul nu oferă localizare GPS.';return;}
  if(status)status.textContent='Se caută poziția telefonului…';
  navigator.geolocation.getCurrentPosition(pos=>{
   const p=pos.coords,here=[p.longitude,p.latitude];
   if(gpsMarker)gpsMarker.remove();
   const dot=document.createElement('div');
   dot.style.cssText='width:18px;height:18px;border:3px solid white;border-radius:50%;background:#1677e8;box-shadow:0 0 0 7px #1677e844';
   gpsMarker=new maplibregl.Marker({element:dot}).setLngLat(here).setPopup(new maplibregl.Popup({offset:14}).setText('Poziția ta · precizie ±'+Math.round(p.accuracy)+' m')).addTo(map);
   map.flyTo({center:here,zoom:15,pitch:map.getPitch(),essential:true});
   if(status)status.textContent='GPS activ · precizie estimată ±'+Math.round(p.accuracy)+' m.';
  },err=>{if(status)status.textContent=err.code===1?'Permisiunea GPS a fost refuzată.':err.code===2?'Poziția nu poate fi determinată.':'Căutarea GPS a expirat.';},{enableHighAccuracy:true,timeout:20000,maximumAge:10000});
 });
 const layerSelect=document.getElementById('historicalLayerSelect'),layerStatus=document.getElementById('historicalLayerStatus');
 if(layerSelect&&layerStatus){
  fetch('https://services.geo-spatial.org/geoserver/eharta/ows?service=WMS&version=1.1.1&request=GetCapabilities')
   .then(r=>{if(!r.ok)throw Error('WMS indisponibil');return r.text();})
   .then(t=>{
    const xml=new DOMParser().parseFromString(t,'text/xml'),nodes=[...xml.querySelectorAll('Layer')],seen=new Set();
    layerSelect.innerHTML='<option value="">Alege o hartă istorică…</option>';
    nodes.forEach(n=>{const nm=n.querySelector(':scope > Name')?.textContent?.trim(),title=n.querySelector(':scope > Title')?.textContent?.trim();if(nm&&title&&!seen.has(nm)){seen.add(nm);const o=document.createElement('option');o.value=nm;o.textContent=title;layerSelect.appendChild(o);}});
    layerStatus.textContent=seen.size+' straturi disponibile.';
   }).catch(()=>{layerSelect.innerHTML='<option value="">Catalog indisponibil automat</option>';layerStatus.textContent='Deschide eHarta pentru consultarea foilor istorice.';});
  let overlayId=null;
  layerSelect.addEventListener('change',()=>{
   if(overlayId&&map.getLayer(overlayId))map.removeLayer(overlayId);
   if(overlayId&&map.getSource(overlayId))map.removeSource(overlayId);
   overlayId=null;
   if(layerSelect.value&&map.isStyleLoaded()){
    overlayId='historic-wms-overlay';
    const tiles=['https://services.geo-spatial.org/geoserver/eharta/wms?service=WMS&request=GetMap&version=1.1.1&layers='+encodeURIComponent(layerSelect.value)+'&styles=&format=image%2Fpng&transparent=true&srs=EPSG%3A3857&width=256&height=256&bbox={bbox-epsg-3857}'];
    map.addSource(overlayId,{type:'raster',tiles,tileSize:256});
    map.addLayer({id:overlayId,type:'raster',source:overlayId,paint:{'raster-opacity':0.76}});
   }
  });
 }
 const output=document.getElementById('roadAiOutput'),labStatus=document.getElementById('roadLabStatus'),copy=document.getElementById('copyRoadAiBtn'),prepare=document.getElementById('prepareRoadAiBtn');
 if(prepare&&output)prepare.addEventListener('click',()=>{
  output.value='Analizează exclusiv comuna Boșorod și satele Boșorod, Chitid, Bobaia, Luncani, Ursici, Cioclovina, Alun, Prihodiște și Târsa. Identifică numai drumuri și poteci istorice dispărute, abandonate sau mutate. Compară fiecare hartă istorică cu rețeaua actuală. Nu inventa trasee, coordonate sau geometrii. Pentru fiecare segment indică foaia, anul, scara, reperele, statutul dovezii și incertitudinea. Generează GeoJSON doar pentru segmente trasabile din repere verificabile.';
  if(copy)copy.disabled=false;if(labStatus)labStatus.textContent='Instrucțiunile sunt pregătite pentru copiere în ChatGPT.';
 });
 if(copy&&output)copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(output.value);if(labStatus)labStatus.textContent='Instrucțiunile au fost copiate.';}catch(e){output.focus();output.select();if(labStatus)labStatus.textContent='Selectează textul și copiază manual.';}});

 // Arcanum/Mapire nu expune in mod fiabil dalele istorice catre clienti externi;
 // nu desenam o suprapunere falsa. Comenzile din index deschid vizualizatorul sincronizat
 // cu ortofotografia/satelitul, pentru comparatie cartografica.
 const firstSurveyButton=document.getElementById('firstSurveyToggle');
 if(firstSurveyButton){
  firstSurveyButton.addEventListener('click',()=>{
   window.open('https://maps.arcanum.com/ro/synchron/firstsurvey-transylvania/?bbox=2557000%2C5693000%2C2590000%2C5730000&map-list=1&layers=142&right-layers=here-aerial','_blank','noopener');
  });
 }


 // Trasee istorice candidate afisate DIRECT peste satelit.
 // Geometria este de coridor orientativ din descrieri publicate, NU digitizare GIS
 // a foilor 1769-1773; stilul intrerupt pastreaza vizibila incertitudinea.
 const historicCorridors = {
  type:'FeatureCollection',
  features:[
   {type:'Feature',properties:{name:'Târsa – Prihodiște – Poiana Omului',status:'coridor documentat; geometrie aproximativă'},geometry:{type:'LineString',coordinates:[
    [23.15729,45.63293],[23.1690,45.6300],[23.1810,45.6260],[23.1940,45.6210],[23.20702,45.61959],
    [23.2070,45.6120],[23.2040,45.6030],[23.19693,45.59317]
   ]}},
   {type:'Feature',properties:{name:'Poiana Omului – Alun',status:'legătură descrisă; geometrie aproximativă'},geometry:{type:'LineString',coordinates:[
    [23.19693,45.59317],[23.1880,45.5960],[23.1780,45.6010],[23.1680,45.6050],[23.15970,45.60855]
   ]}},
   {type:'Feature',properties:{name:'Valea Alunului – Poiana Omului',status:'drum vechi descris de Lucia Apolzan; traseu exact neconfirmat'},geometry:{type:'LineString',coordinates:[
    [23.15970,45.60855],[23.1680,45.6040],[23.1770,45.6000],[23.1860,45.5960],[23.19693,45.59317]
   ]}}
  ]
 };
 map.on('load',()=>{
  map.addSource('historic-corridors',{type:'geojson',data:historicCorridors});
  map.addLayer({id:'historic-corridors-casing',type:'line',source:'historic-corridors',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#fff4d6','line-width':7,'line-opacity':0.9}});
  map.addLayer({id:'historic-corridors-line',type:'line',source:'historic-corridors',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#e34b32','line-width':4,'line-dasharray':[2,1.4],'line-opacity':0.98}});
  map.on('click','historic-corridors-line',e=>{
   const f=e.features&&e.features[0]; if(!f)return;
   new maplibregl.Popup().setLngLat(e.lngLat).setHTML('<strong>'+f.properties.name+'</strong><br>'+f.properties.status).addTo(map);
  });
  map.on('mouseenter','historic-corridors-line',()=>map.getCanvas().style.cursor='pointer');
  map.on('mouseleave','historic-corridors-line',()=>map.getCanvas().style.cursor='');
 });

 map.on('load',()=>{map.resize();});
 window.addEventListener('resize',()=>map.resize());
 setTimeout(()=>map.resize(),350);
})();