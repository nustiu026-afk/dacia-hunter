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

Termenii RAN precizează că accesul și reutilizarea metadatelor sunt supuse licenței Creative Commons CC BY 4.0, dacă nu se specifică altfel. Atribuirea sursei este obligatorie în aplicație. Linkurile către alte surse pot avea condiții de copyright distincte, care trebuie respectate separat. RAN nu garantează acuratețea sau actualitatea conținutului.\n\nNu presupunem că există un API public stabil pentru toate paginile RAN. Înainte de orice import automat trebuie verificat, pe documentația oficială și în interfața serviciului, formatul de export, câmpurile, limitele de acces și politica de actualizare. Nu folosim endpoint-uri neconfirmate ca dependențe de producție. Pentru fiecare strat păstrăm separat data editării publicată de sursă, data verificării și data importului; acestea nu sunt interschimbabile.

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
