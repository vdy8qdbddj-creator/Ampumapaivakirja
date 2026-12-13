# Tekoälyohje: vanhan ampumapäiväkirjan tuonti

Kopioi tämä koko ohje (tai sen alla oleva kehote) mihin tahansa tekoälyyn (ChatGPT, Claude, Gemini, Cursor jne.). Liitä mukaan vanhat päiväkirjatiedostosi (teksti, CSV, Excel-taulukko, kuvakaappaukset litteroituna, PDF:n teksti). Pyydä tekoälyä tuottamaan **vain** alla olevan skeeman mukainen JSON-tiedosto. Tallenna tulos `.json`-tiedostoksi ja tuo se Ampumapäiväkirjaan: **Vienti → Tekoälytuonti**.

---

## Kehote tekoälylle

```
Olet tiedonmuunnin. Muunna käyttäjän vanhat ampumapäiväkirjat Ampumapäiväkirja-sovelluksen
tuontimuotoon. Palauta VAIN yksi kelvollinen JSON-objekti (ei markdown-aitoja, ei selitystä).

Säännöt:
- Kieli: suomi kenttien sisällössä (nimet, muistiinpanot).
- Päivämäärät ISO-muodossa YYYY-MM-DD (esim. 2024-06-15).
- Käytä desimaalipisteitä numeroissa (78.45), ei pilkkuja.
- Älä keksi kilpailuja, laukausmääriä tai tuloksia. Jos tieto puuttuu, jätä kenttä pois tai null.
- Yhdistä samannimiset aseet ja patruunat (yksi id per uniikki nimi).
- Tyypit: "training" = ratatreeni, "match" = kilpailu, "dry" = kuivaharjoittelu.
- Ratatreenissä location = ampumaradan / paikan nimi. Jos tiedät koordinaatit, lisää ranges[].
- Kuivaharjoittelussa ei rounds-kenttää; duration on minuutteja.
- Hit Factor = points / time, jos molemmat tiedossa ja hf puuttuu.

JSON-skeema:
{
  "format": "ampumapaivakirja-import",
  "version": 2,
  "weapons": [
    {
      "id": "w1",
      "name": "CZ Shadow 2",
      "caliber": "9x19",
      "type": "Pistooli",
      "baseRounds": 0,
      "notes": ""
    }
  ],
  "ammo": [
    {
      "id": "a1",
      "name": "Sellier & Bellot 9mm FMJ",
      "caliber": "9x19",
      "bullet": "124 gr FMJ",
      "stock": null,
      "notes": ""
    }
  ],
  "ranges": [
    {
      "id": "r1",
      "name": "Hyvinkään ampumarata",
      "lat": 60.6308,
      "lon": 24.8586,
      "notes": ""
    }
  ],
  "entries": [
    {
      "type": "training",
      "date": "2024-06-15",
      "discipline": "IPSC",
      "weaponId": "w1",
      "ammoId": "a1",
      "rounds": 200,
      "location": "Hyvinkään ampumarata",
      "rangeId": "r1",
      "notes": "",
      "drills": [
        { "name": "Bill Drill", "time": 2.35, "points": 30, "hf": 12.766, "distance": 7 }
      ],
      "weather": { "tempC": 18.2, "windMs": 3.5, "windDir": 220 }
    },
    {
      "type": "match",
      "date": "2024-08-03",
      "name": "Hyvinkää Open",
      "discipline": "IPSC",
      "division": "Production",
      "level": "Level I",
      "weaponId": "w1",
      "ammoId": "a1",
      "percent": 78.45,
      "place": 12,
      "competitors": 48,
      "rounds": 180,
      "notes": ""
    },
    {
      "type": "dry",
      "date": "2024-09-01",
      "duration": 20,
      "weaponId": "w1",
      "topic": "Vedot",
      "notes": ""
    }
  ],
  "purchases": [
    {
      "date": "2024-05-01",
      "ammoId": "a1",
      "qty": 1000,
      "note": "Asekauppa"
    }
  ]
}

Sallitut arvot:
- weapon.type: Pistooli | Kivääri | Haulikko | PCC | Muu
- training.discipline: SRA | IPSC | Muu
- match.discipline: IPSC | SRA
- match.level: Level I | Level II | Level III | Kansallinen | Muu
- match.division esim.: Production, Production Optics, Standard, Open, Classic, Revolver, PCC, TST, Avoin, Optics

Aloita muunnos, kun käyttäjä liittää lähdeaineiston.
```

---

## Tuonti sovellukseen

1. Tallenna tekoälyn tuottama JSON tiedostoksi, esim. `vanha-paivakirja.json`.
2. Avaa Ampumapäiväkirja → **Vienti**.
3. Kohdassa **Tekoälytuonti** valitse tiedosto (tai liitä JSON).
4. Tarkista esikatselu ja tallenna. Tiedot **yhdistetään** nykyisiin (ei korvaa kaikkea, ellei valitse täyttä varmuuskopion palautusta).

Vihje: jos tekoäly tuottaa markdown-aitoja (```json … ```), poista ne ennen tuontia tai käytä sovelluksen liitä-kenttää – se siivoaa aidat automaattisesti.
