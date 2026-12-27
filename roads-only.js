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

 // Trasee candidate documentate: linii orientative, nu trasări cadastrale.
 // Geometria urmează coridoarele descrise în sursele publice; segmentele
 // fără puncte intermediare verificabile sunt marcate schematic și cu încredere redusă.
 const routeFeatures=[
  {type:'Feature',properties:{name:'Luncani – Valea Alunului – Prihodiște',status:'Drum forestier actual pe coridorul documentat; nu este declarat dispărut.',confidence:'coridor documentat; geometrie schematică, neverificată pe raster',source:'Munții Noștri, traseul 22MN06',url:'https://www.muntii-nostri.ro/trail/luncani-valea-alunului-prihodiste/',kind:'documented'},geometry:{type:'LineString',coordinates:[[23.12099,45.62005],[23.132,45.616],[23.145,45.612],[23.15970,45.60855],[23.174,45.614],[23.190,45.618],[23.20702,45.61959]]}},
  {type:'Feature',properties:{name:'Prihodiște – Dâlma Frasinului – Poiana Omului',status:'Coridor de culme descris; traseul actual urmează parțial drumuri forestiere.',confidence:'repere documentate; geometrie schematică, neverificată pe raster',source:'Munții Noștri, traseele 22MN05 și Costești–Porumbelu Mare',url:'https://www.muntii-nostri.ro/trail/gradistea-de-munte-cetatea-piatra-rosie-intersecti/',kind:'documented'},geometry:{type:'LineString',coordinates:[[23.20702,45.61959],[23.205,45.615],[23.202,45.610],[23.199,45.605],[23.19693,45.59317]]}},
  {type:'Feature',properties:{name:'Poiana Omului – Alun',status:'Potecă/drumeag prin pășune și pădure descris; nu este demonstrat că este integral dispărut.',confidence:'coridor descris; geometrie schematică, neverificată pe raster',source:'Munții Noștri, traseul 22MN05',url:'https://www.muntii-nostri.ro/trail/gradistea-de-munte-cetatea-piatra-rosie-intersecti/',kind:'documented'},geometry:{type:'LineString',coordinates:[[23.19693,45.59317],[23.190,45.596],[23.181,45.600],[23.171,45.604],[23.15970,45.60855]]}},
  {type:'Feature',properties:{name:'Valea Alunului – Poiana Omului (drum vechi de transport)',status:'Drum vechi relatat de Lucia Apolzan; porțiunea păstrată/dispărută nu este încă delimitată. Linia este doar coridor orientativ.',confidence:'existența drumului este documentată; linia este schematică, nu digitizată',source:'Lucia Apolzan, Sargetia XV (1981), p. 476',url:'https://biblioteca-digitala.ro/reviste/sargetia/15-Sargetia-Acta-Musei-Devensis-XV-1981_448.pdf#page=42',kind:'historical'}}
 ];
 // Ultimul coridor are aceeași vale ca drumul forestier modern; nu îl desenăm
 // ca traseu exact până când foaia istorică nu permite digitizarea.
 routeFeatures[3].geometry={type:'LineString',coordinates:[[23.15970,45.60855],[23.166,45.605],[23.174,45.601],[23.183,45.597],[23.19693,45.59317]]};
 map.on('load',()=>{
  map.addSource('documented-road-corridors',{type:'geojson',data:{type:'FeatureCollection',features:routeFeatures}});
  map.addLayer({id:'documented-road-casing',type:'line',source:'documented-road-corridors',paint:{'line-color':'#17231e','line-width':6,'line-opacity':0.45,'line-dasharray':[2,1.4]},layout:{'line-join':'round','line-cap':'round'}});
  map.addLayer({id:'documented-road-lines',type:'line',source:'documented-road-corridors',paint:{'line-color':['match',['get','kind'],'historical','#ff3b30','#ffd43b'],'line-width':6,'line-opacity':1,'line-dasharray':[2,1.2]},layout:{'line-join':'round','line-cap':'round'}});
  map.fitBounds([[23.06,45.575],[23.22,45.715]],{padding:42,maxZoom:10.8,duration:0});
  map.on('click','documented-road-lines',e=>{
   const f=e.features&&e.features[0];if(!f)return;const p=f.properties;
   new maplibregl.Popup().setLngLat(e.lngLat).setHTML('<strong>'+p.name+'</strong><br>'+p.status+'<br><em>Încredere: '+p.confidence+'</em><br><a href="'+p.url+'" target="_blank" rel="noopener">Sursa documentară ↗</a>').addTo(map);
  });
  map.on('mouseenter','documented-road-lines',()=>map.getCanvas().style.cursor='pointer');
  map.on('mouseleave','documented-road-lines',()=>map.getCanvas().style.cursor='');
 });

 map.on('load',()=>{map.resize();});
 window.addEventListener('resize',()=>map.resize());
 setTimeout(()=>map.resize(),350);
})();