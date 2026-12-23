/* kominek-visu-card \u2013 wizualizacja kominka Tech ST-392 (ESPHome kominek-tech), styl DARK jak rekuperator */
const KV_DEF = {
  tryb: 'sensor.kominek_tech_kominek_tryb_pracy',
  alarm: 'sensor.kominek_tech_kominek_alarm',
  co: 'sensor.kominek_tech_kominek_temperatura_c_o',
  co_zad: 'sensor.kominek_tech_kominek_temperatura_zadana_c_o',
  spaliny: 'sensor.kominek_tech_kominek_temperatura_spalin',
  bufor: 'sensor.kominek_tech_kominek_temperatura_bufora',
  cwu: 'sensor.kominek_tech_kominek_temperatura_c_w_u',
  przep: 'sensor.kominek_tech_kominek_przepustnica',
  przep_zad: 'sensor.kominek_tech_kominek_przepustnica_zadana',
  przep_ruch: 'sensor.kominek_tech_kominek_przepustnica_ruch',
  pompa_co: 'binary_sensor.kominek_tech_kominek_pompa_c_o',
  pompa_dod: 'binary_sensor.kominek_tech_kominek_pompa_dodatkowa',
  zasilanie: 'sensor.kotlownia_temp_t39',
  powrot: 'sensor.kotlownia_temp_t38',
  moc: 'sensor.kominek_moc',
  komunikacja: 'binary_sensor.kominek_tech_tech_komunikacja',
  buf_t35: 'sensor.kotlownia_temp_t35',   // bufor od PC g\u00f3ra
  buf_t33: 'sensor.kotlownia_temp_t33',   // bufor do gazu (g\u00f3rna cz\u0119\u015b\u0107)
  buf_t32: 'sensor.kotlownia_temp_t32',   // bufor \u015brodek
  buf_t36: 'sensor.kotlownia_temp_t36',   // bufor do PC \u015brodek
  buf_t31: 'sensor.kotlownia_temp_t31',   // bufor powr\u00f3t d\u00f3\u0142
};

const BG = '#1c1c1c', ROOM = '#151a21', LINE = '#8c96a0', PANEL = '#2a3038', DUCT = '#3d4550';

function fan(id, cls, petal) {
  let p = '';
  for (let i = 0; i < 6; i++) p += `<ellipse class="petal" cx="0" cy="-12" rx="6.5" ry="12" transform="rotate(${i * 60})" fill="${petal}"/>`;
  return `<g id="${id}" class="pompa clk ${cls}">
    <circle r="30" fill="${PANEL}" stroke="${LINE}" stroke-width="3"/>
    <g class="wirnik">${p}<circle r="5" fill="#e6e6e6"/></g></g>`;
}

class KominekVisuCard extends HTMLElement {
  setConfig(config) {
    this._cfg = Object.assign({}, KV_DEF, (config && config.entities) || {});
    this._built = false;
  }
  getCardSize() { return 9; }
  getGridOptions() { return { columns: 'full', rows: 'auto' }; }

  _build() {
    const root = this.attachShadow({ mode: 'open' });
    let dots = '';
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const cols = ['#d4af37', '#e6c460', '#b8892e', '#f2d98a', '#8c6a2a', '#3a3a3a', '#555555', '#c49a3c'];
    for (let i = 0; i < 420; i++) {
      const x = (rnd() * 120).toFixed(1), y = (rnd() * 120).toFixed(1);
      const r = (0.3 + rnd() * (i % 9 === 0 ? 1.6 : 0.8)).toFixed(2);
      dots += `<circle cx="${x}" cy="${y}" r="${r}" fill="${cols[Math.floor(rnd() * cols.length)]}" opacity="${(0.45 + rnd() * 0.5).toFixed(2)}"/>`;
    }
    root.innerHTML = `
<style>
  :host { display:block; }
  ha-card { overflow:hidden; padding:0; background:${BG}; }
  svg { width:100%; height:auto; max-height: calc(100vh - 150px); display:block; margin:0 auto; font-family: var(--ha-font-family-body, Roboto, sans-serif); }
  .clk { cursor:pointer; }
  .lbl { fill:#a8b0b8; font-size:17px; }
  .val { font-size:30px; font-weight:700; fill:#e6e6e6; }
  .mid { font-size:22px; font-weight:700; fill:#e6e6e6; }
  .small { fill:#a8b0b8; font-size:13px; }
  .c-org { fill:#ffb74d; } .c-red { fill:#ff7043; } .c-blu { fill:#4fa3f7; } .c-grn { fill:#66d17a; } .c-gry { fill:#cfd8dc; }

  /* p\u0142omienie */
  #ogien, #zar { opacity:0; transition: opacity 1.5s; }
  .m-rozpalanie #ogien { opacity:.75; } .m-praca #ogien { opacity:1; } .m-wygaszanie #ogien { opacity:.35; }
  .m-rozpalanie #zar, .m-praca #zar, .m-wygaszanie #zar { opacity:1; }
  .flame { transform-box: fill-box; transform-origin: 50% 100%; animation: flick 1.2s ease-in-out infinite alternate; }
  .flame.f2 { animation-duration: .9s; animation-delay: .2s; }
  .flame.f3 { animation-duration: 1.5s; animation-delay: .4s; }
  @keyframes flick { 0%{transform:scaleY(.82) scaleX(1.04)} 50%{transform:scaleY(1.08) scaleX(.96)} 100%{transform:scaleY(.9) scaleX(1.02)} }
  .zar { animation: glow 2.5s ease-in-out infinite alternate; }
  @keyframes glow { from{opacity:.55} to{opacity:1} }

  /* dym i przep\u0142yw w kominie */
  .dym { opacity:0; transform-box: fill-box; transform-origin: center; }
  .smoke-on .dym { animation: smoke 4.8s linear infinite; }
  .dym.d2 { animation-delay: .8s !important; } .dym.d3 { animation-delay: 1.6s !important; } .dym.d4 { animation-delay: 2.4s !important; } .dym.d5 { animation-delay: 3.2s !important; } .dym.d6 { animation-delay: 4s !important; }
  @keyframes smoke { 0%{opacity:0; transform:translate(0,0) scale(.5)} 8%{opacity:.7} 55%{opacity:.7; transform:translate(0,-120px) scale(.9)} 100%{opacity:0; transform:translate(10px,-200px) scale(2.4)} }

  /* przep\u0142ywy: kreskowane linie w kana\u0142ach jak w rekuperatorze */
  .flow { fill:none; stroke-width:5; stroke-linecap:round; stroke-dasharray: 14 12; opacity:.35; }
  .pump-on .flow.woda { opacity:1; animation: flow 1.1s linear infinite; }
  .smoke-on .flow.spal { opacity:1; animation: flow 1.4s linear infinite; }
  @keyframes flow { to { stroke-dashoffset: -26; } }

  /* pompy jak wentylatory w rekuperatorze */
  .wirnik { transform-box: fill-box; transform-origin: center; }
  .pompa .petal { fill:#5f6871; transition: fill .6s; }
  .pompa.on.co .petal { fill:#ffb74d; }
  .pompa.on.dod .petal { fill:#4fa3f7; }
  .pompa.on .wirnik { animation: spin 1.1s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* tryb */
  #pasek { transition: fill .8s; }
  .m-wygaszony #pasek { fill:#3d4550; }
  .m-rozpalanie #pasek { fill:#ef6c00; }
  .m-praca #pasek { fill:#2e7d32; }
  .m-wygaszanie #pasek { fill:#3949ab; }
  .m-inny #pasek { fill:#6a1b9a; }
  .m-alarm #pasek { fill:#c62828; animation: blink 1s steps(2) infinite; }
  @keyframes blink { 50% { fill:#5a0000; } }
  #klapa { transform-box: fill-box; transform-origin: center; transition: transform 1s; }
  /* bufor: falowanie, konwekcja, b\u0105belki */
  .wave { animation: wave 7s linear infinite; }
  .wave.w2 { animation-duration: 11s; animation-direction: reverse; }
  @keyframes wave { from { transform: translateX(-150px); } to { transform: translateX(0); } }
  .konw path { animation: konw 4s linear infinite; }
  .pump-on .konw path { animation-duration: 1.8s; }
  @keyframes konw { to { stroke-dashoffset: -40; } }
  .coil.dolna .coilflow { opacity:.35; transition: opacity 1s; }
  .pump-on .coil.dolna .coilflow { opacity:1; animation: flow 1.1s linear infinite; filter: drop-shadow(0 0 2px rgba(255,150,90,.45)); }
  #coilGrad stop, .flow.woda { transition: stop-color 4s ease, stroke 4s ease; }
  #bufGrad stop, #jacketGrad stop { transition: stop-color 4s ease; }
  .jbubble { opacity:0; animation: jbub var(--d, 5s) linear infinite; animation-play-state: paused; }
  .m-praca .jbubble, .m-rozpalanie .jbubble, .m-wygaszanie .jbubble { animation-play-state: running; }
  .pump-on .jbubble { animation-duration: calc(var(--d, 5s) * .6); }
  @keyframes jbub { 0%{transform:translate(0,0); opacity:0} 15%{opacity:.7} 100%{transform:translate(3px,-72px); opacity:0} }
  .bubble { opacity:0; animation: bub var(--d, 8s) linear infinite; }
  .pump-on .bubble { animation-duration: calc(var(--d, 8s) * .45); }
  @keyframes bub { 0%{transform:translate(0,0); opacity:0} 10%{opacity:.75} 50%{transform:translate(4px,-125px)} 85%{opacity:.5} 100%{transform:translate(-3px,-250px); opacity:0} }
</style>
<ha-card>
<svg id="svg" viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <pattern id="granit" width="120" height="120" patternUnits="userSpaceOnUse">
      <rect width="120" height="120" fill="#141415"/>${dots}
    </pattern>
    <linearGradient id="szyba" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0d0d0d"/><stop offset="1" stop-color="#241e1a"/>
    </linearGradient>
    <linearGradient id="bufGrad" x1="0" y1="0" x2="0" y2="1">
      <stop id="bs35" offset=".03" stop-color="#e53935"/>
      <stop id="bs33" offset=".30" stop-color="#e53935"/>
      <stop id="bs32" offset=".48" stop-color="#c2185b"/>
      <stop id="bs36" offset=".60" stop-color="#8e24aa"/>
      <stop id="bs31" offset=".97" stop-color="#1e88e5"/>
    </linearGradient>
    <linearGradient id="bufShade" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#000" stop-opacity=".55"/>
      <stop offset=".18" stop-color="#fff" stop-opacity=".18"/>
      <stop offset=".32" stop-color="#fff" stop-opacity="0"/>
      <stop offset=".75" stop-color="#000" stop-opacity=".05"/>
      <stop offset="1" stop-color="#000" stop-opacity=".6"/>
    </linearGradient>
    <linearGradient id="bufCap" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5c6b7a"/><stop offset="1" stop-color="#2b3540"/>
    </linearGradient>
    <linearGradient id="coilGrad" gradientUnits="userSpaceOnUse" x1="0" y1="398" x2="0" y2="474">
      <stop id="coilTop" offset="0" stop-color="#ffab6b"/><stop id="coilBot" offset="1" stop-color="#d0843f"/>
    </linearGradient>
    <linearGradient id="cwuGrad" gradientUnits="userSpaceOnUse" x1="0" y1="236" x2="0" y2="280">
      <stop offset="0" stop-color="#e0e0e0"/><stop offset="1" stop-color="#90caf9"/>
    </linearGradient>
    <linearGradient id="jacketGrad" x1="0" y1="0" x2="0" y2="1">
      <stop id="jTop" offset=".05" stop-color="#e53935"/><stop id="jMid" offset=".55" stop-color="#c2185b"/><stop id="jBot" offset="1" stop-color="#3949ab"/>
    </linearGradient>
    <clipPath id="jacketClip"><rect x="61" y="209" width="398" height="78"/></clipPath>
    <clipPath id="bufClip"><rect x="702" y="214" width="146" height="272"/><ellipse cx="775" cy="486" rx="73" ry="14"/></clipPath>
    <radialGradient id="zarGrad" cx=".5" cy=".9" r=".7">
      <stop offset="0" stop-color="#ffb74d"/><stop offset=".5" stop-color="#e65100"/><stop offset="1" stop-color="#3e2723" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <rect x="0" y="0" width="900" height="600" fill="${BG}"/>
  <rect x="20" y="96" width="860" height="474" rx="6" fill="${ROOM}"/>
  <line x1="10" y1="572" x2="890" y2="572" stroke="${LINE}" stroke-width="5" stroke-linecap="round"/>

  <!-- czujnik zewn\u0119trzny -->
  <g class="clk" data-e="cwu">
    <title>Na zewn\u0105trz (czujnik C.W.U.)</title>
    <!-- ikona: chmurka + termometr -->
    <g transform="translate(8,20)" fill="none" stroke="#a8b0b8" stroke-width="2">
      <path d="M6 22 a6 6 0 0 1 2 -11.6 a8 8 0 0 1 15 2.6 a5 5 0 0 1 0 9 Z" fill="#2a3038"/>
    </g>
    <g transform="translate(26,18) scale(1.05)">
      <path d="M15 13V5A3 3 0 0 0 9 5V13A5 5 0 1 0 15 13M12 4A1 1 0 0 1 13 5V8H11V5A1 1 0 0 1 12 4Z" fill="#4fa3f7"/>
    </g>
    <text id="t_cwu" class="mid c-blu" x="56" y="44">\u2014</text>
  </g>

  <!-- tryb -->
  <g class="clk" data-e="tryb">
    <rect x="520" y="16" width="360" height="58" rx="12" fill="#0d1b2a"/>
    <rect id="pasek" x="520" y="16" width="360" height="58" rx="12" fill="#3d4550" opacity=".55"/>
    <rect x="520" y="16" width="360" height="58" rx="12" fill="url(#bufShade)" opacity=".5"/>
    <rect x="520" y="16" width="360" height="58" rx="12" fill="none" stroke="#4fc3f7" stroke-width="2"/>
    <text class="small" x="540" y="37" style="fill:#cfe8f7">TRYB PRACY</text>
    <text id="t_tryb" class="mid" x="540" y="64">\u2014</text>
  </g>
  <circle id="komm" class="clk" data-e="komunikacja" cx="858" cy="45" r="8" fill="#9e9e9e"/>

  <!-- komin -->
  <g class="clk" data-e="spaliny">
    <text class="lbl" x="306" y="150">Spaliny</text>
    <text id="t_spaliny" class="val c-org" x="306" y="186">\u2014</text>
    <rect x="236" y="96" width="48" height="112" fill="${PANEL}" stroke="${LINE}" stroke-width="3"/>
    <circle class="dym" cx="260" cy="200" r="9" fill="#90a4ae"/>
    <circle class="dym d2" cx="256" cy="200" r="8" fill="#b0bec5"/>
    <circle class="dym d3" cx="264" cy="200" r="8" fill="#78909c"/>
    <circle class="dym d4" cx="260" cy="200" r="7" fill="#a0aeb6"/>
    <circle class="dym d5" cx="258" cy="200" r="8" fill="#90a4ae"/>
    <circle class="dym d6" cx="262" cy="200" r="7" fill="#b0bec5"/>
    <rect x="228" y="86" width="64" height="10" rx="3" fill="${LINE}" opacity=".9"/>
  </g>

  <!-- okap -->
  <g class="clk" data-e="co">
    <!-- p\u0142aszcz wodny kominka -->
    <rect x="60" y="208" width="400" height="80" fill="url(#jacketGrad)"/>
    <g clip-path="url(#jacketClip)">
      <g class="wave"><path d="M60 222 q18.75 -6 37.5 0 t37.5 0 t37.5 0 t37.5 0 t37.5 0 t37.5 0 t37.5 0 t37.5 0 t37.5 0 t37.5 0 t37.5 0 t37.5 0 t37.5 0 t37.5 0 V300 H60 Z" fill="#fff" opacity=".07"/></g>
      <g class="wave w2"><path d="M60 228 q25 5 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 V300 H60 Z" fill="#fff" opacity=".05"/></g>
      <g fill="#e3f2fd"><circle class="jbubble" cx="241.9" cy="284" r="2.4" style="animation-delay:-4.6s;--d:4.9s"/><circle class="jbubble" cx="263.0" cy="284" r="2.5" style="animation-delay:-0.9s;--d:5.0s"/><circle class="jbubble" cx="309.4" cy="284" r="2.9" style="animation-delay:-0.5s;--d:4.4s"/><circle class="jbubble" cx="104.5" cy="284" r="3.0" style="animation-delay:-3.5s;--d:3.6s"/><circle class="jbubble" cx="443.2" cy="284" r="3.3" style="animation-delay:-3.3s;--d:5.3s"/><circle class="jbubble" cx="129.8" cy="284" r="1.2" style="animation-delay:-2.6s;--d:3.7s"/><circle class="jbubble" cx="142.3" cy="284" r="1.7" style="animation-delay:-0.2s;--d:4.9s"/><circle class="jbubble" cx="237.4" cy="284" r="3.1" style="animation-delay:-2.6s;--d:5.4s"/><circle class="jbubble" cx="259.9" cy="284" r="2.7" style="animation-delay:-2.3s;--d:4.3s"/><circle class="jbubble" cx="449.1" cy="284" r="3.4" style="animation-delay:-4.2s;--d:5.6s"/><circle class="jbubble" cx="189.8" cy="284" r="1.7" style="animation-delay:-1.4s;--d:3.7s"/><circle class="jbubble" cx="361.2" cy="284" r="2.1" style="animation-delay:-4.2s;--d:4.7s"/></g>
    </g>
    <rect x="60" y="208" width="400" height="80" fill="url(#bufShade)" opacity=".7"/>
    <rect x="60" y="208" width="400" height="80" rx="4" fill="none" stroke="#4fc3f7" stroke-width="2.5"/>
    <rect x="74" y="218" width="150" height="22" rx="7" fill="#0d1b2a" stroke="#4fc3f7" stroke-width="1.2" opacity=".9"/>
    <text x="149" y="234" text-anchor="middle" style="fill:#cfe8f7;font-size:13px">P\u0142aszcz wodny C.O.</text>
    <rect x="74" y="245" width="150" height="36" rx="9" fill="#0d1b2a" stroke="#4fc3f7" stroke-width="1.2" opacity=".9"/>
    <text id="t_co" class="val" x="149" y="273" text-anchor="middle" style="font-size:26px;fill:#fff">\u2014</text>
    <rect x="300" y="218" width="110" height="22" rx="7" fill="#0d1b2a" stroke="#4fc3f7" stroke-width="1.2" opacity=".9"/>
    <text x="355" y="234" text-anchor="middle" style="fill:#cfe8f7;font-size:13px">Zadana</text>
    <rect x="300" y="245" width="110" height="36" rx="9" fill="#0d1b2a" stroke="#4fc3f7" stroke-width="1.2" opacity=".9"/>
    <text id="t_coz" class="mid" x="355" y="271" text-anchor="middle" style="fill:#cfd8dc">\u2014</text>
  </g>

  <!-- granit + palenisko -->
  <rect x="60" y="288" width="400" height="282" fill="url(#granit)" stroke="${LINE}" stroke-width="3"/>
  <g class="clk" data-e="co">
    <rect x="130" y="330" width="260" height="160" rx="4" fill="#0b0b0b" stroke="#6b747d" stroke-width="3"/>
    <rect x="140" y="340" width="240" height="140" fill="url(#szyba)"/>
    <g id="zar"><ellipse class="zar" cx="260" cy="470" rx="105" ry="22" fill="url(#zarGrad)"/></g>
    <g id="ogien">
      <path class="flame"    d="M200 478 C185 440 215 420 205 380 C235 410 240 440 230 478 Z" fill="#ff9800"/>
      <path class="flame f2" d="M240 478 C225 430 260 405 255 360 C290 400 290 440 280 478 Z" fill="#ffb300"/>
      <path class="flame f3" d="M285 478 C275 445 300 425 300 395 C325 425 325 450 318 478 Z" fill="#ff7043"/>
      <path class="flame f2" d="M250 478 C245 455 262 440 260 418 C278 440 280 460 272 478 Z" fill="#fff59d"/>
    </g>
    <rect x="140" y="485" width="240" height="4" fill="#333"/>
  </g>

  <!-- przepustnica -->
  <g class="clk" data-e="przep">
    <rect x="150" y="504" width="220" height="50" rx="10" fill="${PANEL}" stroke="${LINE}" stroke-width="2"/>
    <circle cx="180" cy="529" r="15" fill="${ROOM}" stroke="${LINE}" stroke-width="2"/>
    <rect id="klapa" x="167" y="527" width="26" height="4" rx="2" fill="#ffb74d"/>
    <text class="small" x="205" y="523">Przepustnica</text>
    <text id="t_przep" class="mid" x="205" y="547" style="font-size:18px">\u2014</text>
  </g>

  <!-- kana\u0142y wody -->
  <path d="M460 330 H600 V400 H700" stroke="${DUCT}" stroke-width="16" fill="none" stroke-linejoin="round"/>
  <path id="flowZas" class="flow woda" d="M460 330 H600 V400 H700" stroke="#ff7043"/>
  <path d="M700 470 H624 V430 H460" stroke="${DUCT}" stroke-width="16" fill="none" stroke-linejoin="round"/>
  <path id="flowPow" class="flow woda" d="M700 470 H624 V430 H460" stroke="#4fa3f7"/>

  <g class="clk" data-e="zasilanie">
    <text class="lbl" x="476" y="282">Zasilanie T39</text>
    <text id="t_zas" class="mid c-red" x="476" y="312">\u2014</text>
  </g>
  <g class="clk" data-e="powrot">
    <text class="lbl" x="476" y="462">Powr\u00f3t T38</text>
    <text id="t_pow" class="mid c-blu" x="476" y="492">\u2014</text>
  </g>
  <g class="clk" data-e="moc">
    <text class="lbl" x="476" y="532">Moc do bufora</text>
    <text id="t_moc" class="mid c-grn" x="476" y="560">\u2014</text>
  </g>

  <!-- pompy -->
  <g transform="translate(600,330)">${fan('pompaCO', 'co', '#5f6871')}</g>
  <text class="small" x="566" y="380" data-e="pompa_co">Pompa C.O.</text>

  <!-- bufor -->
  <g class="clk" data-e="bufor">
    <!-- korpus -->
    <ellipse id="bufBotCap" cx="775" cy="486" rx="75" ry="16" fill="#1e88e5"/>
    <rect x="700" y="214" width="150" height="272" fill="url(#bufGrad)"/>
    <g clip-path="url(#bufClip)">
      <g class="wave"><path d="M700 236 q18.75 -8 37.5 0 t37.5 0 t37.5 0 t37.5 0 t37.5 0 t37.5 0 t37.5 0 t37.5 0 V500 H700 Z" fill="#fff" opacity=".07"/></g>
      <g class="wave w2"><path d="M700 244 q25 7 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 V500 H700 Z" fill="#fff" opacity=".06"/></g>
      <g class="konw"><path d="M735 450 C720 380 720 320 740 260" stroke="#ffffff" stroke-opacity=".12" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="18 22"/>
        <path d="M815 260 C832 320 832 380 812 450" stroke="#ffffff" stroke-opacity=".10" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="18 22"/></g>
      <g class="bubbles" fill="#e3f2fd"><circle class="bubble" cx="743.6" cy="478.2" r="2.6" style="animation-delay:-4.2s;--d:8.5s"/><circle class="bubble" cx="722.9" cy="470.2" r="4.0" style="animation-delay:-1.8s;--d:6.9s"/><circle class="bubble" cx="834.5" cy="477.1" r="4.0" style="animation-delay:-3.3s;--d:8.6s"/><circle class="bubble" cx="733.1" cy="479.5" r="4.1" style="animation-delay:-3.7s;--d:9.0s"/><circle class="bubble" cx="795.6" cy="471.0" r="3.8" style="animation-delay:-4.1s;--d:7.2s"/><circle class="bubble" cx="718.7" cy="483.0" r="2.9" style="animation-delay:-5.0s;--d:9.5s"/><circle class="bubble" cx="800.7" cy="483.8" r="2.7" style="animation-delay:-5.6s;--d:7.8s"/><circle class="bubble" cx="827.3" cy="483.2" r="1.8" style="animation-delay:-1.0s;--d:6.9s"/><circle class="bubble" cx="830.9" cy="476.5" r="3.4" style="animation-delay:-2.1s;--d:8.0s"/><circle class="bubble" cx="761.3" cy="475.3" r="3.3" style="animation-delay:-4.1s;--d:9.6s"/><circle class="bubble" cx="796.8" cy="483.9" r="4.1" style="animation-delay:-6.9s;--d:8.7s"/><circle class="bubble" cx="734.6" cy="482.9" r="4.4" style="animation-delay:-6.3s;--d:8.3s"/><circle class="bubble" cx="800.7" cy="473.2" r="4.0" style="animation-delay:-4.0s;--d:7.1s"/><circle class="bubble" cx="722.6" cy="482.8" r="4.5" style="animation-delay:-0.6s;--d:9.2s"/></g>
    </g>
      <g clip-path="url(#bufClip)"><g class="coil cwu" opacity=".38"><g fill="none" stroke="#b0bec5" stroke-width="2.5" opacity=".6"><path d="M827 244.5 A52.0 8 0 0 0 723 251"/><path d="M827 257.5 A52.0 8 0 0 0 723 264"/><path d="M827 270.5 A52.0 8 0 0 0 723 277"/></g><g fill="none" stroke="#b0bec5" stroke-width="4" stroke-linecap="round"><path d="M723 238 A52.0 8 0 0 0 827 244.5"/><path d="M723 251 A52.0 8 0 0 0 827 257.5"/><path d="M723 264 A52.0 8 0 0 0 827 270.5"/></g><path d="M827 238 H850" stroke="#b0bec5" stroke-width="4"/><path d="M723 277 V286 H850" fill="none" stroke="#b0bec5" stroke-width="4"/></g><g class="coil dolna"><g fill="none" stroke="#4a3a33" stroke-width="5" opacity=".85"><path d="M827 407.0 A52.0 8 0 0 0 723 414"/><path d="M827 421.0 A52.0 8 0 0 0 723 428"/><path d="M827 435.0 A52.0 8 0 0 0 723 442"/><path d="M827 449.0 A52.0 8 0 0 0 723 456"/><path d="M827 463.0 A52.0 8 0 0 0 723 470"/></g><path d="M700 400 H723" stroke="#5d4a40" stroke-width="9"/><path d="M723 470 H700" stroke="#5d4a40" stroke-width="9"/><g class="coilfront" fill="none" stroke="#5d4a40" stroke-width="9" stroke-linecap="round"><path d="M723 400 A52.0 8 0 0 0 827 407.0"/><path d="M723 414 A52.0 8 0 0 0 827 421.0"/><path d="M723 428 A52.0 8 0 0 0 827 435.0"/><path d="M723 442 A52.0 8 0 0 0 827 449.0"/><path d="M723 456 A52.0 8 0 0 0 827 463.0"/></g><path class="coilflow" d="M700 400 H723 A52.0 8 0 0 0 827 407.0 A52.0 8 0 0 0 723 414 A52.0 8 0 0 0 827 421.0 A52.0 8 0 0 0 723 428 A52.0 8 0 0 0 827 435.0 A52.0 8 0 0 0 723 442 A52.0 8 0 0 0 827 449.0 A52.0 8 0 0 0 723 456 A52.0 8 0 0 0 827 463.0 A52.0 8 0 0 0 723 470 H700" fill="none" stroke="url(#coilGrad)" stroke-width="4" stroke-linecap="round" stroke-dasharray="14 12"/></g></g>
    <rect x="700" y="214" width="150" height="272" fill="url(#bufShade)"/>
    <path d="M700 214 V486 A75 16 0 0 0 850 486 V214" fill="none" stroke="#4fc3f7" stroke-width="2.5" opacity=".9"/>
    <g opacity=".45"><path d="M850 238 H878" stroke="${DUCT}" stroke-width="10"/><path d="M850 238 H878" stroke="#ef9a9a" stroke-width="3"/>
    <path d="M850 286 H878" stroke="${DUCT}" stroke-width="10"/><path d="M850 286 H878" stroke="#90caf9" stroke-width="3"/></g>
    <text class="small" x="852" y="306" style="font-size:11px;opacity:.6">C.W.U.</text>
    <!-- pokrywa -->
    <ellipse cx="775" cy="214" rx="75" ry="16" fill="url(#bufCap)" stroke="#4fc3f7" stroke-width="2.5"/>
    <ellipse cx="775" cy="214" rx="48" ry="9" fill="none" stroke="#4fc3f7" stroke-width="1.5" opacity=".7"/>
    <!-- etykiety -->
    <rect x="727" y="302" width="96" height="26" rx="8" fill="#0d1b2a" stroke="#4fc3f7" stroke-width="1.5" opacity=".9"/>
    <text x="775" y="320" text-anchor="middle" style="fill:#cfe8f7;font-size:14px">Bufor</text>
    <rect x="712" y="334" width="126" height="40" rx="10" fill="#0d1b2a" stroke="#4fc3f7" stroke-width="1.5" opacity=".9"/>
    <text id="t_buf" class="val" x="775" y="363" text-anchor="middle" style="font-size:26px">\u2014</text>
  </g>
  <g transform="translate(852,540) scale(.55)" opacity=".75">${fan('pompaDod', 'dod', '#5f6871')}</g>
  <text class="small" x="730" y="544" style="font-size:11px;opacity:.6">Pompa dodatkowa</text>

  <!-- alarm -->
  <g id="alarmBox" class="clk" data-e="alarm" style="display:none">
    <rect x="520" y="84" width="360" height="54" rx="12" fill="#c62828"/>
    <text class="small" x="540" y="104" style="fill:#ffcdd2">ALARM</text>
    <text id="t_alarm" class="mid" x="540" y="128" style="font-size:19px">\u2014</text>
  </g>
</svg>
</ha-card>`;
    const pc = root.getElementById('pompaCO'); pc.setAttribute('data-e', 'pompa_co');
    const pd = root.getElementById('pompaDod'); pd.setAttribute('data-e', 'pompa_dod');
    root.querySelectorAll('.clk').forEach(el => {
      el.addEventListener('click', () => {
        const ent = this._cfg[el.getAttribute('data-e')];
        if (!ent) return;
        const ev = new Event('hass-more-info', { bubbles: true, composed: true });
        ev.detail = { entityId: ent };
        this.dispatchEvent(ev);
      });
    });
    this._r = root;
    this._built = true;
  }

  _st(k) { const s = this._hass.states[this._cfg[k]]; return s ? s.state : undefined; }
  _num(k) { const v = parseFloat(this._st(k)); return isNaN(v) ? null : v; }
  _fmt(k, d, unit) { const v = this._num(k); return v === null ? '\u2014' : v.toFixed(d).replace('.', ',') + unit; }
  _txt(id, t) { const e = this._r.getElementById(id); if (e && e.textContent !== t) e.textContent = t; }

  set hass(hass) {
    this._hass = hass;
    if (!this._built) this._build();
    const svg = this._r.getElementById('svg');

    const tryb = this._st('tryb') || '\u2014';
    const alarm = this._st('alarm');
    const tl = tryb.toLowerCase();
    let m = 'm-inny';
    if (alarm && !['Brak', 'unknown', 'unavailable'].includes(alarm)) m = 'm-alarm';
    else if (tl.startsWith('wygaszony')) m = 'm-wygaszony';
    else if (tl.startsWith('rozpal')) m = 'm-rozpalanie';
    else if (tl.startsWith('praca')) m = 'm-praca';
    else if (tl.startsWith('wygasz')) m = 'm-wygaszanie';
    else if (tl.startsWith('przedmuch')) m = 'm-wygaszanie';
    else if (tl.startsWith('alarm')) m = 'm-alarm';
    this._txt('t_tryb', tryb.toUpperCase());

    const sp = this._num('spaliny');
    const smoke = sp !== null && sp > 50;
    const pump = this._st('pompa_co') === 'on';
    svg.setAttribute('class', [m, smoke ? 'smoke-on' : '', pump ? 'pump-on' : ''].join(' '));

    const ab = this._r.getElementById('alarmBox');
    if (m === 'm-alarm') { ab.style.display = ''; this._txt('t_alarm', (alarm || tryb).toUpperCase()); }
    else ab.style.display = 'none';

    this._r.getElementById('komm').setAttribute('fill', this._st('komunikacja') === 'on' ? '#66d17a' : '#e53935');

    this._txt('t_spaliny', this._fmt('spaliny', 0, ' \u00b0C'));
    this._txt('t_co', this._fmt('co', 1, ' \u00b0C'));
    this._txt('t_coz', this._fmt('co_zad', 0, ' \u00b0C'));
    this._txt('t_buf', this._fmt('bufor', 1, ' \u00b0C'));
    this._txt('t_cwu', this._fmt('cwu', 1, ' \u00b0C'));
    this._txt('t_zas', this._fmt('zasilanie', 1, ' \u00b0C'));
    this._txt('t_pow', this._fmt('powrot', 1, ' \u00b0C'));
    const moc = this._num('moc');
    this._txt('t_moc', moc === null ? '\u2014' : moc.toFixed(1).replace('.', ',') + ' kW');

    const p = this._num('przep');
    const pz = this._num('przep_zad');
    const ruch = this._st('przep_ruch');
    const arrow = ruch === 'Otwiera' ? ' \u25b2' : ruch === 'Zamyka' ? ' \u25bc' : '';
    this._txt('t_przep', (p === null ? '\u2014' : Math.round(p) + '%') + arrow + (pz !== null ? '  (zad. ' + Math.round(pz) + '%)' : ''));
    const ang = p === null ? 90 : 90 - Math.max(0, Math.min(100, p)) * 0.9;
    this._r.getElementById('klapa').style.transform = `rotate(${ang}deg)`;

    this._r.getElementById('pompaCO').classList.toggle('on', pump);
    this._r.getElementById('pompaDod').classList.toggle('on', this._st('pompa_dod') === 'on');

    const col = t => t === null ? '#546e7a' : t >= 60 ? '#ff6d00' : t >= 45 ? '#f4511e' : t >= 36 ? '#e53935' : t >= 30 ? '#c2185b' : t >= 24 ? '#8e24aa' : t >= 18 ? '#3949ab' : '#1e88e5';
    const tTop = this._num('buf_t35') ?? this._num('bufor');
    const tBot = this._num('buf_t31') ?? this._num('powrot') ?? tTop;
    const set = (id, v) => { const e = this._r.getElementById(id); if (e) e.style.stopColor = col(v); };
    set('bs35', tTop);
    set('bs33', this._num('buf_t33') ?? tTop);
    set('bs32', this._num('buf_t32') ?? this._num('bufor'));
    set('bs36', this._num('buf_t36') ?? this._num('bufor'));
    set('bs31', tBot);
    this._r.getElementById('bufBotCap').setAttribute('fill', col(tBot));
    const jT = this._num('co'), jB = this._num('powrot') ?? jT;
    const jset = (id, v) => { const e = this._r.getElementById(id); if (e) e.style.stopColor = col(v); };
    jset('jTop', jT); jset('jMid', (jT !== null && jB !== null) ? (jT + jB) / 2 : jT); jset('jBot', jB);
    const tb = this._r.getElementById('t_buf'); tb.style.fill = '#ffffff';
    this._r.getElementById('coilTop').style.stopColor = col(this._num('zasilanie'));
    this._r.getElementById('coilBot').style.stopColor = col(this._num('powrot'));
    this._r.getElementById('flowZas').style.stroke = col(this._num('zasilanie'));
    this._r.getElementById('flowPow').style.stroke = col(this._num('powrot'));
  }
}
customElements.define('kominek-visu-card', KominekVisuCard);
window.customCards = window.customCards || [];
window.customCards.push({ type: 'kominek-visu-card', name: 'Kominek \u2013 wizualizacja', description: 'Wizualizacja kominka Tech ST-392' });
