// panels.js — close-ups: books, keypad, safe dial, clock, fuse box,
// chest, wheel and the door's final choice. Each answers at once:
// a click has weight, a wrong code shakes, a right one sings.

import { BOOKS, BOOK_ORDER, BOOK_RIDDLE, CLUES, ITEMS } from "./story.js";
import { sfx } from "./audio.js";
import { checkClock, checkKeypad, checkSafe, checkWheel, give, has, learn, progress } from "./puzzles.js";

let el = null;
export function mountPanel(node) { el = node; }
export function closePanel() { if (el) { el.hidden = true; el.innerHTML = ""; } }
export function panelOpen() { return el && !el.hidden; }

function card(title, sub, body, art = "") {
  el.hidden = false;
  el.innerHTML = `<div class="card">${art ? `<div class="panel-art ${art}"></div>` : ""}<h2>${title}</h2><div class="sub">${sub}</div>${body}
    <div class="close-row"><button data-close>← Back to the room</button></div></div>`;
  el.querySelector("[data-close]").onclick = () => { sfx.click(); closePanel(); };
  return el.querySelector(".card");
}
function clueCard(ctx, clueId, extra = "") {
  const c = CLUES[clueId];
  const fresh = learn(ctx.s, clueId);
  const cardEl = card(c.title, fresh ? "✎ Copied into your journal." : "Already in your journal.",
    `<div class="clue-note">${c.text}</div>${extra}`);
  ctx.rerender();
  return cardEl;
}
function takeRow(ctx, ids, note) {
  const missing = ids.filter((id) => !has(ctx.s, id));
  if (!missing.length) return `<p>${note}</p>`;
  return `<div class="row">${missing.map((id) =>
    `<button data-take="${id}">Take ${ITEMS[id].icon} ${ITEMS[id].name}</button>`).join("")}</div>`;
}
function wireTake(ctx, cardEl, after) {
  cardEl.querySelectorAll("[data-take]").forEach((b) => b.onclick = () => {
    give(ctx.s, b.dataset.take); sfx.pick();
    ctx.toast(`Picked up: ${ITEMS[b.dataset.take].name}`);
    ctx.say(`<span class="who">You</span> — ${ITEMS[b.dataset.take].blurb}`);
    if (after) after(b.dataset.take);
    ctx.rerender(); closePanel();
  });
}

export function openNote(ctx) { sfx.click(); clueCard(ctx, "note"); }
export function openPainting(ctx) {
  sfx.click();
  if (!ctx.s.flags.paintingTilted) {
    ctx.s.flags.paintingTilted = true; progress(ctx.s);
    ctx.say("The painting tilts on one hook. Behind it, dust — and the sails were never hiding. <b>2 · 7 · 4</b>, in plain sight all along.");
  }
  clueCard(ctx, "painting");
}
export function openGauge(ctx) { sfx.click(); clueCard(ctx, "tideGauge"); }
export function openMap(ctx) { sfx.click(); clueCard(ctx, "map"); }
export function openMirror(ctx) { sfx.click(); clueCard(ctx, "mirror"); }
export function openPorthole(ctx) {
  sfx.splash();
  card("The porthole", "The ninth tide, climbing the glass.",
    `<p>Black water, a white moon, and one small boat riding it out beyond the rock.
     The waterline is higher than when you came in. It is patient. You should not be.</p>
     <p>Beside the glass, the <b>tide gauge</b> ticks up another finger's width.</p>`);
}

export function openBooks(ctx) {
  sfx.book();
  const s = ctx.s;
  if (s.flags.drawerOpen) {
    card("The bookshelf", "Six books, shelved by the sea's own order.",
      `<p>The drawer already trusts you. The books settle back like gulls on a rail.</p>`);
    return;
  }
  let pulled = [];
  const cardEl = card("The bookshelf", BOOK_RIDDLE, `
    <div class="books">${BOOKS.map((b) =>
      `<div class="book" data-book="${b.id}" title="${b.title}" style="background:${b.color};height:${b.h}px">${b.glyph}<br><small style="font-size:11px">${b.title}</small></div>`).join("")}</div>
    <p id="book-status" style="text-align:center">Pull four, in the sea's order.</p>`);
  let bookLocked = false;
  cardEl.querySelectorAll("[data-book]").forEach((node) => node.onclick = () => {
    const id = node.dataset.book;
    if (bookLocked || pulled.includes(id)) return;
    pulled.push(id); node.classList.add("picked"); sfx.book(); ctx.s.moves++;
    const status = cardEl.querySelector("#book-status");
    if (BOOK_ORDER[pulled.length - 1] !== id) {
      sfx.locked(); status.innerHTML = "A dull <i>thunk</i> from the desk. Wrong order — the books slide home.";
      cardEl.classList.add("shake"); bookLocked = true;
      setTimeout(() => { pulled = []; bookLocked = false; cardEl.querySelectorAll(".book").forEach((b) => b.classList.remove("picked")); cardEl.classList.remove("shake"); }, 650);
      return;
    }
    status.textContent = `The desk clicks, deep inside. (${pulled.length} of 4)`;
    if (pulled.length === BOOK_ORDER.length) {
      s.flags.drawerOpen = true; progress(s); sfx.unlock(); sfx.drawer();
      ctx.toast("Somewhere in the desk, a lock lets go.");
      ctx.say("<span class=\"who\">The room</span> — rise, shine, break, warn. The drawer slides open on its own, an inch, like an invitation.");
      learn(s, "drawer"); ctx.rerender();
      setTimeout(() => openDesk(ctx), 900);
    }
  });
}

export function openDesk(ctx) {
  const s = ctx.s;
  if (!s.flags.drawerOpen) {
    sfx.locked();
    card("The desk", "A locked drawer, a brass plate, no keyhole.",
      `<p>The drawer has no keyhole — only the shelf above it, and the keeper's
       faith that you would read the room in order. <b>Books first.</b></p>`);
    return;
  }
  sfx.drawer();
  const cardEl = card("The open drawer", CLUES.drawer.text, takeRow(ctx, ["screwdriver", "fuse"], "Empty now, but for the label: <i>Power before pride.</i>"));
  learn(s, "drawer"); wireTake(ctx, cardEl);
}

export function openRadio(ctx) {
  const s = ctx.s; sfx.click();
  if (s.flags.radioTuned || has(s, "copperWire")) {
    const extra = has(s, "copperWire")
      ? `<p>The radio's guts are lighter now. The forecast still loops: <b>nine… nine…</b></p>`
      : `<p>Its back panel is loose. Inside: a bright coil of <b>copper wire</b>, exactly the sort a fuse box dreams of.</p>
         <div class="row"><button data-take="copperWire">Take 🧵 Copper wire</button></div>`;
    const cardEl = clueCard(ctx, "radio", extra);
    wireTake(ctx, cardEl);
    return;
  }
  // Tuning puzzle: drag through static to the frequency the room repeats.
  let freq = 91.7;
  const cardEl = card("The dead radio", "Static, and something inside it trying to be a voice. Tune slowly.", `
    <div class="radio-face">
      <div class="radio-dial"><span id="freq-read">91.7</span><small>MHz</small></div>
      <div class="static-bars" id="static-bars">${"<i></i>".repeat(18)}</div>
      <p id="radio-voice" class="radio-voice">…shhh… krrk… shhh…</p>
      <input type="range" id="freq" min="875" max="1080" step="1" value="917" aria-label="Radio frequency">
      <div class="freq-scale"><span>87.5</span><span>92</span><span>96</span><span>100</span><span>104</span><span>108</span></div>
    </div>
    <p class="sub" style="text-align:center">The keeper pencilled on the casing: “<i>she only speaks on her own number, twice</i>.”</p>`, "art-radio");
  const slider = cardEl.querySelector("#freq");
  const render = () => {
    freq = Number(slider.value) / 10;
    const dist = Math.abs(freq - 99.0);
    cardEl.querySelector("#freq-read").textContent = freq.toFixed(1);
    cardEl.querySelectorAll("#static-bars i").forEach((bar, i) => {
      const base = Math.max(8, 44 - dist * 9);
      bar.style.height = `${base * (0.45 + ((i * 37) % 10) / 14)}px`;
      bar.style.opacity = dist < 0.4 ? 1 : 0.45;
    });
    cardEl.querySelector("#radio-voice").innerHTML =
      dist < 0.05 ? "“…<b>nine</b>… the ninth tide… <b>nine</b>…” — clear as a bell."
      : dist < 1.2 ? "“…n—ne… the n—nth t—de…” — almost. Slower."
      : dist < 4 ? "…shhh… a voice, far under the static…"
      : "…shhh… krrk… shhh…";
  };
  slider.oninput = () => { sfx.dialTick(); render(); };
  slider.onchange = () => {
    s.moves++;
    if (Math.abs(freq - 99.0) < 0.05) {
      s.flags.radioTuned = true; progress(s); learn(s, "radio"); sfx.chime();
      ctx.toast("📻 99.0 — the forecast, clear: nine… nine…");
      ctx.say("<span class=\"who\">The radio</span> — “…<b>nine</b>… the ninth tide… <b>nine</b>…” The last digit of something is nine. And its back panel just came loose.");
      ctx.rerender(); setTimeout(() => openRadio(ctx), 800);
    }
  };
  render();
}

export function openTelescope(ctx) {
  const s = ctx.s; sfx.click();
  let focus = 30;
  const cardEl = card("The telescope", "Brass, salt-flecked, aimed through the porthole at nine stars.", `
    <div class="scope-view" id="scope-view">
      ${[[22, 30], [34, 18], [46, 36], [55, 22], [63, 40], [72, 26], [80, 44], [88, 30], [50, 55]]
        .map(([x, y], i) => `<span class="scope-star ${i === 8 ? "ninth" : ""}" style="left:${x}%;top:${y}%">✦</span>`).join("")}
      <span class="scope-moon">🌙</span>
    </div>
    <input type="range" id="focus" min="0" max="100" value="30" aria-label="Telescope focus">
    <p id="focus-note" class="sub" style="text-align:center">Blurred. Turn the focus ring until the ninth star stops swimming.</p>
    ${has(s, "starChart") ? "" : `<div class="row"><button id="take-chart" disabled>Take ✨ Star chart</button></div>`}`, "art-scope");
  const slider = cardEl.querySelector("#focus");
  const apply = () => {
    focus = Number(slider.value);
    const blur = Math.abs(focus - 72) / 9;
    cardEl.querySelector("#scope-view").style.filter = `blur(${blur.toFixed(1)}px) brightness(${1.15 - blur / 14})`;
    const sharp = Math.abs(focus - 72) <= 4;
    cardEl.querySelector("#focus-note").innerHTML = sharp
      ? "Sharp. <b>Nine stars</b>, and the ninth circled twice on the keeper's chart."
      : "Blurred. Turn the focus ring until the ninth star stops swimming.";
    const btn = cardEl.querySelector("#take-chart");
    if (btn) btn.disabled = !sharp;
    if (sharp && !s.flags.scopeSharp) {
      s.flags.scopeSharp = true; progress(s); learn(s, "telescope"); sfx.chime(); ctx.rerender();
    }
  };
  slider.oninput = () => { sfx.dialTick(); apply(); };
  const btn = cardEl.querySelector("#take-chart");
  if (btn) btn.onclick = () => {
    give(s, "starChart"); sfx.pick(); ctx.toast("Picked up: Star chart");
    ctx.say("<span class=\"who\">You</span> — nine stars, one circled twice. The room keeps saying the same last number.");
    ctx.rerender(); closePanel();
  };
  apply();
}

export function openLantern(ctx) { sfx.click(); clueCard(ctx, "lantern"); }
export function openBarometer(ctx) { sfx.click(); clueCard(ctx, "barometer"); }
export function openCoat(ctx) { sfx.click(); clueCard(ctx, "coat"); }
export function openKettle(ctx) { sfx.click(); clueCard(ctx, "kettle"); }
export function openRug(ctx) {
  const s = ctx.s; sfx.click();
  if (has(s, "brassMoth")) { clueCard(ctx, "rug"); return; }
  const cardEl = clueCard(ctx, "rug",
    `<div class="row"><button data-take="brassMoth">Take 🦋 Brass moth</button></div>`);
  wireTake(ctx, cardEl);
}

export function openFusebox(ctx) {
  const s = ctx.s;
  if (s.flags.power) {
    card("The fuse box", "Power, humming like a held note.",
      `<p>⚡ The keypad by the door glows green. The radio's forecast clears its throat.
       Somewhere, a clock that stopped is waiting to be told the time.</p>`);
    return;
  }
  if (!has(s, "screwdriver")) {
    sfx.locked();
    card("The fuse box", "Screwed shut. Dead as the radio.",
      `<p>Four flat-head screws and a smell of burnt ceramic. You need a
       <b>screwdriver</b> — and the desk drawer is where a keeper would keep one.</p>`);
    return;
  }
  const ready = has(s, "copperWire") && has(s, "fuse");
  const cardEl = card("The fuse box", "Open. One fuse is a blackened ruin.",
    `<p>The blown fuse comes out like a bad tooth. The slot wants a <b>spare fuse</b>,
     and the scorched lead wants <b>copper wire</b> to bridge it.</p>
     <p>${has(s, "fuse") ? "✓ Spare fuse in hand." : "✕ No spare fuse yet — check the drawer."}<br>
        ${has(s, "copperWire") ? "✓ Copper wire in hand." : "✕ No copper wire yet — the radio is full of it."}</p>
     <div class="row"><button id="fit-fuse" ${ready ? "" : "disabled"}>⚡ Fit wire + fuse</button></div>`);
  const btn = cardEl.querySelector("#fit-fuse");
  if (btn) btn.onclick = () => {
    s.flags.power = true; s.used.fuse = true; s.used.copperWire = true; progress(s);
    sfx.spark(); setTimeout(() => sfx.power(), 220);
    ctx.toast("⚡ Power restored — the keypad wakes.");
    ctx.say("<span class=\"who\">The room</span> — light steadies, the keypad by the door blinks green, and the radio says <b>nine</b> like it means it.");
    ctx.rerender(); closePanel();
  };
}

export function openClock(ctx) {
  const s = ctx.s; sfx.click();
  if (s.flags.clockSet) {
    card("The clock", "Singing softly at 8:47.",
      `<p>She ticks now, steady as a heartbeat, and the sea chest stands open
       because of it. ${CLUES.clockNote.text}</p>`);
    return;
  }
  learn(s, "clockNote");
  const draw = (cardEl) => {
    cardEl.querySelector(".hour").style.transform = `rotate(${(s.clock.hour % 12) * 30 + s.clock.minute * 0.5}deg)`;
    cardEl.querySelector(".minute").style.transform = `rotate(${s.clock.minute * 6}deg)`;
    cardEl.querySelector("#clock-read").textContent =
      `${s.clock.hour}:${String(s.clock.minute).padStart(2, "0")}`;
  };
  const cardEl = card("The stopped clock", CLUES.clockNote.text, `
    <div class="clockface">
      ${[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((n) => {
        const a = n / 12 * Math.PI * 2 - Math.PI / 2;
        return `<span class="tick" style="margin:${Math.sin(a) * 84}px 0 0 ${Math.cos(a) * 84}px">${n}</span>`;
      }).join("")}
      <div class="hand hour"></div><div class="hand minute"></div>
    </div>
    <p style="text-align:center;font-size:26px" id="clock-read"></p>
    <div class="row">
      <button data-step="h-1">Hour −</button><button data-step="h1">Hour +</button>
      <button data-step="m-1">Min −</button><button data-step="m1">Min +</button>
      <button data-step="m10">Min +10</button>
    </div>
    <div class="row"><button id="wind-clock">🔔 Wind her up</button></div>`);
  draw(cardEl);
  cardEl.querySelectorAll("[data-step]").forEach((b) => b.onclick = () => {
    const k = b.dataset.step; sfx.dialTick(); s.moves++;
    if (k === "h1") s.clock.hour = s.clock.hour % 12 + 1;
    if (k === "h-1") s.clock.hour = (s.clock.hour + 10) % 12 + 1;
    if (k === "m1") s.clock.minute = (s.clock.minute + 1) % 60;
    if (k === "m-1") s.clock.minute = (s.clock.minute + 59) % 60;
    if (k === "m10") s.clock.minute = (s.clock.minute + 10) % 60;
    draw(cardEl); ctx.rerender();
  });
  cardEl.querySelector("#wind-clock").onclick = () => {
    if (checkClock(s)) {
      s.flags.clockSet = true; s.flags.chestUnlocked = true; progress(s);
      sfx.chime(); ctx.toast("🔔 8:47 — she sings. The sea chest answers.");
      ctx.say("<span class=\"who\">The room</span> — four clear notes. Across the room, the sea chest's hasp springs open by itself.");
      ctx.rerender(); closePanel();
    } else {
      sfx.locked(); cardEl.classList.add("shake");
      ctx.say("A flat, wrong tick. She knows what time the light went out, even if you don't yet. Read what's scratched beneath her.");
      setTimeout(() => cardEl.classList.remove("shake"), 600);
    }
  };
}

export function openChest(ctx) {
  const s = ctx.s;
  if (!s.flags.chestUnlocked && !s.flags.chestOpen) {
    sfx.locked();
    card("The sea chest", "Shut fast. No keyhole — a hasp like a held breath.",
      `<p>Chalk on the lid, half worn away: “…<b>when she sings</b>…” Something in
       this room has to sing first. A clock, say, set to the hour the light went out.</p>`);
    return;
  }
  if (!s.flags.chestOpen) { s.flags.chestOpen = true; progress(s); sfx.creak(); learn(s, "chestNote"); }
  const cardEl = card("The sea chest", CLUES.chestNote.text,
    takeRow(ctx, ["crank", "brassKey", "logbook"], "Empty, but for chalk dust and the smell of tar."));
  wireTake(ctx, cardEl);
  ctx.rerender();
}

export function openSafe(ctx) {
  const s = ctx.s;
  if (s.flags.safeOpen) {
    const cardEl = card("The safe", CLUES.safeNote.text,
      takeRow(ctx, ["tideKey"], "Empty. The card remains: <i>Wheel last.</i>"));
    wireTake(ctx, cardEl); return;
  }
  let dial = 0; const seq = [];
  const cardEl = card("The safe", "A dial, 0–9. Three numbers, in the order a thumb wore them bright.", `
    <div class="combo-slots"><span id="c0">·</span><span id="c1">·</span><span id="c2">·</span></div>
    <div class="dial-wrap">
      <button id="dial-minus" style="font-size:26px">⟲</button>
      <div class="dial" id="dial">
        ${Array.from({ length: 10 }, (_, n) => {
          const a = n / 10 * Math.PI * 2 - Math.PI / 2;
          return `<span class="num" style="left:${50 + 40 * Math.cos(a)}%;top:${50 + 40 * Math.sin(a)}%">${n}</span>`;
        }).join("")}
        <div class="needle" id="needle"></div><div class="hub"></div>
      </div>
      <button id="dial-plus" style="font-size:26px">⟳</button>
    </div>
    <p style="text-align:center" id="dial-read">Dial at <b>0</b></p>
    <div class="row"><button id="dial-stop">⏺ Stop here</button><button id="dial-reset">Reset</button></div>`, "art-safe");
  const show = () => {
    cardEl.querySelector("#needle").style.transform = `rotate(${dial * 36 + 180}deg)`;
    cardEl.querySelector("#dial-read").innerHTML = `Dial at <b>${dial}</b>`;
    seq.forEach((n, i) => cardEl.querySelector(`#c${i}`).textContent = n);
  };
  cardEl.querySelector("#dial-plus").onclick = () => { dial = (dial + 1) % 10; sfx.dialTick(); show(); };
  cardEl.querySelector("#dial-minus").onclick = () => { dial = (dial + 9) % 10; sfx.dialTick(); show(); };
  cardEl.querySelector("#dial-reset").onclick = () => {
    seq.length = 0; [0, 1, 2].forEach((i) => cardEl.querySelector(`#c${i}`).textContent = "·"); sfx.click();
  };
  cardEl.querySelector("#dial-stop").onclick = () => {
    if (seq.length >= 3) return;
    seq.push(dial); sfx.dialStop(); s.moves++; show();
    if (seq.length < 3) return;
    if (checkSafe(seq)) {
      s.flags.safeOpen = true; progress(s); sfx.unlock(); sfx.thunk(); learn(s, "safeNote");
      ctx.toast("🔱 The safe swings open — the tide key.");
      ctx.say("<span class=\"who\">The room</span> — 3, 8, 1. The gauge's own numbers. Inside: a green-bright key and a card that says <b>wheel last</b>.");
      ctx.rerender(); setTimeout(() => openSafe(ctx), 700);
    } else {
      sfx.keyBad(); cardEl.classList.add("shake");
      ctx.say("The dial spins free and forgets everything. Three marks, worn bright — but in what order? The gauge remembers.");
      setTimeout(() => { seq.length = 0; [0, 1, 2].forEach((i) => cardEl.querySelector(`#c${i}`).textContent = "·"); cardEl.classList.remove("shake"); }, 650);
    }
  };
  show();
}

export function openKeypad(ctx) {
  const s = ctx.s;
  if (s.locks.keypad) { card("Lock 2 — keypad", "Open. Green and smug.", `<p>2·7·4·9. Sails and a forecast. The room told you both, in plain sight and on the air.</p>`); return; }
  if (!s.flags.power) {
    sfx.locked();
    card("Lock 2 — keypad", "Dark. No power, no numbers.",
      `<p>The keys are cold plastic. A label underneath: “<b>Power before pride.</b>”
       Feed the fuse box first — drawer, radio, fuse, in some order the room approves of.</p>`);
    return;
  }
  let code = "";
  const cardEl = card("Lock 2 — keypad", "Four digits. Three in plain sight, one on the air.", `
    <div class="readout" id="readout">_ _ _ _</div>
    <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, "C", 0, "⏎"].map((k) =>
      `<button data-key="${k}">${k}</button>`).join("")}</div>
    <p class="sub" style="text-align:center">⛵ sails 2 · 7 · 4 &nbsp;·&nbsp; 📻 the forecast's last word</p>`, "art-door");
  const readout = cardEl.querySelector("#readout");
  const show = (cls = "") => {
    readout.className = "readout " + cls;
    readout.textContent = (code.padEnd(4, "_")).split("").join(" ");
  };
  cardEl.querySelectorAll("[data-key]").forEach((b) => b.onclick = () => {
    const k = b.dataset.key; s.moves++;
    if (k === "C") { code = ""; sfx.click(); show(); return; }
    if (k === "⏎") {
      if (checkKeypad(code)) {
        s.locks.keypad = true; progress(s); sfx.keyGood(); show("good");
        ctx.toast("🔓 Lock 2 open — keypad accepted.");
        ctx.say("<span class=\"who\">The room</span> — 2·7·4·9. The second lock folds away like a wave deciding not to break.");
        ctx.rerender(); setTimeout(closePanel, 900);
      } else {
        sfx.keyBad(); show("bad"); cardEl.classList.add("shake");
        ctx.say("Red. The painting gave three digits and the radio gave one — but were they in that order?");
        setTimeout(() => { code = ""; show(); cardEl.classList.remove("shake"); }, 700);
      }
      return;
    }
    if (code.length < 4) { code += k; sfx.keyBeep(Number(k)); show(); }
  });
  show();
}

export function openDoorKey(ctx) {
  const s = ctx.s;
  if (s.locks.brass) { card("Lock 1 — brass key", "Open.", `<p>The brass key turns like it was oiled yesterday. Perhaps it was.</p>`); return; }
  if (s.selected === "brassKey" || has(s, "brassKey")) {
    s.locks.brass = true; s.used.brassKey = true; s.selected = null; progress(s);
    sfx.unlock(); ctx.toast("🔓 Lock 1 open — brass key.");
    ctx.say("<span class=\"who\">The room</span> — one lock down. The door is still a door, but it has started negotiating.");
    ctx.rerender(); closePanel(); return;
  }
  sfx.locked();
  card("Lock 1 — brass keyhole", "Teeth like a small skyline, waiting for its key.",
    `<p>No key in your pockets yet. A keeper keeps keys where the singing opens things —
     and something in this room sings when it's told the right time.</p>`);
}

export function openWheel(ctx) {
  const s = ctx.s;
  if (s.locks.wheel) { card("Lock 3 — tide wheel", "Open. It turns like a millpond now.", `<p>Left, right, left — against the tide, exactly as the card said.</p>`); return; }
  if (!s.locks.brass || !s.locks.keypad) {
    sfx.locked();
    card("Lock 3 — tide wheel", "Wheel last. The card in the safe was clear.",
      `<p>It will not even creak until the brass key and the keypad have had their say.
       <b>Key, then numbers, then wheel</b> — the order is the lock.</p>`);
    return;
  }
  if (!has(s, "crank") || !has(s, "tideKey")) {
    sfx.locked();
    card("Lock 3 — tide wheel", "A socket and a green keyhole, both empty.",
      `<p>${has(s, "crank") ? "✓ Crank in hand." : "✕ No crank — the sea chest keeps it."}<br>
          ${has(s, "tideKey") ? "✓ Tide key in hand." : "✕ No tide key — the safe keeps it, and the gauge keeps its numbers."}</p>`);
    return;
  }
  s.flags.crankFitted = true;
  const seq = [];
  const cardEl = card("Lock 3 — tide wheel", "Crank fitted, tide key in. Turn against the tide.", `
    <p style="text-align:center;font-size:22px" id="wheel-seq">— · — · —</p>
    <div class="row">
      <button id="turn-left" style="font-size:20px">⟲ Turn left</button>
      <button id="turn-right" style="font-size:20px">Turn right ⟳</button>
    </div>
    <p style="text-align:center" class="sub">Three turns. The safe card knew the way.</p>`);
  ctx.rerender();
  const turn = (dir) => {
    seq.push(dir); sfx.wheel(); s.moves++;
    cardEl.querySelector("#wheel-seq").textContent =
      seq.map((d) => d === "left" ? "⟲ left" : "right ⟳").join(" · ").padEnd(20, "·");
    if (seq.length < 3) return;
    if (checkWheel(seq)) {
      s.locks.wheel = true; s.used.crank = true; s.used.tideKey = true; progress(s);
      sfx.unlock(); sfx.thunk();
      ctx.toast("🔓 Lock 3 open — all three locks!");
      ctx.say("<span class=\"who\">The room</span> — left, right, left. The last lock lets go with a sound like the sea changing its mind.");
      ctx.rerender(); setTimeout(closePanel, 900);
    } else {
      sfx.keyBad(); cardEl.classList.add("shake");
      ctx.say("The wheel jams halfway and the tide knocks, once, politely. Against the tide — which way was that, exactly?");
      setTimeout(() => { seq.length = 0; cardEl.querySelector("#wheel-seq").textContent = "— · — · —"; cardEl.classList.remove("shake"); }, 700);
    }
  };
  cardEl.querySelector("#turn-left").onclick = () => turn("left");
  cardEl.querySelector("#turn-right").onclick = () => turn("right");
}

export function openShelf(ctx) {
  const s = ctx.s; sfx.click();
  const cardEl = card("The shelf by the pipes", "Oil for hinges, matches for candles.",
    takeRow(ctx, ["oilCan", "matchbox"], "Bare boards and a ring where the oil can stood."));
  wireTake(ctx, cardEl);
}
export function openCandle(ctx) {
  const s = ctx.s;
  if (s.flags.candleLit) {
    card("The candle", "Lit, and remembering things.",
      `<p>In its light the mirror's pencilled words read plainly, and the log's
       last page — if you carry it — might be worth reading before you go.</p>`);
    return;
  }
  if (!has(s, "matchbox")) {
    card("The candle", "Unlit. The lantern does the work; the candle does the remembering.",
      `<p>“<b>The candle remembers what the lantern forgets</b>,” says the mirror.
       You would need matches — a shelf by the pipes, perhaps.</p>`);
    return;
  }
  s.flags.candleLit = true; s.used.matchbox = true; progress(s); sfx.match();
  ctx.toast("🕯️ Candle lit.");
  ctx.say("<span class=\"who\">The room</span> — the flame stands up straight, and for a moment every shadow in the room points at the door.");
  ctx.rerender(); closePanel();
}
export function openLens(ctx) {
  const s = ctx.s;
  if (has(s, "lens")) { card("Reading lens", "In your pocket.", `<p>Small print confesses to it. The painting's sails, the gauge's marks — all legible now.</p>`); return; }
  const cardEl = card("Reading lens", "Left on the desk, exactly where a clue would want it.",
    takeRow(ctx, ["lens"], ""));
  wireTake(ctx, cardEl);
}
export function openValve(ctx) {
  sfx.wheel();
  card("The valve wheel", "It turns a quarter, complains, and turns back.",
    `<p>Whatever it drains, it drains somewhere else. The pipes knock twice —
     the room's way of saying <i>not this, not yet</i>. The door is the way out,
     and the door wants its three locks, in order.</p>`);
}
