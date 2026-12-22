// puzzles.js — state, the chain of locks, objectives and stall-aware hints.
// The chain answers itself: books → drawer → power → keypad; clock → chest;
// gauge → safe → tide key; then key, numbers, wheel — in that order.

import { CODES } from "./story.js";

export function newState(difficulty = "keeper") {
  return {
    difficulty,                 // keeper: no timer · tide: 20:00 countdown
    items: {},                  // id -> true (held) ; used items stay, marked
    used: {},
    flags: {},                  // drawerOpen, power, clockSet, chestOpen, safeOpen…
    locks: { brass: false, keypad: false, wheel: false },
    clock: { hour: 11, minute: 5 },
    journal: [],                // clue ids found, in order
    selected: null,
    moves: 0,
    hintsUsed: 0,
    startedAt: Date.now(),
    lastProgressAt: Date.now(),
    tide: 1,
    ended: null,
  };
}

export function progress(s) { s.lastProgressAt = Date.now(); s.moves++; }
export function give(s, id) { s.items[id] = true; progress(s); }
export function has(s, id) { return !!s.items[id]; }
export function learn(s, clueId) {
  if (!s.journal.includes(clueId)) { s.journal.push(clueId); progress(s); return true; }
  return false;
}

// The next honest objective, derived from the chain — never a spoiler
// beyond what the room itself has already told you.
export function objective(s) {
  const f = s.flags;
  if (s.ended) return "The tide decides the rest.";
  if (!f.drawerOpen) return "Objective: <b>open the desk drawer</b> — the keeper shelved by the sea's order.";
  if (!f.radioTuned && !s.items.copperWire) return "Objective: <b>tune the dead radio</b> — find where the forecast hides in the static.";
  if (!f.power) return "Objective: <b>restore power</b> — the keypad eats current; feed the fuse box.";
  if (!f.clockSet) return "Objective: <b>set the clock right</b> — she stopped when the light went out.";
  if (!f.chestOpen) return "Objective: <b>open the sea chest</b> — something sang; something answered.";
  if (!f.safeOpen) return "Objective: <b>open the safe</b> — three marks on the gauge are worn bright.";
  if (!s.locks.brass) return "Objective: <b>Lock 1</b> — the brass key, first of three.";
  if (!s.locks.keypad) return "Objective: <b>Lock 2</b> — sails and a forecast: four digits.";
  if (!s.locks.wheel) return s.flags.crankFitted ? "Objective: <b>Lock 3</b> — turn the tide wheel against the tide." : "Objective: <b>Lock 3</b> — fit the crank, turn against the tide.";
  if (!f.oiled) return "Objective: <b>the door itself</b> — oil the hinge before you ask it to move.";
  return "Objective: <b>push the door</b> — and choose what you carry out.";
}

const HINTS = [
  { when: (s) => !s.flags.drawerOpen, tiers: [
    "The note says books first. The shelf itself names the order: rise, shine, break, warn.",
    "What rises is the tide; what shines, the stars; what breaks, wrecks; what warns, bells.",
    "Pull, in order: 🌊 Tides, ✦ Stars, ⚓ Wrecks, 🔔 Bells. The drawer will trust you."] },
  { when: (s) => s.flags.drawerOpen && !s.flags.radioTuned && !s.items.copperWire, tiers: [
    "The radio is not dead, only lost. Static has a shape; turn the dial slowly.",
    "The forecast lives where the needle points at the number the room keeps repeating.",
    "Tune the radio to 99.0 — nine and nine — then take the copper wire from its back."] },
  { when: (s) => s.flags.drawerOpen && !s.flags.power, tiers: [
    "Power before pride. The fuse box is screwed shut, and something inside is burnt.",
    "Screwdriver on the fuse box. Then it wants a fuse — and a length of bright copper.",
    "Open the fuse box with the screwdriver, take copper wire from the radio, fit wire + spare fuse."] },
  { when: (s) => s.flags.power && !s.flags.clockSet, tiers: [
    "Under the clock, someone scratched the hour the light went out.",
    "Eight forty-seven. Set her right and she will sing — and something will answer.",
    "Open the clock, set 8:47 exactly, and listen for the chest."] },
  { when: (s) => s.flags.clockSet && !s.flags.chestOpen, tiers: [
    "The chime was not for you. It was for the sea chest.",
    "The chest heard the clock. Go and open it.",
    "Click the sea chest: crank, brass key and the keeper's log are inside."] },
  { when: (s) => s.flags.chestOpen && !s.flags.safeOpen, tiers: [
    "Three marks on the tide gauge are worn bright by a thumb.",
    "Always touched in the same order. The gauge is beside the porthole.",
    "Safe dial: turn to 3, stop; 8, stop; 1, stop. The tide key is inside."] },
  { when: (s) => s.flags.safeOpen && !s.locks.brass, tiers: [
    "Key, then numbers, then wheel. The safe card said so.",
    "Lock 1 is a brass keyhole. You are carrying its answer.",
    "Select the brass key, then click Lock 1 on the door."] },
  { when: (s) => s.locks.brass && !s.locks.keypad, tiers: [
    "Four digits: three in plain sight, one on the air.",
    "The painting's sails carry 2 · 7 · 4. The radio keeps saying the last one.",
    "Keypad code: 2 7 4 9."] },
  { when: (s) => s.locks.keypad && !s.locks.wheel, tiers: [
    "Wheel last. It wants its crank, its key, and a direction.",
    "Fit the crank, insert the tide key, then turn against the tide.",
    "Turn left, right, left — in that order — or the sea keeps you."] },
  { when: (s) => s.locks.wheel && !s.flags.oiled, tiers: [
    "Three locks open and the door still sulks. The chest lid warned you.",
    "Oil the hinge before you ask the door to move. The shelf by the pipes.",
    "Take the oil can from the shelf and use it on the door."] },
  { when: () => true, tiers: [
    "Everything the room asked for is done. Push.",
    "Take the log if you can. Or light the candle first, and read its last page.",
    "Click the door and choose your ending."] },
];

// A hint only once the room has stalled: ready after 40s without progress
// (15s on the gentler difficulty), deeper each time you ask.
export function hintReady(s) {
  const wait = s.difficulty === "relief" ? 15000 : 40000;
  return Date.now() - s.lastProgressAt >= wait;
}
export function hintWaitSeconds(s) {
  const wait = s.difficulty === "relief" ? 15 : 40;
  return Math.max(0, Math.ceil(wait - (Date.now() - s.lastProgressAt) / 1000));
}
export function nextHint(s) {
  const step = HINTS.find((h) => h.when(s)) || HINTS[HINTS.length - 1];
  const tier = Math.min(s.hintsUsed, step.tiers.length - 1);
  s.hintsUsed++;
  return step.tiers[tier];
}

export function checkKeypad(code) { return code === CODES.keypad; }
export function checkSafe(seq) { return seq.join(",") === CODES.safe.join(","); }
export function checkClock(s) { return s.clock.hour === CODES.clock.hour && s.clock.minute === CODES.clock.minute; }
export function checkWheel(seq) { return seq.join(",") === CODES.wheel.join(","); }

export function locksOpen(s) { return Object.values(s.locks).filter(Boolean).length; }

// The twelve-link chain, shown as a progress rail so the player always
// sees how much of the room has answered — and how much still waits.
export const CHAIN = [
  { icon: "📚", label: "Books", done: (s) => s.flags.drawerOpen },
  { icon: "🗄️", label: "Drawer", done: (s) => !!s.items.screwdriver },
  { icon: "📻", label: "Radio", done: (s) => s.flags.radioTuned || !!s.items.copperWire },
  { icon: "⚡", label: "Power", done: (s) => s.flags.power },
  { icon: "🕰️", label: "Clock", done: (s) => s.flags.clockSet },
  { icon: "🧰", label: "Chest", done: (s) => s.flags.chestOpen },
  { icon: "🕯️", label: "Candle", done: (s) => s.flags.candleLit },
  { icon: "🔐", label: "Safe", done: (s) => s.flags.safeOpen },
  { icon: "🗝️", label: "Lock 1", done: (s) => s.locks.brass },
  { icon: "🔢", label: "Lock 2", done: (s) => s.locks.keypad },
  { icon: "☸️", label: "Lock 3", done: (s) => s.locks.wheel },
  { icon: "🚪", label: "Door", done: (s) => s.flags.oiled },
];
export function chainDone(s) { return CHAIN.filter((c) => c.done(s)).length; }
export function score(s, seconds) {
  const base = 1000 + locksOpen(s) * 500 + s.journal.length * 60
    + chainDone(s) * 40 + (s.items.brassMoth ? 150 : 0) + (s.items.starChart ? 150 : 0);
  const timeBonus = Math.max(0, 900 - seconds);
  const hintCost = s.hintsUsed * 45;
  return Math.max(0, base + timeBonus - hintCost);
}
