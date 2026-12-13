/* Ampumapäiväkirja – sijainti, ampumaratojen etäisyys ja sää (Open-Meteo). */
(function (global) {
  'use strict';

  const EARTH_KM = 6371;

  function toRad(d) { return (d * Math.PI) / 180; }

  /** Haversine-etäisyys kilometreinä. */
  function distanceKm(a, b) {
    if (!a || !b || a.lat == null || a.lon == null || b.lat == null || b.lon == null) return Infinity;
    const dLat = toRad(b.lat - a.lat);
    const dLon = toRad(b.lon - a.lon);
    const la1 = toRad(a.lat);
    const la2 = toRad(b.lat);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLon / 2) ** 2;
    return 2 * EARTH_KM * Math.asin(Math.min(1, Math.sqrt(h)));
  }

  function compass(deg) {
    if (deg == null || !Number.isFinite(deg)) return '';
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return dirs[Math.round(((deg % 360) + 360) % 360 / 45) % 8];
  }

  function fmtKm(km) {
    if (!Number.isFinite(km)) return '';
    if (km < 1) return `${Math.round(km * 1000)} m`;
    return `${km < 10 ? km.toFixed(1).replace('.', ',') : Math.round(km)} km`;
  }

  /**
   * Lähimmät tallennetut radat.
   * @returns {{ range, km }[]}
   */
  function nearestRanges(point, ranges, { limit = 5, maxKm = 50 } = {}) {
    return (ranges || [])
      .filter((r) => !r.archived && r.lat != null && r.lon != null)
      .map((range) => ({ range, km: distanceKm(point, range) }))
      .filter((x) => x.km <= maxKm)
      .sort((a, b) => a.km - b.km)
      .slice(0, limit);
  }

  function getPosition(opts = {}) {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Laite ei tue sijaintia.'));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          accuracy: pos.coords.accuracy
        }),
        (err) => {
          const map = {
            1: 'Sijainnin käyttö estetty. Salli sijainti selaimen asetuksista.',
            2: 'Sijaintia ei saatu. Yritä uudelleen avoimella paikalla.',
            3: 'Sijainnin haku aikakatkaistiin.'
          };
          reject(new Error(map[err && err.code] || 'Sijaintia ei saatu.'));
        },
        { enableHighAccuracy: true, timeout: opts.timeout || 15000, maximumAge: opts.maximumAge || 60000 }
      );
    });
  }

  function todayISOLocal() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }

  /**
   * Hae lämpötila (°C) ja tuuli (m/s + suunta) Open-Meteosta.
   * Käyttää ennustetta nykyiselle/lähipäivälle ja arkistoa vanhemmille.
   */
  async function fetchWeather(lat, lon, dateISO) {
    const date = dateISO || todayISOLocal();
    const today = todayISOLocal();
    const params = new URLSearchParams({
      latitude: String(lat),
      longitude: String(lon),
      wind_speed_unit: 'ms',
      timezone: 'Europe/Helsinki'
    });

    let tempC = null;
    let windMs = null;
    let windDir = null;
    let source = 'open-meteo';

    const recent = Math.abs((new Date(date) - new Date(today)) / 864e5) <= 5;
    if (recent) {
      params.set('current', 'temperature_2m,wind_speed_10m,wind_direction_10m');
      params.set('hourly', 'temperature_2m,wind_speed_10m,wind_direction_10m');
      params.set('start_date', date);
      params.set('end_date', date);
      const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
      if (!res.ok) throw new Error('Säätietojen haku epäonnistui.');
      const data = await res.json();
      if (date === today && data.current) {
        tempC = data.current.temperature_2m;
        windMs = data.current.wind_speed_10m;
        windDir = data.current.wind_direction_10m;
      } else if (data.hourly && data.hourly.time) {
        // Keskipäivän tunti (~12)
        const idx = data.hourly.time.findIndex((t) => t.includes('T12:')) >= 0
          ? data.hourly.time.findIndex((t) => t.includes('T12:'))
          : Math.floor(data.hourly.time.length / 2);
        tempC = data.hourly.temperature_2m?.[idx] ?? null;
        windMs = data.hourly.wind_speed_10m?.[idx] ?? null;
        windDir = data.hourly.wind_direction_10m?.[idx] ?? null;
      }
    } else {
      const ap = new URLSearchParams({
        latitude: String(lat),
        longitude: String(lon),
        start_date: date,
        end_date: date,
        daily: 'temperature_2m_mean,wind_speed_10m_max,wind_direction_10m_dominant',
        wind_speed_unit: 'ms',
        timezone: 'Europe/Helsinki'
      });
      const res = await fetch(`https://archive-api.open-meteo.com/v1/archive?${ap}`);
      if (!res.ok) throw new Error('Historiallisen sään haku epäonnistui.');
      const data = await res.json();
      tempC = data.daily?.temperature_2m_mean?.[0] ?? null;
      windMs = data.daily?.wind_speed_10m_max?.[0] ?? null;
      windDir = data.daily?.wind_direction_10m_dominant?.[0] ?? null;
      source = 'open-meteo-archive';
    }

    if (tempC == null && windMs == null) throw new Error('Säätietoja ei löytynyt tälle päivälle.');

    return {
      tempC: tempC == null ? null : Math.round(tempC * 10) / 10,
      windMs: windMs == null ? null : Math.round(windMs * 10) / 10,
      windDir: windDir == null ? null : Math.round(windDir),
      fetchedAt: new Date().toISOString(),
      source
    };
  }

  function weatherLabel(w) {
    if (!w) return '';
    const parts = [];
    if (w.tempC != null) parts.push(`${String(w.tempC).replace('.', ',')} °C`);
    if (w.windMs != null) {
      let wind = `${String(w.windMs).replace('.', ',')} m/s`;
      if (w.windDir != null) wind += ` ${compass(w.windDir)}`;
      parts.push(wind);
    }
    return parts.join(' · ');
  }

  global.AmpumaGeo = {
    distanceKm,
    nearestRanges,
    getPosition,
    fetchWeather,
    weatherLabel,
    compass,
    fmtKm
  };
})(window);
