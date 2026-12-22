// main.js — wiring: the render loop, mouse and keyboard, the chain of
// locks, lightning, the stall-hint and the screenshot staging states
// (?shot=cover|keypad|dial|ending) used to take the entry's pictures.
"use strict";
window.LH = window.LH || {};

(() => {
  const canvas = document.getElementById("room");
  const ctx = canvas.getContext("2d");
  const fallback = document.getElementById("fallback");
  if (fallback) fallback.remove();

  let state = LH.puzzles.freshState();
  state.message = "The storm has locked you in with the lens. Light it, keeper — the ship is waiting.";
  state.messageUntil = performance.now() + 6500;

  function restart() {
    state = LH.puzzles.freshState();
    LH.puzzles.say(state, "Dusk again, storm again. The lens is dark and the door is shut.", 5000);
  }

  // Screenshot staging: a real game state, reached the honest way —
  // items in pockets, locks in the state the picture needs to show.
  function stageShot(name) {
    const now = performance.now();
    state.startedAt = now - 192000; // timer reads 03:12
    if (name === "cover") {
      LH.inventory.give(state, "note");
      LH.inventory.give(state, "key");
      LH.inventory.give(state, "oil");
      state.noteRead = true;
      state.selected = "key";
      state.lightningAt = now + 40000; // bolt held in the window for the cover
      state.nextLightning = now + 60000;
      state.message = "Lens dials dark, hatch chained, keypad waiting — three locks between you and dawn.";
      state.messageUntil = now + 60000;
    } else if (name === "keypad") {
      LH.inventory.give(state, "note");
      LH.inventory.give(state, "key");
      LH.inventory.give(state, "crank");
      state.noteRead = true;
      state.dials = [0, 1, 2];
      state.dialSolved = true;
      state.drawerOpen = true;
      state.keyTaken = true;
      state.hatchOpen = true;
      state.crankTaken = true;
      state.keypadEntry = "114";
      state.panel = "keypad";
    } else if (name === "dial") {
      LH.inventory.give(state, "note");
      state.noteRead = true;
      state.dials = [0, 1, 3];
      state.panel = "dial";
    } else if (name === "ending") {
      LH.inventory.give(state, "note");
      LH.inventory.give(state, "key");
      LH.inventory.give(state, "oil");
      LH.inventory.give(state, "crank");
      state.noteRead = true;
      state.dials = [0, 1, 2];
      state.dialSolved = true;
      state.drawerOpen = true;
      state.keyTaken = true;
      state.oilTaken = true;
      state.hatchOpen = true;
      state.crankTaken = true;
      state.keypadSolved = true;
      state.boltAnim = 1;
      state.escaped = true;
      state.finishedIn = 247;
    }
  }

  const shot = new URLSearchParams(location.search).get("shot");
  if (shot) {
    stageShot(shot);
    if (shot !== "cover") { state.message = ""; state.messageUntil = 0; }
  }

  function toRoom(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * LH.art.W,
      y: ((event.clientY - rect.top) / rect.height) * LH.art.H,
    };
  }

  function showHint() {
    LH.audio.click();
    LH.puzzles.say(state, "Hint: " + LH.hints.nextHint(state), 7000);
  }

  function clickBanner(x, y) {
    for (const b of LH.art.bannerButtons()) {
      if (!LH.hotspots.inside(b, x, y)) continue;
      if (b.id === "hint") showHint();
      else if (b.id === "sound") {
        const muted = LH.audio.toggleMute();
        LH.puzzles.say(state, muted ? "Sound off. Only the rain in your head now." : "Sound on — rain, thunder and brass.", 3000);
      } else if (b.id === "restart") { LH.audio.click(); restart(); }
      return true;
    }
    return false;
  }

  function clickInventory(x, y) {
    for (let i = 0; i < state.items.length; i++) {
      if (LH.hotspots.inside(LH.inventory.slotRect(i), x, y)) {
        LH.inventory.select(state, state.items[i]);
        LH.audio.click();
        const item = LH.ITEMS[state.items[i]];
        LH.puzzles.say(state, item.name + " — " + item.blurb, 3800);
        return true;
      }
    }
    return false;
  }

  function clickPanel(x, y) {
    if (LH.hotspots.inside(LH.art.panelCloseRect(), x, y)) {
      state.panel = null;
      LH.audio.click();
      return;
    }
    if (state.panel === "dial") {
      LH.art.dialPanelCentres().forEach((c, i) => {
        if (Math.hypot(x - c.x, y - c.y) <= c.r + 14) {
          if (LH.puzzles.turnDial(state, i) === "solved") {
            setTimeout(() => { if (state.panel === "dial") state.panel = null; }, 1600);
          }
        }
      });
    } else if (state.panel === "keypad") {
      for (const b of LH.art.keypadPanelButtons()) {
        if (!LH.hotspots.inside(b, x, y)) continue;
        if (b.key === "C") LH.puzzles.clearKeypad(state);
        else if (b.key === "↵") {
          if (state.keypadEntry.length === 4) LH.puzzles.pressKeypad(state, "");
          else LH.puzzles.say(state, "Four digits, keeper. The clock stopped at eleven forty-seven.", 3600);
        } else if (LH.puzzles.pressKeypad(state, b.key) === "solved") {
          setTimeout(() => { if (state.panel === "keypad") state.panel = null; }, 1500);
        }
      }
    }
  }

  function clickRoom(spot) {
    if (!spot) return;
    const id = spot.id;
    if (id === "logbook") { LH.puzzles.readLogbook(state); state.panel = "logbook"; }
    else if (id === "chart") { LH.audio.pageTurn(); state.panel = "chart"; }
    else if (id === "clock") { LH.audio.click(); state.panel = "clock"; }
    else if (id === "lens") { LH.audio.click(); state.panel = "dial"; }
    else if (id.startsWith("dial")) {
      const index = Number(id.slice(4));
      if (LH.puzzles.turnDial(state, index) !== "solved" && !state.dialSolved) {
        // A single turn in the room; the zoom is one more click on the lens.
      }
    }
    else if (id === "keypad") { LH.audio.click(); state.panel = "keypad"; }
    else if (id === "drawer") LH.puzzles.openDrawer(state);
    else if (id === "hatch") LH.puzzles.tryHatch(state);
    else if (id === "door") LH.puzzles.tryDoor(state);
    else if (id === "window") {
      LH.audio.click();
      LH.puzzles.say(state, state.dialSolved
        ? "The beam sweeps the water. Somewhere out there, a ship alters course."
        : "Rain hammers the glass. A ship's lamp blinks, waiting for your lens.", 4600);
    }
    else if (id === "shelf") {
      LH.audio.click();
      LH.puzzles.say(state, "Lamp oil, charts, rope, and a book of knots. Nothing here unlocks anything — the room's locks are elsewhere.", 4800);
    }
    else if (id === "cat") {
      LH.audio.click();
      LH.puzzles.say(state, "Mackerel opens one eye, judges the storm, and goes back to sleep.", 4000);
    }
  }

  canvas.addEventListener("pointermove", (event) => {
    const p = toRoom(event);
    state.mouse = p;
    state.hover = state.panel || state.escaped ? null : LH.hotspots.at(state, p.x, p.y);
    canvas.style.cursor = state.hover || state.panel ? "pointer" : "default";
  });

  canvas.addEventListener("pointerdown", (event) => {
    LH.audio.unlock();
    const p = toRoom(event);
    if (state.escaped) {
      if (LH.hotspots.inside(LH.art.playAgainRect(), p.x, p.y)) restart();
      return;
    }
    if (p.y < 60 && clickBanner(p.x, p.y)) return;
    if (state.panel) { clickPanel(p.x, p.y); return; }
    if (p.y >= 712 && clickInventory(p.x, p.y)) return;
    clickRoom(LH.hotspots.at(state, p.x, p.y));
  });

  window.addEventListener("keydown", (event) => {
    const key = event.key;
    if (key === "Escape") { state.panel = null; return; }
    if (key === "h" || key === "H") { LH.audio.unlock(); showHint(); return; }
    if (key === "r" || key === "R") { restart(); return; }
    if (state.escaped || !state.panel) return;
    if (state.panel === "keypad" && /^[0-9]$/.test(key)) {
      LH.audio.unlock();
      if (LH.puzzles.pressKeypad(state, key) === "solved") {
        setTimeout(() => { if (state.panel === "keypad") state.panel = null; }, 1500);
      }
    } else if (state.panel === "keypad" && key === "Backspace") {
      state.keypadEntry = state.keypadEntry.slice(0, -1);
    } else if (state.panel === "dial" && ["1", "2", "3"].includes(key)) {
      LH.audio.unlock();
      if (LH.puzzles.turnDial(state, Number(key) - 1) === "solved") {
        setTimeout(() => { if (state.panel === "dial") state.panel = null; }, 1600);
      }
    }
  });

  function frame(now) {
    // Lightning: a flash, then thunder rolls in behind it.
    if (!state.escaped && now >= state.nextLightning) {
      state.lightningAt = now;
      state.nextLightning = now + 5200 + Math.random() * 6500;
      if (!shot) LH.audio.thunder();
    }
    if (state.keypadSolved && state.boltAnim < 1) state.boltAnim = Math.min(1, state.boltAnim + 0.03);
    // A hint offers itself only once the room has truly stalled.
    if (!state.escaped && !state.panel && now - state.lastProgressAt > 75000
        && now > state.messageUntil) {
      LH.puzzles.say(state, "Stalled? Press H — the keeper left hints as well as locks.", 6000);
      state.lastProgressAt = now;
    }
    LH.art.drawRoom(ctx, state, now);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Exposed for the maker's own headless playthrough check.
  window.LH.game = { get state() { return state; }, restart };
})();
