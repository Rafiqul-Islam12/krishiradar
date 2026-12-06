/* KrishiRadar UI prototype — icons, pre-set demo scenario and drawn leaf samples.
   Frontend only: no backend, no AI model code. Every number below is scripted demo data. */
(function (W) {
  'use strict';

  /* ---------------- icons (24×24 stroke) ---------------- */
  const P = {
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    farmer: '<circle cx="12" cy="7.5" r="3.5"/><path d="M4.5 21c.4-4.2 3.6-7 7.5-7s7.1 2.8 7.5 7"/><path d="M7 5.2c1.2-2 3-2.9 5-2.9s3.8.9 5 2.9"/>',
    store: '<path d="M3.5 9 5 4h14l1.5 5"/><path d="M3.5 9h17v1.5a2.8 2.8 0 0 1-5.6 0 2.8 2.8 0 0 1-5.8 0 2.8 2.8 0 0 1-5.6 0z"/><path d="M5 13.2V20h14v-6.8"/><path d="M10 20v-4h4v4"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8.2-8 9-4.5-.8-8-4-8-9V6z"/><path d="m8.8 12 2.2 2.2 4.4-4.4"/>',
    radar: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12l6.4-6.4"/><circle cx="16" cy="9" r="1" fill="currentColor"/>',
    cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
    chart: '<path d="M3 20h18"/><path d="M6 20v-7"/><path d="M11 20V8"/><path d="M16 20v-4"/><path d="M20 20V5"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0"/><path d="M12 17.5V21"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    leaf: '<path d="M5 19c0-8.5 6-14 15-14 0 9-6 15-14.5 15"/><path d="M5 19l8.5-8.5"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M11 18h2"/>',
    msg: '<path d="M4 5h16v11H9l-5 4z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/>',
    spark: '<path d="M12 3.5 13.8 9l5.7 1.8-5.7 1.9L12 18.2l-1.8-5.5-5.7-1.9L10.2 9z"/>',
    play: '<path d="M7 5l12 7-12 7z" fill="currentColor"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    upload: '<path d="M12 16V4M6.5 9.5 12 4l5.5 5.5"/><path d="M4 20h16"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>',
    building: '<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2M10.5 21v-3h3v3"/>',
    loop: '<path d="M20 11a8 8 0 0 0-14.5-4.5L3.5 9"/><path d="M3.5 4v5h5"/><path d="M4 13a8 8 0 0 0 14.5 4.5l2-2.5"/><path d="M20.5 20v-5h-5"/>',
    warn: '<path d="M12 3.5 21.5 20h-19z"/><path d="M12 10v4.5M12 17.2h.01"/>',
    map: '<path d="M9 4 3 6.5V20l6-2.5 6 2.5 6-2.5V4l-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.4-3.6 2.8-6 6-6s5.6 2.4 6 6"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14c2.8.2 4.6 2.3 5 5"/>',
    keypad: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M9 7h.01M12 7h.01M15 7h.01M9 10.5h.01M12 10.5h.01M15 10.5h.01M9 14h.01M12 14h.01M15 14h.01M12 17.5h.01"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    flask: '<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path d="M7.5 15h9"/>',
    coins: '<ellipse cx="9" cy="7" rx="6" ry="2.8"/><path d="M3 7v4c0 1.5 2.7 2.8 6 2.8s6-1.3 6-2.8V7"/><path d="M9 13.8V17c0 1.5 2.7 2.8 6 2.8s6-1.3 6-2.8v-4c0-1.5-2.7-2.8-6-2.8"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>'
  };
  const icon = (n, cls) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"${cls ? ` class="${cls}"` : ''} aria-hidden="true">${P[n] || P.info}</svg>`;

  /* ---------------- seeded RNG ---------------- */
  function rng(seed) {
    let a = seed >>> 0;
    const u = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    u.normal = (m = 0, s = 1) => { const x = Math.max(u(), 1e-9), y = u(); return m + s * Math.sqrt(-2 * Math.log(x)) * Math.cos(2 * Math.PI * y); };
    u.range = (lo, hi) => lo + (hi - lo) * u();
    return u;
  }

  /* ---------------- scripted outbreak scenario ---------------- */
  const UPAZILAS = [
    ['Munshiganj', 'Sadar', 23.54, 90.53, 'Potato'], ['Munshiganj', 'Sreenagar', 23.53, 90.29, 'Potato'],
    ['Munshiganj', 'Lohajang', 23.46, 90.35, 'Potato'], ['Munshiganj', 'Tongibari', 23.49, 90.47, 'Potato'],
    ['Munshiganj', 'Sirajdikhan', 23.59, 90.37, 'Potato'], ['Munshiganj', 'Gazaria', 23.53, 90.62, 'Potato'],
    ['Bogura', 'Sadar', 24.85, 89.37, 'Potato'], ['Bogura', 'Shibganj', 24.95, 89.31, 'Potato'],
    ['Bogura', 'Sherpur', 24.66, 89.42, 'Potato'], ['Bogura', 'Dhunat', 24.68, 89.53, 'Potato'],
    ['Bogura', 'Kahaloo', 24.83, 89.27, 'Potato'], ['Bogura', 'Nandigram', 24.69, 89.25, 'Potato'],
    ['Cumilla', 'Sadar', 23.46, 91.18, 'Rice'], ['Cumilla', 'Burichang', 23.55, 91.13, 'Rice'],
    ['Cumilla', 'Chandina', 23.48, 91.00, 'Tomato'], ['Cumilla', 'Daudkandi', 23.53, 90.72, 'Rice'],
    ['Cumilla', 'Debidwar', 23.60, 90.99, 'Rice'], ['Cumilla', 'Laksam', 23.25, 91.13, 'Rice']
  ];
  const DISEASE = { Potato: 'Late blight', Rice: 'Rice blast', Tomato: 'Early blight' };
  const FARMERS = { Munshiganj: 1850, Bogura: 1420, Cumilla: 1120 };
  const DAYS = []; for (let d = -7; d <= 7; d++) DAYS.push(d);
  const BASE_DATE = new Date(Date.UTC(2027, 0, 8));
  const km = (a, b, c, d) => { const r = 6371, p1 = a * Math.PI / 180, p2 = c * Math.PI / 180, dp = p2 - p1, dl = (d - b) * Math.PI / 180; const h = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2; return 2 * r * Math.asin(Math.sqrt(h)); };
  const levelOf = r => r >= 0.7 ? 'High' : r >= 0.4 ? 'Medium' : 'Low';

  function buildScenario() {
    const R = rng(7), origin = [23.54, 90.53], out = [];
    UPAZILAS.forEach(([district, up, lat, lon, crop]) => {
      const dist = km(lat, lon, origin[0], origin[1]);
      let base, amp, onset;
      if (district === 'Munshiganj') { base = .2; amp = .72; onset = -5 + dist / 12; }
      else if (district === 'Bogura') { base = .16; amp = .46; onset = 1 + R.range(0, 3); }
      else { base = .12; amp = .27; onset = 2 + R.range(0, 3); }
      let cases = 0;
      const series = DAYS.map(day => {
        const wave = 1 / (1 + Math.exp(-(day - onset) / 1.4));
        const risk = Math.min(.97, Math.max(.03, base + amp * wave + R.normal(0, .015)));
        const hum = district === 'Munshiganj' ? 84 + 12 * wave : district === 'Bogura' ? 80 + 8 * wave : 78 + 6 * wave;
        const temp = district === 'Munshiganj' ? 18.5 - 3.5 * wave : district === 'Bogura' ? 17.5 - 2.5 * wave : 21 - 1.5 * wave;
        const wet = district === 'Munshiganj' ? 5 + 9 * wave : district === 'Bogura' ? 4 + 6 * wave : 3 + 4 * wave;
        const nc = Math.max(0, Math.round((risk - .45) * 14 + R.normal(0, 1)));
        cases += nc;
        return { day, risk, level: levelOf(risk), humidity: +(hum + R.normal(0, 1)).toFixed(1), temp: +(temp + R.normal(0, .4)).toFixed(1), wet: +(wet + R.normal(0, .5)).toFixed(1), newCases: nc, cases };
      });
      out.push({ id: `${up}, ${district}`, district, up, lat, lon, crop, disease: DISEASE[crop], farmers: FARMERS[district], series });
    });
    return out;
  }
  const SCEN = buildScenario();
  const at = (u, day) => u.series[day + 7];
  function drivers(u, day) {
    const r = at(u, day);
    const w = [
      ['Leaf-wetness hours', .34 * Math.min(r.wet / 14, 1)],
      ['Humidity', .26 * Math.max((r.humidity - 75) / 22, 0)],
      ['Verified cases nearby', .24 * Math.min(r.cases / 25, 1)],
      ['Cool nights (14–19 °C)', .12 * (r.temp >= 13 && r.temp <= 19.5 ? 1 : .3)],
      ['Crop growth stage', .06]
    ];
    const tot = w.reduce((s, x) => s + x[1], 0) || 1, scale = Math.max(r.risk - .08, .02) / tot;
    return w.map(([k, v]) => [k, v * scale]).sort((a, b) => b[1] - a[1]);
  }
  const dateOf = day => { const d = new Date(BASE_DATE.getTime() + day * 864e5); return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }); };

  /* ---------------- drawn leaf samples ---------------- */
  const SAMPLES = {
    potato: { label: 'Potato · Munshiganj', crop: 'Potato', gate: 'pass', sev: 12.3, seed: 3, n: 9, r: [10, 22], shape: 'broad', fill: '#4A8A3E', lesion: '#3A2C1E',
      probs: [['Late blight', .91], ['Early blight', .05], ['Healthy', .02], ['Other', .02]], disease: 'Late blight', bn: 'আলুর নাবী ধসা', stage: 'Early',
      advice: 'Remove badly affected leaves. Spray a DAE-registered late-blight fungicide at the label dose. Repeat after 7 days only if the follow-up scan shows spread.' },
    rice: { label: 'Rice · Cumilla', crop: 'Rice', gate: 'pass', sev: 6.8, seed: 5, n: 7, r: [6, 11], shape: 'narrow', fill: '#5F9E48', lesion: '#857868',
      probs: [['Rice blast', .88], ['Brown spot', .08], ['Bacterial blight', .03], ['Healthy', .01]], disease: 'Rice blast', bn: 'ধানের ব্লাস্ট', stage: 'Early',
      advice: 'Keep standing water in the field and avoid extra urea now. Use a DAE-registered blast fungicide at the label dose if spots keep spreading.' },
    tomato: { label: 'Tomato · Bogura', crop: 'Tomato', gate: 'pass', sev: 9.6, seed: 11, n: 8, r: [7, 15], shape: 'broad', fill: '#46843A', lesion: '#5C3C22', rings: true,
      probs: [['Early blight', .84], ['Late blight', .09], ['Leaf curl', .04], ['Healthy', .03]], disease: 'Early blight', bn: 'টমেটোর আগাম ধসা', stage: 'Early',
      advice: 'Remove lower infected leaves and mulch to stop soil splash. Use a DAE-registered fungicide at the label dose if spots keep growing.' },
    unclear: { label: 'Unclear case', crop: 'Potato', gate: 'pass', sev: null, seed: 21, n: 6, r: [6, 12], shape: 'broad', fill: '#628E46', lesion: '#7F7646', faint: true,
      probs: [['Late blight', .41], ['Early blight', .33], ['Nutrient deficiency', .18], ['Healthy', .08]] },
    blurry: { label: 'Blurry photo', crop: 'Potato', gate: 'blur', seed: 3, n: 9, r: [10, 22], shape: 'broad', fill: '#4A8A3E', lesion: '#3A2C1E', blur: true },
    flower: { label: 'Not a leaf', gate: 'notleaf', flower: true }
  };

  function leafSVG(key, opt = {}) {
    const s = SAMPLES[key], w = 400, h = 260, uid = key + (opt.uid || '');
    if (s.flower) {
      let petals = '';
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; petals += `<ellipse cx="${200 + 52 * Math.cos(a)}" cy="${130 + 52 * Math.sin(a)}" rx="40" ry="26" transform="rotate(${k * 45} ${200 + 52 * Math.cos(a)} ${130 + 52 * Math.sin(a)})" fill="#E77AA0"/>`; }
      return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="A pink flower, not a crop leaf"><rect width="${w}" height="${h}" fill="#F0EEE6"/><path d="M200 160 C 200 210, 190 240, 180 260" stroke="#4E8A3E" stroke-width="6" fill="none"/>${petals}<circle cx="200" cy="130" r="30" fill="#F4C246"/></svg>`;
    }
    const R = rng(s.seed);
    const cx = 200, cy = 130;
    const leaf = s.shape === 'narrow'
      ? `M18 ${cy} C 90 ${cy - 34}, 300 ${cy - 30}, 384 ${cy} C 300 ${cy + 30}, 90 ${cy + 34}, 18 ${cy} Z`
      : `M30 ${cy} C 70 ${cy - 120}, 300 ${cy - 112}, 376 ${cy} C 300 ${cy + 112}, 70 ${cy + 120}, 30 ${cy} Z`;
    let veins = `<path d="M30 ${cy} L376 ${cy}" stroke="rgba(255,255,255,.28)" stroke-width="3"/>`;
    if (s.shape === 'broad') for (let k = -3; k <= 3; k++) { const x = cx + k * 46; veins += `<path d="M${x} ${cy} L${x + 40} ${cy - 66}M${x} ${cy} L${x + 40} ${cy + 66}" stroke="rgba(255,255,255,.2)" stroke-width="2.2"/>`; }
    let les = '', over = '';
    for (let i = 0; i < s.n; i++) {
      const x = R.range(cx - 135, cx + 135), y = R.range(cy - (s.shape === 'narrow' ? 12 : 52), cy + (s.shape === 'narrow' ? 12 : 52)), r = R.range(s.r[0], s.r[1]);
      if (s.shape === 'narrow') {
        const d = `M${x - 2.3 * r} ${y} L${x} ${y - .8 * r} L${x + 2.3 * r} ${y} L${x} ${y + .8 * r} Z`;
        les += `<path d="${d}" fill="${s.lesion}" opacity="${s.faint ? .45 : .92}"/><path d="M${x - 1.1 * r} ${y} L${x + 1.1 * r} ${y}" stroke="#C9C1B2" stroke-width="2"/>`;
        over += `<path d="${d}" fill="#E03B3B" fill-opacity=".62" stroke="#FFB4B4" stroke-width="1.5"/>`;
      } else {
        les += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .85}" fill="${s.lesion}" opacity="${s.faint ? .45 : .92}"/>`;
        if (s.rings) les += `<ellipse cx="${x}" cy="${y}" rx="${r * .6}" ry="${r * .5}" fill="none" stroke="#9C7448" stroke-width="1.6"/>`;
        over += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .85}" fill="#E03B3B" fill-opacity=".62" stroke="#FFB4B4" stroke-width="1.5"/>`;
      }
    }
    const filt = s.blur ? `<filter id="bl${uid}"><feGaussianBlur stdDeviation="7"/></filter>` : '';
    const g = s.blur ? ` filter="url(#bl${uid})"` : '';
    return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${s.label} leaf sample"><defs><clipPath id="cl${uid}"><path d="${leaf}"/></clipPath>
      <linearGradient id="lg${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.fill}" stop-opacity=".92"/><stop offset="1" stop-color="${s.fill}"/></linearGradient>${filt}</defs>
      <rect width="${w}" height="${h}" fill="#F0EEE6"/>
      <g${g}><path d="${leaf}" fill="url(#lg${uid})"/><g clip-path="url(#cl${uid})">${veins}${les}${opt.overlay ? over : ''}</g></g>
      ${opt.overlay && s.sev ? `<g><rect x="12" y="12" rx="9" width="176" height="28" fill="#165237"/><text x="24" y="31" font-family="Inter,sans-serif" font-size="13" font-weight="700" fill="#fff">Lesion area: ${s.sev}% of leaf</text></g>` : ''}
    </svg>`;
  }

  W.KR = { icon, SCEN, at, drivers, dateOf, DAYS, levelOf, SAMPLES, leafSVG, rng };
})(window);
