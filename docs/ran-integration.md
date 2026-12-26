# Integrarea RAN — fundație tehnică

## Obiectivul primei etape

DACIA HUNTER va putea afișa pe hartă numai înregistrări provenite din surse identificabile, cu proveniență și dată de verificare. Prima sursă investigată este Repertoriul Arheologic Național (RAN), administrat în ecosistemul Institutului Național al Patrimoniului / CIMEC.

Surse publice de pornire:
- RAN: https://ran.cimec.ro/sel.asp
- Serverul Cartografic pentru Patrimoniul Cultural Național: https://map.cimec.ro/Mapserver/
- ACERA: https://acera.cimec.ro/
- Cronica cercetărilor arheologice: https://cronica.cimec.ro/

## Ce știm și ce nu presupunem

Serverul cartografic oficial prezintă straturi pentru patrimoniul cultural și distinge între delimitări poligonale precise, puncte de amplasament și puncte convenționale asociate localităților atunci când poziția exactă nu este disponibilă. Prin urmare, aplicația trebuie să păstreze explicit precizia declarată de sursă.

Termenii RAN precizează că accesul și reutilizarea metadatelor sunt supuse licenței Creative Commons CC BY 4.0, dacă nu se specifică altfel. Atribuirea sursei este obligatorie în aplicație. Linkurile către alte surse pot avea condiții de copyright distincte, care trebuie respectate separat. RAN nu garantează acuratețea sau actualitatea conținutului.

Nu presupunem că există un API public stabil pentru toate paginile RAN. Înainte de orice import automat trebuie verificat, pe documentația oficială și în interfața serviciului, formatul de export, câmpurile, limitele de acces și politica de actualizare. Nu folosim endpoint-uri neconfirmate ca dependențe de producție. Pentru fiecare strat păstrăm separat data editării publicată de sursă, data verificării și data importului; acestea nu sunt interschimbabile.

## Reguli obligatorii pentru fiecare înregistrare

1. Păstrăm sursa originală și URL-ul fișei, dacă este disponibil.
2. Păstrăm identificatorul sursei; nu deduplicăm doar după numele localității.
3. Păstrăm data publicării/actualizării din sursă, dacă există, separat de data importului.
4. Păstrăm precizia poziției: `site_polygon`, `site_point`, `locality_approximation` sau `unknown`.
5. Dacă sursa oferă doar o localizare aproximativă, nu o transformăm într-o coordonată exactă.
6. Nu publicăm coordonate exacte ale siturilor arheologice vulnerabile și nu transformăm harta într-un instrument de localizare pentru săpături neautorizate. Pentru afișarea publică se folosește generalizare spațială și/sau agregare.
7. Nu calculăm probabilități de găsire a unor obiecte îngropate. Un eventual scor va descrie interesul documentar/istoric și va fi explicat separat.

## Model de date propus

Modelul minim este ilustrat în `data/records.example.json`. Înregistrările trebuie să poată fi urmărite până la sursa lor și să distingă datele observate de interpretările aplicației.

Categoriile vizibile în interfață (tezaure, monede, bijuterii, obiecte dacice/romane/medievale) nu trebuie atribuite automat doar din numele unui sit. Clasificarea se face numai când există un câmp sau o descriere justificativă în sursă; altfel se păstrează categoria `unclassified`.

## Fluxul de integrare planificat

1. Identificarea oficială a serviciului/exportului RAN și a condițiilor de reutilizare.
2. Import de probă într-un fișier brut, fără a-l publica direct pe hartă.
3. Normalizare în schema comună și păstrarea câmpurilor originale relevante.
4. Verificarea identificatorilor, coordonatelor, preciziei și duplicatelor.
5. Generalizare pentru stratul public.
6. Testarea pe un set mic și verificarea manuală a fișelor-sursă.
7. Abia apoi programarea sincronizărilor periodice și conectarea la interfața Leaflet.

## Limitări ale versiunii GitHub Pages

GitHub Pages poate servi fișiere statice, dar nu rulează singur un proces AI sau un serviciu permanent de sincronizare. O actualizare periodică va necesita un proces programat (de exemplu GitHub Actions, în limitele planului) și o sursă care permite automatizarea. Cheile secrete, dacă vor fi necesare, nu se pun niciodată în fișierele publice ale site-ului.


## Observații verificate în interfața publică RAN (27.12.2026)

Interfața publică `https://ran.cimec.ro/` prezintă un tabel de rezultate cu câmpuri precum Cod RAN, denumire, categorie, tip, județ, localitate, componente ale sitului, cronologie și ultima modificare. Codul RAN deschide o fișă individuală care poate include localizare, reper, categorie/tip, descriere, observații, componente, cercetări și bibliografie.

Aceste observații confirmă că există pagini HTML publice structurate și identificatori de înregistrare. Ele NU confirmă existența unui export complet sau a unui API public stabil. Numărul total afișat în interfață se poate schimba; nu îl folosim ca valoare fixă în aplicație.

### Decizie tehnică pentru următorul pas

- Nu facem scraping în masă doar pe baza faptului că paginile sunt publice.
- Solicităm/identificăm mai întâi o metodă oficială de export sau acces programatic și condițiile aferente.
- Dacă nu există un export oficial, evaluăm cu INP/CIMEC dacă este permisă o preluare limitată, cu ritm redus și atribuire, înainte de a automatiza cererile.
- Prima probă va folosi numai câteva fișe publice ne-sensibile, verificate manual, și nu va publica descrieri care dezvăluie localizări precise ale siturilor vulnerabile.
- Pentru fiecare fișă se păstrează Codul RAN ca identificator extern și URL-ul paginii-sursă; data ultimei modificări din fișă rămâne distinctă de data importului.

## Atribuire

Pentru metadatele RAN reutilizate în condițiile CC BY 4.0, interfața DACIA HUNTER va afișa vizibil „Sursa: Repertoriul Arheologic Național (RAN), Institutul Național al Patrimoniului” și un link către fișa originală. Orice material extern (imagini, publicații, documente) va fi evaluat separat după condițiile proprii.


## Verificare suplimentară a serverului cartografic (27.12.2026)

Interfața oficială a Serverului Cartografic publică acum lista straturilor tematice, inclusiv „RAN - puncte”, „RAN - poligoane”, „Limes România”, „Cronica cercetărilor arheologice”, „Tumuli funerari” și „Localități din România”. Pagina are și o secțiune de actualizare a datelor pe straturi, cu diferențiere între ultima editare cunoscută a sursei și momentul verificării. Acest lucru este util pentru viitorul panou de prospețime a datelor.

Totuși, pagina publică de descriere nu documentează în sine un endpoint de export sau o schemă API reutilizabilă. În consecință, nu conectăm încă automat straturile la aplicație și nu copiem coordonate de situri din interfața cartografică. Următorul pas tehnic rămâne identificarea unei interfețe oficiale documentate ori obținerea acordului INP/CIMEC pentru acces programatic. Referință: https://map.cimec.ro/Mapserver/


## Strat auxiliar: obiective istorice OpenStreetMap în apropierea utilizatorului

Interfața poate solicita, la apăsarea explicită a utilizatorului, obiective etichetate public în OpenStreetMap în jurul poziției GPS: situri arheologice, castele/fortificații, ruine și monumente istorice. Interogarea este locală (rază de 10 km), nu descarcă baza întregii țări și folosește un centru rotunjit la aproximativ 1 km înainte de transmiterea către serviciul public Overpass. Geometriile sunt afișate ca zone aproximative, nu ca puncte exacte.

Acest strat este orientativ și comunitar: completitudinea și clasificarea depind de contribuțiile OpenStreetMap. Nu reprezintă inventarul oficial RAN, nu confirmă existența unor obiecte îngropate și nu trebuie prezentat ca probabilitate de comoară. Atribuirea OpenStreetMap și licența ODbL trebuie păstrate. Interogările se fac numai la cererea utilizatorului, una câte una, deoarece serviciile Overpass sunt partajate și au limite de utilizare.

Referințe:
- https://wiki.openstreetmap.org/wiki/Overpass_API
- https://www.openstreetmap.org/copyright
