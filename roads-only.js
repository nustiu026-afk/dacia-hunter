// Interfață dedicată exclusiv cercetării drumurilor istorice din comuna Boșorod.
const map=L.map('map',{scrollWheelZoom:true}).setView([45.59317,23.19693],12);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap'}).addTo(map);
L.circleMarker([45.59317,23.19693],{radius:7,color:'#fff',weight:2,fillColor:'#a56b32',fillOpacity:1})
 .bindPopup('<strong>Poiana Omului</strong><br>Reper documentar pentru vechiul drum de transport al manganului.<br>Nu reprezintă traseul drumului.')
 .addTo(map);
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
