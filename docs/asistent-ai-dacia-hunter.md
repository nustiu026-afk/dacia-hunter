# Asistentul AI DACIA HUNTER – cum funcționează

## Ce face acum

Site-ul DACIA HUNTER este găzduit static pe GitHub Pages. Nu are server propriu, bază de date privată sau cheie API. Din acest motiv, nu poate rula un model AI generativ în fundal în mod sigur și gratuit.

Panoul „Pregătește o analiză cu AI”:
1. Citește registrul public local `data/records.example.json`.
2. Caută fișele care se potrivesc cu întrebarea introdusă.
3. Pregătește un dosar cu titluri, sate, perioade, rezumate, coduri RAN și linkuri.
4. Adaugă instrucțiuni pentru a separa faptele confirmate de ipoteze și pentru a cita sursele.
5. Permite copierea dosarului și deschiderea ChatGPT, unde utilizatorul îl lipește pentru analiză.

Datele sunt pregătite în browser. Nu sunt trimise automat către un serviciu AI de către site.

## Ce nu face

- Nu este o conexiune API directă la un model AI.
- Nu scanează autonom internetul, arhivele sau hărțile.
- Nu actualizează automat registrul RAN.
- Nu detectează obiecte îngropate și nu calculează probabilități de comori.
- Nu oferă coordonate precise sau instrucțiuni de săpătură pentru situri arheologice.

## Cum se folosește

1. Deschide DACIA HUNTER.
2. În panoul „Asistent de cercetare”, scrie o întrebare, de exemplu: „Compară dovezile dacice și romane din cele nouă sate ale comunei Boșorod.”
3. Apasă „Pregătește dosarul pentru AI”.
4. Apasă „Copiază dosarul”.
5. Deschide ChatGPT și lipește textul într-o conversație.

Pentru o analiză bună, cere modelului să citeze codul RAN și linkul fiecărei fișe, să indice incertitudinile și să nu inventeze concluzii.

## Cum ar arăta o integrare AI reală

Pentru a trimite automat întrebări către un model, este necesar un serviciu intermediar pe server, cu autentificare, limitarea costurilor, protejarea cheii API și jurnalizarea erorilor. Cheia API nu trebuie introdusă în JavaScript-ul public sau în repository-ul GitHub. Un astfel de serviciu poate avea costuri și trebuie configurat separat.

## Surse pentru dosarul Piatra Roșie

- Raport de cercetare 2021: https://cronica.cimec.ro/Public/Detalii.php?k=6685
- Raport de cercetare 2022: https://cronica.cimec.ro/Public/Detalii.php?d=Luncani-Bo%C8%99orod-Hunedoara-Piatra-Ro%C8%99ie-Cetatea-dacic%C4%83--2022&k=6906
- Raport de cercetare 2023 (PDF): https://cronica.cimec.ro/sandboxpdf/rapoarte/raport_7069.pdf
- Fișa RAN 88500.02: https://ran.cimec.ro/?codran=88500.02

Aceste rapoarte se referă la cercetarea arheologică autorizată a sitului și nu reprezintă o hartă de căutare a obiectelor.
