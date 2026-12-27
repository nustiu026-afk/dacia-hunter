// Hartă satelitară 2D și relief 3D pentru cercetarea drumurilor istorice din Boșorod.
import maplibregl from 'https://unpkg.com/maplibre-gl@5.6.2/dist/maplibre-gl.mjs';

const center=[23.19693,45.59317];
const imagery='https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
const dem='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';
const attribution='<a href="https://www.esri.com/" target="_blank" rel="noopener">Imagery Esri, Maxar, Earthstar Geographics</a> · <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener">Terrain data AWS Terrain Tiles</a>';

const map=new maplibregl.Map({
 container:'map',
 center,
 zoom:12,
 pitch:0,
 maxPitch:85,
 attributionControl:true,
 style:{
  version:8,
  sources:{
   satellite:{type:'raster',tiles:[imagery],tileSize:256, attribution,maxzoom:19},
   terrain:{type:'raster-dem',tiles:[dem],tileSize:256,encoding:'terrarium',maxzoom:15,attribution:'Elevation data: AWS Terrain Tiles'}
  },
  layers:[
   {id:'satellite',type:'raster',source:'satellite'},
   {id:'terrain-shade',type:'hillshade',source:'terrain',paint:{'hillshade-exaggeration':0.35,'hillshade-shadow-color':'#354238','hillshade-highlight-color':'#fff4d6'}}
  ]
 },
});
map.addControl(new maplibregl.NavigationControl({visualizePitch:true,showZoom:true,showCompass:true}),'top-right');
map.addControl(new maplibregl.ScaleControl({maxWidth:120,unit:'metric'}),'bottom-left');

let gpsMarker=null;
let gpsAccuracy=null;
const locateBtn=document.getElementById('locateBtn');
const gpsStatus=document.getElementById('gpsStatus');
locateBtn.addEventListener('click',()=>{
 if(!window.isSecureContext){gpsStatus.textContent='GPS-ul necesită conexiune HTTPS.';return;}
 if(!navigator.geolocation){gpsStatus.textContent='Browserul nu oferă localizare GPS.';return;}
 gpsStatus.textContent='Se caută poziția telefonului… Acceptă permisiunea de localizare.';
 navigator.geolocation.getCurrentPosition(position=>{
  const c=position.coords;
  const here=[c.longitude,c.latitude];
  if(gpsMarker)gpsMarker.remove();
  if(gpsAccuracy)gpsAccuracy.remove();
  gpsMarker=new maplibregl.Marker({color:'#2478d4'}).setLngLat(here).setPopup(new maplibregl.Popup().setHTML('Poziția telefonului tău · precizie ±'+Math.round(c.accuracy)+' m')).addTo(map);
  gpsAccuracy=new maplibregl.Marker({color:'#2478d4',scale:.55}).setLngLat(here).addTo(map);
  map.flyTo({center:here,zoom:Math.max(14,map.getZoom()),essential:true});
  gpsMarker.togglePopup();
  gpsStatus.textContent='GPS activ · precizie estimată ±'+Math.round(c.accuracy)+' m.';
 },error=>{
  const messages={1:'Permisiunea GPS a fost refuzată. Activează locația pentru acest site în Chrome.',2:'Telefonul nu a putut determina poziția. Activează Locația și încearcă din nou.',3:'Căutarea GPS a expirat. Încearcă din nou într-un loc deschis.'};
  gpsStatus.textContent=messages[error.code]||'Nu am putut obține poziția GPS.';
 },{enableHighAccuracy:true,timeout:20000,maximumAge:10000});
});

const settlements=[
 {name:'Boșorod',lat:45.6837,lon:23.0910},
 {name:'Chitid',lat:45.70534,lon:23.06693},
 {name:'Bobaia',lat:45.67934,lon:23.11469},
 {name:'Luncani',lat:45.62005,lon:23.12099},
 {name:'Ursici',lat:45.60501,lon:23.09071},
 {name:'Cioclovina',lat:45.58674,lon:23.13694},
 {name:'Alun',lat:45.60855,lon:23.15970},
 {name:'Prihodiște',lat:45.61959,lon:23.20702},
 {name:'Târsa',lat:45.63293,lon:23.15729}
];
const roadData={type:'FeatureCollection',features:[]};
map.on('load',()=>{
 map.addSource('historic-roads',{type:'geojson',data:roadData});
 map.addLayer({id:'historic-roads-casing',type:'line',source:'historic-roads',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#fff4d6','line-width':7,'line-opacity':0.95}});
 map.addLayer({id:'historic-roads-line',type:'line',source:'historic-roads',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#b74324','line-width':4,'line-dasharray':[2,1.3]}});
 map.addSource('reference-point',{type:'geojson',data:{type:'Feature',geometry:{type:'Point',coordinates:center},properties:{name:'Poiana Omului',note:'Reper documentar; nu reprezintă traseul drumului.'}}});
 map.addLayer({id:'reference-point',type:'circle',source:'reference-point',paint:{'circle-radius':7,'circle-color':'#d18b36','circle-stroke-color':'#fff','circle-stroke-width':2}});
 map.addLayer({id:'reference-point-label',type:'symbol',source:'reference-point',layout:{'text-field':'Poiana Omului','text-offset':[0,1.35],'text-size':12,'text-font':['Open Sans Bold','Arial Unicode MS Bold']},paint:{'text-color':'#fff','text-halo-color':'#25352d','text-halo-width':2}});
 const settlementFeatures={type:'FeatureCollection',features:settlements.map(s=>({type:'Feature',geometry:{type:'Point',coordinates:[s.lon,s.lat]},properties:{name:s.name}}))};
 map.addSource('settlements',{type:'geojson',data:settlementFeatures});
 map.addLayer({id:'settlements',type:'circle',source:'settlements',paint:{'circle-radius':5,'circle-color':'#f4e5a1','circle-stroke-color':'#26372f','circle-stroke-width':1.5}});
 map.addLayer({id:'settlement-labels',type:'symbol',source:'settlements',layout:{'text-field':['get','name'],'text-offset':[0,1.1],'text-size':11,'text-font':['Open Sans Semibold','Arial Unicode MS Bold']},paint:{'text-color':'#fff','text-halo-color':'#26372f','text-halo-width':2}});
 map.on('click','settlements',e=>{const p=e.features[0].properties;new maplibregl.Popup().setLngLat(e.lngLat).setHTML('<strong>'+p.name+'</strong><br>Reper de localitate. Nu reprezintă un drum istoric.').addTo(map);});
 map.on('mouseenter','settlements',()=>map.getCanvas().style.cursor='pointer');
 map.on('mouseleave','settlements',()=>map.getCanvas().style.cursor='');

 map.on('click','reference-point',()=>new maplibregl.Popup().setLngLat(center).setHTML('<strong>Poiana Omului</strong><br>Reper documentar pentru vechiul drum de transport al manganului. Nu reprezintă geometria drumului.').addTo(map));
});


const layerSelect=document.getElementById('historicalLayerSelect');
const layerStatus=document.getElementById('historicalLayerStatus');
const ehartaCapabilities='https://services.geo-spatial.org/geoserver/eharta/ows?service=WMS&version=1.1.1&request=GetCapabilities';
let activeHistoricalLayer=null;
async function loadHistoricalLayers(){
 try{
  const response=await fetch(ehartaCapabilities);
  if(!response.ok) throw new Error('HTTP '+response.status);
  const xml=new DOMParser().parseFromString(await response.text(),'text/xml');
  const nodes=[...xml.querySelectorAll('Layer')];
  const unique=new Map();
  for(const node of nodes){
   const name=node.querySelector(':scope > Name')?.textContent?.trim();
   const title=node.querySelector(':scope > Title')?.textContent?.trim();
   if(name && title && !unique.has(name)) unique.set(name,title);
  }
  layerSelect.innerHTML='<option value="">Alege o hartă istorică…</option>';
  [...unique.entries()].forEach(([name,title])=>{
   const option=document.createElement('option');option.value=name;option.textContent=title+' ('+name+')';layerSelect.appendChild(option);
  });
  layerStatus.textContent=unique.size?'Catalog încărcat: '+unique.size+' straturi disponibile. Alege o colecție pentru suprapunere.':'Catalogul nu a returnat straturi WMS.';
 }catch(error){
  layerSelect.innerHTML='<option value="">Catalog indisponibil din browser</option>';
  layerStatus.textContent='Nu am putut citi catalogul automat (posibilă restricție CORS). Deschide eHarta în fereastră separată pentru a selecta foile.';
 }
}
function setHistoricalLayer(name){
 if(!map.isStyleLoaded()){activeHistoricalLayer=name||null;return;}
 if(activeHistoricalLayer && map.getLayer('historical-overlay')) map.removeLayer('historical-overlay');
 if(activeHistoricalLayer && map.getSource('historical-overlay')) map.removeSource('historical-overlay');
 activeHistoricalLayer=name||null;
 if(!name)return;
 const url='https://services.geo-spatial.org/geoserver/eharta/wms?service=WMS&version=1.1.1&request=GetMap&layers='+encodeURIComponent(name)+'&styles=&format=image/png&transparent=true&srs=EPSG:3857&width=256&height=256&bbox={bbox-epsg-3857}';
 map.addSource('historical-overlay',{type:'raster',tiles:[url],tileSize:256,attribution:'Hărți istorice georeferențiate © eHarta / geo-spatial.org'});
 map.addLayer({id:'historical-overlay',type:'raster',source:'historical-overlay',paint:{'raster-opacity':0.76}});
 layerStatus.textContent='Strat istoric selectat: '+name+'. Dacă nu apare, verifică disponibilitatea serviciului WMS.';
}
layerSelect.addEventListener('change',()=>setHistoricalLayer(layerSelect.value));
loadHistoricalLayers();

const b2=document.getElementById('satellite2dBtn');
const b3=document.getElementById('satellite3dBtn');
function setMode(mode){
 const three=mode==='3d';
 map.setTerrain(three?{source:'terrain',exaggeration:1.35}:null);
 map.easeTo({pitch:three?67:0,bearing:three?-18:0,duration:900});
 b2.className=three?'button secondary':'button primary';
 b3.className=three?'button primary':'button secondary';
 b2.setAttribute('aria-pressed',String(!three));
 b3.setAttribute('aria-pressed',String(three));
}
b2.addEventListener('click',()=>setMode('2d'));
b3.addEventListener('click',()=>setMode('3d'));

const output=document.getElementById('roadAiOutput');
const status=document.getElementById('roadLabStatus');
const copy=document.getElementById('copyRoadAiBtn');
document.getElementById('prepareRoadAiBtn').addEventListener('click',()=>{
 output.value='Analizează exclusiv comuna Boșorod, județul Hunedoara și satele Boșorod, Chitid, Bobaia, Luncani, Ursici, Cioclovina, Alun, Prihodiște și Târsa.\n\nOBIECTIV: identifică drumuri și poteci istorice dispărute, abandonate, mutate sau transformate. Compară fiecare foaie istorică atașată cu hărțile actuale. Începe cu ridicarea iozefină 1769–1773, a doua ridicare militară 1806–1869, planurile cadastrale, planurile directoare de tragere și hărțile din secolul XX.\n\nPentru fiecare traseu notează: ID; sate și repere; numărul foii, anul și scara; simbolul cartografic observat; punctele de început/sfârșit numai dacă sunt vizibile; ce porțiune apare pe fiecare hartă; dacă mai există azi; statutul dovezii; incertitudinea. Distinge drumul vechi de drumul forestier modern și de potecile actuale.\n\nNu inventa linii, coordonate, date sau etichete dacice/romane. Nu numi un drum dispărut dacă apare încă pe harta actuală. Nu confunda drumurile de transport cu drumurile militare. Dacă foaia nu permite georeferențiere, explică limita. Citează fiecare concluzie la foaia și pagina atașată.\n\nREZULTAT: tabel de trasee confirmate/probabile/neclare și GeoJSON doar pentru segmente care pot fi trasate din repere verificabile. Păstrează separat ipotezele. Nu include situri arheologice, tezaure sau recomandări de săpături.\n\nVoi atașa capturi din hărțile istorice, cu legenda, anul și numărul foii vizibile.';
 copy.disabled=false;
 status.textContent='Instrucțiunile sunt pregătite. Atașează capturi lizibile din hărțile istorice în ChatGPT pentru analiză.';
});
copy.addEventListener('click',async()=>{
 try{await navigator.clipboard.writeText(output.value);status.textContent='Instrucțiunile au fost copiate.';}
 catch(e){output.focus();output.select();status.textContent='Selectează textul și copiază manual.';}
});
