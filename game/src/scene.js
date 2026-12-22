// scene.js — the whole room in one frame, drawn as layered SVG.
// One room, three locks on the door, the clue in plain sight (the painting),
// a keypad and a safe dial, and the tide climbing the porthole glass.

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

function hotspot(action, label, x, y, w, h, inner, done = false) {
  return `<g class="hotspot ${done ? "done" : ""}" data-action="${action}" role="button" aria-label="${esc(label)}">
    ${inner}
    <rect class="halo" x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/>
    <g class="tag"><rect x="${x + w / 2 - 78}" y="${y - 30}" width="156" height="24" rx="12" fill="#100d09ee" stroke="#c9a24b"/>
    <text x="${x + w / 2}" y="${y - 14}" text-anchor="middle" font-size="14" fill="#ffd97a" font-family="Georgia">${esc(label)}</text></g>
  </g>`;
}

function lockBadge(x, y, n, name, open) {
  const c = open ? "#5fae7a" : "#b4452f";
  return `<g>
    ${open ? `<circle cx="${x}" cy="${y}" r="34" fill="#5fae7a" opacity=".22"/>` : ""}
    <circle cx="${x}" cy="${y}" r="25" fill="#171208" stroke="${c}" stroke-width="5"/>
    <text x="${x}" y="${y + 8}" text-anchor="middle" font-size="24" font-weight="bold" fill="${c}" font-family="Georgia">${open ? "✓" : n}</text>
    <text x="${x + 36}" y="${y + 7}" font-size="21" font-weight="bold" fill="${open ? "#b6ffd2" : "#e8dfc8"}" font-family="Georgia">${name}${open ? " — OPEN" : ""}</text>
  </g>`;
}

export function renderRoom(s) {
  const tideY = 252 - Math.min(138, s.tide * 9); // waterline: each lock lifts it 27px
  const floodY = 724 - Math.min(184, s.tide * 11); // floor flood: each lock lifts it 33px
  const locksOpenCount = ["brass", "keypad", "wheel"].filter((k) => s.locks[k]).length;
  const power = s.flags.power;
  const doorOpen = s.flags.doorOpen;
  return `
<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid meet" role="img" aria-label="The keeper's vault room">
<defs>
  <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3d4a4a"/><stop offset=".55" stop-color="#2b383a"/><stop offset="1" stop-color="#1c2628"/>
  </linearGradient>
  <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#4a3823"/><stop offset="1" stop-color="#241708"/>
  </linearGradient>
  <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#1d5a6b"/><stop offset="1" stop-color="#0a2e3d"/>
  </linearGradient>
  <radialGradient id="lampGlow"><stop offset="0" stop-color="#ffdf9e" stop-opacity=".85"/><stop offset=".45" stop-color="#e0a83c" stop-opacity=".28"/><stop offset="1" stop-color="#e0a83c" stop-opacity="0"/></radialGradient>
  <linearGradient id="doorGrad" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#4c3a22"/><stop offset=".5" stop-color="#6b5230"/><stop offset="1" stop-color="#3e2f1a"/>
  </linearGradient>
  <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#e8cf8a"/><stop offset=".55" stop-color="#c9a24b"/><stop offset="1" stop-color="#8a6d2f"/>
  </linearGradient>
  <clipPath id="portClip"><circle cx="470" cy="168" r="86"/></clipPath>
  <clipPath id="paintClip"><rect x="196" y="86" width="196" height="138"/></clipPath>
</defs>

<!-- walls, floor, beams: one-point perspective, single lantern light -->
<rect width="1280" height="720" fill="url(#wall)"/>
<polygon points="0,0 150,86 150,560 0,720" fill="#22302f"/>
<polygon points="1280,0 1130,86 1130,560 1280,720" fill="#1a2626"/>
<polygon points="150,86 1130,86 1130,560 150,560" fill="#2e3d3d" opacity=".55"/>
<polygon points="150,86 1130,86 1280,0 0,0" fill="#141c1c"/>
<line x1="150" y1="86" x2="0" y2="0" stroke="#00000066" stroke-width="3"/>
<line x1="1130" y1="86" x2="1280" y2="0" stroke="#00000066" stroke-width="3"/>
<line x1="150" y1="560" x2="0" y2="720" stroke="#00000066" stroke-width="3"/>
<line x1="1130" y1="560" x2="1280" y2="720" stroke="#00000066" stroke-width="3"/>
<polygon points="640,150 330,720 950,720" fill="#ffdf9e" opacity=".07"/>
<ellipse cx="640" cy="672" rx="360" ry="42" fill="#ffdf9e" opacity=".10"/>
${[[326, 586, 190], [127, 596, 96], [594, 588, 130], [1088, 586, 190], [98, 404, 84]].map(([x, y, r]) =>
  `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="15" fill="#000" opacity=".42"/>`).join("")}
${Array.from({ length: 9 }, (_, i) => `<line x1="0" y1="${70 + i * 62}" x2="1280" y2="${70 + i * 62}" stroke="#00000033" stroke-width="2"/>`).join("")}
${Array.from({ length: 14 }, (_, i) => `<line x1="${i * 96 + (i % 2) * 40}" y1="0" x2="${i * 96 + (i % 2) * 40}" y2="560" stroke="#00000026" stroke-width="2"/>`).join("")}
<polygon points="0,560 1280,560 1280,720 0,720" fill="url(#floor)"/>
${Array.from({ length: 11 }, (_, i) => `<line x1="${i * 128}" y1="560" x2="${i * 150 - 90}" y2="720" stroke="#00000055" stroke-width="3"/>`).join("")}
<rect x="0" y="548" width="1280" height="14" fill="#171208"/>
<rect x="0" y="0" width="1280" height="34" fill="#241708"/>
${[150, 470, 790, 1110].map((x) => `<rect x="${x}" y="0" width="26" height="560" fill="#2e2010" opacity=".8"/>`).join("")}
<ellipse cx="640" cy="690" rx="700" ry="60" fill="#000" opacity=".35"/>

<!-- rug -->
<g><polygon points="330,640 760,640 830,712 260,712" fill="#5e2a3a" stroke="#c9a24b" stroke-width="2"/>
<polygon points="380,652 712,652 762,700 330,700" fill="none" stroke="#c9a24b88" stroke-width="2"/>
<text x="546" y="686" text-anchor="middle" font-size="26" fill="#e8cf8a" opacity=".8">✦ 🌊 ✦</text></g>

<!-- hanging lantern -->
${hotspot("lantern", "Hanging lantern", 606, 96, 68, 86, `
<g class="sway"><line x1="640" y1="34" x2="640" y2="104" stroke="#8a6d2f" stroke-width="3"/>
<circle class="lantern-glow" cx="640" cy="146" r="118" fill="url(#lampGlow)"/>
<rect x="618" y="104" width="44" height="66" rx="9" fill="#2c2114" stroke="url(#brass)" stroke-width="3"/>
<ellipse cx="640" cy="140" rx="11" ry="20" fill="#ffd97a"/><ellipse cx="640" cy="146" rx="5" ry="11" fill="#fff3cf"/></g>`)}

<!-- bookshelf -->
${hotspot("books", "Bookshelf — pull in order", 34, 96, 128, 300, `
  <rect x="34" y="96" width="128" height="300" fill="#33240f" stroke="#171208" stroke-width="4"/>
  ${[0, 1, 2].map((r) => `<rect x="42" y="${176 + r * 96}" width="112" height="8" fill="#241708"/>`).join("")}
  ${[["#33506e", 54], ["#1f6f6b", 74], ["#4a3568", 94], ["#6e3a2a", 112], ["#7a6a3a", 130]]
    .map(([c, x], i) => `<rect x="${x}" y="${112 + (i % 2) * 6}" width="17" height="${64 - (i % 2) * 6}" fill="${c}" stroke="#00000066"/><text x="${x + 8}" y="150" text-anchor="middle" font-size="11" fill="#f4ead0">${["🌩", "🌊", "✦", "⚓", "🕊"][i]}</text>`).join("")}
  ${[["#5e2a3a", 52], ["#33506e", 76], ["#1f6f6b", 98], ["#6e3a2a", 122]]
    .map(([c, x]) => `<rect x="${x}" y="216" width="19" height="56" fill="${c}" stroke="#00000066"/>`).join("")}
  <rect x="50" y="316" width="96" height="52" fill="#241708"/><text x="98" y="348" text-anchor="middle" font-size="22">🕯️ 📚</text>
  <text x="98" y="390" text-anchor="middle" font-size="13" fill="#c9a24b" font-family="Georgia">rise · shine · break · warn</text>`, s.flags.drawerOpen)}

<!-- painting: the clue in plain sight -->
${hotspot("painting", "Painting — Three Ships", 188, 78, 212, 154, `
  <g transform="rotate(${s.flags.paintingTilted ? -4 : 0} 294 155)">
  <rect x="188" y="78" width="212" height="154" fill="#5a4226" stroke="url(#brass)" stroke-width="5"/>
  <rect x="196" y="86" width="196" height="138" fill="#173d4d"/>
  <g clip-path="url(#paintClip)">
    <circle cx="352" cy="112" r="17" fill="#efe3c2"/>
    ${[0, 1, 2, 3].map((i) => `<path d="M196 ${168 + i * 15} q 26 -13 52 0 t 52 0 t 52 0 t 52 0" fill="none" stroke="#7fd4c9" stroke-width="3" opacity="${.85 - i * .16}"/>`).join("")}
    ${[[238, "2"], [294, "7"], [348, "4"]].map(([x, n]) => `
      <polygon points="${x - 17},168 ${x + 17},168 ${x + 10},180 ${x - 10},180" fill="#2c2114"/>
      <line x1="${x}" y1="168" x2="${x}" y2="112" stroke="#e8dfc8" stroke-width="2.5"/>
      <polygon points="${x},112 ${x},158 ${x + 24},158" fill="#efe3c2"/>
      <text x="${x + 8}" y="146" text-anchor="middle" font-size="27" font-weight="bold" fill="#7a2d1a" font-family="Georgia">${n}</text>`).join("")}
  </g>
  <text x="294" y="246" text-anchor="middle" font-size="13" fill="#e8cf8a" font-family="Georgia" font-style="italic">“Three Ships” — sails 2 · 7 · 4</text></g>`)}

<!-- keeper's note, pinned where you cannot miss it -->
${hotspot("note", "The keeper's note", 410, 286, 104, 84, `
  <g transform="rotate(-3 462 328)"><rect x="412" y="288" width="100" height="80" fill="#e9dcba" stroke="#b8a678"/>
  <circle cx="462" cy="296" r="5" fill="#b4452f"/>
  <text x="462" y="318" text-anchor="middle" font-size="13" fill="#3a2c16" font-family="Georgia">Mind the</text>
  <text x="462" y="336" text-anchor="middle" font-size="13" fill="#3a2c16" font-family="Georgia">order of</text>
  <text x="462" y="354" text-anchor="middle" font-size="13" font-weight="bold" fill="#7a2d1a" font-family="Georgia">things.</text></g>`)}

<!-- porthole + tide gauge -->
${hotspot("porthole", "Porthole — the ninth tide", 372, 70, 196, 196, `
  <circle cx="470" cy="168" r="98" fill="#241708"/>
  <g clip-path="url(#portClip)">
    <rect x="384" y="82" width="172" height="172" fill="#0e2c3d"/>
    <circle cx="516" cy="116" r="21" fill="#efe3c2"/><circle cx="508" cy="110" r="18" fill="#0e2c3d" opacity=".35"/>
    ${[[420, 104], [446, 92], [492, 138], [414, 140]].map(([x, y]) => `<text x="${x}" y="${y}" font-size="13" fill="#cfe8e2">✦</text>`).join("")}
    <rect x="384" y="${tideY}" width="172" height="${254 - tideY}" fill="url(#sea)"/>
    <g class="sea-lines">${[0, 1, 2].map((i) => `<path d="M384 ${tideY + 12 + i * 20} q 23 -10 46 0 t 46 0 t 46 0 t 46 0 t 46 0" fill="none" stroke="#7fd4c9" stroke-width="3" opacity="${.9 - i * .25}"/>`).join("")}</g>
    <polygon points="438,${tideY - 4} 478,${tideY - 4} 468,${tideY + 8} 448,${tideY + 8}" fill="#10161a"/>
    <line x1="458" y1="${tideY - 4}" x2="458" y2="${tideY - 34}" stroke="#e8dfc8" stroke-width="2"/>
  </g>
  <circle cx="470" cy="168" r="90" fill="none" stroke="url(#brass)" stroke-width="11"/>
  ${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<circle cx="${470 + 90 * Math.cos(a)}" cy="${168 + 90 * Math.sin(a)}" r="5" fill="#8a6d2f"/>`; }).join("")}`)}
${hotspot("gauge", "Tide gauge — 3 · 8 · 1", 576, 92, 44, 190, `
  <rect x="580" y="92" width="36" height="190" rx="6" fill="#241708" stroke="url(#brass)" stroke-width="3"/>
  ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<text x="598" y="${282 - n * 19}" text-anchor="middle" font-size="14" font-weight="${[3, 8, 1].includes(n) ? "bold" : "normal"}" fill="${[3, 8, 1].includes(n) ? "#ffd97a" : "#9b8f74"}" font-family="Georgia">${n}</text>`).join("")}
  <rect x="584" y="${282 - Math.min(9, 2 + s.tide / 4) * 19}" width="28" height="4" fill="#7fd4c9"/>`)}

<!-- wall clock -->
${hotspot("clock", s.flags.clockSet ? "Clock — singing 8:47" : "Clock — stopped", 664, 78, 118, 150, `
  <circle cx="723" cy="140" r="56" fill="#efe3c2" stroke="#5a4226" stroke-width="9"/>
  ${[12, 3, 6, 9].map((n) => { const a = (n / 12) * Math.PI * 2 - Math.PI / 2; return `<text x="${723 + 40 * Math.cos(a)}" y="${146 + 40 * Math.sin(a)}" text-anchor="middle" font-size="17" fill="#4a3a20" font-family="Georgia">${n}</text>`; }).join("")}
  <line x1="723" y1="140" x2="${723 + 30 * Math.sin((s.clock.hour % 12) / 12 * Math.PI * 2)}" y2="${140 - 30 * Math.cos((s.clock.hour % 12) / 12 * Math.PI * 2)}" stroke="#2c2114" stroke-width="6" stroke-linecap="round"/>
  <line x1="723" y1="140" x2="${723 + 44 * Math.sin(s.clock.minute / 60 * Math.PI * 2)}" y2="${140 - 44 * Math.cos(s.clock.minute / 60 * Math.PI * 2)}" stroke="#7a2d1a" stroke-width="4" stroke-linecap="round"/>
  <circle cx="723" cy="140" r="5" fill="#8a6d2f"/>
  <text x="723" y="222" text-anchor="middle" font-size="14" fill="${s.flags.clockSet ? "#5fae7a" : "#9b8f74"}" font-family="Georgia">${s.flags.clockSet ? "♪ 8:47 ♪" : "stopped…"}</text>`)}

<!-- chart + mirror -->
${hotspot("map", "Chart of the rock", 806, 84, 104, 128, `
  <rect x="806" y="84" width="104" height="128" fill="#d9c9a0" stroke="#8a6d2f" stroke-width="3"/>
  <path d="M816 190 q 24 -60 44 -66 q 26 -8 40 30" fill="none" stroke="#33506e" stroke-width="3"/>
  <path d="M816 200 q 40 -26 84 -14" fill="none" stroke="#b4452f" stroke-width="3" stroke-dasharray="6 4"/>
  <text x="858" y="120" text-anchor="middle" font-size="20">🧭</text>
  <text x="858" y="206" text-anchor="middle" font-size="11" fill="#7a2d1a" font-family="Georgia">out, if you must</text>`)}
${hotspot("mirror", "Mirror", 806, 238, 84, 118, `
  <ellipse cx="848" cy="297" rx="40" ry="58" fill="#9fc4c9" opacity=".75" stroke="url(#brass)" stroke-width="6"/>
  <path d="M824 262 q 20 30 8 66" stroke="#ffffff" stroke-width="7" fill="none" opacity=".5" stroke-linecap="round"/>
  <text x="848" y="304" text-anchor="middle" font-size="15" fill="#23404a" font-family="Georgia" transform="scale(-1 1) translate(-1696 0)">candle…</text>`)}

<!-- desk with drawer, radio, candle, lens -->
${hotspot("desk", s.flags.drawerOpen ? "Desk drawer — open" : "Desk — locked drawer", 176, 392, 300, 150, `
  <rect x="176" y="428" width="300" height="20" fill="#4a3823"/>
  <rect x="192" y="448" width="268" height="94" fill="#33240f"/>
  <rect x="216" y="462" width="220" height="52" fill="${s.flags.drawerOpen ? "#171208" : "#241708"}" stroke="#c9a24b" stroke-width="2"/>
  ${s.flags.drawerOpen ? `<text x="326" y="496" text-anchor="middle" font-size="24">🪛 🔌</text>` :
    `<circle cx="326" cy="488" r="11" fill="none" stroke="url(#brass)" stroke-width="4"/><text x="326" y="494" text-anchor="middle" font-size="13" fill="#ffd97a">🔒</text>`}
  <rect x="196" y="542" width="18" height="34" fill="#241708"/><rect x="438" y="542" width="18" height="34" fill="#241708"/>`)}
${hotspot("radio", "Radio — “…nine…”", 196, 336, 104, 58, `
  <rect x="198" y="348" width="100" height="48" rx="7" fill="#3a2c16" stroke="#171208" stroke-width="3"/>
  <circle cx="224" cy="372" r="15" fill="#171208"/><circle cx="224" cy="372" r="15" fill="none" stroke="#c9a24b"/>
  <rect x="248" y="360" width="40" height="10" fill="${power ? "#6fe3a5" : "#5e2a1a"}"/>
  <line x1="288" y1="348" x2="322" y2="306" stroke="#c9a24b" stroke-width="3"/>
  <text x="248" y="390" text-anchor="middle" font-size="12" fill="#e8cf8a" font-family="Georgia">…nine…</text>`)}
${hotspot("candle", s.flags.candleLit ? "Candle — lit" : "Candle — unlit", 322, 330, 56, 66, `
  ${s.flags.candleLit ? `<circle cx="350" cy="344" r="34" fill="url(#lampGlow)"/><ellipse cx="350" cy="346" rx="6" ry="13" fill="#ffd97a"/>` : ""}
  <rect x="341" y="356" width="18" height="38" fill="#efe3c2"/><rect x="332" y="392" width="36" height="6" fill="url(#brass)"/>`)}
${hotspot("lensSpot", "Reading lens", 396, 356, 62, 40, `
  <circle cx="420" cy="372" r="17" fill="#bfe0e6" opacity=".55" stroke="url(#brass)" stroke-width="4"/>
  <line x1="433" y1="384" x2="452" y2="398" stroke="#5a4226" stroke-width="6" stroke-linecap="round"/>`, !!s.items.lens)}

<!-- fuse box -->
${hotspot("fusebox", power ? "Fuse box — power ON" : "Fuse box — dead", 512, 330, 92, 128, `
  <rect x="516" y="334" width="84" height="120" rx="8" fill="#2c3436" stroke="#10161a" stroke-width="4"/>
  <rect x="528" y="348" width="60" height="34" fill="#10161a"/>
  <circle cx="558" cy="365" r="10" fill="${power ? "#6fe3a5" : "#b4452f"}"/>
  ${power ? `<text x="558" y="370" text-anchor="middle" font-size="13" fill="#0b1f16">⚡</text>` : `<text x="558" y="370" text-anchor="middle" font-size="13" fill="#fff">✕</text>`}
  <text x="558" y="410" text-anchor="middle" font-size="14" fill="#e8dfc8" font-family="Georgia">FUSES</text>
  <text x="558" y="434" text-anchor="middle" font-size="13" fill="${power ? "#5fae7a" : "#b4452f"}" font-family="Georgia">${power ? "POWER ON" : "NO POWER"}</text>`)}

<!-- safe with dial -->
${hotspot("safe", s.flags.safeOpen ? "Safe — open" : "Safe — dial 0–9", 52, 440, 150, 150, `
  <rect x="56" y="444" width="142" height="142" rx="12" fill="#232a2c" stroke="#0c1113" stroke-width="5"/>
  <rect x="68" y="456" width="118" height="118" rx="9" fill="${s.flags.safeOpen ? "#0c1113" : "#2e383b"}" stroke="#4a5a5e"/>
  ${s.flags.safeOpen ? `<text x="127" y="524" text-anchor="middle" font-size="38">🔱</text>` : `
  <circle cx="127" cy="512" r="40" fill="#171d1f" stroke="url(#brass)" stroke-width="5"/>
  ${[0, 3, 5, 8].map((n) => { const a = n / 10 * Math.PI * 2 - Math.PI / 2; return `<text x="${127 + 29 * Math.cos(a)}" y="${518 + 29 * Math.sin(a)}" text-anchor="middle" font-size="14" fill="#e8dfc8" font-family="Georgia">${n}</text>`; }).join("")}
  <line x1="127" y1="512" x2="127" y2="480" stroke="#ffd97a" stroke-width="4"/>
  <circle cx="127" cy="512" r="8" fill="url(#brass)"/>`}
  <text x="127" y="606" text-anchor="middle" font-size="14" fill="#c9a24b" font-family="Georgia">SAFE · dial</text>`)}

<!-- chest -->
${hotspot("chest", s.flags.chestOpen ? "Chest — open" : "Sea chest — shut fast", 496, 462, 196, 118, `
  <path d="M500 506 q 94 -52 188 0 l 0 14 l -188 0 z" fill="#4a3823" stroke="#241708" stroke-width="3"/>
  <rect x="500" y="518" width="188" height="58" fill="#3a2a16" stroke="#241708" stroke-width="3"/>
  ${[524, 594, 664].map((x) => `<rect x="${x}" y="472" width="10" height="104" fill="#8a6d2f" opacity=".85"/>`).join("")}
  ${s.flags.chestOpen ? `<text x="594" y="512" text-anchor="middle" font-size="30">⚙️ 🗝️ 📖</text>` :
    `<rect x="578" y="500" width="32" height="36" rx="6" fill="url(#brass)"/><text x="594" y="526" text-anchor="middle" font-size="18">🔒</text>`}
  <text x="594" y="600" text-anchor="middle" font-size="14" fill="#c9a24b" font-family="Georgia">SEA CHEST</text>`)}

<!-- pipes + valve -->
<g><path d="M700 560 L700 430 q 0 -24 24 -24 L806 406" fill="none" stroke="#5a6a6e" stroke-width="17"/>
<path d="M700 560 L700 430 q 0 -24 24 -24 L806 406" fill="none" stroke="#84969c" stroke-width="6" opacity=".6"/>
<circle class="drip" cx="724" cy="452" r="4" fill="#7fd4c9"/></g>
${hotspot("valve", "Valve wheel", 664, 452, 76, 76, `
  <circle cx="702" cy="490" r="30" fill="none" stroke="#b4452f" stroke-width="8"/>
  ${[0, 60, 120].map((d) => `<line x1="702" y1="490" x2="${702 + 28 * Math.cos(d * Math.PI / 180)}" y2="${490 + 28 * Math.sin(d * Math.PI / 180)}" stroke="#b4452f" stroke-width="6"/>`).join("")}
  <circle cx="702" cy="490" r="8" fill="#7a2d1a"/>`)}

<!-- oil can + matches on the floor shelf -->
${hotspot("shelf", "Shelf — oil & matches", 726, 512, 150, 66, `
  <rect x="726" y="556" width="150" height="10" fill="#33240f"/>
  <text x="762" y="550" text-anchor="middle" font-size="34">🫗</text>
  <text x="828" y="550" text-anchor="middle" font-size="30">🔥</text>`)}

<!-- THE DOOR: three locks, keypad, tide wheel -->
<g id="door-group" ${doorOpen ? 'style="transform-origin:946px 360px;animation:door-creak 2.4s forwards"' : ""}>
<rect x="930" y="64" width="316" height="512" rx="14" fill="#171208"/>
<rect x="944" y="78" width="288" height="484" rx="10" fill="url(#doorGrad)" stroke="#241708" stroke-width="4"/>
${[990, 1060, 1130, 1196].map((x) => `<line x1="${x}" y1="84" x2="${x}" y2="556" stroke="#24170888" stroke-width="4"/>`).join("")}
<rect x="944" y="150" width="288" height="16" fill="#2c3436"/><rect x="944" y="452" width="288" height="16" fill="#2c3436"/>
<circle cx="1088" cy="140" r="34" fill="#0e2c3d" stroke="url(#brass)" stroke-width="6"/>
<path d="M1058 148 q 15 -10 30 0 t 30 0" fill="none" stroke="#7fd4c9" stroke-width="3"/>
<text x="1088" y="110" text-anchor="middle" font-size="20" font-weight="bold" letter-spacing="3" fill="#e8cf8a" font-family="Georgia">THE DOOR · 3 LOCKS</text>
${lockBadge(982, 200, 1, "Brass key", s.locks.brass)}
${lockBadge(982, 244, 2, "Keypad code", s.locks.keypad)}
${lockBadge(982, 288, 3, "Tide wheel", s.locks.wheel)}
</g>
${hotspot("doorKey", s.locks.brass ? "Lock 1 — open ✓" : "Lock 1 — brass keyhole", 956, 320, 104, 96, `
  <circle cx="1008" cy="356" r="26" fill="#171208" stroke="url(#brass)" stroke-width="5"/>
  <text x="1008" y="368" text-anchor="middle" font-size="26">${s.locks.brass ? "🗝️" : "🔑"}</text>
  <text x="1008" y="404" text-anchor="middle" font-size="13" fill="#e8cf8a" font-family="Georgia">LOCK 1</text>`)}
${hotspot("keypad", s.locks.keypad ? "Lock 2 — open ✓" : power ? "Lock 2 — keypad" : "Lock 2 — keypad (dark)", 1076, 306, 140, 150, `
  <rect x="1082" y="310" width="128" height="142" rx="10" fill="#23211d" stroke="#5a5344" stroke-width="3"/>
  <rect x="1094" y="320" width="104" height="26" rx="5" fill="${power ? "#0b1f16" : "#141210"}"/>
  <text x="1146" y="340" text-anchor="middle" font-size="17" fill="${s.locks.keypad ? "#b6ffd2" : power ? "#6fe3a5" : "#4a4438"}" font-family="Courier New">${s.locks.keypad ? "OPEN" : power ? "· · · ·" : "— — — —"}</text>
  ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n, i) => {
    const x = 1102 + (i % 3) * 38, y = 356 + Math.floor(i / 3) * 32;
    return `<rect x="${x}" y="${y}" width="30" height="26" rx="5" fill="#3d3a34" stroke="#5a5344"/><text x="${x + 15}" y="${y + 19}" text-anchor="middle" font-size="15" fill="#f2e7c8" font-family="Georgia">${n}</text>`;
  }).join("")}
  <text x="1146" y="470" text-anchor="middle" font-size="13" fill="#e8cf8a" font-family="Georgia">LOCK 2 · KEYPAD</text>`)}
${hotspot("wheel", s.locks.wheel ? "Lock 3 — open ✓" : "Lock 3 — tide wheel", 956, 462, 260, 104, `
  <circle cx="1018" cy="514" r="42" fill="none" stroke="url(#brass)" stroke-width="10"/>
  ${[0, 45, 90, 135].map((d) => `<line x1="${1018 - 40 * Math.cos(d * Math.PI / 180)}" y1="${514 - 40 * Math.sin(d * Math.PI / 180)}" x2="${1018 + 40 * Math.cos(d * Math.PI / 180)}" y2="${514 + 40 * Math.sin(d * Math.PI / 180)}" stroke="#c9a24b" stroke-width="7"/>`).join("")}
  <circle cx="1018" cy="514" r="11" fill="#8a6d2f"/>
  <text x="1082" y="506" font-size="16" fill="#e8dfc8" font-family="Georgia">TIDE WHEEL</text>
  <text x="1082" y="530" font-size="13" fill="#9b8f74" font-family="Georgia">${s.flags.crankFitted ? "crank fitted — turn it" : "socket empty — needs a crank"}</text>`)}
${doorOpen ? `<rect x="944" y="78" width="288" height="484" fill="#cfe8e2" opacity=".28"/>
  <text x="1088" y="330" text-anchor="middle" font-size="34" fill="#ffffff" font-family="Georgia">🌅 OUT</text>` : ""}
<path d="M930 576 q 80 -16 158 0 t 158 0 l 0 10 l -316 0 z" fill="#1d5a6b" opacity=".75"/>

<!-- telescope on its tripod, aimed at the porthole stars -->
${hotspot("telescope", "Telescope — nine stars", 612, 300, 96, 120, `
  <g transform="rotate(-24 660 340)">
    <rect x="612" y="328" width="96" height="24" rx="11" fill="#5a4226" stroke="url(#brass)" stroke-width="3"/>
    <rect x="688" y="332" width="22" height="16" rx="5" fill="url(#brass)"/>
    <circle cx="618" cy="340" r="10" fill="#9fc4c9" opacity=".85"/>
  </g>
  <path d="M652 356 L624 424 M660 358 L660 426 M668 356 L696 424" stroke="#33240f" stroke-width="7" stroke-linecap="round"/>
  <text x="660" y="444" text-anchor="middle" font-size="13" fill="#c9a24b" font-family="Georgia">✨ nine stars</text>`)}

<!-- barometer, needle fallen past storm -->
${hotspot("barometer", "Barometer — falling", 790, 368, 62, 96, `
  <rect x="796" y="372" width="50" height="88" rx="24" fill="#33240f" stroke="url(#brass)" stroke-width="3"/>
  <circle cx="821" cy="404" r="19" fill="#efe3c2"/>
  <line x1="821" y1="404" x2="808" y2="392" stroke="#b4452f" stroke-width="3.5" stroke-linecap="round"/>
  <circle cx="821" cy="404" r="3.5" fill="#8a6d2f"/>
  <text x="821" y="444" text-anchor="middle" font-size="10" fill="#e8cf8a" font-family="Georgia">NINTH</text>`)}

<!-- keeper's coat on its hook -->
${hotspot("coat", "Keeper's coat", 884, 300, 44, 128, `
  <circle cx="906" cy="306" r="5" fill="url(#brass)"/>
  <path d="M890 316 q 16 -12 32 0 l 6 104 q -22 10 -44 0 z" fill="#2e4638" stroke="#16241c" stroke-width="3"/>
  <rect x="892" y="380" width="12" height="16" fill="#243a2e"/><rect x="908" y="380" width="12" height="16" fill="#243a2e"/>
  <text x="906" y="352" text-anchor="middle" font-size="17">🧥</text>`)}

<!-- kettle steaming on the shelf -->
${hotspot("kettle", "Kettle — still warm", 748, 462, 64, 52, `
  <g class="steam"><path d="M772 470 q -6 -14 2 -24" stroke="#cfe8e2" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/>
  <path d="M788 470 q 6 -14 -2 -24" stroke="#cfe8e2" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"/></g>
  <ellipse cx="780" cy="496" rx="26" ry="17" fill="#4a5a5e" stroke="#232a2c" stroke-width="3"/>
  <path d="M758 490 q -16 -4 -18 -16" fill="none" stroke="#4a5a5e" stroke-width="6" stroke-linecap="round"/>
  <path d="M762 482 q 18 -16 36 0" fill="none" stroke="#232a2c" stroke-width="4"/>`)}

<!-- rug: something small and brass beneath -->
${hotspot("rug", s.items.brassMoth ? "Rug — chalk arrow" : "Rug — a lump beneath", 330, 632, 430, 84, `
  <polygon points="352,646 738,646 792,704 298,704" fill="none" stroke="#ffd97a55" stroke-width="2" stroke-dasharray="7 6"/>
  ${s.items.brassMoth ? "" : `<text x="640" y="682" font-size="21" opacity=".9">🦋</text>`}
  <text x="546" y="664" text-anchor="middle" font-size="13" fill="#e8cf8a99" font-family="Georgia">ninety years of pacing</text>`)}

<!-- rain on the porthole glass, lighthouse beam sweeping past -->
<g clip-path="url(#portClip)">
  <polygon class="beam" points="470,168 560,96 574,132" fill="#ffdf9e" opacity=".20"/>
  ${Array.from({ length: 12 }, (_, i) => `<line class="rain" x1="${398 + i * 13}" y1="${92 + (i % 4) * 18}" x2="${392 + i * 13}" y2="${112 + (i % 4) * 18}" stroke="#bfe0e6" stroke-width="2" opacity=".55" style="animation-delay:${(i * 0.23).toFixed(2)}s"/>`).join("")}
  <path d="M410 120 q 10 -9 20 0 q 10 -9 20 0" fill="none" stroke="#0c1113" stroke-width="3" opacity=".8"/>
</g>
<!-- tide water flooding the floorboards: higher with every lock opened -->
<g pointer-events="none">
<path d="M0 ${floodY} q 110 -22 220 0 t 220 0 t 220 0 t 220 0 t 220 0 t 220 0 l 0 ${724 - floodY} l -1280 0 z" fill="#14606e" opacity="${0.40 + Math.min(0.30, s.tide * 0.018)}"/>
<path d="M0 ${floodY + 26} q 110 -18 220 0 t 220 0 t 220 0 t 220 0 t 220 0 t 220 0 l 0 ${698 - floodY} l -1280 0 z" fill="#0d4756" opacity=".45"/>
<path d="M0 ${floodY} q 110 -22 220 0 t 220 0 t 220 0 t 220 0 t 220 0 t 220 0" fill="none" stroke="#a8e6dc" stroke-width="6" opacity=".95"/>
<path d="M0 ${floodY + 30} q 110 -16 220 0 t 220 0 t 220 0 t 220 0 t 220 0 t 220 0" fill="none" stroke="#7fd4c9" stroke-width="3" opacity=".55"/>
${[140, 330, 540, 760, 980, 1180].map((x, i) => `<ellipse cx="${x}" cy="${floodY + 14 + (i % 3) * 22}" rx="${64 + (i % 2) * 30}" ry="8" fill="#dff7f1" opacity=".28"/>`).join("")}
${[210, 470, 690, 900, 1100].map((x, i) => `<circle cx="${x}" cy="${floodY + 44 + (i % 3) * 26}" r="${4 + (i % 3) * 2}" fill="none" stroke="#bfe8e2" stroke-width="2" opacity=".6"/>`).join("")}
<rect x="34" y="${floodY - 46}" width="206" height="38" rx="19" fill="#0b2b33ee" stroke="#7fd4c9" stroke-width="2.5"/>
<text x="137" y="${floodY - 20}" text-anchor="middle" font-size="23" font-weight="bold" fill="#dff7f1" font-family="Georgia">🌊 TIDE ${s.tide} ▲</text>
</g>
<!-- jars, bottles and hanging keys: a lived-in room -->
<g opacity=".92">${[0, 1, 2].map((i) => `<rect x="${852 + i * 24}" y="${470 - (i % 2) * 8}" width="16" height="${30 + (i % 2) * 8}" rx="4" fill="${["#33506e", "#1f6f6b", "#6e3a2a"][i]}" stroke="#00000066"/>`).join("")}
<rect x="846" y="502" width="84" height="7" fill="#33240f"/></g>
<g><line x1="180" y1="252" x2="180" y2="282" stroke="#8a6d2f" stroke-width="2"/>
<text x="180" y="304" text-anchor="middle" font-size="20">🗝️</text>
<line x1="204" y1="252" x2="204" y2="274" stroke="#8a6d2f" stroke-width="2"/>
<text x="204" y="294" text-anchor="middle" font-size="16">🔑</text></g>

<!-- dust in the lamplight -->
${Array.from({ length: 16 }, (_, i) => `<circle class="dust" cx="${240 + (i * 61) % 820}" cy="${180 + (i * 47) % 330}" r="${1.6 + (i % 3)}" fill="#ffdf9e" style="animation-delay:${(i * 0.9).toFixed(1)}s"/>`).join("")}
<rect width="1280" height="720" fill="none" stroke="#000" stroke-width="26" opacity=".45"/>
<!-- mechanism banner: one causal line, readable in three seconds -->
<g pointer-events="none">
  <rect x="205" y="2" width="870" height="64" rx="12" fill="#0b1414f2" stroke="#c9a24b" stroke-width="3"/>
  <text x="640" y="47" text-anchor="middle" font-size="43" font-weight="bold" letter-spacing="2" fill="#ffd97a" font-family="Georgia">🌊 EVERY LOCK RAISES THE TIDE 🌊</text>
</g>
${locksOpenCount > 0 && !doorOpen ? `
<!-- the cost of progress, stated where the water answers -->
<g pointer-events="none">
  <rect x="185" y="584" width="510" height="54" rx="27" fill="#0b2b33f2" stroke="#7fd4c9" stroke-width="3"/>
  <text x="440" y="620" text-anchor="middle" font-size="26" font-weight="bold" fill="#dff7f1" font-family="Georgia">🔓 ${locksOpenCount}/3 LOCKS OPEN → TIDE +${locksOpenCount * 3} ▲▲▲</text>
</g>` : ""}
</svg>`;
}
