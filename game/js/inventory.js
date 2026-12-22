// inventory.js — the keeper's pockets: what you have found, drawn as a
// brass-rimmed bar along the foot of the room. Clicking an item selects it.
"use strict";
window.LH = window.LH || {};

LH.ITEMS = {
  note:   { name: "Keeper's note",  short: "NOTE",  blurb: "“The clock stopped. The door remembers.”" },
  key:    { name: "Brass key",      short: "KEY",   blurb: "Heavy, warm from the drawer. It fits a padlock." },
  oil:    { name: "Oil flask",      short: "OIL",   blurb: "Lamp oil. The great lens drinks this." },
  crank:  { name: "Iron crank",     short: "CRANK", blurb: "Fits the square socket beside the iron door." },
};

LH.inventory = {
  has(state, id) { return state.items.includes(id); },

  give(state, id) {
    if (!state.items.includes(id)) state.items.push(id);
    state.selected = id;
    state.flashItem = id;
    state.flashUntil = performance.now() + 1400;
  },

  select(state, id) {
    state.selected = state.selected === id ? null : id;
  },

  // Hit rectangles for the five slots, shared by drawing and clicking.
  slotRect(index) {
    return { x: 356 + index * 118, y: 722, w: 104, h: 64 };
  },

  drawInventoryBar(ctx, state, t) {
    const g = ctx.createLinearGradient(0, 712, 0, 800);
    g.addColorStop(0, "#0d2f38");
    g.addColorStop(1, "#05181f");
    ctx.fillStyle = g;
    ctx.fillRect(0, 712, 1280, 88);
    ctx.fillStyle = "#c9973f";
    ctx.fillRect(0, 712, 1280, 2);

    ctx.fillStyle = "#e8d5a3";
    ctx.font = "700 17px Georgia, serif";
    ctx.textAlign = "left";
    ctx.fillText("INVENTORY", 28, 748);
    ctx.fillStyle = "#8fb6ba";
    ctx.font = "italic 14px Georgia, serif";
    ctx.fillText("what the keeper carries", 28, 772);

    for (let i = 0; i < 5; i++) {
      const r = this.slotRect(i);
      const id = state.items[i];
      const selected = id && state.selected === id;
      const flashing = id && state.flashItem === id && t < state.flashUntil;
      ctx.beginPath();
      ctx.roundRect(r.x, r.y, r.w, r.h, 10);
      ctx.fillStyle = selected ? "#3d2c10" : "#0a2530";
      ctx.fill();
      ctx.lineWidth = selected || flashing ? 3 : 1.5;
      ctx.strokeStyle = flashing ? "#ffd977" : selected ? "#e8b64c" : "#2c5563";
      ctx.stroke();
      if (!id) {
        ctx.fillStyle = "#26505c";
        ctx.font = "22px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText("·", r.x + r.w / 2, r.y + 40);
        continue;
      }
      this.drawItemIcon(ctx, id, r.x + r.w / 2, r.y + 27);
      ctx.fillStyle = "#f0dfae";
      ctx.font = "700 13px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(LH.ITEMS[id].short, r.x + r.w / 2, r.y + 57);
    }

    // Right-hand readout: the selected item, or a nudge.
    ctx.textAlign = "left";
    if (state.selected && LH.ITEMS[state.selected]) {
      ctx.fillStyle = "#ffd977";
      ctx.font = "700 16px Georgia, serif";
      ctx.fillText(LH.ITEMS[state.selected].name, 972, 744);
      ctx.fillStyle = "#b9d2d2";
      ctx.font = "italic 13.5px Georgia, serif";
      wrapText(ctx, LH.ITEMS[state.selected].blurb, 972, 766, 282, 17);
    } else {
      ctx.fillStyle = "#8fb6ba";
      ctx.font = "italic 14px Georgia, serif";
      ctx.fillText("Click a thing in the room.", 972, 748);
      ctx.fillText("H = hint · R = restart", 972, 770);
    }
  },

  drawItemIcon(ctx, id, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    if (id === "key") {
      ctx.strokeStyle = "#e8b64c";
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(-13, 0, 9, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(24, 0); ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(16, 0); ctx.lineTo(16, 9);
      ctx.moveTo(24, 0); ctx.lineTo(24, 11);
      ctx.stroke();
    } else if (id === "note") {
      ctx.fillStyle = "#e9dcbc";
      ctx.beginPath(); ctx.roundRect(-15, -13, 30, 26, 2); ctx.fill();
      ctx.strokeStyle = "#7a6440";
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-10, -6 + i * 7);
        ctx.lineTo(10 - i * 3, -6 + i * 7);
        ctx.stroke();
      }
    } else if (id === "oil") {
      ctx.fillStyle = "#7fb069";
      ctx.beginPath();
      ctx.moveTo(-6, -14); ctx.lineTo(6, -14); ctx.lineTo(6, -6);
      ctx.quadraticCurveTo(14, 0, 13, 12);
      ctx.lineTo(-13, 12);
      ctx.quadraticCurveTo(-14, 0, -6, -6);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#f4c95d";
      ctx.beginPath(); ctx.ellipse(0, 5, 8, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#8a5a2b";
      ctx.fillRect(-5, -18, 10, 5);
    } else if (id === "crank") {
      ctx.strokeStyle = "#c8d3d8";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-18, 10); ctx.lineTo(2, 10); ctx.lineTo(2, -10); ctx.lineTo(18, -10);
      ctx.stroke();
      ctx.fillStyle = "#8a5a2b";
      ctx.beginPath(); ctx.roundRect(10, -15, 17, 10, 4); ctx.fill();
      ctx.fillStyle = "#5b6a70";
      ctx.beginPath(); ctx.arc(-18, 10, 6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  },
};

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text).split(" ");
  let line = "";
  let yy = y;
  for (const word of words) {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
}
LH.wrapText = wrapText;
