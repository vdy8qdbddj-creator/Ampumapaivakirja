# Ampumapaivakirja
Päiväkirja ammunnan harjoitusten tallentamiseen. Pääpaino toiminnallisessa IPSC-ammunnassa.

## Kehitys

Vaatii Node.js 22 tai uudemman.

```bash
npm install
npm run dev      # kehityspalvelin osoitteessa http://localhost:5173
npm run build    # tyyppitarkistus ja tuotantoversio dist/-kansioon
npm run lint
```

Tiedot tallennetaan toistaiseksi selaimen localStorageen, joten ne näkyvät vain samalla laitteella ja selaimella.
