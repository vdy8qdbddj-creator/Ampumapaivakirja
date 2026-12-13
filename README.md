# Ampumapäiväkirja

Suomenkielinen ampumapäiväkirja ratatreeneille, IPSC/SRA-kilpailuille ja kuivaharjoittelulle. Toimii puhelimen kotinäytöltä kuten sovellus (PWA), myös offline.

**Avaa sovellus:** [https://vdy8qdbddj-creator.github.io/Ampumapaivakirja/](https://vdy8qdbddj-creator.github.io/Ampumapaivakirja/)

---

## Asenna puhelimeen (ensikertalainen)

Sovellusta ei ladata App Storesta tai Play Kaupasta. Avaa se ensin selaimessa ja lisää kotinäytölle – sen jälkeen se aukeaa omasta kuvakkeestaan.

### iPhone / iPad (Safari)

1. Avaa yllä oleva linkki **Safarilla** (Chrome iOS:ssa ei tue kotinäyttöön lisäämistä samalla tavalla).
2. Napauta alareunan **Jaa**-painiketta (neliö ja ylöspäin osoittava nuoli).
3. Vieritä ja valitse **Lisää Kotinäyttöön** (Add to Home Screen).
4. Tarkista nimi (`Ampumapäiväkirja`) ja napauta **Lisää**.
5. Avaa sovellus kotinäytön kuvakkeesta. Se käynnistyy koko näytön tilassa ilman Safari-palkkia.

Vinkki: jos Jaa-valikossa ei näy “Lisää Kotinäyttöön”, vieritä valikkoa oikealle tai napauta **Muokkaa toimintoja**.

### Android (Chrome)

1. Avaa yllä oleva linkki **Chromella**.
2. Napauta oikean yläkulman **⋮**-valikkoa.
3. Valitse **Asenna sovellus**, **Lisää aloitusnäyttöön** tai **Lisää puhelimen aloitusnäyttöön** (teksti vaihtelee Chrome-version mukaan).
4. Vahvista asennus.
5. Avaa Ampumapäiväkirja aloitusnäytön kuvakkeesta.

Jos asennusvaihtoehtoa ei näy heti: odota hetki sivun latautumista, tai valitse valikosta **Lisää aloitusnäyttöön**.

### Ensimmäiset askeleet sovelluksessa

1. **Asekaappi** → lisää omat aseet ja patruunat (ja tarvittaessa ampumaradat).
2. **Päiväkirja** → kirjaa ratatreeni, kilpailu tai kuivaharjoittelu.
3. **Tilastot** → kaaviot päivittyvät automaattisesti kirjauksista.
4. **Vienti** → ota JSON-varmuuskopio (tiedot ovat vain tämän laitteen selaimessa).

Voit kokeilla kaavioita heti painamalla päiväkirjassa **Lataa esimerkkidata** (poistettavissa erikseen).

---

## Tärkeää tietää

- **Tiedot tallentuvat puhelimeen** (selaimen localStorage), eivät pilveen. Vaihda laitetta tai tyhjennä selaintiedot → ota ensin varmuuskopio (**Vienti → Vie varmuuskopio**).
- **Sijainti ja sää** toimivat, kun annat selaimelle luvan ja olet verkossa. Itse päiväkirja toimii myös offline.
- Käytä mieluiten samaa selainta / kotinäyttö-kuvaketta, jolla asensit sovelluksen.

---

## Tekoälytuonti (vanha päiväkirja)

Muunna vanhat merkinnät millä tahansa tekoälyllä JSON-muotoon ohjeen mukaan:

- [`docs/tekoaly-tuontiohje.md`](docs/tekoaly-tuontiohje.md)

Sovelluksessa: **Vienti → Tekoälytuonti** (kopioi ohje, tuo JSON).

---

## Ominaisuuksia

- Päiväkirja: ratatreeni (+ drillit), kilpailu, kuivaharjoittelu
- Asekaappi: aseet, patruunat, ampumaradat
- Sijainti kirjauksessa → lähin rata + sää (lämpö, tuuli)
- Tilastot SVG-kaavioina
- Vienti: KUAS-yhteenveto, JSON-varmuuskopio, CSV, tekoälytuonti

## Kehittäjälle

Staattiset tiedostot repon juuressa (`index.html`, `manifest.json`, `service-worker.js`, `icons/`). GitHub Pages julkaisee haaran `main`. Paikallinen kokeilu: avaa juurikansio HTTP-palvelimella (esim. `python3 -m http.server`).
