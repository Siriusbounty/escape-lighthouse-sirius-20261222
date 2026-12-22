// puzzles.js — the three locks and how they answer each other.
// Lock 1: the lens dials (colours from the star chart) wake the lens and
//         spring the map-table drawer that hides the brass key.
// Lock 2: the chained floor hatch, opened with that key, holds the crank.
// Lock 3: the brass keypad (the hour the clock stopped) plus the crank
//         throw the iron door's bolt. Understanding, not brute force.
"use strict";
window.LH = window.LH || {};

LH.puzzles = {
  DIAL_COLOURS: [
    { name: "AMBER",   fill: "#f2a93b", glow: "#ffd977" },
    { name: "TEAL",    fill: "#1f8a8c", glow: "#5fe3d0" },
    { name: "CRIMSON", fill: "#b23a48", glow: "#ff8fa3" },
    { name: "VIOLET",  fill: "#6c5aa8", glow: "#b7a6ff" },
  ],
  // The star chart's three stars, left to right — hidden in plain sight.
  DIAL_ANSWER: [0, 1, 2],
  // The wall clock stopped at 11:47; the logbook says the door remembers.
  KEYPAD_ANSWER: "1147",

  freshState() {
    return {
      items: [], selected: null, flashItem: null, flashUntil: 0,
      dials: [3, 0, 1], dialSolved: false, drawerOpen: false, keyTaken: false,
      hatchOpen: false, crankTaken: false,
      keypadEntry: "", keypadSolved: false, keypadShakeUntil: 0,
      noteRead: false, oilTaken: false, escaped: false,
      panel: null, message: "", messageUntil: 0,
      hintRung: {}, startedAt: performance.now(), lastProgressAt: performance.now(),
      finishedIn: null, hover: null, mouse: { x: -99, y: -99 },
      lightningAt: 0, nextLightning: performance.now() + 4200,
      boltAnim: 0, doorAnim: 0, hatchAnim: 0, lensAnim: 0,
    };
  },

  say(state, text, ms) {
    state.message = text;
    state.messageUntil = performance.now() + (ms || 4200);
  },

  progress(state) { state.lastProgressAt = performance.now(); },

  turnDial(state, index) {
    if (state.dialSolved) {
      this.say(state, "The lens burns steady now — amber, teal, crimson. Leave it shining.");
      return "locked";
    }
    state.dials[index] = (state.dials[index] + 1) % this.DIAL_COLOURS.length;
    LH.audio.dialTurn(state.dials[index]);
    this.progress(state);
    if (state.dials.every((v, i) => v === this.DIAL_ANSWER[i])) {
      state.dialSolved = true;
      state.drawerOpen = true;
      this.progress(state);
      LH.audio.lensHum();
      setTimeout(() => LH.audio.drawerCreak(), 450);
      this.say(state, "The lens wakes in a beam of amber, teal and crimson — and a drawer clicks open in the map table!", 5600);
      return "solved";
    }
    const names = state.dials.map((v) => this.DIAL_COLOURS[v].name).join(" · ");
    this.say(state, "The dials read " + names + ". The star chart would know if that sings.", 3000);
    return "turned";
  },

  pressKeypad(state, digit) {
    if (state.keypadSolved) {
      this.say(state, "The bolt already remembers. The crank does the rest.");
      return "locked";
    }
    LH.audio.keyBeep(Number(digit) || 0);
    state.keypadEntry = (state.keypadEntry + digit).slice(-4);
    this.progress(state);
    if (state.keypadEntry.length < 4) return "typing";
    if (state.keypadEntry === this.KEYPAD_ANSWER) {
      state.keypadSolved = true;
      this.progress(state);
      LH.audio.boltSlide();
      this.say(state, "Eleven forty-seven. Somewhere inside the iron door, a bolt slides home.", 5200);
      return "solved";
    }
    state.keypadShakeUntil = performance.now() + 450;
    state.keypadEntry = "";
    LH.audio.denied();
    this.say(state, "The keypad buzzes, offended. The door remembers a different hour.", 3600);
    return "denied";
  },

  clearKeypad(state) {
    state.keypadEntry = "";
    LH.audio.click();
  },

  openDrawer(state) {
    if (!state.drawerOpen) {
      this.say(state, "The map-table drawer is locked fast. Something in this room must spring it.");
      LH.audio.denied();
      return "locked";
    }
    if (!state.keyTaken) {
      state.keyTaken = true;
      LH.inventory.give(state, "key");
      LH.audio.pickup();
      this.progress(state);
      this.say(state, "Inside the drawer: a brass key, and the keeper's spare oil flask.", 4800);
      return "key";
    }
    if (!state.oilTaken) {
      state.oilTaken = true;
      LH.inventory.give(state, "oil");
      LH.audio.pickup();
      this.say(state, "You take the oil flask too. The lens may thirst before dawn.", 4200);
      return "oil";
    }
    this.say(state, "The drawer is empty but for dust and a smell of paraffin.");
    return "empty";
  },

  tryHatch(state) {
    if (state.hatchOpen) {
      if (!state.crankTaken) {
        state.crankTaken = true;
        LH.inventory.give(state, "crank");
        LH.audio.pickup();
        this.progress(state);
        this.say(state, "Below the hatch, wrapped in oilcloth: the iron door crank.", 4800);
        return "crank";
      }
      this.say(state, "The hatch gapes over dark water and stored rope. Nothing else down there.");
      return "empty";
    }
    if (LH.inventory.has(state, "key")) {
      state.hatchOpen = true;
      state.selected = "key";
      this.progress(state);
      LH.audio.padlockOpen();
      setTimeout(() => LH.audio.chainFall(), 220);
      setTimeout(() => LH.audio.hatchCreak(), 520);
      this.say(state, "The brass key turns. The chain slithers off and the hatch groans open — click it again to reach in.", 5600);
      return "opened";
    }
    LH.audio.denied();
    this.say(state, "A chained hatch with a brass padlock. It wants a brass key, not bare hands.", 4200);
    return "locked";
  },

  tryDoor(state) {
    if (state.escaped) return "escaped";
    if (!state.keypadSolved && !LH.inventory.has(state, "crank")) {
      LH.audio.denied();
      this.say(state, "The iron door has two keepers: a brass keypad and an empty crank socket. Both must agree.", 5000);
      return "locked";
    }
    if (!state.keypadSolved) {
      LH.audio.denied();
      this.say(state, "The crank is yours, but the keypad still guards the bolt. The clock knows the hour.", 4800);
      return "locked";
    }
    if (!LH.inventory.has(state, "crank")) {
      LH.audio.denied();
      this.say(state, "The bolt has slid, but the door is dead weight without its crank. Where would a keeper hide it?", 5000);
      return "locked";
    }
    state.escaped = true;
    state.finishedIn = Math.max(1, Math.round((performance.now() - state.startedAt) / 1000));
    LH.audio.boltSlide();
    setTimeout(() => LH.audio.hatchCreak(), 350);
    setTimeout(() => LH.audio.dawnChime(), 900);
    this.say(state, "The crank turns, the iron door swings wide — and dawn is standing on the water.", 7000);
    return "escaped";
  },

  readLogbook(state) {
    LH.audio.pageTurn();
    if (!state.noteRead) {
      state.noteRead = true;
      LH.inventory.give(state, "note");
      this.progress(state);
    }
    return "logbook";
  },
};
