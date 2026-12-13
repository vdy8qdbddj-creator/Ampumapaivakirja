# Ampumapäiväkirja

Suomenkielinen PWA ampumatreenien, IPSC/SRA-kilpailujen ja kuivaharjoittelun kirjaamiseen. Toimii iPhonen/Androidin kotinäytöltä ja GitHub Pagesista, myös offline.

## Käyttö

Avaa `index.html` selaimessa tai julkaise repon juuri GitHub Pagesiin (mukana `.nojekyll`).

## Tekoälytuonti

Vanhat päiväkirjat voi muuntaa millä tahansa tekoälyllä JSON-muotoon ohjeen mukaan:

- [`docs/tekoaly-tuontiohje.md`](docs/tekoaly-tuontiohje.md)

Sovelluksessa: **Vienti → Tekoälytuonti** (kopioi ohje, tuo JSON).

## Ominaisuuksia

- Päiväkirja: ratatreeni (+ drillit), kilpailu, kuivaharjoittelu
- Asekaappi: aseet, patruunat, **ampumaradat**
- Sijainti kirjauksessa → lähin rata + sää (lämpö, tuuli; Open-Meteo)
- Tilastot SVG-kaavioina
- Vienti: KUAS-yhteenveto, JSON-varmuuskopio, CSV, tekoälytuonti
