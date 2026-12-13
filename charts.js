/* Ampumapäiväkirja – kevyet SVG-kaaviot ilman ulkoisia kirjastoja. */
(function (global) {
  'use strict';

  const MS_DAY = 864e5;
  const MSHORT = ['tammi', 'helmi', 'maalis', 'huhti', 'touko', 'kesä', 'heinä', 'elo', 'syys', 'loka', 'marras', 'joulu'];
  const C = {
    grid: '#262b32',
    axis: '#6c7581',
    text: '#9aa3ad',
    bg: '#16191e'
  };

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function niceScale(min, max, count) {
    if (!Number.isFinite(min) || !Number.isFinite(max)) { min = 0; max = 1; }
    if (min === max) { min -= 1; max += 1; }
    const raw = (max - min) / (count || 4);
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const norm = raw / mag;
    const step = (norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10) * mag;
    const lo = Math.floor(min / step) * step;
    const hi = Math.ceil(max / step) * step;
    const ticks = [];
    for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Number(v.toFixed(10)));
    return { lo, hi, step, ticks };
  }

  function fmtAxis(v, step) {
    const d = step < 0.1 ? 2 : step < 1 ? 1 : 0;
    return v.toLocaleString('fi-FI', { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function timeTicks(t0, t1, width) {
    const maxTicks = Math.max(2, Math.floor(width / 62));
    const days = (t1 - t0) / MS_DAY;
    const a = new Date(t0);
    const b = new Date(t1);
    const ticks = [];
    if (days > 540) {
      const years = b.getFullYear() - a.getFullYear() + 1;
      const step = Math.max(1, Math.ceil(years / maxTicks));
      for (let y = a.getFullYear(); y <= b.getFullYear() + 1; y += step) {
        const t = new Date(y, 0, 1).getTime();
        if (t >= t0 && t <= t1) ticks.push({ t, label: String(y) });
      }
    } else if (days > 45) {
      const months = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() + 1;
      const step = Math.max(1, Math.ceil(months / maxTicks));
      let d = new Date(a.getFullYear(), a.getMonth() + 1, 1);
      while (d.getTime() <= t1) {
        ticks.push({ t: d.getTime(), label: d.getMonth() === 0 ? String(d.getFullYear()) : MSHORT[d.getMonth()] });
        d = new Date(d.getFullYear(), d.getMonth() + step, 1);
      }
    } else {
      const step = Math.max(1, Math.ceil(days / maxTicks));
      let d = new Date(a.getFullYear(), a.getMonth(), a.getDate() + 1);
      while (d.getTime() <= t1) {
        ticks.push({ t: d.getTime(), label: `${d.getDate()}.${d.getMonth() + 1}.` });
        d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + step);
      }
    }
    return ticks;
  }

  function emptyHtml(text) {
    return `<div class="chart-empty">${esc(text || 'Ei tietoja valitulla aikavälillä.')}</div>`;
  }

  function widthOf(el) {
    return Math.max(260, Math.floor(el.clientWidth || el.getBoundingClientRect().width || 320));
  }

  function svgOpen(W, H, label) {
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(label || 'Kaavio')}" xmlns="http://www.w3.org/2000/svg">`;
  }

  /**
   * Aikasarjakaavio: pisteet ja/tai viivat.
   * opt.series: [{ points: [{x: ms, y, tip}], color, line, dots, width, dash }]
   */
  function lineChart(el, opt) {
    const W = widthOf(el);
    const H = opt.height || 220;
    const P = { l: 42, r: 12, t: 12, b: 26 };
    const all = opt.series.flatMap((s) => s.points);
    if (!all.length) { el.innerHTML = emptyHtml(opt.emptyText); return; }

    let t0 = opt.t0 != null ? opt.t0 : Math.min(...all.map((p) => p.x));
    let t1 = opt.t1 != null ? opt.t1 : Math.max(...all.map((p) => p.x));
    if (opt.t0 == null || opt.t1 == null) {
      const span = Math.max(t1 - t0, MS_DAY * 10);
      if (opt.t0 == null) t0 -= span * 0.03;
      if (opt.t1 == null) t1 += span * 0.03;
    }
    if (t1 - t0 < MS_DAY * 2) { t0 -= MS_DAY * 3; t1 += MS_DAY * 3; }

    const ys = all.map((p) => p.y);
    let ymin = Math.min(...ys);
    let ymax = Math.max(...ys);
    const pad = (ymax - ymin) * 0.1 || Math.abs(ymax) * 0.1 || 1;
    ymin -= pad; ymax += pad;
    if (opt.clamp) { ymin = Math.max(ymin, opt.clamp[0]); ymax = Math.min(ymax, opt.clamp[1]); }
    const sc = niceScale(ymin, ymax, opt.yTicks || 4);
    if (opt.clamp) {
      sc.lo = Math.max(sc.lo, opt.clamp[0]);
      sc.hi = Math.min(sc.hi, opt.clamp[1]);
      sc.ticks = sc.ticks.filter((v) => v >= sc.lo && v <= sc.hi);
    }

    const iw = W - P.l - P.r;
    const ih = H - P.t - P.b;
    const x = (t) => P.l + ((t - t0) / (t1 - t0)) * iw;
    const y = (v) => P.t + (1 - (v - sc.lo) / (sc.hi - sc.lo || 1)) * ih;

    let s = svgOpen(W, H, opt.label);
    for (const v of sc.ticks) {
      const yy = y(v).toFixed(1);
      s += `<line x1="${P.l}" x2="${W - P.r}" y1="${yy}" y2="${yy}" stroke="${C.grid}" stroke-width="1"/>`;
      s += `<text x="${P.l - 7}" y="${yy}" dy="4" text-anchor="end" font-size="11" fill="${C.text}">${esc(fmtAxis(v, sc.step))}${esc(opt.ySuffix || '')}</text>`;
    }
    for (const tk of timeTicks(t0, t1, iw)) {
      const xx = x(tk.t).toFixed(1);
      s += `<line x1="${xx}" x2="${xx}" y1="${P.t}" y2="${H - P.b}" stroke="${C.grid}" stroke-width="1" stroke-dasharray="2 4"/>`;
      s += `<text x="${xx}" y="${H - 8}" text-anchor="middle" font-size="11" fill="${C.text}">${esc(tk.label)}</text>`;
    }

    for (const ser of opt.series) {
      const pts = ser.points.slice().sort((a, b) => a.x - b.x);
      if (ser.line && pts.length > 1) {
        const d = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.x).toFixed(1)} ${y(p.y).toFixed(1)}`).join(' ');
        s += `<path d="${d}" fill="none" stroke="${ser.color}" stroke-width="${ser.width || 2.2}" stroke-linejoin="round" stroke-linecap="round"${ser.dash ? ` stroke-dasharray="${ser.dash}"` : ''} opacity="${ser.opacity || 1}"/>`;
      }
      if (ser.dots) {
        const r = pts.length > 120 ? 2.6 : 3.6;
        for (const p of pts) {
          const cx = x(p.x).toFixed(1);
          const cy = y(p.y).toFixed(1);
          s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${p.color || ser.color}" stroke="${C.bg}" stroke-width="1.2"/>`;
        }
      }
    }
    // Kosketusalueet viimeisenä, jotta ne ovat päällimmäisinä.
    for (const ser of opt.series) {
      if (!ser.dots) continue;
      for (const p of ser.points) {
        if (!p.tip) continue;
        s += `<circle class="hit" cx="${x(p.x).toFixed(1)}" cy="${y(p.y).toFixed(1)}" r="11" fill="transparent" data-tip="${esc(p.tip)}"/>`;
      }
    }
    s += '</svg>';
    el.innerHTML = s;
  }

  /**
   * Pylväskaavio. opt.labels: [string], opt.series: [{name, color, values: [num]}], opt.stacked
   * opt.tips: [string] kosketusvihjeet pylväsryhmille.
   */
  function barChart(el, opt) {
    const W = widthOf(el);
    const H = opt.height || 210;
    const P = { l: 42, r: 8, t: 12, b: 26 };
    const n = opt.labels.length;
    if (!n) { el.innerHTML = emptyHtml(opt.emptyText); return; }
    const stacked = opt.stacked !== false;
    const totals = opt.labels.map((_, i) => stacked
      ? opt.series.reduce((a, s) => a + (s.values[i] || 0), 0)
      : Math.max(...opt.series.map((s) => s.values[i] || 0)));
    const max = Math.max(...totals, 0);
    if (max <= 0 && opt.hideIfZero) { el.innerHTML = emptyHtml(opt.emptyText); return; }
    const sc = niceScale(0, max || 1, 4);
    sc.lo = 0; sc.ticks = sc.ticks.filter((v) => v >= 0);

    const iw = W - P.l - P.r;
    const ih = H - P.t - P.b;
    const band = iw / n;
    const bw = Math.max(2, Math.min(34, band * 0.7));
    const y = (v) => P.t + (1 - v / (sc.hi || 1)) * ih;

    let s = svgOpen(W, H, opt.label);
    for (const v of sc.ticks) {
      const yy = y(v).toFixed(1);
      s += `<line x1="${P.l}" x2="${W - P.r}" y1="${yy}" y2="${yy}" stroke="${C.grid}" stroke-width="1"/>`;
      s += `<text x="${P.l - 7}" y="${yy}" dy="4" text-anchor="end" font-size="11" fill="${C.text}">${esc(fmtAxis(v, sc.step))}</text>`;
    }
    const every = Math.max(1, Math.ceil(n / Math.max(1, Math.floor(iw / 42))));
    for (let i = 0; i < n; i++) {
      const x0 = P.l + band * i + (band - bw) / 2;
      if (stacked) {
        let acc = 0;
        opt.series.forEach((ser, si) => {
          const v = ser.values[i] || 0;
          if (v <= 0) return;
          const yTop = y(acc + v);
          const h = Math.max(1, y(acc) - yTop - (acc > 0 ? 1 : 0));
          s += `<rect x="${x0.toFixed(1)}" y="${yTop.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="${Math.min(3, bw / 3).toFixed(1)}" fill="${ser.color}"/>`;
          acc += v;
          void si;
        });
      } else {
        const k = opt.series.length;
        const sw = bw / k;
        opt.series.forEach((ser, si) => {
          const v = ser.values[i] || 0;
          if (v <= 0) return;
          const yTop = y(v);
          s += `<rect x="${(x0 + sw * si).toFixed(1)}" y="${yTop.toFixed(1)}" width="${Math.max(1, sw - 1).toFixed(1)}" height="${Math.max(1, y(0) - yTop).toFixed(1)}" rx="${Math.min(3, sw / 3).toFixed(1)}" fill="${ser.color}"/>`;
        });
      }
      if (i % every === 0) {
        s += `<text x="${(P.l + band * i + band / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="11" fill="${C.text}">${esc(opt.labels[i])}</text>`;
      }
    }
    if (opt.tips) {
      for (let i = 0; i < n; i++) {
        s += `<rect class="hit" x="${(P.l + band * i).toFixed(1)}" y="${P.t}" width="${band.toFixed(1)}" height="${ih}" fill="transparent" data-tip="${esc(opt.tips[i])}"/>`;
      }
    }
    s += `<line x1="${P.l}" x2="${W - P.r}" y1="${y(0).toFixed(1)}" y2="${y(0).toFixed(1)}" stroke="${C.axis}" stroke-width="1"/>`;
    s += '</svg>';
    el.innerHTML = s;
  }

  /**
   * Vaakapylväät. opt.items: [{label, value, valueLabel, color, sub, tip}]
   */
  function hbarChart(el, opt) {
    const items = opt.items || [];
    if (!items.length) { el.innerHTML = emptyHtml(opt.emptyText); return; }
    const W = widthOf(el);
    const rowH = opt.rowHeight || (items.some((i) => i.sub) ? 52 : 40);
    const H = items.length * rowH + 2;
    const max = Math.max(...items.map((i) => Math.max(0, i.value)), 1);
    const maxChars = Math.max(10, Math.floor((W - 90) / 7.2));
    const cut = (t) => (t.length > maxChars ? t.slice(0, maxChars - 1) + '…' : t);
    let s = svgOpen(W, H, opt.label);
    items.forEach((it, i) => {
      const y0 = i * rowH;
      s += `<text x="0" y="${y0 + 14}" font-size="13" fill="#f1f3f5">${esc(cut(it.label))}</text>`;
      s += `<text x="${W}" y="${y0 + 14}" text-anchor="end" font-size="13" font-weight="700" fill="#f1f3f5">${esc(it.valueLabel ?? String(it.value))}</text>`;
      s += `<rect x="0" y="${y0 + 21}" width="${W}" height="9" rx="4.5" fill="${C.grid}"/>`;
      const w = Math.max(it.value > 0 ? 4 : 0, (Math.max(0, it.value) / max) * W);
      if (w > 0) s += `<rect x="0" y="${y0 + 21}" width="${w.toFixed(1)}" height="9" rx="4.5" fill="${it.color || '#e9a23b'}"/>`;
      if (it.sub) s += `<text x="0" y="${y0 + 45}" font-size="11.5" fill="${it.subColor || C.text}">${esc(it.sub)}</text>`;
      if (it.tip) s += `<rect class="hit" x="0" y="${y0}" width="${W}" height="${rowH}" fill="transparent" data-tip="${esc(it.tip)}"/>`;
    });
    s += '</svg>';
    el.innerHTML = s;
  }

  global.Charts = { lineChart, barChart, hbarChart, niceScale };
})(window);
