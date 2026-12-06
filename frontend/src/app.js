/* KrishiRadar — Round 1 interactive UI prototype (frontend only, pre-set demo data). */
(function () {
  'use strict';
  const { icon, SCEN, at, drivers, dateOf, SAMPLES, leafSVG } = window.KR;
  const $ = (s, el = document) => el.querySelector(s);
  const pct = v => Math.round(v * 100);
  const LV = { High: ['p-red', 'High'], Medium: ['p-amber', 'Medium'], Low: ['p-green', 'Low'] };
  const LV_BN = { High: 'বেশি ঝুঁকি', Medium: 'মাঝারি ঝুঁকি', Low: 'কম ঝুঁকি' };
  const COL = { High: '#E45B5B', Medium: '#E8A23A', Low: '#3CB371' };

  /* ---------------- state ---------------- */
  const S = {
    farmer: { tab: 'home', step: 0, ans: null, playing: false },
    dealer: { sample: 'potato', phase: 'idle', overlay: true, pstep: 0 },
    officer: { decisions: {}, approved: {} },
    radar: { day: 0, sel: 'Sadar, Munshiganj', playing: false }
  };
  let timers = [];
  const clearTimers = () => { timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = []; };

  /* ---------------- routes ---------------- */
  const ROUTES = [
    { id: 'home', label: 'Overview', icon: 'home', group: 'Product' },
    { id: 'farmer', label: 'Farmer app', icon: 'farmer', group: 'Modules' },
    { id: 'dealer', label: 'Dealer crop clinic', icon: 'store', group: 'Modules' },
    { id: 'officer', label: 'Extension officer', icon: 'shield', group: 'Modules' },
    { id: 'radar', label: 'Outbreak radar', icon: 'radar', group: 'Modules' },
    { id: 'ai', label: 'AI & architecture', icon: 'cpu', group: 'Under the hood' },
    { id: 'impact', label: 'Impact & business', icon: 'chart', group: 'Under the hood' }
  ];
  const routeId = () => { const h = (location.hash || '').replace(/^#\/?/, ''); return ROUTES.some(r => r.id === h) ? h : 'home'; };

  /* ---------------- shell ---------------- */
  function shell() {
    let groups = '', last = '';
    ROUTES.forEach(r => {
      if (r.group !== last) { groups += `<div class="nav-label">${r.group}</div>`; last = r.group; }
      groups += `<a href="#/${r.id}" data-r="${r.id}">${icon(r.icon)}<span>${r.label}</span></a>`;
    });
    document.body.innerHTML = `
    <div class="shell">
      <aside class="side">
        <div class="brand"><div class="brand-mark">${logoMark()}</div><div><div class="brand-name">Krishi<span>Radar</span></div><div class="brand-sub">Crop-disease early warning</div></div></div>
        <nav class="nav" aria-label="Main">${groups}</nav>
        <div class="side-note"><b>Round 1 UI prototype.</b> Frontend only: no backend, database or AI code yet. Every result uses pre-set demo data that shows the planned flows. Models are built from 11 Dec.</div>
        <div class="side-team">Team NeuroProp · Comilla University<br>Aethermind 2026 · Agriculture · SDG 2.4</div>
      </aside>
      <div class="main">
        <nav class="mobile-nav" aria-label="Main">${ROUTES.map(r => `<a href="#/${r.id}" data-r="${r.id}">${r.label}</a>`).join('')}</nav>
        <header class="topbar"><div class="crumb">KrishiRadar / <b id="crumb"></b></div><div class="grow"></div><span class="demo-chip"><i></i>Prototype · demo data</span><span class="bn faint" style="font-size:14px">রোগ আসার আগেই সতর্কতা</span></header>
        <main class="page" id="page"></main>
      </div>
    </div>
    <div class="toasts" id="toasts" aria-live="polite"></div>`;
  }
  function logoMark() {
    return `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="8.5" opacity=".55"/><circle cx="12" cy="12" r="4.5" opacity=".8"/><path d="M12 12 18 6"/><circle cx="15.6" cy="9.2" r="1.3" fill="#FFD89A" stroke="none"/></svg>`;
  }
  function toast(msg, ic = 'check') {
    const el = document.createElement('div'); el.className = 'toast'; el.innerHTML = `${icon(ic)}<span>${msg}</span>`;
    $('#toasts').appendChild(el); setTimeout(() => el.remove(), 3600);
  }
  const foot = () => `<div class="foot"><span>KrishiRadar · Team NeuroProp · Comilla University</span><span>Frontend prototype for Aethermind 2026 Round 1 · all data pre-set · no backend or AI code yet</span></div>`;
  const pill = (lvl, txt) => `<span class="pill ${LV[lvl][0]}"><i></i>${txt || LV[lvl][1]}</span>`;
  const secHead = (eb, h, sub) => `<div class="eyebrow">${eb}</div><h2 class="h-sec">${h}</h2>${sub ? `<p class="sec-sub">${sub}</p>` : ''}`;

  /* ================================================================ HOME */
  function heroRadar() {
    const dots = [[262, 128, '#E45B5B', 0], [290, 168, '#E45B5B', .6], [236, 150, '#E8A23A', 1.2], [150, 250, '#3CB371', 0], [120, 160, '#3CB371', 0], [300, 270, '#E8A23A', 1.8], [210, 300, '#3CB371', 0]];
    return `<svg class="radar-svg" viewBox="0 0 400 400" aria-label="Animated radar with disease hotspots">
      <defs><radialGradient id="rg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#3CB371" stop-opacity=".18"/><stop offset="1" stop-color="#3CB371" stop-opacity="0"/></radialGradient>
      <linearGradient id="sw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9FD8B7" stop-opacity="0"/><stop offset="1" stop-color="#9FD8B7" stop-opacity=".55"/></linearGradient></defs>
      <circle cx="200" cy="200" r="190" fill="url(#rg)"/>
      ${[180, 135, 90, 45].map(r => `<circle cx="200" cy="200" r="${r}" fill="none" stroke="rgba(159,216,183,.28)" stroke-width="1.5"/>`).join('')}
      <path d="M20 200H380M200 20V380" stroke="rgba(159,216,183,.2)" stroke-width="1.2"/>
      <g class="sweep"><path d="M200 200 L380 200 A180 180 0 0 0 327 73 Z" fill="url(#sw)"/><path d="M200 200 L380 200" stroke="#C7EAD5" stroke-width="2"/></g>
      ${dots.map(([x, y, c, d]) => `<circle cx="${x}" cy="${y}" r="7" fill="${c}"/>${c !== '#3CB371' ? `<circle class="blip" style="animation-delay:${d}s" cx="${x}" cy="${y}" r="7" fill="none" stroke="${c}" stroke-width="2"/>` : ''}`).join('')}
      <circle cx="200" cy="200" r="5" fill="#fff"/>
    </svg>`;
  }

  function pageHome() {
    const today = SCEN.map(u => at(u, 0));
    const high = today.filter(r => r.level === 'High').length;
    const layers = [
      ['search', 'Detect', 'Leaf photo or Bangla voice → disease, % severity and dose. Unsure → officer.', 'EfficientNet · U-Net · Whisper', 'dealer'],
      ['map', 'Map', 'Every geotagged, verified case joins a live union-level disease map.', 'PostGIS · geo-clustering', 'radar'],
      ['chart', 'Predict', 'Weather + nearby cases + crop calendar → 7-day outbreak risk, with reasons.', 'LightGBM · SHAP', 'radar'],
      ['bell', 'Alert', 'Red unions trigger SMS, Bangla voice calls and app alerts after officer approval.', 'IVR · SMS · push', 'officer'],
      ['loop', 'Learn', 'Verified labels and 7-day follow-ups retrain models and flag failing products.', 'Active learning · anomaly test', 'ai']
    ];
    const lic = { search: 'eye' };
    return `
    <section class="hero fade-in">
      <div>
        <div class="eyebrow">Aethermind 2026 · Category 2.1 · Agriculture</div>
        <h1 class="mt-12">Know the outbreak <em>before</em> it reaches your field.</h1>
        <p class="lead">KrishiRadar turns the leaf photos and spoken complaints farmers already bring to their agro-input dealer into a live, union-level radar of crop disease, and warns farmers days in advance by app, SMS or a Bangla voice call.</p>
        <div class="tag-bn">রোগ আসার আগেই সতর্কতা · Every leaf a sensor. Every village warned.</div>
        <div class="cta"><a class="btn btn-primary btn-lg" href="#/dealer">${icon('camera')}Try the crop clinic</a><a class="btn btn-ghost btn-lg" href="#/radar">${icon('radar')}Open outbreak radar</a></div>
        <div class="hero-chips"><span>Offline-first PWA</span><span>Bangla voice & IVR</span><span>Human-in-the-loop AI</span><span>SDG 2.4</span></div>
      </div>
      <div class="radar-wrap">${heroRadar()}</div>
    </section>

    <div class="grid g4 mt-24">
      ${[['45.3%', 'of Bangladesh’s workforce is employed in agriculture', 'BBS LFS 2022'], ['25–57%', 'of potato yield is lost to late blight every year', 'FAO GEOPOTATO'], ['47%', 'of surveyed farmers overuse pesticides; only 4% were ever trained', 'World Bank WP 3776'], ['~80%', 'of farmers pick pesticides on an agro-input dealer’s advice', 'CABI PlantwisePlus']]
        .map(([v, l, s], i) => `<div class="card stat fade-in" style="animation-delay:${i * 60}ms"><div class="v ${i % 2 ? 'amber' : ''}">${v}</div><div class="l">${l}</div><div class="src s">Source: ${s}</div></div>`).join('')}
    </div>

    <section class="sec">
      ${secHead('The problem', 'Crop disease is spotted late, treated by guesswork and tracked by no one', 'Every season the same four gaps turn a few infected fields into a district-wide loss.')}
      <div class="grid g4 mt-16">
        ${[['G1 · Late detection', 'One extension officer may serve ~4,500 farm households. Disease is confirmed only after the damage.', 'eye'],
          ['G2 · Guesswork treatment', 'Diagnosis happens over a shop counter: no severity, no dose, no follow-up. Fake products go unnoticed.', 'flask'],
          ['G3 · No outbreak radar', 'Bangladesh’s proven weather-driven warning covers one disease (wheat blast). No shared map for the rest.', 'map'],
          ['G4 · Excluded farmers', '~34% of people own no phone and rural internet use is 43.6%. Text-heavy apps miss them.', 'users']]
          .map(([t, d, ic]) => `<div class="card pad hover"><div class="row gap-8" style="color:#B8600A">${icon(ic)}<b style="font-family:var(--f-head);font-size:15.5px;color:var(--ink)">${t}</b></div><p class="muted mt-8" style="font-size:13.8px">${d}</p></div>`).join('')}
      </div>
    </section>

    <section class="sec">
      ${secHead('How it works', 'Five layers turn scattered scans into early action', 'Click any layer to open it in the prototype.')}
      <div class="flow mt-24">
        ${layers.map(([ic, t, d, ai, go], i) => `<div class="fnode"><a class="card hover" style="display:block;color:inherit" href="#/${go}"><div class="num">${icon(lic[ic] || ic)}</div><h4>${String(i + 1).padStart(2, '0')} · ${t}</h4><p>${d}</p><div class="ai"><span class="pill p-teal">${ai}</span></div></a></div>`).join('')}
      </div>
      <div class="flow-loop"><span>${''}Verified field data flows back · the radar gets sharper with every scan</span></div>
    </section>

    <section class="sec">
      ${secHead('One potato season', 'From warning to verified recovery', 'An illustrative Munshiganj season, replayable on the Outbreak radar page.')}
      <div class="tl mt-24">
        ${[['T−5 days', 'Union turns red', 'Fog forecast + 3 verified cases next door. The officer approves; farmers get a Bangla voice call.', ''],
          ['Day 0', 'Dealer scans a leaf', 'Late blight, 12% of leaf affected, early stage → an exact dose card. The case joins the map.', ''],
          ['Day +7', 'Follow-up scan', 'Severity falls 12% → 4%: treatment worked and is recorded as evidence.', ''],
          ['Season end', 'Batch flagged · models learn', 'Same product, no effect on many farms → flagged to DAE. Verified data retrains the models.', 'am']]
          .map(([w, h, p, am]) => `<div class="tl-step"><div class="tl-dot ${am}"></div><div class="when ${am}">${w}</div><h4>${h}</h4><p>${p}</p></div>`).join('')}
      </div>
    </section>

    <section class="sec">
      ${secHead('Who uses it', 'Built for how farmers really work', 'Farmers do not need to download anything: the dealer’s counter, SMS and a phone call reach them where they already are.')}
      <div class="grid g4 mt-16">
        ${[['farmer', 'Farmer', 'Free · any phone', ['Speaks in own dialect or snaps a leaf', 'Button phone? Calls the IVR', 'Gets alerts before the disease'], 'farmer'],
          ['store', 'Agro-input dealer', '~90,000 shops · digital crop clinic', ['Scans leaves at the counter', 'Exact dose card, not guesswork', 'Sees local risk, stocks right'], 'dealer'],
          ['shield', 'Extension officer', 'Human in the loop', ['Verifies every “unsure” case', 'Approves every mass alert', 'Sees the block-level map'], 'officer'],
          ['building', 'Companies · insurers · DAE', 'Paying partners', ['Regional outbreak forecasts', 'Verified incidence for claims', 'National surveillance view'], 'radar']]
          .map(([ic, t, w, l, go]) => `<a class="card role hover" href="#/${go}" style="color:inherit"><div class="ic">${icon(ic)}</div><h4>${t}</h4><div class="who">${w}</div><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul><div class="go">Open module ${icon('arrow')}</div></a>`).join('')}
      </div>
    </section>

    <section class="sec">
      ${secHead('Architecture', 'Three layers, one loop', 'The planned system for the 10-day build round. This prototype shows the user side with pre-set data.')}
      <div class="arch mt-16">
        <div class="arch-col"><h4>Channels</h4>
          <div class="arch-item"><b>Offline PWA</b>Farmer, dealer and officer modes · on-device AI</div>
          <div class="arch-item"><b>Partner dashboard</b>Radar map, forecasts, reports</div>
          <div class="arch-item"><b>SMS · IVR · Messenger</b>Reaches button-phone farmers</div></div>
        <div class="arch-arrow">${icon('arrow')}</div>
        <div class="arch-col mid"><h4>Backend · FastAPI</h4>
          <div class="arch-item"><b>Diagnosis service</b>Server models, image + symptom fusion</div>
          <div class="arch-item"><b>Voice pipeline</b>ASR → lexicon → schema → dialogue → TTS</div>
          <div class="arch-item"><b>Risk engine</b>Daily 7-day risk per union, with reasons</div>
          <div class="arch-item"><b>Alert service</b>Officer approval → SMS / call / push</div>
          <div class="arch-item"><b>Learning loop</b>Verification, active learning, anomaly tests</div></div>
        <div class="arch-arrow">${icon('arrow')}</div>
        <div class="arch-col"><h4>Data</h4>
          <div class="arch-item"><b>PostgreSQL + PostGIS</b>Fields, cases, risk scores</div>
          <div class="arch-item"><b>Image & audio store</b>Consented, aggregate-only map</div>
          <div class="arch-item"><b>Open data</b>Open-Meteo weather · HDX boundaries</div>
          <div class="arch-item"><b>Treatment KB</b>BARI · BRRI · DAE, IPM-first</div></div>
      </div>
    </section>

    <section class="sec">
      <div class="grid g3">
        <a class="card pad hover" href="#/ai" style="color:inherit"><div class="eyebrow">AI</div><h3 class="mt-8" style="font-size:19px">Our own models decide</h3><p class="muted mt-8">EfficientNet on the phone, U-Net severity, calibrated “I’m not sure”, Bangla Whisper, LightGBM risk with SHAP reasons. The LLM only extracts symptoms and phrases verified advice.</p><div class="go mt-12" style="font-weight:600">See the AI pipelines →</div></a>
        <a class="card pad hover" href="#/impact" style="color:inherit"><div class="eyebrow">SDG Target 2.4</div><h3 class="mt-8" style="font-size:19px">Earlier, measured, lower-dose treatment</h3><p class="muted mt-8">Pilot targets: ≥ 5 days warning lead time, 20–30% fewer spray rounds, 100% of unsure cases checked by an officer, ≥ 30% of users served by voice.</p><div class="go mt-12" style="font-weight:600">See impact & KPIs →</div></a>
        <a class="card pad hover" href="#/impact" style="color:inherit"><div class="eyebrow">Business</div><h3 class="mt-8" style="font-size:19px">Farmers free. Partners pay.</h3><p class="muted mt-8">Agro-input companies, insurers and DAE pay for aggregated outbreak intelligence; dealers pay for Krishi Clinic Pro. Advice is never for sale.</p><div class="go mt-12" style="font-weight:600">See the business model →</div></a>
      </div>
    </section>

    <div class="note n-amber mt-32">${icon('info')}<div><b>Today in the demo scenario:</b> ${high} upazilas are at high risk of late blight, mostly around Munshiganj. Open the <a href="#/radar"><b>Outbreak radar</b></a> and press play to watch the wave spread.</div></div>
    ${foot()}`;
  }

  /* ================================================================ FARMER */
  const VOICE = {
    raw: 'আমার আলুর পাতাত কালা কালা দাগ পড়ছে, দুই দিন ধইরা বাড়তাছে',
    norm: 'আমার আলুর পাতায় কালো কালো দাগ পড়ছে, দুই দিন ধরে বাড়ছে',
    fixes: [['পাতাত', 'পাতায়'], ['কালা', 'কালো'], ['ধইরা', 'ধরে'], ['বাড়তাছে', 'বাড়ছে']],
    json: '{\n  "crop": "potato",\n  "symptom": "dark spots on leaf",\n  "duration_days": 2,\n  "spreading": true,\n  "union": "Munshiganj Sadar"\n}',
    ask: 'দাগের নিচে কি সাদা গুঁড়ার মতো কিছু দেখা যায়?',
    yes: 'আলুর নাবী ধসা হওয়ার সম্ভাবনা বেশি, আর আপনার এলাকায় এখন এই রোগের ঝুঁকিও বেশি। আজই কাছের দোকানে একটা পাতা নিয়ে গিয়ে স্ক্যান করান। নিজে থেকে বেশি ওষুধ দেবেন না।',
    no: 'এটা অন্য কোনো দাগ হতে পারে। নিশ্চিত হতে কাছের দোকানে পাতা স্ক্যান করান। আপনার কেসটা কৃষি কর্মকর্তার কাছেও পাঠানো হলো।'
  };
  const PIPE = [
    ['ASR', 'Fine-tuned Whisper turns speech into text, dialect kept'],
    ['Agri-lexicon correction', 'Dialect words mapped to standard farm terms'],
    ['Symptom extraction', 'Text → fixed schema (the only LLM step)'],
    ['Dialogue manager', 'Rule-based: which symptom is still missing?'],
    ['Advice + Bangla TTS', 'Verified knowledge base → plain Bangla, read aloud']
  ];
  function phoneScreen() {
    const f = S.farmer, u = SCEN.find(x => x.id === 'Sadar, Munshiganj'), r = at(u, 0);
    let body = '';
    if (f.tab === 'home') {
      body = `<div class="bn" style="font-size:20px;font-weight:700">শুভ সকাল, করিম ভাই</div><div class="bn muted" style="font-size:14px">মুন্সিগঞ্জ সদর · আলু</div>
        <div class="mt-12" style="background:linear-gradient(135deg,#FDECEC,#FFF4F4);border:1px solid #F3C4C4;border-radius:18px;padding:13px 14px">
          <div class="row between"><b class="bn" style="color:#9B2C2C;font-size:16px">⚠ ${LV_BN[r.level]}</b><span class="pill p-red">${pct(r.risk)}%</span></div>
          <div class="bn mt-8" style="font-size:14.5px;color:#5E2424">আগামী ৫ দিন আলুর নাবী ধসার ঝুঁকি বেশি। জমিতে নজর রাখুন।</div></div>
        <div class="grid g2 mt-12" style="gap:10px">
          <button class="bigbtn primary" data-act="ftab" data-v="voice"><span class="bi">${icon('mic')}</span>কথা বলুন</button>
          <a class="bigbtn" href="#/dealer"><span class="bi" style="background:var(--sg-100);color:var(--sg-700)">${icon('camera')}</span>ছবি তুলুন</a>
          <button class="bigbtn" data-act="ftab" data-v="risk"><span class="bi" style="background:#FFF1D9;color:#8A5A0A">${icon('radar')}</span>এলাকার ঝুঁকি</button>
          <button class="bigbtn" data-act="ftab" data-v="sms"><span class="bi" style="background:var(--teal-100);color:#0E6F6A">${icon('msg')}</span>বার্তা</button>
        </div>
        <div class="card mt-12" style="padding:12px 14px;border-radius:16px"><div class="row between"><b class="bn" style="font-size:14.5px">আমার জমি</b><span class="pill p-green">নিবন্ধিত</span></div><div class="bn muted" style="font-size:13.5px;margin-top:4px">আলু · ১.৫ বিঘা · বপন ২০ নভেম্বর</div></div>`;
    } else if (f.tab === 'voice') {
      const b = [];
      if (f.step >= 1) b.push(`<div class="bubble me"><div class="who">কৃষক</div>${VOICE.raw}</div>`);
      if (f.step >= 4) b.push(`<div class="bubble kr"><div class="who">KrishiRadar 🔊</div>${VOICE.ask}</div>`);
      if (f.step >= 4 && f.ans) b.push(`<div class="bubble me"><div class="who">কৃষক</div>${f.ans === 'yes' ? 'হ্যাঁ, সকালে দেখা যায়।' : 'না, দেখা যায় না।'}</div>`);
      if (f.step >= 5) b.push(`<div class="bubble kr"><div class="who">KrishiRadar 🔊</div>${f.ans === 'no' ? VOICE.no : VOICE.yes}</div>`);
      const live = f.step >= 1 && f.step < 4;
      body = `<div class="stack gap-8" style="min-height:330px">${b.join('') || `<div class="bn muted" style="text-align:center;margin-top:70px;font-size:15px">মাইক চেপে আপনার সমস্যা বলুন।<br>নিজের ভাষায় বলুন, যেভাবে দোকানে বলেন।</div>`}</div>
        ${f.step === 4 && !f.ans ? `<div class="grid g2 mt-12" style="gap:8px"><button class="btn btn-primary bn" data-act="fans" data-v="yes">হ্যাঁ</button><button class="btn btn-ghost bn" data-act="fans" data-v="no">না</button></div>` : ''}
        <div class="stack" style="align-items:center;gap:10px;margin-top:16px">
          ${live ? `<div class="wave">${Array.from({ length: 12 }, (_, i) => `<i style="animation-delay:${i * 70}ms"></i>`).join('')}</div>` : ''}
          <button class="mic ${live ? 'live' : ''}" data-act="fplay" aria-label="Speak">${icon('mic')}</button>
          <div class="bn muted" style="font-size:13px">${f.step === 0 ? 'চাপ দিন, বলুন' : f.step >= 5 ? 'আবার শুনতে চাপুন' : 'শুনছি…'}</div></div>`;
    } else if (f.tab === 'risk') {
      body = `<div class="bn" style="font-size:18px;font-weight:700">আমার এলাকার ঝুঁকি</div><div class="bn muted" style="font-size:13.5px">মুন্সিগঞ্জ সদর · আলুর নাবী ধসা</div>
        <div class="card mt-12" style="padding:14px;border-radius:16px">${riskChart(u, 0, { w: 290, h: 150, mini: true })}</div>
        <div class="note n-red mt-12 bn" style="font-size:14.5px">${icon('warn')}<div>ঝুঁকি ${pct(r.risk)}%। কুয়াশা আর আর্দ্রতা বেশি, পাশের ইউনিয়নেও রোগ ধরা পড়েছে।</div></div>
        <div class="bn mt-12" style="font-size:14.5px;line-height:1.7">✔ প্রতিদিন জমি ঘুরে দেখুন<br>✔ দাগ দেখলেই দোকানে স্ক্যান করান<br>✘ নিজে থেকে বেশি ওষুধ দেবেন না</div>`;
    } else {
      body = `<div class="bn" style="font-size:18px;font-weight:700">বার্তা</div>
        ${[['৩ জানু · ৭:১০', 'আগামী ৫ দিন আপনার ইউনিয়নে আলুর লেট ব্লাইটের ঝুঁকি বেশি। পাতায় দাগ দেখলেই কাছের দোকানে স্ক্যান করান।', 'p-red', 'সতর্কতা'],
          ['৮ জানু · ১১:৪২', 'আপনার স্ক্যান: নাবী ধসা, ১২% আক্রান্ত, প্রাথমিক পর্যায়। ডোজ কার্ড অনুযায়ী ওষুধ দিন। ৭ দিন পর আবার স্ক্যান করুন।', 'p-green', 'স্ক্যান'],
          ['১৫ জানু · ৯:০০', 'ফলো-আপ: আক্রান্ত অংশ ১২% থেকে ৪%-এ নেমেছে। চিকিৎসা কাজ করছে, আর স্প্রে লাগবে না।', 'p-teal', 'ফলো-আপ']]
          .map(([t, m, c, l]) => `<div class="card mt-12" style="padding:12px 13px;border-radius:16px"><div class="row between"><span class="pill ${c} bn">${l}</span><span class="faint bn" style="font-size:12px">${t}</span></div><div class="bn mt-8" style="font-size:14.5px;line-height:1.6">${m}</div></div>`).join('')}`;
    }
    const tabs = [['home', 'হোম', 'home'], ['voice', 'কথা', 'mic'], ['risk', 'ঝুঁকি', 'radar'], ['sms', 'বার্তা', 'msg']];
    return `<div class="phone"><div class="phone-screen">
      <div class="phone-notch"><span>9:41</span><span>4G ▮▮▮</span></div>
      <div class="phone-head"><div class="row gap-8"><div class="brand-mark" style="width:30px;height:30px;border-radius:9px">${logoMark()}</div><b style="font-family:var(--f-head)">KrishiRadar</b></div><span class="pill p-green" style="font-size:11px">অফলাইনেও চলে</span></div>
      <div class="phone-body">${body}</div>
      <div class="phone-tabs">${tabs.map(([k, l, ic]) => `<button class="${f.tab === k ? 'on' : ''}" data-act="ftab" data-v="${k}">${icon(ic)}${l}</button>`).join('')}</div>
    </div></div>`;
  }
  function pipelinePanel() {
    const st = S.farmer.step;
    const out = [
      `<div class="bubble me" style="max-width:100%">${VOICE.raw}</div>`,
      `<div class="diff">${VOICE.fixes.map(([a, b]) => `<span><s>${a}</s> → <b>${b}</b></span>`).join('')}</div><div class="bn mt-8" style="font-size:14.5px">${VOICE.norm}</div>`,
      `<div class="code">${VOICE.json}</div>`,
      `<div class="bn" style="font-size:14.5px">Missing: <b>white powdery growth?</b> → asks one yes/no question</div>`,
      `<div class="bn" style="font-size:14.5px">${S.farmer.ans === 'no' ? VOICE.no : VOICE.yes}</div>`
    ];
    return `<div class="pipe">${PIPE.map(([h, d], i) => {
      const cls = st > i + 1 || (i === 4 && st >= 5) ? 'done' : st === i + 1 ? 'now' : '';
      return `<div class="pstep ${cls}"><div class="pi">${cls === 'done' ? icon('check') : i + 1}</div><div><h5>${h}</h5><div class="d">${d}</div>${cls ? `<div class="out">${out[i]}</div>` : ''}</div></div>`;
    }).join('')}</div>`;
  }
  function pageFarmer() {
    const st = S.farmer.step;
    return `
    <div class="ph"><div><div class="eyebrow">Module · Farmer app</div><h1>Voice-first, in the farmer’s own Bangla</h1><p class="sub">A farmer who cannot read can use it end to end: speak, listen, done. Works offline; button-phone farmers get the same service over an IVR call.</p></div>
      <div class="row gap-8"><button class="btn btn-primary" data-act="fplay">${icon('play')}Play voice demo</button><button class="btn btn-ghost" data-act="fnext" ${st >= 5 || (st === 4 && !S.farmer.ans) ? 'disabled' : ''}>Next step</button><button class="btn btn-ghost" data-act="freset">Reset</button></div></div>
    <div class="grid mt-24" style="grid-template-columns:minmax(320px,380px) 1fr;gap:28px;align-items:start" id="farmerGrid">
      <div id="phoneSlot">${phoneScreen()}</div>
      <div>
        <div class="card pad"><div class="row between"><div><div class="eyebrow">Under the hood</div><h3 style="font-size:19px;margin-top:4px">Bangla voice pipeline</h3></div><span class="pill p-teal">LLM used in step 3 only</span></div>
          <div class="mt-16" id="pipeSlot">${pipelinePanel()}</div></div>
        <div class="card pad mt-16"><div class="row gap-8">${icon('keypad')}<h3 style="font-size:17px">No smartphone? Same service over a phone call (IVR)</h3></div>
          <div class="grid g3 mt-12" style="gap:10px">
            ${[['1', 'Farmer calls (or gets a call back after a missed call)'], ['2', '“আপনার ফসলের সমস্যা বলুন” — speaks freely'], ['3', 'Answers 1–2 questions: press 1 হ্যাঁ, 2 না'], ['4', 'Advice read out; nearest dealer clinic named'], ['5', 'Case added to the radar as a voice report'], ['6', 'Short SMS summary for the family to read']]
              .map(([n, t]) => `<div class="row" style="align-items:flex-start;background:var(--bg-2);border-radius:12px;padding:10px"><span class="pill p-dark">${n}</span><span style="font-size:13.5px">${t}</span></div>`).join('')}
          </div>
          <div class="note n-green mt-12">${icon('target')}<div>Design goal: ≥ 30% of users served by voice or IVR, so farmers who cannot read are not left out.</div></div></div>
      </div>
    </div>
    <p class="src mt-16">Demo transcript and answers are pre-set; the real ASR, dialogue and TTS are built in the 10-day build round.</p>${foot()}`;
  }
  function farmerRefresh() {
    $('#phoneSlot').innerHTML = phoneScreen();
    $('#pipeSlot').innerHTML = pipelinePanel();
    const nb = document.querySelector('[data-act="fnext"]'); if (nb) nb.disabled = S.farmer.step >= 5 || (S.farmer.step === 4 && !S.farmer.ans);
  }
  function farmerPlay() {
    clearTimers(); Object.assign(S.farmer, { tab: 'voice', step: 0, ans: null }); farmerRefresh();
    [1, 2, 3, 4].forEach((s, i) => timers.push(setTimeout(() => { S.farmer.step = s; farmerRefresh(); }, 700 + i * 1100)));
    timers.push(setTimeout(() => { S.farmer.ans = 'yes'; farmerRefresh(); }, 700 + 4 * 1100 + 900));
    timers.push(setTimeout(() => { S.farmer.step = 5; farmerRefresh(); toast('Voice report added to the radar (weighted below a verified photo scan)'); }, 700 + 5 * 1100 + 900));
  }

  /* ================================================================ DEALER */
  function dealerResult() {
    const d = S.dealer, s = SAMPLES[d.sample];
    if (d.phase === 'idle') return `<div class="card pad tint"><div class="row gap-8" style="color:var(--sg-700)">${icon('info')}<h3 style="font-size:17px">Pick a sample, then press Analyse</h3></div>
      <p class="muted mt-8">Try <b>Potato</b> for a confident diagnosis with a dose card, <b>Unclear case</b> for the honest “I’m not sure” route, and <b>Blurry photo</b> or <b>Not a leaf</b> to see the image gate refuse to guess.</p></div>`;
    if (d.phase === 'scanning') {
      const steps = [['Image gate', 'Blur check + leaf / not-leaf'], ['Disease model', 'EfficientNet · int8 · on the phone'], ['Severity', 'U-Net lesion segmentation'], ['Uncertainty', 'Calibrated confidence + OOD score']];
      return `<div class="card pad"><div class="eyebrow">Running on the phone · offline</div><div class="pipe mt-12">${steps.map(([h, t], i) => `<div class="pstep ${d.pstep > i ? 'done' : d.pstep === i ? 'now' : ''}"><div class="pi">${d.pstep > i ? icon('check') : i + 1}</div><div><h5>${h}</h5><div class="d">${t}</div></div></div>`).join('')}</div></div>`;
    }
    if (s.gate === 'blur') return `<div class="note n-amber">${icon('camera')}<div><b>Photo too blurry.</b> The image gate stopped it before any diagnosis. Hold the phone steady 20–30 cm from one leaf and retake.<div class="bn mt-8">ছবি ঝাপসা। পাতার কাছে ফোন স্থির রেখে আবার তুলুন।</div></div></div>`;
    if (s.gate === 'notleaf') return `<div class="note n-red">${icon('x')}<div><b>This is not a crop leaf.</b> KrishiRadar will not guess. Photograph one affected leaf on a plain background.<div class="bn mt-8">এটা ফসলের পাতা না। আক্রান্ত একটা পাতার ছবি তুলুন।</div></div></div>`;
    const conf = s.probs[0][1], unsure = conf < .6;
    const bars = `<div class="bars">${s.probs.map(([n, p], i) => `<div class="bar"><span>${n}</span><div class="track"><div class="fill ${i ? 'dim' : unsure ? 'am' : ''}" style="width:${p * 100}%"></div></div><b>${pct(p)}%</b></div>`).join('')}</div>`;
    if (unsure) return `<div class="card pad"><div class="row between"><h3 style="font-size:18px">Top two diseases are too close</h3><span class="pill p-amber">${pct(conf)}% confidence</span></div>${bars}
      <div class="note n-amber mt-12">${icon('warn')}<div><b class="bn">আমি নিশ্চিত না · I’m not sure.</b> No dose is given. The photo goes to the extension officer’s verification queue; the farmer gets a call-back with the verified answer.</div></div>
      <div class="row mt-12 wrap"><span class="pill p-green">${icon('check')} Sent to SAAO queue · KR-0419</span><a class="btn btn-soft btn-sm" href="#/officer">Open officer queue ${icon('arrow')}</a></div></div>`;
    const sev = s.sev, band = sev < 5 ? 'Very early' : sev < 15 ? 'Early' : sev < 30 ? 'Moderate' : 'Severe';
    const C = 2 * Math.PI * 54, off = C * (1 - Math.min(sev / 40, 1));
    return `<div class="card pad fade-in">
      <div class="row between wrap"><div><div class="eyebrow">Diagnosis</div><h3 style="font-size:24px;margin-top:4px">${s.disease}</h3><div class="bn muted" style="font-size:16px">${s.bn}</div></div>
        <div class="row gap-16"><div class="gauge"><svg viewBox="0 0 132 132" width="132" height="132"><circle cx="66" cy="66" r="54" fill="none" stroke="#EDF2EE" stroke-width="12"/><circle cx="66" cy="66" r="54" fill="none" stroke="#2E8B57" stroke-width="12" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${off}" transform="rotate(-90 66 66)"/></svg><div class="gv"><div><b>${sev}%</b><span>of leaf affected</span></div></div></div></div></div>
      <div class="row wrap mt-8"><span class="pill p-green">${pct(conf)}% confidence</span><span class="pill p-teal">Stage: ${band}</span><span class="pill p-red">Area risk: High</span></div>
      ${bars}
    </div>
    <div class="dose mt-16 fade-in"><div class="row between wrap"><h4>🧾 Dose card · <span class="bn">${s.bn}</span></h4><button class="btn btn-primary btn-sm" data-act="sendsms">${icon('msg')}Send to farmer by SMS</button></div>
      <div class="kv"><div><small>Severity</small><b>${sev}% · ${band}</b></div><div><small>Dose band</small><b>${band === 'Early' || band === 'Very early' ? 'Label minimum' : 'Full label dose'}</b></div><div><small>Next check</small><b>Follow-up in 7 days</b></div><div><small>Advice source</small><b>BARI · BRRI · DAE</b></div></div>
      <p class="muted mt-12" style="font-size:14px">${s.advice}</p>
      <p class="src mt-8">IPM-first, from a verified knowledge base. Paying companies never buy recommendation slots.</p></div>`;
  }
  function dealerStage() {
    const d = S.dealer, s = SAMPLES[d.sample];
    const showOverlay = d.phase === 'done' && d.overlay && s.gate === 'pass' && s.sev;
    return `<div class="leaf-stage">${leafSVG(d.sample, { overlay: showOverlay, uid: 'main' })}${d.phase === 'scanning' ? '<div class="scanline"></div>' : ''}</div>`;
  }
  function followChart() {
    const W = 520, H = 200, px = d => 50 + d / 7 * (W - 90), py = v => H - 34 - v / 16 * (H - 60);
    const a = [[0, 12], [7, 4]], b = [[0, 11], [7, 13]];
    const ln = (pts, c) => `<path d="M${pts.map(([d, v]) => `${px(d)} ${py(v)}`).join(' L')}" stroke="${c}" stroke-width="3.5" fill="none" stroke-linecap="round"/>${pts.map(([d, v]) => `<circle cx="${px(d)}" cy="${py(v)}" r="6" fill="#fff" stroke="${c}" stroke-width="3"/><text x="${px(d) + (d ? 10 : -12)}" y="${py(v) + 4}" font-size="12" font-weight="700" fill="${c}" text-anchor="${d ? 'start' : 'end'}">${v}%</text>`).join('')}`;
    return `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" aria-label="Severity at day 0 and day 7 for two farms">
      ${[0, 4, 8, 12, 16].map(v => `<line x1="40" x2="${W - 30}" y1="${py(v)}" y2="${py(v)}" stroke="#EEF2EF"/><text x="32" y="${py(v) + 4}" font-size="11" fill="#8A9A93" text-anchor="end">${v}%</text>`).join('')}
      <text x="${px(0)}" y="${H - 10}" font-size="12" fill="#5E6E67" text-anchor="middle">Day 0</text><text x="${px(7)}" y="${H - 10}" font-size="12" fill="#5E6E67" text-anchor="middle">Day +7</text>
      ${ln(a, '#2E8B57')}${ln(b, '#D64545')}</svg>`;
  }
  function pageDealer() {
    const d = S.dealer;
    const order = ['potato', 'rice', 'tomato', 'unclear', 'blurry', 'flower'];
    return `
    <div class="ph"><div><div class="eyebrow">Module · Dealer crop clinic</div><h1>The shop counter becomes a crop clinic</h1><p class="sub">Scan the farmer’s leaf: get the disease, the measured share of the leaf affected and an exact dose card — or an honest “not sure” that goes to an officer.</p></div>
      <div class="row gap-8"><span class="pill p-dark">${icon('lock')} On-device AI · works offline</span></div></div>
    <div class="grid mt-24" style="grid-template-columns:minmax(300px,420px) 1fr;gap:24px;align-items:start">
      <div class="card pad">
        <div class="row between"><b style="font-family:var(--f-head);font-size:16px">Clinic scanner</b><span class="faint" style="font-size:12.5px">Rahim Agro Store · Munshiganj</span></div>
        <div class="samples mt-12">${order.map(k => `<button class="sample ${d.sample === k ? 'on' : ''}" data-act="pick" data-v="${k}">${leafSVG(k, { uid: 'th' + k })}<div>${SAMPLES[k].label}</div></button>`).join('')}</div>
        <div class="mt-12" id="stageSlot">${dealerStage()}</div>
        <div class="row mt-12 wrap">
          <button class="btn btn-primary" data-act="analyse" ${d.phase === 'scanning' ? 'disabled' : ''}>${icon('eye')}Analyse leaf</button>
          <label class="btn btn-ghost">${icon('upload')}Upload photo<input type="file" accept="image/*" data-act="upload" hidden></label>
          ${d.phase === 'done' && SAMPLES[d.sample].sev ? `<button class="btn btn-soft" data-act="overlay">${icon('eye')}${d.overlay ? 'Hide' : 'Show'} lesion overlay</button>` : ''}
        </div>
        <p class="src mt-8">Leaves are drawn for the demo; results are pre-set. An uploaded photo is only displayed — live analysis arrives in the build round.</p>
      </div>
      <div id="resultSlot">${dealerResult()}</div>
    </div>

    <section class="sec">
      <div class="grid g2">
        <div class="card pad"><div class="eyebrow">7-day follow-up</div><h3 style="font-size:19px;margin-top:4px">Did the treatment work? Measured, not guessed.</h3>${followChart()}
          <div class="grid g2 mt-8" style="gap:10px"><div class="note n-green">${icon('check')}<div><b>Farm A · batch LB-221:</b> 12% → 4%. Worked; no more sprays.</div></div><div class="note n-red">${icon('warn')}<div><b>Farm B · batch MZ-907:</b> 11% → 13%. Failed on 14 farms → flagged to DAE.</div></div></div></div>
        <div class="card pad"><div class="eyebrow">My clinic · this week</div>
          <div class="grid g2 mt-12" style="gap:10px">
            ${[['63', 'Scans', '+18 vs last week'], ['212', 'Farmers registered', '+27'], ['6', 'Sent to officer', 'unsure cases'], ['Pro', 'Krishi Clinic plan', 'BDT 300 / month']].map(([v, l, s]) => `<div class="card stat" style="padding:14px 16px;box-shadow:none"><div class="v" style="font-size:28px">${v}</div><div class="l" style="margin-top:2px">${l}</div><div class="src">${s}</div></div>`).join('')}
          </div>
          <div class="note n-amber mt-12">${icon('info')}<div><b>Stock hint:</b> late-blight risk is high in 4 nearby unions. Expect more demand for registered late-blight fungicides — dose cards show the measured need, so do not over-sell.</div></div></div>
      </div>
    </section>${foot()}`;
  }
  function dealerRefresh() { $('#stageSlot').innerHTML = dealerStage(); $('#resultSlot').innerHTML = dealerResult(); }
  function analyse() {
    clearTimers(); Object.assign(S.dealer, { phase: 'scanning', pstep: 0 }); render(true);
    [1, 2, 3, 4].forEach((s, i) => timers.push(setTimeout(() => { S.dealer.pstep = s; dealerRefresh(); }, 450 * (i + 1))));
    timers.push(setTimeout(() => { S.dealer.phase = 'done'; render(true); }, 450 * 5));
  }

  /* ================================================================ OFFICER */
  const QUEUE = [
    ['KR-0419', 'Sadar, Munshiganj', 'Potato', 'Late blight', .41, 'Early blight'],
    ['KR-0422', 'Tongibari, Munshiganj', 'Potato', 'Late blight', .55, 'Nutrient deficiency'],
    ['KR-0425', 'Burichang, Cumilla', 'Rice', 'Brown spot', .52, 'Rice blast'],
    ['KR-0431', 'Sherpur, Bogura', 'Potato', 'Early blight', .48, 'Late blight'],
    ['KR-0433', 'Chandina, Cumilla', 'Tomato', 'Leaf curl', .57, 'Early blight']
  ];
  const DEC = { confirm: ['p-green', 'Confirmed'], correct: ['p-teal', 'Corrected'], photo: ['p-amber', 'New photo asked'] };
  function pageOfficer() {
    const o = S.officer, done = Object.keys(o.decisions).length;
    const high = SCEN.filter(u => at(u, 0).level === 'High').sort((a, b) => at(b, 0).risk - at(a, 0).risk);
    const warned = Object.keys(o.approved).reduce((s, k) => s + SCEN.find(u => u.id === k).farmers, 0);
    return `
    <div class="ph"><div><div class="eyebrow">Module · Extension officer (SAAO)</div><h1>Human in the loop</h1><p class="sub">The officer verifies every case the AI is unsure about and approves every mass alert before it goes out. Each decision becomes a training label.</p></div></div>
    <div class="grid g4 mt-24">
      ${[[QUEUE.length - done, 'Waiting for review', 'amber'], [done, 'Verified today', ''], [Object.keys(o.approved).length + ' / ' + high.length, 'High-risk alerts approved', ''], [warned.toLocaleString('en-US'), 'Farmers warned today', '']]
        .map(([v, l, c]) => `<div class="card stat"><div class="v ${c}">${v}</div><div class="l">${l}</div></div>`).join('')}
    </div>
    <section class="sec">
      <div class="row between wrap"><div>${secHead('Verification queue', 'Least-confident cases first', 'Active learning: the cases the model is least sure about are reviewed first, so every hour of officer time teaches the model the most.')}</div></div>
      <div class="card mt-16" style="overflow:auto"><table class="tbl"><thead><tr><th>Case</th><th>Photo</th><th>Upazila</th><th>Crop</th><th>AI top guess</th><th>Confidence</th><th>Runner-up</th><th>Decision</th></tr></thead><tbody>
        ${QUEUE.map(([id, up, crop, top, c, sec]) => { const dd = o.decisions[id]; return `<tr class="${dd ? 'done' : ''}"><td><b>${id}</b></td><td style="width:84px"><div style="width:72px;border-radius:8px;overflow:hidden">${leafSVG(crop === 'Rice' ? 'rice' : crop === 'Tomato' ? 'tomato' : 'unclear', { uid: 'q' + id })}</div></td><td>${up}</td><td>${crop}</td><td>${top}</td><td><div class="conf"><div class="track"><div class="fill" style="width:${c * 100}%"></div></div><b>${pct(c)}%</b></div></td><td class="muted">${sec}</td>
          <td>${dd ? `<span class="pill ${DEC[dd][0]}">${icon('check')}${DEC[dd][1]}</span> <button class="btn btn-ghost btn-sm" data-act="undo" data-v="${id}">Undo</button>` : `<div class="row gap-4"><button class="btn btn-primary btn-sm" data-act="dec" data-v="${id}|confirm">Confirm</button><button class="btn btn-soft btn-sm" data-act="dec" data-v="${id}|correct">→ ${sec.split(' ')[0]}</button><button class="btn btn-ghost btn-sm" data-act="dec" data-v="${id}|photo">New photo</button></div>`}</td></tr>`; }).join('')}
      </tbody></table></div>
    </section>
    <section class="sec">
      ${secHead('Alert approval', `${high.length} upazilas crossed the high-risk line today`, 'Nothing reaches farmers without an officer’s approval. Each alert goes out as SMS and as a Bangla voice call.')}
      <div class="grid g2 mt-16">
        ${high.map(u => { const r = at(u, 0), ok = o.approved[u.id]; return `<div class="card pad ${ok ? 'tint' : ''}"><div class="row between wrap"><div><b style="font-family:var(--f-head);font-size:17px">${u.id}</b><div class="row gap-8 mt-8">${pill('High', `High · ${pct(r.risk)}%`)}<span class="pill p-grey">${u.disease}</span><span class="pill p-grey">${u.farmers.toLocaleString('en-US')} farmers</span></div></div>
          ${ok ? `<span class="pill p-green">${icon('check')} Approved · sent</span>` : `<button class="btn btn-primary" data-act="approve" data-v="${u.id}">${icon('check')}Approve & send</button>`}</div>
          <div class="card mt-12 bn" style="padding:12px 14px;border-radius:14px;font-size:15px;line-height:1.6;box-shadow:none"><div class="src" style="font-family:var(--f-body)">Draft · SMS + Bangla voice call</div>আগামী ৫ দিন আপনার এলাকায় ${u.crop === 'Potato' ? 'আলুর লেট ব্লাইটের' : 'ফসলের রোগের'} ঝুঁকি বেশি। জমিতে নজর রাখুন; পাতায় দাগ দেখলেই কাছের দোকানে স্ক্যান করান। নিজে থেকে বেশি ওষুধ দেবেন না।</div></div>`; }).join('')}
      </div>
      <p class="src mt-12">No SMS or call is really sent in the prototype.</p>
    </section>${foot()}`;
  }

  /* ================================================================ RADAR */
  const proj = (lat, lon) => [40 + (lon - 89.05) / (91.35 - 89.05) * 560, 30 + (25.15 - lat) / (25.15 - 23.05) * 440];
  function riskChart(u, day, o = {}) {
    const W = o.w || 520, H = o.h || 200, L = 34, Rr = 12, T = 14, B = 26;
    const px = d => L + (d + 7) / 14 * (W - L - Rr), py = v => T + (1 - v) * (H - T - B);
    const s = u.series, path = s.map((p, i) => `${i ? 'L' : 'M'}${px(p.day)} ${py(p.risk)}`).join(' ');
    const area = `${path} L${px(7)} ${py(0)} L${px(-7)} ${py(0)} Z`;
    const cur = at(u, day);
    return `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" aria-label="Outbreak risk over 15 days">
      <defs><linearGradient id="ar${o.mini ? 'm' : ''}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E45B5B" stop-opacity=".28"/><stop offset="1" stop-color="#E45B5B" stop-opacity="0"/></linearGradient></defs>
      <rect x="${L}" y="${py(1)}" width="${W - L - Rr}" height="${py(.7) - py(1)}" fill="#FDECEC" opacity=".55"/>
      ${[0, .4, .7, 1].map(v => `<line x1="${L}" x2="${W - Rr}" y1="${py(v)}" y2="${py(v)}" stroke="${v === .7 ? '#E45B5B' : v === .4 ? '#E8A23A' : '#EEF2EF'}" ${v === .7 || v === .4 ? 'stroke-dasharray="4 4"' : ''}/><text x="${L - 6}" y="${py(v) + 4}" font-size="10.5" fill="#8A9A93" text-anchor="end">${v * 100}%</text>`).join('')}
      <path d="${area}" fill="url(#ar${o.mini ? 'm' : ''})"/><path d="${path}" fill="none" stroke="#D64545" stroke-width="3" stroke-linejoin="round"/>
      <line x1="${px(day)}" x2="${px(day)}" y1="${T}" y2="${H - B}" stroke="#13241D" stroke-dasharray="3 3"/><circle cx="${px(day)}" cy="${py(cur.risk)}" r="5.5" fill="#fff" stroke="#D64545" stroke-width="3"/>
      ${[-7, 0, 7].map(d => `<text x="${px(d)}" y="${H - 8}" font-size="10.5" fill="#8A9A93" text-anchor="middle">${d === 0 ? 'today' : (d > 0 ? '+' : '') + d + 'd'}</text>`).join('')}
    </svg>`;
  }
  function weatherChart(u) {
    const W = 520, H = 150, L = 34, Rr = 12, T = 10, B = 22, px = d => L + (d + 7) / 14 * (W - L - Rr);
    const hy = v => T + (1 - (v - 74) / 26) * (H - T - B), wy = v => T + (1 - v / 16) * (H - T - B);
    const hp = u.series.map((p, i) => `${i ? 'L' : 'M'}${px(p.day)} ${hy(p.humidity)}`).join(' ');
    const wp = u.series.map((p, i) => `${i ? 'L' : 'M'}${px(p.day)} ${wy(p.wet)}`).join(' ');
    return `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" aria-label="Humidity and leaf-wetness hours"><line x1="${L}" x2="${W - Rr}" y1="${H - B}" y2="${H - B}" stroke="#E3EBE6"/>
      <path d="${hp}" fill="none" stroke="#20B2AA" stroke-width="2.6"/><path d="${wp}" fill="none" stroke="#165237" stroke-width="2.6" stroke-dasharray="6 4"/>
      <text x="${L}" y="${H - 6}" font-size="10.5" fill="#8A9A93">−7d</text><text x="${W - Rr}" y="${H - 6}" font-size="10.5" fill="#8A9A93" text-anchor="end">+7d</text></svg>`;
  }
  function radarMap() {
    const day = S.radar.day, sel = S.radar.sel;
    const dcent = { Munshiganj: [23.53, 90.45], Bogura: [24.79, 89.38], Cumilla: [23.48, 91.02] };
    const [ox, oy] = proj(23.54, 90.53);
    let g = '';
    for (let lat = 23.2; lat <= 25.1; lat += .4) { const [, y] = proj(lat, 89.1); g += `<line x1="20" x2="620" y1="${y}" y2="${y}" stroke="rgba(159,216,183,.08)"/>`; }
    for (let lon = 89.2; lon <= 91.3; lon += .4) { const [x] = proj(24, lon); g += `<line y1="10" y2="490" x1="${x}" x2="${x}" stroke="rgba(159,216,183,.08)"/>`; }
    const rings = [60, 130, 210, 300].map(r => `<circle cx="${ox}" cy="${oy}" r="${r}" fill="none" stroke="rgba(159,216,183,.16)" stroke-width="1.2"/>`).join('');
    const labels = Object.entries(dcent).map(([d, [la, lo]]) => { const [x, y] = proj(la, lo); return `<text class="map-dlabel" x="${x}" y="${d === 'Bogura' ? y - 70 : y + 70}" text-anchor="middle">${d.toUpperCase()}</text>`; }).join('');
    const dots = SCEN.map(u => { const r = at(u, day), [x, y] = proj(u.lat, u.lon), rad = 7 + r.risk * 13, c = COL[r.level], on = u.id === sel;
      return `<g class="map-dot" data-act="sel" data-v="${u.id}" tabindex="0" role="button" aria-label="${u.id}, ${pct(r.risk)}% risk">
        ${r.level === 'High' ? `<circle class="blip" cx="${x}" cy="${y}" r="${rad}" fill="none" stroke="${c}" stroke-width="2"/>` : ''}
        <circle cx="${x}" cy="${y}" r="${rad}" fill="${c}" fill-opacity=".85" stroke="${on ? '#fff' : 'rgba(255,255,255,.55)'}" stroke-width="${on ? 3 : 1.2}"/>
        ${on ? `<text class="map-label" x="${x}" y="${y - rad - 8}" text-anchor="middle" style="fill:#fff;font-weight:700">${u.up} · ${pct(r.risk)}%</text>` : ''}</g>`; }).join('');
    return `<svg class="map-svg" viewBox="0 0 640 500" aria-label="Outbreak risk map of 18 upazilas">${g}${rings}${labels}
      ${dots}
      <text x="24" y="486" class="map-label">Schematic view · locations approximate · demo scenario</text></svg>`;
  }
  function radarSide() {
    const u = SCEN.find(x => x.id === S.radar.sel), day = S.radar.day, r = at(u, day), dv = drivers(u, day), mx = Math.max(...dv.map(x => x[1]));
    return `<div class="card pad"><div class="row between wrap"><div><div class="eyebrow">Selected upazila</div><h3 style="font-size:21px;margin-top:4px">${u.id}</h3><div class="muted" style="font-size:13.5px">${u.crop} · ${u.disease}</div></div>
      <div style="text-align:right"><div style="font-family:var(--f-head);font-size:38px;font-weight:700;color:${COL[r.level]};line-height:1">${pct(r.risk)}%</div>${pill(r.level)}</div></div>
      <div class="grid g3 mt-12" style="gap:8px">${[['Verified cases', r.cases], ['Humidity', r.humidity + '%'], ['Leaf-wet', r.wet + ' h']].map(([l, v]) => `<div style="background:var(--bg-2);border-radius:12px;padding:9px 11px"><div class="src">${l}</div><b>${v}</b></div>`).join('')}</div>
      <div class="mt-16"><b style="font-size:14px">Why this risk?</b> <span class="src">· planned SHAP view on the LightGBM model</span>
        ${dv.map(([k, v]) => `<div class="drv"><span>${k}</span><div class="track"><div class="fill" style="width:${(v / mx) * 100}%"></div></div><b>${pct(v)}%</b></div>`).join('')}</div>
      <div class="mt-12"><b style="font-size:14px">7-day outbreak risk</b>${riskChart(u, day)}</div>
      <div class="mt-8"><div class="row between"><b style="font-size:14px">Weather inputs</b><span class="legend"><span class="pill p-teal">Humidity</span><span class="pill p-dark">Leaf-wetness hours</span></span></div>${weatherChart(u)}</div></div>`;
  }
  function radarKpis() {
    const day = S.radar.day, t = SCEN.map(u => at(u, day));
    const c = l => t.filter(x => x.level === l).length;
    return [[dateOf(day), day === 0 ? 'Today (demo)' : `Day ${day > 0 ? '+' : ''}${day}`, ''], [c('High'), 'High-risk upazilas', 'red'], [c('Medium'), 'Medium-risk upazilas', 'amber'], [t.reduce((s, x) => s + x.cases, 0), 'Verified cases to date', '']]
      .map(([v, l, k]) => `<div class="card stat"><div class="v" style="${k === 'red' ? 'color:#C53A3A' : k === 'amber' ? 'color:#B8600A' : ''};font-size:${typeof v === 'string' ? 24 : 34}px">${v}</div><div class="l">${l}</div></div>`).join('');
  }
  function demandBars() {
    const day = S.radar.day, area = { Munshiganj: 1, Bogura: 1.25, Cumilla: .55 }, cols = { Munshiganj: '#165237', Bogura: '#2E8B57', Cumilla: '#20B2AA' };
    const vals = Object.keys(area).map(d => { const us = SCEN.filter(u => u.district === d); let s = 0, n = 0; us.forEach(u => u.series.forEach(p => { if (p.day >= day && p.day <= Math.min(day + 7, 7)) { s += p.risk; n++; } })); return [d, Math.round(s / n * area[d] * 100)]; });
    const mx = 110;
    return `<div class="vbars">${vals.map(([d, v]) => `<div class="vbar"><span class="bv">${v}</span><div class="b" style="height:${v / mx * 100}%;background:${cols[d]}"></div></div>`).join('')}</div><div class="vlabels">${vals.map(([d]) => `<span>${d}</span>`).join('')}</div>`;
  }
  function batchBars() {
    const b = [['LB-221', .08], ['LB-230', .11], ['MZ-880', .09], ['MZ-907', .79], ['CP-114', .12], ['CP-120', .10]];
    return `<div style="position:relative"><div class="vbars">${b.map(([k, v]) => `<div class="vbar"><span class="bv" style="${v > .4 ? 'color:#C53A3A' : ''}">${pct(v)}%</span><div class="b" style="height:${v * 100}%;background:${v > .4 ? '#D64545' : '#3CB371'}"></div></div>`).join('')}</div>
      <div style="position:absolute;left:0;right:0;bottom:${10 / 100 * 170}px;border-top:2px dashed #13241D;opacity:.35"></div></div>
      <div class="vlabels">${b.map(([k]) => `<span>${k}</span>`).join('')}</div>`;
  }
  function pageRadar() {
    return `
    <div class="ph"><div><div class="eyebrow">Module · Outbreak radar</div><h1>A weather radar, but for crop disease</h1><p class="sub">Verified scans become a live union-level map. The risk engine adds weather and nearby cases to forecast where disease strikes next — the view DAE, agro-input companies and insurers subscribe to.</p></div></div>
    <div class="grid g4 mt-24" id="rkpi">${radarKpis()}</div>
    <div class="card pad mt-16"><div class="row gap-16 wrap" style="align-items:center">
      <button class="btn btn-primary" data-act="rplay">${icon(S.radar.playing ? 'pause' : 'play')}${S.radar.playing ? 'Pause' : 'Play the season'}</button>
      <div style="flex:1;min-width:240px"><input class="slider" type="range" min="-7" max="7" step="1" value="${S.radar.day}" data-act="day" aria-label="Day"><div class="row between src"><span>T−7 days</span><span>Today</span><span>+7 days</span></div></div>
      <div class="legend"><span class="pill p-red"><i></i>High ≥ 70%</span><span class="pill p-amber"><i></i>Medium 40–70%</span><span class="pill p-green"><i></i>Low &lt; 40%</span></div></div></div>
    <div class="radar-layout mt-16">
      <div class="card map-card"><div id="mapSlot">${radarMap()}</div><p class="src mt-8">Click a circle to inspect it · circle size = risk</p></div>
      <div id="sideSlot">${radarSide()}</div>
    </div>
    <section class="sec"><div class="grid g2">
      <div class="card pad"><div class="eyebrow">For agro-input companies</div><h3 style="font-size:18px;margin-top:4px">Fungicide demand index · next 7 days</h3><p class="muted" style="font-size:13.5px;margin-top:4px">Aggregated forecasts help stock the right regions early. Companies never see farmer identities and never buy a place in the advice.</p><div class="mt-12" id="demSlot">${demandBars()}</div></div>
      <div class="card pad"><div class="eyebrow">Product quality</div><h3 style="font-size:18px;margin-top:4px">Treatment-failure rate by batch</h3><p class="muted" style="font-size:13.5px;margin-top:4px">From 7-day follow-up scans. Dashed line = ~10% baseline. Batch MZ-907 failed on 79% of farms → sent to DAE for lab testing.</p><div class="mt-12">${batchBars()}</div></div>
    </div></section>${foot()}`;
  }
  function radarRefresh() {
    $('#rkpi').innerHTML = radarKpis(); $('#mapSlot').innerHTML = radarMap(); $('#sideSlot').innerHTML = radarSide(); $('#demSlot').innerHTML = demandBars();
    const sl = document.querySelector('[data-act="day"]'); if (sl) sl.value = S.radar.day;
    const pb = document.querySelector('[data-act="rplay"]'); if (pb) pb.innerHTML = `${icon(S.radar.playing ? 'pause' : 'play')}${S.radar.playing ? 'Pause' : 'Play the season'}`;
  }
  function radarPlay() {
    if (S.radar.playing) { S.radar.playing = false; clearTimers(); radarRefresh(); return; }
    S.radar.playing = true; if (S.radar.day >= 7) S.radar.day = -7; radarRefresh();
    const t = setInterval(() => { if (S.radar.day >= 7) { S.radar.playing = false; clearInterval(t); radarRefresh(); return; } S.radar.day++; radarRefresh(); }, 650);
    timers.push(t);
  }

  /* ================================================================ AI */
  function aiFlow(steps) {
    return `<div class="aiflow mt-12">${steps.map(([h, p, where, hl]) => `<div class="aistep ${hl ? 'hl' : ''}"><h5>${h}</h5><p>${p}</p>${where ? `<span class="pill ${where === 'Phone' ? 'p-green' : where === 'Server' ? 'p-teal' : 'p-amber'}">${where}</span>` : ''}</div>`).join('')}</div>`;
  }
  function pageAI() {
    return `
    <div class="ph"><div><div class="eyebrow">Under the hood · AI & architecture</div><h1>Our own models make every decision</h1><p class="sub">Three AI pipelines, each with a human check where it matters. Planned for the 10-day build round; this prototype shows the flows with pre-set results.</p></div></div>
    <section class="sec" style="margin-top:28px">
      <div class="card pad"><div class="row between wrap"><h3 style="font-size:19px">1 · Leaf diagnosis & severity</h3><span class="pill p-dark">Computer vision</span></div>
        ${aiFlow([['Leaf photo', 'Taken at the dealer’s counter or by the farmer', ''], ['Image gate', 'Blur check (Laplacian variance) + MobileNetV3 leaf / not-leaf', 'Phone'], ['Disease ID', 'EfficientNet / MobileNet, int8 ONNX; ConvNeXt on server', 'Phone'], ['Severity %', 'U-Net leaf + lesion segmentation → lesion ÷ leaf area', 'Server'], ['“I’m not sure”', 'Temperature scaling + energy-based OOD score → officer', 'Phone', 1], ['Dose card', 'Verified BARI / BRRI / DAE knowledge base', 'Server']])}</div>
      <div class="card pad mt-16"><div class="row between wrap"><h3 style="font-size:19px">2 · Bangla voice (app, IVR, Messenger)</h3><span class="pill p-dark">Speech + NLU</span></div>
        ${aiFlow([['Speech', 'Farmer speaks in own dialect', ''], ['ASR', 'Fine-tuned Whisper on OOD-Speech & Ben-10 dialect corpora', 'Server'], ['Agri-lexicon', 'Dialect words → standard farm terms', 'Server'], ['Schema extraction', 'Transcript → fixed symptom schema (only LLM step)', 'Server', 1], ['Dialogue + fusion', 'Rule-based follow-ups; symptom model fused with image model', 'Server'], ['Bangla TTS', 'Advice read aloud; SMS summary', 'Server']])}</div>
      <div class="card pad mt-16"><div class="row between wrap"><h3 style="font-size:19px">3 · Outbreak risk & learning loop</h3><span class="pill p-dark">Spatio-temporal ML</span></div>
        ${aiFlow([['Inputs', 'Open-Meteo weather, verified cases, crop calendar', ''], ['Risk engine', 'LightGBM on weather windows + spatial-lag case counts', 'Server'], ['Reasons', 'SHAP drivers shown with every score', 'Server'], ['Officer approval', 'Every mass alert approved by a human', 'Human', 1], ['Alerts', 'SMS · voice call · app', 'Server'], ['Learn', 'Active learning + batch-failure anomaly test', 'Server']])}</div>
    </section>
    <section class="sec"><div class="grid g2">
      <div class="card pad" style="background:var(--sg-900);border-color:var(--sg-900);color:#D8EFE3"><div class="eyebrow" style="color:#9FD8B7">Not an AI wrapper</div><h3 style="color:#fff;font-size:21px;margin-top:6px">The LLM never diagnoses and never invents treatments</h3><p class="mt-8" style="color:#BEE0CF">It only extracts symptoms from a voice transcript into a fixed schema and phrases verified advice in plain Bangla. Diagnosis, severity, uncertainty and risk come from our own trained models; treatments come only from the verified knowledge base.</p></div>
      <div class="card pad"><div class="eyebrow">Built for the field, not the lab</div><h3 style="font-size:21px;margin-top:6px">99.35% in the lab, ~31% on other photos</h3><p class="muted mt-8">That is what happened to a well-known PlantVillage model on images from other sources (Mohanty et al., 2016). So KrishiRadar trains on Bangladeshi field photos, refuses to guess when unsure and learns from every officer-verified case.</p></div>
    </div></section>
    <section class="sec">${secHead('Responsible AI', 'Safe by design', '')}
      <div class="grid g4 mt-16">${[['shield', 'Human in the loop', 'Low-confidence cases are never auto-answered; every mass alert needs an officer.'], ['lock', 'Consent & privacy', 'Consent before storing voice or location; the public map shows aggregates only.'], ['flask', 'Neutral advice', 'IPM-first treatments from BARI, BRRI and DAE. Paying companies never buy recommendation slots.'], ['eye', 'Explainable risk', 'Every risk score shows its drivers, so officers can challenge it.']]
        .map(([ic, t, d]) => `<div class="card pad"><div class="role" style="padding:0"><div class="ic">${icon(ic)}</div></div><h4 class="mt-12" style="font-size:16px">${t}</h4><p class="muted mt-8" style="font-size:13.8px">${d}</p></div>`).join('')}</div></section>
    <section class="sec"><div class="grid g2">
      <div class="card pad"><div class="eyebrow">Model targets · build round</div><h3 style="font-size:18px;margin-top:4px">What we will measure</h3>
        <table class="tbl mt-12"><thead><tr><th>Model</th><th>Metric</th><th>Target*</th></tr></thead><tbody>
          ${[['Disease ID (field photos)', 'Top-1 accuracy on confident cases', '≥ 85%'], ['Uncertainty gate', 'Wrong answers let through', '≤ 5%'], ['Severity U-Net', 'Mean absolute error, % leaf area', '≤ 5 pts'], ['Bangla ASR + lexicon', 'Symptom fields extracted correctly', '≥ 80%'], ['Risk engine', 'Warning lead time', '≥ 5 days']].map(r => `<tr><td>${r[0]}</td><td class="muted">${r[1]}</td><td><b>${r[2]}</b></td></tr>`).join('')}
        </tbody></table><p class="src mt-8">*Targets for the build round and pilot, not achieved results.</p></div>
      <div class="card pad"><div class="eyebrow">Data</div><h3 style="font-size:18px;margin-top:4px">Open data first, field data next</h3>
        <div class="chips mt-12">${['PlantVillage · 54,306 images', 'Bangladeshi rice, potato & tomato field sets', 'Own field photos (Cumilla)', 'SAM-assisted lesion masks', 'OOD-Speech · 1,178 h Bangla', 'Ben-10 regional dialects', 'Open-Meteo weather', 'HDX upazila boundaries', 'BARI Krishi Projukti Hatboi', 'BRRI & DAE advisories'].map(c => `<span class="chip">${c}</span>`).join('')}</div>
        <div class="eyebrow mt-24">10-day build plan · 11–20 Dec</div>
        <div class="grid g2 mt-12" style="gap:8px">${[['Days 1–3', 'API & DB skeleton · disease model v1 · PWA camera'], ['Days 4–6', 'Severity U-Net + uncertainty · risk engine · map'], ['Days 7–8', 'Voice pipeline + IVR · SMS alerts · offline sync'], ['Days 9–10', 'Messenger (stretch) · tests · demo rehearsal']].map(([d, t]) => `<div style="background:var(--bg-2);border-radius:12px;padding:10px 12px"><b style="font-size:13.5px">${d}</b><div class="muted" style="font-size:13px">${t}</div></div>`).join('')}</div></div>
    </div></section>${foot()}`;
  }

  /* ================================================================ IMPACT */
  function econChart() {
    const rev = [['Dealers (10,000 × 300 × 12)', 3.6, '#165237'], ['Agro-company licences', 1.6, '#2E8B57'], ['Insurer / MFI APIs', .6, '#3CB371'], ['B2G & grants', 1.0, '#20B2AA']];
    const cost = [['Team & field onboarding', 2.5, '#E8A23A'], ['Cloud & training', .4, '#F2C27A'], ['SMS', .3, '#D8C6A4'], ['Voice calls', .12, '#BFB49C']];
    const W = 640, Lx = 110, mx = 7.2, sc = v => v / mx * (W - Lx - 30);
    const bar = (y, arr) => { let x = Lx; return arr.map(([n, v, c]) => { const w = sc(v), s = `<rect x="${x}" y="${y}" width="${w}" height="42" rx="6" fill="${c}"><title>${n}: ${v} crore</title></rect>${w > 46 ? `<text x="${x + w / 2}" y="${y + 26}" font-size="12" font-weight="700" fill="#fff" text-anchor="middle">${v}</text>` : ''}`; x += w + 2; return s; }).join(''); };
    return `<svg class="chart-svg" viewBox="0 0 ${W} 180" aria-label="Year-3 revenue versus cost, BDT crore">
      <text x="0" y="46" font-size="13" font-weight="700" fill="#13241D">Revenue</text><text x="0" y="62" font-size="12" fill="#5E6E67">≈ 6.8 crore</text>${bar(24, rev)}
      <text x="0" y="122" font-size="13" font-weight="700" fill="#13241D">Cost</text><text x="0" y="138" font-size="12" fill="#5E6E67">≈ 3.3 crore</text>${bar(100, cost)}
      ${[0, 2, 4, 6].map(v => `<text x="${Lx + sc(v)}" y="172" font-size="11" fill="#8A9A93" text-anchor="middle">${v}</text>`).join('')}</svg>
      <div class="legend mt-8">${rev.concat(cost).map(([n, , c]) => `<span class="chip" style="font-size:12px"><span style="display:inline-block;width:9px;height:9px;border-radius:3px;background:${c};margin-right:6px"></span>${n}</span>`).join('')}</div>`;
  }
  function pageImpact() {
    return `
    <div class="ph"><div><div class="eyebrow">Under the hood · Impact & business</div><h1>Farmers free. Partners pay. Scale through dealers.</h1><p class="sub">Built for SDG Target 2.4, with numbers we will measure and a revenue model that does not depend on charging farmers.</p></div></div>
    <div class="grid mt-24" style="grid-template-columns:1fr 1.3fr;gap:16px">
      <div class="card pad" style="background:linear-gradient(135deg,var(--sg-900),var(--sg-700));border:0;color:#D8EFE3"><div class="eyebrow" style="color:#9FD8B7">Primary SDG target</div><div style="font-family:var(--f-head);font-size:72px;font-weight:700;color:#FFD89A;line-height:1;margin-top:8px">2.4</div><h3 style="color:#fff;font-size:20px;margin-top:6px">Sustainable, resilient food production</h3><p class="mt-8" style="color:#BEE0CF;font-size:14px">Indicator 2.4.1. Catch disease earlier, treat at the measured dose, avoid blind sprays.</p><div class="row wrap mt-12"><span class="pill" style="background:rgba(255,255,255,.12);color:#fff">12.4 · safe chemicals</span><span class="pill" style="background:rgba(255,255,255,.12);color:#fff">13.1 · climate resilience</span><span class="pill" style="background:rgba(255,255,255,.12);color:#fff">2.3 · smallholder income</span></div></div>
      <div class="grid g2" style="gap:12px">${[['≥ 5 days', 'warning before an outbreak arrives', 'wheat-blast EWS benchmark'], ['−20–30%', 'fewer spray rounds per season', 'pilot unions'], ['100%', 'of unsure cases checked by an officer', 'human in the loop'], ['≥ 30%', 'of users served by voice or IVR', 'non-readers reached']].map(([v, l, s]) => `<div class="card stat"><div class="v">${v}</div><div class="l">${l}</div><div class="src s">${s} · pilot target</div></div>`).join('')}</div>
    </div>
    <section class="sec">${secHead('Revenue', 'Who pays', 'Partners pay for aggregated intelligence — never for influence over advice.')}
      <div class="grid g4 mt-16">${[['building', 'Agro-input companies', 'Outbreak & demand intelligence', 'BDT 15–25 lakh / company / year'], ['shield', 'Insurers & MFIs', 'Verified-incidence risk & claim API', 'BDT 10–20 per check or licence'], ['store', 'Dealers', 'Krishi Clinic Pro (basic free)', 'BDT 300 / month'], ['globe', 'DAE · NGOs · donors', 'National surveillance licence', 'B2G contracts & grants']]
        .map(([ic, t, d, p]) => `<div class="card role"><div class="ic">${icon(ic)}</div><h4>${t}</h4><p class="muted mt-8" style="font-size:13.8px">${d}</p><div class="mt-12" style="font-weight:700;color:var(--sg-700)">${p}</div></div>`).join('')}</div></section>
    <section class="sec"><div class="grid" style="grid-template-columns:1.4fr 1fr;gap:16px">
      <div class="card pad"><div class="eyebrow">Unit economics · year-3 target (illustrative)</div><h3 style="font-size:18px;margin-top:4px">Revenue ≈ 6.8 crore vs cost ≈ 3.3 crore</h3><div class="mt-12">${econChart()}</div><p class="src mt-8">Company, insurer and B2G lines alone (≈ 3.2 crore) nearly cover costs; dealer revenue is upside. Prices are assumptions to validate in the pilot.</p></div>
      <div class="card pad"><div class="eyebrow">Go-to-market</div><h3 style="font-size:18px;margin-top:4px">Landing the first 300 dealer clinics</h3>
        ${[['Land', 'Onboard dealers at upazila DAE meetings and through agro-company field staff; free basic clinic and a verified badge.'], ['Expand', 'Co-branded clinics with one company per region; insurer pilot in a potato upazila.'], ['Retain', 'Monthly local demand insight for dealers; farmers stay because alerts arrive before the disease.']].map(([t, d], i) => `<div class="row mt-12" style="align-items:flex-start"><span class="pill p-dark">${i + 1}</span><div><b>${t}</b><div class="muted" style="font-size:13.8px">${d}</div></div></div>`).join('')}</div>
    </div></section>
    <section class="sec">${secHead('Roadmap', 'From three districts to the whole country', '')}
      <div class="road mt-16">${[['P1 · 2027 · Pilot', 'Cumilla, Munshiganj, Bogura · potato & rice · 300 dealers · 20,000 farmers'], ['P2 · 2027–28 · Grow', '10 districts · tomato, vegetables, wheat · insurer API'], ['P3 · 2028–29 · National', '10,000 dealer clinics · DAE integration · telco missed-call / USSD'], ['P4 · Beyond', 'Dialect-tuned ASR · satellite crop-health layers · regional export']].map(([t, d]) => `<div class="card"><div class="ph-tag">${t}</div><p class="muted mt-8" style="font-size:14px">${d}</p></div>`).join('')}</div></section>
    <section class="sec">${secHead('Team NeuroProp', 'Comilla University', 'Every member writes code and commits from their own GitHub account.')}
      <div class="grid g3 mt-16">${[['RI', 'Md. Rafiqul Islam', 'Team Leader · AI/ML & Computer Vision', 'Disease ID, severity U-Net, uncertainty, outbreak-risk model'], ['AR', 'Abu Bakar Rafi', 'Product, Backend & Voice', 'Offline PWA, FastAPI, PostGIS, Bangla voice, SMS & IVR'], ['FJ', 'Fatema Jahan', 'Research, Market & Dashboard', 'Field validation, market & business model, partner dashboard']].map(([a, n, r, d]) => `<div class="card pad"><div class="row gap-12"><div class="avatar">${a}</div><div><b style="font-family:var(--f-head);font-size:16px">${n}</b><div style="font-size:12.5px;font-weight:700;color:#B8600A">${r}</div></div></div><p class="muted mt-12" style="font-size:13.8px">${d}</p></div>`).join('')}</div></section>
    ${foot()}`;
  }

  /* ---------------- render & events ---------------- */
  const PAGES = { home: pageHome, farmer: pageFarmer, dealer: pageDealer, officer: pageOfficer, radar: pageRadar, ai: pageAI, impact: pageImpact };
  function render(keepScroll) {
    const id = routeId();
    document.querySelectorAll('[data-r]').forEach(a => a.classList.toggle('on', a.dataset.r === id));
    $('#crumb').textContent = ROUTES.find(r => r.id === id).label;
    const y = window.scrollY;
    $('#page').innerHTML = PAGES[id]();
    if (keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
  }
  const ACT = {
    ftab: el => { S.farmer.tab = el.dataset.v; farmerRefresh(); },
    fplay: () => farmerPlay(),
    fnext: () => { const f = S.farmer; f.tab = 'voice'; if (f.step < 4) f.step++; else if (f.step === 4 && f.ans) f.step = 5; farmerRefresh(); },
    freset: () => { clearTimers(); Object.assign(S.farmer, { tab: 'home', step: 0, ans: null }); farmerRefresh(); },
    fans: el => { S.farmer.ans = el.dataset.v; S.farmer.step = 5; farmerRefresh(); toast('Voice report added to the radar'); },
    pick: el => { clearTimers(); Object.assign(S.dealer, { sample: el.dataset.v, phase: 'idle', pstep: 0 }); render(true); },
    analyse: () => analyse(),
    overlay: () => { S.dealer.overlay = !S.dealer.overlay; render(true); },
    sendsms: () => toast('Dose card sent to the farmer by SMS (demo — nothing is really sent)', 'msg'),
    dec: el => { const [id, d] = el.dataset.v.split('|'); S.officer.decisions[id] = d; render(true); toast(`${id} ${DEC[d][1].toLowerCase()} · label added to the training set`); },
    undo: el => { delete S.officer.decisions[el.dataset.v]; render(true); },
    approve: el => { const u = SCEN.find(x => x.id === el.dataset.v); S.officer.approved[u.id] = 1; render(true); toast(`Alert approved · ${u.farmers.toLocaleString('en-US')} farmers in ${u.id} will get an SMS and a voice call (demo)`, 'bell'); },
    sel: el => { S.radar.sel = el.dataset.v; radarRefresh(); },
    rplay: () => radarPlay()
  };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-act]'); if (!t || t.tagName === 'INPUT') return;
    const f = ACT[t.dataset.act]; if (f) { e.preventDefault(); f(t); }
  });
  document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.map-dot')) { e.preventDefault(); ACT.sel(e.target); } });
  document.addEventListener('input', e => { if (e.target.dataset.act === 'day') { S.radar.day = +e.target.value; radarRefresh(); } });
  document.addEventListener('change', e => {
    if (e.target.dataset.act === 'upload' && e.target.files[0]) {
      const url = URL.createObjectURL(e.target.files[0]);
      $('#stageSlot').innerHTML = `<div class="leaf-stage"><img src="${url}" alt="Uploaded leaf photo" style="width:100%;display:block;max-height:280px;object-fit:contain;background:#F0EEE6"></div>`;
      toast('Photo stored for the flow only — live analysis arrives in the build round', 'info');
    }
  });
  window.addEventListener('hashchange', () => { clearTimers(); S.radar.playing = false; render(); });
  shell(); render();
})();
