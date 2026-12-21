// story.js — the keeper, the room, and every word the room speaks.
// The Ninth Tide: you are Wren, relief keeper, locked in the vault room
// under the lighthouse on the night the ninth tide comes in over the door.

export const INTRO = [
  "The door shut behind you with the weight of the whole sea.",
  "Three locks. One room. And outside the porthole, the tide is already",
  "climbing the glass. The keeper's note is pinned where you cannot miss it:",
  "“Mind the order of things. The room answers itself, if you listen.”",
];

export const ITEMS = {
  screwdriver: { icon: "🪛", name: "Screwdriver", blurb: "Flat-head, brass handle, still warm from the drawer." },
  copperWire:  { icon: "🧵", name: "Copper wire", blurb: "A bright coil stripped from the dead radio." },
  fuse:        { icon: "🔌", name: "Spare fuse", blurb: "Ceramic, 10 amps, keeper's handwriting: DO NOT LOSE." },
  crank:       { icon: "⚙️", name: "Crank handle", blurb: "Fits the tide-wheel socket. Heavy as a promise." },
  brassKey:    { icon: "🗝️", name: "Brass key", blurb: "Teeth like a small skyline. Lock one of three." },
  tideKey:     { icon: "🔱", name: "Tide key", blurb: "Cold, green with verdigris. Lock three of three." },
  logbook:     { icon: "📖", name: "Keeper's log", blurb: "Ninety years of tides, and the last page is about you." },
  oilCan:      { icon: "🫗", name: "Oil can", blurb: "For hinges that have forgotten how to be hinges." },
  matchbox:    { icon: "🔥", name: "Matches", blurb: "Three left. The lantern is already lit; the candle is not." },
  lens:        { icon: "🔍", name: "Reading lens", blurb: "Makes small print confess." },
  brassMoth:   { icon: "🦋", name: "Brass moth", blurb: "A keeper's good-luck token, hidden under the rug. It hums near locks." },
  starChart:   { icon: "✨", name: "Star chart", blurb: "Nine stars, one circled twice: the keeper's own constellation." },
};

export const CLUES = {
  note:      { title: "The keeper's note", text: "“Mind the order of things. <b>Books first</b> — they were shelved by someone who loved the sea. Then power. Then time. The tide keeps the rest.”" },
  painting:  { title: "The painting: Three Ships", text: "Three ships ride a painted swell. Their sails carry numbers, half-hidden in the canvas: <b>2 · 7 · 4</b> — and a fourth sail, furled, shows nothing. Something in the room must supply the last digit." },
  tideGauge: { title: "The tide gauge", text: "Brass marks climb the gauge beside the porthole. Three are worn bright by a thumb: <b>3, then 8, then 1</b> — always touched in that order." },
  clockNote: { title: "Scratched under the clock", text: "“She stopped when the light went out: <b>eight forty-seven</b>. Set her right and she will sing.”" },
  radio:     { title: "The dead radio", text: "A shipping forecast loops on a dying battery: “…<b>nine</b>… the ninth tide… <b>nine</b>…” Then static. The last digit of something is nine." },
  drawer:    { title: "Inside the drawer", text: "A screwdriver, a spare fuse, and a label: “<b>Power before pride.</b> The keypad eats current; feed the fuse box first.”" },
  safeNote:  { title: "Inside the safe", text: "The tide key, and a card: “<b>Wheel last.</b> Key, then numbers, then turn against the tide — left, right, left — or the sea keeps you.”" },
  chestNote: { title: "Inside the chest", text: "The crank handle, the brass key, and chalk on the lid: “<b>Oil the hinge</b> before you ask the door to move.”" },
  mirror:    { title: "Behind the mirror", text: "Pencilled on the wall, backwards until you read it in the glass: “<b>The candle remembers what the lantern forgets.</b>”" },
  map:       { title: "The chart on the wall", text: "Soundings around the rock. One channel is inked red and labelled, in a steady hand: “<b>Out, if you must. But take the log.</b>”" },
  telescope: { title: "Through the telescope", text: "Nine stars over the rock, and the ninth is circled twice in the keeper's chart. “<b>Count the lights that stay.</b>” The radio, the sails, the stars — the room keeps saying the same last number." },
  barometer: { title: "The barometer", text: "The needle has fallen past STORM to a mark scratched by hand: <b>NINTH</b>. Under the glass, a slip: “When she falls this far, <b>oil, light, and leave</b> — in that order.”" },
  rug:       { title: "Under the rug", text: "A brass moth, a chalk arrow pointing at the door, and floorboards worn by ninety years of pacing. Someone waited here, nightly, for exactly this tide." },
  coat:      { title: "The keeper's coat", text: "Salt-stiff pockets: a stub of candle, a fishhook, and a folded tide table with tonight circled three times. “<b>Relief keeper arrives. Door sticks. Sorry.</b>”" },
  kettle:    { title: "The kettle", text: "Still warm. Two cups set out, though only one keeper ever came. The steam spells nothing, but it tries." },
  lantern:   { title: "The hanging lantern", text: "Trimmed, filled, and hung where its light touches every lock at once. The keeper lit the room like an argument: <b>everything visible, nothing obvious</b>." },
};

export const BOOKS = [
  { id: "storm",  title: "Storms",   glyph: "🌩", color: "#33506e", h: 118 },
  { id: "tides",  title: "Tides",    glyph: "🌊", color: "#1f6f6b", h: 132 },
  { id: "stars",  title: "Stars",    glyph: "✦",  color: "#4a3568", h: 108 },
  { id: "wrecks", title: "Wrecks",   glyph: "⚓",  color: "#6e3a2a", h: 124 },
  { id: "gulls",  title: "Gulls",    glyph: "🕊", color: "#7a6a3a", h: 100 },
  { id: "bells",  title: "Bells",    glyph: "🔔", color: "#5e2a3a", h: 114 },
];
// The keeper shelved by the sea's own order: what rises, what shines,
// what breaks, what warns. (Tides, Stars, Wrecks, Bells.)
export const BOOK_ORDER = ["tides", "stars", "wrecks", "bells"];
export const BOOK_RIDDLE =
  "A brass plate under the shelf: “Shelved by the sea's own order — " +
  "what <b>rises</b>, what <b>shines</b>, what <b>breaks</b>, what <b>warns</b>. " +
  "Pull them true and the desk will trust you.”";

export const CODES = {
  keypad: "2749",        // painting sails 2·7·4 + the radio's nine
  safe: [3, 8, 1],       // tide-gauge thumb-worn marks
  clock: { hour: 8, minute: 47 },
  wheel: ["left", "right", "left"],
};

export const ENDINGS = {
  log: {
    title: "OUT WITH THE LOG",
    body: "The door gives with a sigh of oiled iron. You step into salt wind and " +
      "first light, the keeper's log under your arm — ninety years of tides, " +
      "and tonight's page, which you will write yourself. Behind you the " +
      "ninth tide slides over the threshold and finds the room empty.",
  },
  bare: {
    title: "OUT, BARELY",
    body: "The door gives with a scream of dry iron and you are out, empty-handed, " +
      "as the ninth tide takes the room behind you. Whatever the keeper knew, " +
      "the sea keeps it now. Some nights, that is enough. Tonight it almost is.",
  },
  keeper: {
    title: "THE NEW KEEPER",
    body: "You light the candle, open the log to its last page, and read your own " +
      "name in a hand you almost recognise. The door was never the point. " +
      "You wind the clock, trim the lantern, and stay — the room, answered " +
      "in order, becomes a post instead of a prison.",
  },
};

export const AMBIENT = [
  "Somewhere above, the great lamp turns. The room breathes with it.",
  "Water knocks once against the door, politely, like it can wait.",
  "The lantern flame leans toward the porthole, then thinks better of it.",
  "Gulls, far off. Or hinges. Tonight they sound the same.",
  "The tide gauge ticks up another finger's width.",
];
