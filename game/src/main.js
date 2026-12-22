// main.js — wiring: room clicks, inventory, journal, hints, save,
// difficulty, the rising tide, endings, and screenshot presets.

import { AMBIENT, CLUES, ENDINGS, INTRO, ITEMS } from "./story.js";
import { renderRoom } from "./scene.js";
import { newState, objective, hintReady, hintWaitSeconds, nextHint, locksOpen, score, has, progress, CHAIN, chainDone } from "./puzzles.js";
import * as panels from "./panels.js";
import { startAudio, sfx, isMuted, setMuted } from "./audio.js";

const $ = (id) => document.getElementById(id);
let s = newState("keeper");
let captionTimer = null, toastTimer = null, ambientIdx = 0;

const ctx = {
  get s() { return s; },
  say(html, holdMs = 9000) {
    const c = $("caption"); c.innerHTML = html;
    clearTimeout(captionTimer);
    captionTimer = setTimeout(() => { c.innerHTML = ""; }, holdMs);
  },
  toast(text) {
    const t = $("toast"); t.textContent = text; t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 3400);
  },
  rerender() { render(); },
};

function render() {
  $("room").innerHTML = renderRoom(s);
  $("objective").innerHTML = objective(s);
  document.querySelectorAll(".hotspot").forEach((node) => {
    node.addEventListener("click", () => onHotspot(node.dataset.action));
  });
  renderInventory();
  $("btn-hint").classList.toggle("ready", hintReady(s) && !s.ended);
  const chainEl = $("chain");
  if (chainEl) {
    const done = chainDone(s);
    chainEl.innerHTML = `<span class="chain-title">THE CHAIN ${done}/12 · 🌊 TIDE ${s.tide} ▲</span>` + CHAIN.map((c, i) => {
      const isDone = c.done(s);
      const isNext = !isDone && CHAIN.slice(0, i).every((p) => p.done(s));
      return `<span class="chain-step ${isDone ? "done" : isNext ? "next" : ""}" title="${c.label}">${c.icon}<small>${c.label}</small></span>${i < CHAIN.length - 1 ? '<span class="chain-link">›</span>' : ""}`;
    }).join("") + `<span class="chain-locks">🔒 ${locksOpen(s)}/3 locks · ✎ ${s.journal.length}/${Object.keys(CLUES).length} clues</span>`;
  }
}

function renderInventory() {
  const held = Object.keys(ITEMS).filter((id) => has(s, id));
  const slots = held.map((id) => `
    <div class="slot ${s.selected === id ? "selected" : ""}" data-item="${id}" title="${ITEMS[id].blurb}">
      ${s.used[id] ? '<span class="used">✓</span>' : ""}
      <span class="icon">${ITEMS[id].icon}</span><span class="name">${ITEMS[id].name}</span>
    </div>`);
  while (slots.length < 6) slots.push(`<div class="slot empty"><span class="icon">·</span><span class="name">empty</span></div>`);
  $("inventory").innerHTML = slots.join("");
  document.querySelectorAll("[data-item]").forEach((node) => node.onclick = () => {
    startAudio(); sfx.click();
    const id = node.dataset.item;
    s.selected = s.selected === id ? null : id;
    $("selected-note").textContent = s.selected
      ? `${ITEMS[id].name} in hand — now click where it belongs.`
      : "Click a thing in the room. Click an item, then where to use it.";
    if (!s.selected) ctx.say(`<span class="who">${ITEMS[id].name}</span> — ${ITEMS[id].blurb}`, 5200);
    renderInventory();
  });
}

const ACTIONS = {
  note: () => panels.openNote(ctx),
  painting: () => panels.openPainting(ctx),
  gauge: () => panels.openGauge(ctx),
  map: () => panels.openMap(ctx),
  mirror: () => panels.openMirror(ctx),
  porthole: () => panels.openPorthole(ctx),
  books: () => panels.openBooks(ctx),
  desk: () => panels.openDesk(ctx),
  radio: () => panels.openRadio(ctx),
  fusebox: () => panels.openFusebox(ctx),
  clock: () => panels.openClock(ctx),
  chest: () => panels.openChest(ctx),
  safe: () => panels.openSafe(ctx),
  keypad: () => panels.openKeypad(ctx),
  doorKey: () => panels.openDoorKey(ctx),
  wheel: () => panels.openWheel(ctx),
  shelf: () => panels.openShelf(ctx),
  candle: () => panels.openCandle(ctx),
  lensSpot: () => panels.openLens(ctx),
  valve: () => panels.openValve(ctx),
  telescope: () => panels.openTelescope(ctx),
  barometer: () => panels.openBarometer(ctx),
  coat: () => panels.openCoat(ctx),
  kettle: () => panels.openKettle(ctx),
  rug: () => panels.openRug(ctx),
  lantern: () => panels.openLantern(ctx),
};

function onHotspot(action) {
  startAudio();
  if (s.ended) return;
  // Using a selected item on the room beats merely looking at it.
  if (s.selected === "oilCan" && ["doorKey", "keypad", "wheel"].includes(action)) return oilDoor();
  if (s.selected === "screwdriver" && action === "fusebox") { s.selected = null; return panels.openFusebox(ctx); }
  if (s.selected === "brassKey" && action === "doorKey") return panels.openDoorKey(ctx);
  if (s.selected === "matchbox" && action === "candle") { s.selected = null; return panels.openCandle(ctx); }
  if (s.selected && !["doorKey", "keypad", "wheel", "fusebox", "candle"].includes(action)) {
    ctx.say(`The ${ITEMS[s.selected].name.toLowerCase()} has nothing to say to that. The room is patient; be specific.`, 4600);
    sfx.locked(); return;
  }
  (ACTIONS[action] || (() => {}))();
  maybeDoor();
}

function oilDoor() {
  if (locksOpen(s) < 3) {
    ctx.say("Oil now, and the locks still hold. <b>Key, numbers, wheel</b> — then the hinge.", 5600);
    sfx.locked(); return;
  }
  s.flags.oiled = true; s.used.oilCan = true; s.selected = null; progress(s);
  sfx.creak(); ctx.toast("🫗 Hinge oiled — the door is ready.");
  ctx.say("<span class=\"who\">The room</span> — the hinge drinks, sighs, and remembers how to be a hinge. Push the door.");
  render(); maybeDoor(true);
}

function maybeDoor(force = false) {
  if (locksOpen(s) === 3 && s.flags.oiled && !s.ended) {
    if (force || panels.panelOpen() === false) setTimeout(openEndingChoice, force ? 600 : 1400);
  }
}
// Closing any close-up with the door ready re-offers the ending, so
// choosing "not yet" can never strand the player outside the choice.
setInterval(() => {
  if (locksOpen(s) === 3 && s.flags.oiled && !s.ended &&
      !panels.panelOpen() && $("overlay").hidden && !s.flags.endingOffered) {
    s.flags.endingOffered = true; openEndingChoice();
  }
  if (panels.panelOpen() || !$("overlay").hidden) s.flags.endingOffered = false;
}, 1200);

function openEndingChoice() {
  if (s.ended) return;
  const overlay = $("overlay"); overlay.hidden = false;
  const canKeep = s.flags.candleLit && has(s, "logbook");
  overlay.innerHTML = `<div class="card" style="text-align:center">
    <div class="panel-art art-dawn"></div>
    <div class="big-title">THE DOOR</div>
    <p class="sub">Three locks open, hinge oiled, tide at the threshold.<br>What do you carry out of the ninth tide?</p>
    <div class="row" style="flex-direction:column;align-items:stretch">
      <button id="end-log" ${has(s, "logbook") ? "" : "disabled"}>📖 Out with the keeper's log ${has(s, "logbook") ? "" : "(you don't carry it)"}</button>
      <button id="end-bare">🌅 Out now, empty-handed</button>
      <button id="end-keeper" ${canKeep ? "" : "disabled"}>🕯️ Read the log's last page by candlelight ${canKeep ? "" : "(needs lit candle + log)"}</button>
      <button id="end-stay">← Not yet — look around once more</button>
    </div></div>`;
  overlay.querySelector("#end-log").onclick = () => finish("log");
  overlay.querySelector("#end-bare").onclick = () => finish("bare");
  overlay.querySelector("#end-keeper").onclick = () => finish("keeper");
  overlay.querySelector("#end-stay").onclick = () => { overlay.hidden = true; s.flags.endingOffered = true; sfx.click(); };
}

function finish(kind) {
  s.ended = kind; s.flags.doorOpen = true;
  const seconds = Math.floor((Date.now() - s.startedAt) / 1000);
  sfx.creak(); setTimeout(() => sfx.win(), 700);
  render();
  const e = ENDINGS[kind];
  const overlay = $("overlay"); overlay.hidden = false;
  overlay.innerHTML = `<div class="card" style="text-align:center">
    <div class="big-title">${e.title}</div>
    <p style="margin-top:14px">${e.body}</p>
    <div class="ending-stats">
      <span><b>${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}</b>time</span>
      <span><b>${s.moves}</b>moves</span>
      <span><b>${s.journal.length}/${Object.keys(CLUES).length}</b>clues</span>
      <span><b>${s.hintsUsed}</b>hints</span>
      <span><b>${score(s, seconds)}</b>score</span>
    </div>
    <div class="row"><button id="again">↻ Another night, another tide</button></div></div>`;
  overlay.querySelector("#again").onclick = () => location.reload();
}

// ---------- top bar: journal, hint, sound, menu ----------
$("btn-journal").onclick = () => {
  startAudio(); sfx.click();
  const overlay = $("overlay"); overlay.hidden = false;
  const items = s.journal.length
    ? s.journal.map((id) => `<li><b>${CLUES[id].title}</b> — ${CLUES[id].text}</li>`).join("")
    : `<li class="empty">Nothing yet. The room is full of sentences; go and read a few.</li>`;
  overlay.innerHTML = `<div class="card"><h2>✎ Journal</h2>
    <div class="sub">Clues you have found, in the order the room gave them.</div>
    <ul class="journal-list">${items}</ul>
    <div class="close-row"><button id="ov-close">← Back to the room</button></div></div>`;
  overlay.querySelector("#ov-close").onclick = () => { overlay.hidden = true; };
};

$("btn-hint").onclick = () => {
  startAudio();
  if (!hintReady(s)) {
    sfx.locked();
    ctx.say(`The room helps those who have stalled. Sit with it <b>${hintWaitSeconds(s)}s</b> more — look at what you have not touched.`, 5200);
    return;
  }
  sfx.click();
  ctx.say(`<span class="who">Hint</span> — ${nextHint(s)}`, 11000);
  s.lastProgressAt = Date.now() - 20000; // next hint comes sooner, but not free
  render();
};

$("btn-sound").onclick = () => {
  startAudio(); setMuted(!isMuted());
  $("btn-sound").textContent = isMuted() ? "♪̸" : "♪";
  ctx.toast(isMuted() ? "Sound off — only the tide." : "Sound on.");
};

$("btn-save").onclick = () => {
  startAudio(); sfx.click();
  const overlay = $("overlay"); overlay.hidden = false;
  overlay.innerHTML = `<div class="card"><h2>☰ The keeper's desk</h2>
    <div class="sub">Difficulty, save, and starting the night over.</div>
    <p>Difficulty:
      <select id="difficulty">
        <option value="relief" ${s.difficulty === "relief" ? "selected" : ""}>Relief keeper — hints come quickly</option>
        <option value="keeper" ${s.difficulty === "keeper" ? "selected" : ""}>Keeper — hints once you've stalled</option>
        <option value="tide" ${s.difficulty === "tide" ? "selected" : ""}>Ninth tide — 20:00 on the clock</option>
      </select></p>
    <div class="row">
      <button id="save-game">💾 Save</button>
      <button id="load-game">📂 Load</button>
      <button id="restart">↻ Restart the night</button>
    </div>
    <p class="sub">Keys: J journal · H hint · M sound · Esc close. Click an item, then where it belongs.</p>
    <div class="close-row"><button id="ov-close">← Back to the room</button></div></div>`;
  overlay.querySelector("#difficulty").onchange = (e) => {
    s.difficulty = e.target.value;
    if (s.difficulty === "tide") s.startedAt = Date.now();
    ctx.toast(`Difficulty: ${e.target.selectedOptions[0].textContent}`);
    render();
  };
  overlay.querySelector("#save-game").onclick = () => {
    localStorage.setItem("ninth-tide-save", JSON.stringify(s));
    ctx.toast("💾 Saved. The tide will wait. (It won't.)");
  };
  overlay.querySelector("#load-game").onclick = () => {
    const raw = localStorage.getItem("ninth-tide-save");
    if (!raw) { ctx.toast("No save on this desk."); return; }
    s = Object.assign(newState(), JSON.parse(raw));
    overlay.hidden = true; render();
    ctx.say("The room rewinds to where you left it. The tide, politely, pretends not to notice.");
  };
  overlay.querySelector("#restart").onclick = () => location.reload();
  overlay.querySelector("#ov-close").onclick = () => { overlay.hidden = true; };
};

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { panels.closePanel(); if (!s.ended) $("overlay").hidden = true; }
  if (e.key === "j" || e.key === "J") $("btn-journal").click();
  if (e.key === "h" || e.key === "H") $("btn-hint").click();
  if (e.key === "m" || e.key === "M") $("btn-sound").click();
});

// ---------- clock, tide, ambience ----------
function tickClock() {
  const elapsed = Math.floor((Date.now() - s.startedAt) / 1000);
  if (s.difficulty === "tide" && !s.ended) {
    const left = Math.max(0, 1200 - elapsed);
    $("clock").textContent = `🌊 ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
    if (left === 0) { ctx.say("<b>The ninth tide takes the room.</b> The locks hold; the water doesn't care. Restart the night and move like you mean it.", 14000); sfx.splash(); s.startedAt = Date.now(); }
  } else {
    $("clock").textContent = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, "0")}`;
  }
  // The mechanism, literally: every lock you open raises the tide.
  const locksOpen = ["brass", "keypad", "wheel"].filter((k) => s.locks[k]).length;
  const newTide = Math.min(16, 1 + Math.floor(elapsed / 45) + locksOpen * 3);
  if (newTide !== s.tide) { s.tide = newTide; if (!panels.panelOpen()) render(); }
  $("btn-hint").classList.toggle("ready", hintReady(s) && !s.ended);
}
setInterval(tickClock, 1000);

setInterval(() => {
  if (!panels.panelOpen() && $("overlay").hidden && !s.ended && !$("caption").innerHTML) {
    ctx.say(`<span class="who">The room</span> — ${AMBIENT[ambientIdx++ % AMBIENT.length]}`, 7000);
  }
}, 26000);

// ---------- boot + screenshot presets (real renders of real states) ----------
panels.mountPanel($("panel"));
const shot = new URLSearchParams(location.search).get("shot");
function preset(name) {
  // A mid-game room: power on, drawer open, inventory full, locks waiting.
  s.flags.drawerOpen = true; s.flags.power = true; s.flags.paintingTilted = true;
  s.flags.radioTuned = true; s.flags.scopeSharp = true;
  s.flags.clockSet = true; s.clock = { hour: 8, minute: 47 };
  s.flags.chestUnlocked = true; s.flags.chestOpen = true; s.flags.candleLit = true;
  ["screwdriver", "fuse", "copperWire", "crank", "brassKey", "logbook", "oilCan", "matchbox", "lens", "brassMoth", "starChart"]
    .forEach((id) => { s.items[id] = true; });
  s.used.fuse = true; s.used.copperWire = true;
  ["note", "painting", "tideGauge", "clockNote", "radio", "drawer", "telescope", "barometer"].forEach((id) => s.journal.push(id));
  s.tide = 6; s.moves = 41;
  if (name === "keypad") {
    s.flags.safeOpen = true; s.items.tideKey = true; s.locks.brass = true;
    s.startedAt = Date.now() - 90000; // tide clock: 1 + 90s/45 + 3 = tide 6
    render(); panels.openKeypad(ctx);
  }
  else if (name === "safe") { s.startedAt = Date.now() - 225000; render(); panels.openSafe(ctx); }
  else if (name === "radio") { s.flags.radioTuned = false; delete s.items.copperWire; render(); panels.openRadio(ctx); }
  else if (name === "ending") {
    s.locks = { brass: true, keypad: true, wheel: true };
    s.flags.safeOpen = true; s.flags.oiled = true; s.items.tideKey = true;
    s.tide = 13; s.startedAt = Date.now() - 135000; // 1 + 135s/45 + 9 = tide 13
    render(); openEndingChoice();
  } else {
    // Cover moment: lock 2 just opened — and the tide surged to your knees.
    // startedAt back-dated so the tide clock itself holds tide 14:
    // 1 + 315s/45 + 6 for the two opened locks. One wheel left.
    s.locks.brass = true; s.locks.keypad = true;
    s.flags.safeOpen = true; s.flags.crankFitted = true; s.items.tideKey = true;
    s.used.brassKey = true; s.used.crank = true;
    s.tide = 14; s.moves = 58; s.startedAt = Date.now() - 315000;
    render();
    ctx.say("<span class=\"who\">Lock 2 opens</span> — and the tide surges in. <b>One wheel left</b> — turn it before the room fills.", 60000);
  }
}
if (shot) { preset(shot); tickClock(); }
else {
  render();
  ctx.say(INTRO.join(" "), 16000);
}
