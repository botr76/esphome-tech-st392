// kominek-panel-card v1 – sterowanie ST-392 zPID w stylu panelu TECH
// Wgraj do /config/www/kominek-panel-card.js, zasób: /local/kominek-panel-card.js (module)
(() => {
const P = 'kominek_tech_kominek_';
const id = (d, n) => `${d}.${P}${n}`;

// ---------- ikony (SVG 64x64, w stylu panelu) ----------
const DEF = `
<defs>
 <linearGradient id="gB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5aa3e6"/><stop offset="1" stop-color="#1f5fa8"/></linearGradient>
 <linearGradient id="gG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa3ad"/><stop offset="1" stop-color="#4e5862"/></linearGradient>
 <linearGradient id="gR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6b4a"/><stop offset="1" stop-color="#c0261b"/></linearGradient>
 <linearGradient id="gO" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffa45c"/><stop offset="1" stop-color="#e8622a"/></linearGradient>
 <linearGradient id="gBoil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9262a"/><stop offset=".55" stop-color="#9c3c78"/><stop offset="1" stop-color="#2d63c8"/></linearGradient>
 <linearGradient id="gRad" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3b6fd0"/><stop offset=".5" stop-color="#d9262a"/><stop offset="1" stop-color="#e5452c"/></linearGradient>
 <linearGradient id="gF" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e8622a"/><stop offset=".6" stop-color="#ffb02e"/><stop offset="1" stop-color="#ffe680"/></linearGradient>
</defs>`;
const gear = (cx, cy, r, fill = 'url(#gG)') => {
  let d = ''; const n = 8, ro = r, ri = r * 0.74;
  for (let i = 0; i < n * 2; i++) {
    const a1 = (i / (n * 2)) * Math.PI * 2, a2 = ((i + 1) / (n * 2)) * Math.PI * 2;
    const rr = i % 2 ? ri : ro;
    d += `${i ? 'L' : 'M'}${(cx + rr * Math.cos(a1)).toFixed(1)},${(cy + rr * Math.sin(a1)).toFixed(1)} L${(cx + rr * Math.cos(a2)).toFixed(1)},${(cy + rr * Math.sin(a2)).toFixed(1)} `;
  }
  return `<path d="${d}Z" fill="${fill}" stroke="#3a4148" stroke-width="1"/><circle cx="${cx}" cy="${cy}" r="${r * 0.32}" fill="#e9eef3" stroke="#3a4148" stroke-width="1"/>`;
};
const pump = (x, y, s = 1, plus = false) => `
 <g transform="translate(${x},${y}) scale(${s})">
  <rect x="-6" y="-21" width="12" height="8" rx="1.5" fill="url(#gB)" stroke="#123c6e" stroke-width="1"/>
  <rect x="-9" y="-15" width="18" height="5" rx="1" fill="url(#gB)" stroke="#123c6e" stroke-width="1"/>
  <circle r="13" fill="url(#gB)" stroke="#123c6e" stroke-width="1.2"/>
  <circle r="9" fill="#f4f8fc" stroke="#123c6e" stroke-width="1"/>
  <path d="M-3,-5 L6,0 L-3,5 Z" fill="none" stroke="#1f5fa8" stroke-width="2" stroke-linejoin="round"/>
  ${plus ? '<path d="M-11,-19 h6 M-8,-22 v6" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>' : ''}
 </g>`;
const radiator = (x, y, w = 30, h = 26) => {
  let s = ''; const n = 6, bw = w / n;
  for (let i = 0; i < n; i++) s += `<rect x="${x + i * bw + 0.8}" y="${y}" width="${bw - 1.6}" height="${h}" rx="2" fill="url(#gRad)" stroke="#7a1a14" stroke-width=".6"/>`;
  return s;
};
const ICON = {
  rozpal: `<path d="M33,60 L30,30" stroke="#c9a46a" stroke-width="3" stroke-linecap="round"/>
    <path d="M30,30 C22,22 27,12 31,4 C33,12 40,15 37,24 C36,28 33,30 30,30 Z" fill="url(#gF)" stroke="#c0501a" stroke-width="1"/>
    <path d="M30.5,28 C27,24 29,19 31,15 C32,19 35,21 33,25 Z" fill="#fff3b0"/>`,
  reka: `<path d="M20,58 C15,50 13,42 14,34 L14,24 C14,21 19,21 19,24 L19,33 L20,14 C20,10 25,10 25,14 L25,31 L26,10 C26,6 31,6 31,10 L31,31 L32,12 C32,8 37,8 37,12 L37,33 L38,18 C38,14 43,14 43,18 L43,40 C43,49 40,54 36,58 Z"
    fill="#fdfdfd" stroke="#3a4148" stroke-width="1.6" stroke-linejoin="round"/>`,
  tryby: `${gear(22, 38, 13)}${pump(42, 30, .75)}${pump(50, 18, .55, true)}`,
  ustCO: `${gear(40, 20, 12)}${gear(46, 44, 10)}${pump(22, 40, .85)}`,
  ustCWU: `${gear(40, 18, 10)}${gear(48, 36, 13)}${pump(22, 40, .85, true)}`,
  kalibracja: `<ellipse cx="30" cy="14" rx="18" ry="6" fill="#e9edf1" stroke="#4e5862" stroke-width="1.4"/>
    <path d="M12,14 V50 A18,6 0 0 0 48,50 V14" fill="#f4f6f8" stroke="#4e5862" stroke-width="1.4"/>
    <rect x="6" y="28" width="7" height="12" fill="#2b3036"/>
    <circle cx="45" cy="36" r="13" fill="none" stroke="#7d8790" stroke-width="1.4"/>
    <circle cx="45" cy="36" r="8" fill="none" stroke="#7d8790" stroke-width="1.2"/>
    <path d="M45,20 V52 M29,36 H61" stroke="#7d8790" stroke-width="1"/>`,
  przepustnica: `<ellipse cx="32" cy="14" rx="17" ry="6" fill="#e9edf1" stroke="#4e5862" stroke-width="1.4"/>
    <path d="M15,14 V50 A17,6 0 0 0 49,50 V14" fill="#f4f6f8" stroke="#4e5862" stroke-width="1.4"/>
    <rect x="9" y="28" width="7" height="12" fill="#2b3036"/>
    <path d="M18,32 L46,24 L46,28 L18,36 Z" fill="url(#gB)" stroke="#123c6e" stroke-width=".8"/>`,
  dom: `<path d="M10,32 L32,12 L54,32" fill="none" stroke="url(#gO)" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M17,30 V54 H47 V30 L32,17 Z" fill="url(#gO)"/><rect x="42" y="14" width="5" height="10" fill="#e8622a"/>`,
  rownolegle: `${pump(24, 40, .95)}${pump(42, 30, .95)}`,
  boiler: `<path d="M6,22 H20 M6,44 H20" stroke-width="3.5" stroke-linecap="round" stroke="#d9262a"/><path d="M6,44 H20" stroke-width="3.5" stroke="#2d63c8" stroke-linecap="round"/>
    <rect x="20" y="8" width="28" height="50" rx="3" fill="url(#gBoil)" stroke="#5a2030" stroke-width="1"/>
    <rect x="23" y="11" width="6" height="44" rx="2" fill="#ffffff" opacity=".25"/>`,
  pompaCO: `${radiator(26, 10)}${pump(22, 42, .95)}`,
  pompaDod: `${pump(32, 36, 1.25, true)}`,
  styk: `<rect x="10" y="34" width="44" height="18" fill="#f6f8fa" stroke="#4e5862" stroke-width="1.6"/>
    <path d="M6,26 H20 M44,26 H58" stroke="#4e5862" stroke-width="1.8"/>
    <circle cx="21" cy="26" r="2.4" fill="#fff" stroke="#4e5862" stroke-width="1.4"/><circle cx="43" cy="26" r="2.4" fill="#fff" stroke="#4e5862" stroke-width="1.4"/>
    <path d="M23,25 L39,15" stroke="#4e5862" stroke-width="1.8" stroke-linecap="round"/>`,
  bufor: `<rect x="16" y="8" width="32" height="50" rx="10" fill="url(#gBoil)" stroke="#5a2030" stroke-width="1"/>
    <path d="M8,18 H16 M48,48 H56" stroke="#d9262a" stroke-width="3.5" stroke-linecap="round"/><path d="M8,48 H16" stroke="#2d63c8" stroke-width="3.5" stroke-linecap="round"/>`,
  termometr: `<rect x="27" y="6" width="10" height="38" rx="5" fill="#fff" stroke="#4e5862" stroke-width="1.6"/>
    <rect x="30" y="20" width="4" height="26" fill="#d9262a"/><circle cx="32" cy="50" r="9" fill="#d9262a" stroke="#7a1a14" stroke-width="1.2"/>
    <path d="M40,14 h5 M40,22 h5 M40,30 h5" stroke="#4e5862" stroke-width="1.4"/>`,
  zadanaCO: `${radiator(8, 22, 30, 32)}<rect x="44" y="6" width="9" height="34" rx="4.5" fill="#fff" stroke="#4e5862" stroke-width="1.4"/>
    <rect x="46.5" y="16" width="4" height="26" fill="#d9262a"/><circle cx="48.5" cy="46" r="7" fill="#d9262a" stroke="#7a1a14"/>`,
  histereza: `<path d="M32,6 V58" stroke="#4e5862" stroke-width="2" stroke-dasharray="3 3"/>
    <path d="M14,24 L32,8 L50,24" fill="none" stroke="#d9262a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M14,40 L32,56 L50,40" fill="none" stroke="#2d63c8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
  zegar: `<circle cx="32" cy="34" r="22" fill="#fff" stroke="#4e5862" stroke-width="2"/><rect x="28" y="6" width="8" height="5" rx="1" fill="#4e5862"/>
    <path d="M32,34 V20 M32,34 L42,40" stroke="#1f5fa8" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="34" r="2.5" fill="#1f5fa8"/>`,
  alarmZegar: `<circle cx="30" cy="34" r="22" fill="#fff" stroke="#4e5862" stroke-width="2"/>
    <path d="M30,34 V20 M30,34 L40,40" stroke="#1f5fa8" stroke-width="3" stroke-linecap="round"/>
    <path d="M50,6 L62,28 H38 Z" fill="#ffcf33" stroke="#a87b00" stroke-width="1.2" stroke-linejoin="round"/><path d="M50,13 V21 M50,24 v1" stroke="#3a2a00" stroke-width="2.4" stroke-linecap="round"/>`,
  wygaszanie: `<path d="M32,56 C18,50 18,36 27,26 C27,34 32,36 34,32 C36,24 32,16 36,8 C46,18 50,30 46,42 C44,50 38,55 32,56 Z" fill="#c6ccd2" stroke="#6b747c" stroke-width="1.2"/>
    <path d="M14,14 L50,50" stroke="#2d63c8" stroke-width="3.5" stroke-linecap="round"/>`,
  prog: `<path d="M32,58 C18,52 18,38 27,28 C27,36 32,38 34,34 C36,26 32,18 36,10 C46,20 50,32 46,44 C44,52 38,57 32,58 Z" fill="url(#gF)" stroke="#c0501a" stroke-width="1.2"/>
    <path d="M6,40 H58" stroke="#1f5fa8" stroke-width="2.5" stroke-dasharray="5 3"/>`,
  spaliny: `<rect x="22" y="22" width="20" height="36" fill="url(#gG)" stroke="#3a4148"/>
    <path d="M30,20 C24,14 34,10 28,4 M38,20 C32,14 42,10 36,4" fill="none" stroke="#8d969e" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M46,30 L58,30 L52,20 Z" fill="#d9262a"/><path d="M52,30 V44" stroke="#d9262a" stroke-width="2.5"/>`,
  kalib: `<ellipse cx="26" cy="16" rx="14" ry="5" fill="#e9edf1" stroke="#4e5862" stroke-width="1.3"/>
    <path d="M12,16 V46 A14,5 0 0 0 40,46 V16" fill="#f4f6f8" stroke="#4e5862" stroke-width="1.3"/>
    <circle cx="46" cy="44" r="13" fill="#fff" stroke="#4e5862" stroke-width="1.6"/><path d="M46,44 V36 M46,44 L52,47" stroke="#1f5fa8" stroke-width="2.4" stroke-linecap="round"/>`,
  przedmuch: `<path d="M6,22 H40 C48,22 48,10 40,10 M6,34 H50 C58,34 58,46 50,46 M6,46 H30" fill="none" stroke="#1f5fa8" stroke-width="3.5" stroke-linecap="round"/>`,
  przedOtw: `<path d="M6,28 H34 C42,28 42,16 34,16 M6,40 H40" fill="none" stroke="#1f5fa8" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M48,12 V52" stroke="#4e5862" stroke-width="2"/><path d="M44,32 L58,32 M53,27 L58,32 L53,37" fill="none" stroke="#d9262a" stroke-width="2.4" stroke-linecap="round"/>`,
  przedPrz: `<path d="M6,28 H34 C42,28 42,16 34,16 M6,40 H40" fill="none" stroke="#1f5fa8" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="46" y="22" width="4" height="20" fill="#4e5862"/><rect x="53" y="22" width="4" height="20" fill="#4e5862"/>`,
  alarmOff: `<path d="M32,8 C22,8 17,16 17,26 V38 L11,46 H53 L47,38 V26 C47,16 42,8 32,8 Z" fill="#ffcf33" stroke="#a87b00" stroke-width="1.4"/>
    <circle cx="32" cy="51" r="5" fill="#a87b00"/><path d="M10,10 L54,54" stroke="#d9262a" stroke-width="4" stroke-linecap="round"/>`,
  nadajnik: `<path d="M32,30 V58 M24,58 H40" stroke="#4e5862" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="26" r="5" fill="url(#gB)"/>
    <path d="M22,16 A14,14 0 0 0 22,36 M42,16 A14,14 0 0 1 42,36 M15,9 A24,24 0 0 0 15,43 M49,9 A24,24 0 0 1 49,43" fill="none" stroke="#1f5fa8" stroke-width="2.6" stroke-linecap="round"/>`,
};
const svg = (k, sz = 56) => `<svg viewBox="0 0 64 64" width="${sz}" height="${sz}">${DEF}${ICON[k] || ''}</svg>`;

// ---------- definicja ekranu ----------
const SEKCJE = [
  { t: 'Sterowanie', items: [
    { k: 'button', e: id('button', 'rozpal'), n: 'Rozpalanie', ic: 'rozpal', q: 'Uruchomić rozpalanie?\n(działa tylko gdy kominek jest wygaszony)' },
    { k: 'switch', e: id('switch', 'ustaw_przepustnica'), n: 'Przepustnica', ic: 'przepustnica' },
    { k: 'button', e: id('button', 'kasuj_alarm'), n: 'Kasuj alarm', ic: 'alarmOff', q: 'Skasować alarm sterownika?' },
    { k: 'button', e: id('button', 'kalibracja_przepustnicy'), n: 'Kalibracja przepustnicy', ic: 'kalibracja', q: 'Uruchomić kalibrację przepustnicy?' },
    { k: 'switch', e: 'switch.kominek_tech_tech_nadajnik_aktywny', n: 'Nadajnik (zapis)', ic: 'nadajnik' },
  ]},
  { t: 'Tryby pracy', sel: id('select', 'ustaw_tryb_pracy_pomp'), items: [
    { k: 'opt', o: 'Tylko pompa CO', n: 'Tylko pompa CO', ic: 'dom' },
    { k: 'opt', o: 'Pompy równoległe', n: 'Pompy równoległe', ic: 'rownolegle' },
    { k: 'opt', o: 'Priorytet boilera', n: 'Priorytet boilera', ic: 'boiler' },
  ]},
  { t: 'Ustawienia C.O.', items: [
    { k: 'num', e: id('number', 'ustaw_zadana_co'), n: 'Temperatura zadana C.O.', ic: 'zadanaCO' },
    { k: 'num', e: id('number', 'ustaw_temp_zalaczania_pompy_co'), n: 'Temp. załączania pompy C.O.', ic: 'pompaCO' },
    { k: 'num', e: id('number', 'ustaw_histereza_co'), n: 'Histereza C.O.', ic: 'histereza' },
    { k: 'switch', e: id('switch', 'ustaw_zbiornik_bufora'), n: 'Zbiornik bufora', ic: 'bufor' },
    { k: 'switch', e: id('switch', 'ustaw_uzywaj_styku_beznapieciowego'), n: 'Używaj styku', ic: 'styk' },
    { k: 'num', e: id('number', 'ustaw_temp_wylaczania_styku'), n: 'Temp. wyłączania styku', ic: 'termometr' },
  ]},
  { t: 'Ustawienia pompy dodatkowej', items: [
    { k: 'num', e: id('number', 'ustaw_zadana_pompy_cwu'), n: 'Temp. zadana pompy C.W.U.', ic: 'boiler' },
    { k: 'num', e: id('number', 'ustaw_temp_zalaczenia_pompy_cwu'), n: 'Temp. załączenia pompy C.W.U.', ic: 'pompaDod' },
    { k: 'num', e: id('number', 'ustaw_histereza_cwu'), n: 'Histereza C.W.U.', ic: 'histereza' },
  ]},
  { t: 'Rozpalanie i wygaszanie', items: [
    { k: 'num', e: id('number', 'ustaw_prog_rozpalania'), n: 'Próg rozpalania', ic: 'prog' },
    { k: 'num', e: id('number', 'ustaw_czas_rozpalania'), n: 'Czas rozpalania', ic: 'zegar' },
    { k: 'num', e: id('number', 'ustaw_czas_alarmu_rozpalania'), n: 'Czas alarmu rozpalania', ic: 'alarmZegar' },
    { k: 'num', e: id('number', 'ustaw_czas_wygaszania'), n: 'Czas wygaszania', ic: 'wygaszanie' },
  ]},
  { t: 'Menu serwisowe', items: [
    { k: 'num', e: id('number', 'ustaw_max_temp_spalin'), n: 'Max temp. spalin', ic: 'spaliny' },
    { k: 'num', e: id('number', 'ustaw_przerwa_korekty_kalibracji'), n: 'Przerwa korekty kalibracji', ic: 'kalib' },
    { k: 'num', e: id('number', 'ustaw_przedmuch_czas_trwania'), n: 'Przedmuch – trwanie', ic: 'przedmuch' },
    { k: 'num', e: id('number', 'ustaw_przedmuch_czas_otwarcia'), n: 'Przedmuch – otwarcie', ic: 'przedOtw' },
    { k: 'num', e: id('number', 'ustaw_przedmuch_czas_przerwy'), n: 'Przedmuch – przerwa', ic: 'przedPrz' },
  ]},
  { t: 'Wyjścia (podgląd)', items: [
    { k: 'bin', e: id('binary_sensor', 'pompa_c_o'), n: 'Pompa C.O.', ic: 'pompaCO' },
    { k: 'bin', e: id('binary_sensor', 'pompa_dodatkowa'), n: 'Pompa dodatkowa', ic: 'pompaDod' },
    { k: 'bin', e: id('binary_sensor', 'styk_beznapieciowy'), n: 'Styk beznapięciowy', ic: 'styk' },
  ]},
];
const ST = {
  tryb: id('sensor', 'tryb_pracy'), alarm: id('sensor', 'alarm'), co: id('sensor', 'temperatura_c_o'),
  zad: id('sensor', 'temperatura_zadana_c_o'), spal: id('sensor', 'temperatura_spalin'), przep: id('sensor', 'przepustnica'),
  buf: id('sensor', 'temperatura_bufora'), wynik: 'sensor.kominek_tech_tech_nadajnik_podglad', tx: 'switch.kominek_tech_tech_nadajnik_aktywny',
};
const JEDN = { '°C': 'Stopni', 'min': 'Minut', 'h': 'Godzin', '%': 'Procent', 's': 'Sekund' };

const CSS = `
:host{display:block}
ha-card{display:block;overflow:hidden;background:linear-gradient(160deg,#dcecf6 0%,#eef6e4 55%,#e3f0d2 100%);color:#22303a;font-family:"Segoe UI",Roboto,Arial,sans-serif}
.top{display:flex;flex-wrap:wrap;align-items:stretch;background:linear-gradient(180deg,#4c8fd6,#2a62a8);color:#fff;min-height:58px}
.top .t1{flex:1;padding:8px 14px;display:flex;flex-direction:column;justify-content:center}
.top .tryb{font-size:19px;font-weight:600;letter-spacing:.3px}
.top .al{font-size:13px;opacity:.9}.top .al.on{color:#ffd24a;font-weight:600;opacity:1}
.top .box{display:flex;align-items:center;gap:6px;padding:0 14px;border-left:1px solid rgba(255,255,255,.25);font-size:17px;white-space:nowrap}
.top .big{font-size:30px;font-weight:300}.top .small{font-size:12px;opacity:.85;line-height:1.1}
.warn{background:#ffe9a8;color:#6a4b00;padding:5px 14px;font-size:13px;border-bottom:1px solid #e3c66a}
.res{padding:4px 14px;font-size:12px;color:#3a4a56;background:rgba(255,255,255,.45);border-bottom:1px solid rgba(0,0,0,.06)}
.wrap{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(330px,100%),1fr));gap:10px;padding:10px}
.sec{background:rgba(255,255,255,.38);border:1px solid rgba(255,255,255,.7);border-radius:10px;padding:0 8px 8px}
.sec h3{margin:0 -8px 8px;padding:6px 12px;font-size:15px;font-weight:600;text-align:center;color:#2a3a46;border-bottom:1px solid rgba(80,110,140,.25)}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.it{display:flex;flex-direction:column;align-items:center;cursor:pointer;padding:4px 2px 6px;border-radius:10px;user-select:none;-webkit-tap-highlight-color:transparent}
.it:hover{background:rgba(255,255,255,.45)}
.it.ro{cursor:default}.it.ro:hover{background:none}
.ico{width:70px;height:70px;border-radius:14px;display:flex;align-items:center;justify-content:center;
 background:linear-gradient(180deg,#ffffff 0%,#e7ecf2 55%,#cfd8e2 100%);box-shadow:0 2px 4px rgba(0,0,0,.28),inset 0 1px 0 #fff;border:1px solid #b9c4cf;position:relative}
.it.sel .ico{outline:3px solid #b78fa5;outline-offset:4px}
.it.act .ico{background:linear-gradient(180deg,#d6e9ff 0%,#9cc3ee 60%,#7aa9de 100%);border-color:#4f86c6}
.it.off .ico{filter:grayscale(.85) opacity(.65)}
.dot{position:absolute;right:-4px;top:-4px;width:14px;height:14px;border-radius:50%;border:2px solid #fff;box-shadow:0 1px 2px rgba(0,0,0,.3)}
.dot.on{background:#3cc24a}.dot.off{background:#9aa3ad}
.nm{margin-top:5px;font-size:12.5px;line-height:1.15;text-align:center;color:#2a3a46;min-height:29px}
.val{font-size:16px;font-weight:600;color:#1f4f8c}
.val.na{color:#999;font-weight:400}
/* okno ustawiania */
.ov{position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;z-index:999}
.dlg{font-family:"Segoe UI",Roboto,Arial,sans-serif;width:min(560px,94vw);background:linear-gradient(160deg,#e6f1f9,#f1f7ea);border-radius:10px;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,.5);color:#22303a}
.dlg .hd{background:linear-gradient(180deg,#4fa8e8,#2b78c4);color:#fff;padding:9px 14px;font-size:18px}
.dlg .bd{display:flex;align-items:center;gap:8px;padding:14px}
.panel{flex:1;background:#fff;border:2px solid #c3ccd5;border-radius:12px;padding:10px 12px;text-align:center;box-shadow:inset 0 2px 4px rgba(0,0,0,.08)}
.panel .v{font-size:52px;font-weight:300;line-height:1.1}.panel .u{font-size:16px;margin-bottom:8px}
.panel .mm{display:flex;justify-content:space-between;border-top:1px solid #c3ccd5;padding-top:6px;font-size:14px}
.panel .q{font-size:17px;white-space:pre-line;padding:14px 4px}
.dial{width:210px;height:210px;flex:none}
.dial .b{cursor:pointer}.dial .b:active path{fill:#9fe0ff}
.btns{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:0 14px 14px}
.btns button{font-size:18px;padding:11px;border-radius:6px;border:1px solid #a9b6c2;background:linear-gradient(180deg,#fdfdfd,#d9e0e7);color:#2a3a46;cursor:pointer}
.btns button.ok{background:linear-gradient(180deg,#e8f6e6,#bfe0b9);border-color:#86b57d}
@media (max-width:420px){.dial{width:160px;height:160px}.panel .v{font-size:40px}.ico{width:60px;height:60px}}
`;

class KominekPanelCard extends HTMLElement {
  setConfig(c) { this._c = c || {}; this._dlg = null; }
  getCardSize() { return 14; }
  set hass(h) {
    this._h = h;
    if (!this.shadowRoot) {
      this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = `<style>${CSS}</style><ha-card><div id="main"></div></ha-card><div id="dlgw"></div>`;
      this.shadowRoot.getElementById('main').addEventListener('click', ev => this._klik(ev));
      this.shadowRoot.getElementById('dlgw').addEventListener('click', ev => this._klikDlg(ev));
      this.shadowRoot.getElementById('dlgw').addEventListener('pointerdown', ev => this._hold(ev, true));
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => this.shadowRoot.getElementById('dlgw').addEventListener(t, () => this._hold(null, false)));
    }
    const sig = this._sig();
    if (sig !== this._lastSig) { this._lastSig = sig; this._render(); }
  }
  _s(e) { return this._h && this._h.states[e]; }
  _sig() {
    const ids = [...Object.values(ST)];
    SEKCJE.forEach(s => { if (s.sel) ids.push(s.sel); s.items.forEach(i => i.e && ids.push(i.e)); });
    return ids.map(e => { const s = this._s(e); return s ? s.state : '-'; }).join('|');
  }
  _fmt(v, d = 0) { const n = parseFloat(v); return isNaN(n) ? '–' : n.toFixed(d); }
  _render() {
    const h = this._h, S = e => (this._s(e) || {}).state;
    const tryb = S(ST.tryb) || '–', alarm = S(ST.alarm) || '–', txOn = S(ST.tx) === 'on';
    let html = `<div class="top">
      <div class="t1"><div class="tryb">${tryb}</div><div class="al ${alarm !== 'Brak' && alarm !== '–' ? 'on' : ''}">Alarm: ${alarm}</div></div>
      <div class="box">${svg('przepustnica', 30)}${this._fmt(S(ST.przep))}%</div>
      <div class="box">${svg('rozpal', 30)}${this._fmt(S(ST.spal))}°C</div>
      <div class="box"><div><div class="small">Temperatura C.O.</div><div class="big">${this._fmt(S(ST.co), 1)}°C</div></div></div>
      <div class="box"><div><div class="small">Zadana</div><div class="big">${this._fmt(S(ST.zad))}°C</div></div></div>
    </div>`;
    if (!txOn) html += `<div class="warn">⚠ Nadajnik wyłączony – zmiany pójdą tylko do podglądu. Włącz „Nadajnik (zapis)” w sekcji Sterowanie.</div>`;
    const w = S(ST.wynik); if (w && w !== 'unknown') html += `<div class="res">Ostatni zapis: ${w}</div>`;
    html += '<div class="wrap">';
    SEKCJE.forEach((s, si) => {
      html += `<div class="sec"><h3>${s.t}</h3><div class="grid">`;
      const selV = s.sel ? S(s.sel) : null;
      s.items.forEach((it, ii) => {
        const st = it.e ? this._s(it.e) : null;
        let cls = 'it', val = '', dot = '';
        if (it.k === 'num') {
          const u = st && st.attributes.unit_of_measurement || '';
          const ok = st && !isNaN(parseFloat(st.state));
          val = `<div class="val ${ok ? '' : 'na'}">${ok ? (+parseFloat(st.state).toFixed(1)) + ' ' + u : '–'}</div>`;
        } else if (it.k === 'switch') {
          const on = st && st.state === 'on';
          cls += on ? ' act' : ''; dot = `<div class="dot ${on ? 'on' : 'off'}"></div>`;
          val = `<div class="val">${st ? (on ? 'Wł.' : 'Wył.') : '–'}</div>`;
        } else if (it.k === 'bin') {
          const on = st && st.state === 'on';
          cls += ' ro' + (on ? ' act' : ' off'); dot = `<div class="dot ${on ? 'on' : 'off'}"></div>`;
          val = `<div class="val">${st ? (on ? 'Pracuje' : 'Stoi') : '–'}</div>`;
        } else if (it.k === 'opt') {
          if (selV === it.o) cls += ' sel';
        }
        html += `<div class="${cls}" data-s="${si}" data-i="${ii}"><div class="ico">${svg(it.ic)}${dot}</div><div class="nm">${it.n}</div>${val}</div>`;
      });
      html += '</div></div>';
    });
    html += '</div>';
    this.shadowRoot.getElementById('main').innerHTML = html;
  }
  _klik(ev) {
    const el = ev.composedPath().find(x => x.classList && x.classList.contains('it'));
    if (!el) return;
    const s = SEKCJE[+el.dataset.s], it = s.items[+el.dataset.i];
    if (it.k === 'bin') return;
    if (it.k === 'num') {
      const st = this._s(it.e); if (!st) return;
      const a = st.attributes; const v = parseFloat(st.state);
      this._dlg = { it, min: +a.min, max: +a.max, step: +(a.step || 1), unit: a.unit_of_measurement || '', v: isNaN(v) ? +a.min : v };
    } else if (it.k === 'switch') {
      const st = this._s(it.e); if (!st) return;
      const on = st.state === 'on';
      this._dlg = { it, q: `${it.n}: ${on ? 'wyłączyć' : 'włączyć'}?`, act: () => this._h.callService('switch', on ? 'turn_off' : 'turn_on', { entity_id: it.e }) };
    } else if (it.k === 'button') {
      this._dlg = { it, q: it.q || `${it.n}?`, act: () => this._h.callService('button', 'press', { entity_id: it.e }) };
    } else if (it.k === 'opt') {
      this._dlg = { it, q: `Tryb pracy pomp:\n${it.o}?`, act: () => this._h.callService('select', 'select_option', { entity_id: s.sel, option: it.o }) };
    }
    this._rDlg();
  }
  _dial(d) {
    const N = 24, a0 = 135, span = 270, cx = 105, cy = 105, r1 = 82, r2 = 100;
    const frac = d.max > d.min ? (d.v - d.min) / (d.max - d.min) : 0;
    const fill = Math.round(frac * N);
    const col = i => { const t = i / (N - 1); const r = Math.round(232 + (217 - 232) * t), g = Math.round(214 + (52 - 214) * t), b = Math.round(42 + (31 - 42) * t); return `rgb(${r},${g},${b})`; };
    let seg = '';
    for (let i = 0; i < N; i++) {
      const g1 = (a0 + span * i / N + 1.4) * Math.PI / 180, g2 = (a0 + span * (i + 1) / N - 1.4) * Math.PI / 180;
      const p = (r, a) => `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
      seg += `<path d="M${p(r1, g1)} L${p(r2, g1)} A${r2},${r2} 0 0 1 ${p(r2, g2)} L${p(r1, g2)} A${r1},${r1} 0 0 0 ${p(r1, g1)} Z" fill="${i < fill ? col(i) : '#cdd5dc'}" stroke="#8a96a1" stroke-width=".5"/>`;
    }
    return `<svg class="dial" viewBox="0 0 210 210">
      <circle cx="105" cy="105" r="104" fill="#2d3a45"/><circle cx="105" cy="105" r="101" fill="#3fa9ee" opacity=".55"/>
      <circle cx="105" cy="105" r="101" fill="none" stroke="#0e5f99" stroke-width="2"/>${seg}
      <circle cx="105" cy="105" r="76" fill="#1d252c" stroke="#0e1418" stroke-width="2"/>
      <circle cx="105" cy="105" r="66" fill="#38434d"/>
      <rect x="39" y="101" width="132" height="8" fill="#1d252c"/>
      <g class="b" data-b="up"><path d="M60,96 A60,60 0 0 1 150,96 Z" fill="transparent"/><path d="M80,88 L105,58 L130,88 Z" fill="#41b8f5" stroke="#bfe9ff" stroke-width="1.5"/></g>
      <g class="b" data-b="dn"><path d="M60,114 A60,60 0 0 0 150,114 Z" fill="transparent"/><path d="M80,122 L105,152 L130,122 Z" fill="#41b8f5" stroke="#bfe9ff" stroke-width="1.5"/></g>
    </svg>`;
  }
  _rDlg() {
    const w = this.shadowRoot.getElementById('dlgw'), d = this._dlg;
    if (!d) { w.innerHTML = ''; return; }
    let body;
    if (d.q) body = `<div class="panel"><div class="q">${d.q}</div></div>`;
    else {
      const dec = d.step < 1 ? 1 : 0;
      body = `<div class="panel"><div class="v">${(+d.v).toFixed(dec)}</div><div class="u">${JEDN[d.unit] || d.unit}</div>
        <div class="mm"><span>Min ${d.min}</span><span>Max ${d.max}</span></div></div>${this._dial(d)}`;
    }
    w.innerHTML = `<div class="ov" data-b="bg"><div class="dlg"><div class="hd">${d.it.n}</div><div class="bd">${body}</div>
      <div class="btns"><button data-b="no">✖ Anuluj</button><button class="ok" data-b="ok">✔ Ok</button></div></div></div>`;
  }
  _btn(ev) { const el = ev.composedPath().find(x => x.dataset && x.dataset.b); return el ? el.dataset.b : null; }
  _krok(dir) {
    const d = this._dlg; if (!d || d.q) return;
    d.v = Math.min(d.max, Math.max(d.min, Math.round((d.v + dir * d.step) / d.step) * d.step));
    this._rDlg();
  }
  _hold(ev, start) {
    clearTimeout(this._t1); clearInterval(this._t2);
    if (!start) return;
    const b = this._btn(ev); if (b !== 'up' && b !== 'dn') return;
    ev.preventDefault();
    const dir = b === 'up' ? 1 : -1; this._krok(dir); this._held = true;
    this._t1 = setTimeout(() => { this._t2 = setInterval(() => this._krok(dir), 110); }, 450);
  }
  _klikDlg(ev) {
    const b = this._btn(ev);
    if (b === 'up' || b === 'dn') return;            // obsłużone w pointerdown
    if (b === 'bg' && ev.composedPath()[0].dataset.b !== 'bg') return;
    if (b === 'no' || b === 'bg') { this._dlg = null; this._rDlg(); return; }
    if (b === 'ok') {
      const d = this._dlg;
      if (d.q) d.act();
      else this._h.callService('number', 'set_value', { entity_id: d.it.e, value: d.v });
      this._dlg = null; this._rDlg();
    }
  }
}
customElements.define('kominek-panel-card', KominekPanelCard);
window.customCards = window.customCards || [];
window.customCards.push({ type: 'kominek-panel-card', name: 'Kominek – panel TECH', description: 'Sterowanie ST-392 zPID w stylu panelu' });
})();
