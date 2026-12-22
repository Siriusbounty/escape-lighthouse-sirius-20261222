// room-art.js — the whole keeper's room painted in code on one canvas:
// curved stone wall, storm window, swinging oil lamp, map table with the
// star chart, wall clock stopped at 11:47, the great lens with its three
// colour dials, a chained floor hatch and the iron door with its brass
// keypad. No images, no fonts, no network — only paths and gradients.
"use strict";
window.LH = window.LH || {};

function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

LH.art = {
  W: 1280, H: 800,

  rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  },

  plaque(ctx, cx, y, text) {
    ctx.font = "700 13px Georgia, serif";
    const w = ctx.measureText(text).width + 26;
    const g = ctx.createLinearGradient(0, y, 0, y + 24);
    g.addColorStop(0, "#8a6428"); g.addColorStop(0.5, "#c9973f"); g.addColorStop(1, "#7c5620");
    this.rr(ctx, cx - w / 2, y, w, 24, 5);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = "#4d3510"; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = "#2b1d05";
    ctx.textAlign = "center";
    ctx.fillText(text, cx, y + 17);
  },

  drawRoom(ctx, state, t) {
    this.drawStoneWall(ctx);
    this.drawStormWindow(ctx, state, t);
    this.drawShelf(ctx, t);
    this.drawClock(ctx, 628, 218, 58, state);
    this.drawLensMechanism(ctx, state, t);
    this.drawIronDoor(ctx, state, t);
    this.drawFloor(ctx, state);
    this.drawMapTable(ctx, state, t);
    this.drawChainedHatch(ctx, state, t);
    this.drawSleepingCat(ctx, t);
    this.drawSwingingLamp(ctx, state, t);
    if (state.dialSolved) this.drawLensBeam(ctx, state, t);
    this.drawRainOnGlass(ctx, t);
    this.drawVignette(ctx, state, t);
    this.drawBanner(ctx, state, t);
    LH.inventory.drawInventoryBar(ctx, state, t);
    if (state.hover && !state.panel && !state.escaped) this.drawHoverTag(ctx, state);
    if (state.message && t < state.messageUntil && !state.escaped) this.drawMessageToast(ctx, state);
    if (state.panel) this.drawZoomPanel(ctx, state, t);
    if (state.escaped) this.drawEnding(ctx, state, t);
  },

  drawStoneWall(ctx) {
    const g = ctx.createRadialGradient(640, 330, 120, 640, 380, 900);
    g.addColorStop(0, "#1d4a54");
    g.addColorStop(0.55, "#12333d");
    g.addColorStop(1, "#071e26");
    ctx.fillStyle = g;
    ctx.fillRect(0, 58, 1280, 654);
    // Curved courses of stone: arcs bowing with the round tower wall.
    const rand = seededRandom(47);
    ctx.lineWidth = 2;
    for (let row = 0; row < 11; row++) {
      const y = 92 + row * 52;
      const bow = Math.sin(row * 0.55) * 10;
      ctx.strokeStyle = "rgba(6,24,30,0.55)";
      ctx.beginPath();
      ctx.moveTo(-20, y + bow);
      ctx.quadraticCurveTo(640, y - 26 + bow, 1300, y + bow);
      ctx.stroke();
      for (let i = 0; i < 9; i++) {
        const x = ((i + (row % 2) * 0.5) / 9) * 1280 + (rand() - 0.5) * 22;
        ctx.strokeStyle = "rgba(6,24,30,0.4)";
        ctx.beginPath();
        ctx.moveTo(x, y - 18);
        ctx.lineTo(x + (x - 640) * 0.012, y + 30);
        ctx.stroke();
      }
    }
    // Damp sheen and old salt stains.
    for (let i = 0; i < 26; i++) {
      const x = rand() * 1280, y = 80 + rand() * 480, r = 30 + rand() * 90;
      const s = ctx.createRadialGradient(x, y, 2, x, y, r);
      s.addColorStop(0, i % 3 ? "rgba(120,190,190,0.05)" : "rgba(0,0,0,0.10)");
      s.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = s;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    // Ceiling beams.
    ctx.fillStyle = "#2a1a0e";
    for (let i = 0; i < 5; i++) {
      const x = 90 + i * 275;
      ctx.save();
      ctx.translate(x, 58);
      ctx.rotate((i - 2) * 0.035);
      ctx.fillRect(-16, 0, 32, 54);
      ctx.fillStyle = "rgba(255,190,110,0.10)";
      ctx.fillRect(-16, 0, 5, 54);
      ctx.fillStyle = "#2a1a0e";
      ctx.restore();
    }
    ctx.fillStyle = "#1d1208";
    ctx.fillRect(0, 58, 1280, 14);
  },

  windowPath(ctx) {
    ctx.beginPath();
    ctx.moveTo(232, 472);
    ctx.lineTo(232, 238);
    ctx.quadraticCurveTo(232, 112, 392, 104);
    ctx.quadraticCurveTo(552, 112, 552, 238);
    ctx.lineTo(552, 472);
    ctx.closePath();
  },

  drawStormWindow(ctx, state, t) {
    const flash = t < state.lightningAt + 180;
    ctx.save();
    this.windowPath(ctx);
    ctx.clip();
    const sky = ctx.createLinearGradient(0, 100, 0, 472);
    if (state.escaped) { sky.addColorStop(0, "#f7c873"); sky.addColorStop(0.6, "#e88f5a"); sky.addColorStop(1, "#7fb3b0"); }
    else if (flash) { sky.addColorStop(0, "#cfe6ef"); sky.addColorStop(0.55, "#7fa8ba"); sky.addColorStop(1, "#2c5a68"); }
    else { sky.addColorStop(0, "#0b2e42"); sky.addColorStop(0.55, "#12414f"); sky.addColorStop(1, "#1b5560"); }
    ctx.fillStyle = sky;
    ctx.fillRect(220, 92, 344, 392);
    // Moon behind torn cloud.
    if (!state.escaped) {
      const moon = ctx.createRadialGradient(478, 168, 4, 478, 168, 74);
      moon.addColorStop(0, "rgba(240,246,230,0.95)");
      moon.addColorStop(0.28, "rgba(210,228,220,0.55)");
      moon.addColorStop(1, "rgba(210,228,220,0)");
      ctx.fillStyle = moon;
      ctx.beginPath(); ctx.arc(478, 168, 74, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#eef3df";
      ctx.beginPath(); ctx.arc(478, 168, 25, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(160,180,175,0.5)";
      ctx.beginPath(); ctx.arc(468, 160, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(487, 178, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    const rand = seededRandom(9);
    ctx.fillStyle = state.escaped ? "rgba(255,220,180,0.5)" : "rgba(8,28,40,0.42)";
    for (let i = 0; i < 7; i++) {
      const cx = 250 + rand() * 290 + Math.sin(t / 2600 + i) * 9;
      const cy = 122 + rand() * 120;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 58 + rand() * 52, 15 + rand() * 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (flash && !state.escaped) this.drawLightningBolt(ctx, 330 + (state.lightningAt % 90), 128);
    // The sea, three heaving bands with foam crests.
    for (let band = 0; band < 3; band++) {
      const baseY = 356 + band * 40;
      ctx.fillStyle = ["#175263", "#12424f", "#0c303d"][band];
      if (state.escaped) ctx.fillStyle = ["#5d9aa0", "#4a858e", "#386d78"][band];
      ctx.beginPath();
      ctx.moveTo(220, 484);
      for (let x = 220; x <= 564; x += 16) {
        ctx.lineTo(x, baseY + Math.sin(x / 46 + t / (620 - band * 130) + band * 2.1) * (7 + band * 3));
      }
      ctx.lineTo(564, 484);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(220,245,240,0.5)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 220; x <= 564; x += 16) {
        const y = baseY + Math.sin(x / 46 + t / (620 - band * 130) + band * 2.1) * (7 + band * 3);
        if (x === 220) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    this.drawDistantShip(ctx, 318 + Math.sin(t / 1900) * 7, 344 + Math.sin(t / 700) * 4, t);
    // Rain slanting past the glass (it eases off at dawn).
    if (!state.escaped) {
    ctx.strokeStyle = "rgba(200,230,238,0.4)";
    ctx.lineWidth = 1.6;
    const rain = seededRandom(31);
    ctx.beginPath();
    for (let i = 0; i < 90; i++) {
      const rx = 232 + rain() * 330;
      const ry = 104 + ((rain() * 380 + t * 0.55) % 380);
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 7, ry + 24);
    }
    ctx.stroke();
    }
    ctx.restore();
    // Frame, mullions and sill.
    this.windowPath(ctx);
    ctx.strokeStyle = "#3a2412";
    ctx.lineWidth = 16;
    ctx.stroke();
    this.windowPath(ctx);
    ctx.strokeStyle = "#6b4423";
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = "#2c1a0c";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(392, 108); ctx.lineTo(392, 472);
    ctx.moveTo(234, 292); ctx.lineTo(550, 292);
    ctx.stroke();
    ctx.fillStyle = "#4a2f18";
    ctx.fillRect(214, 468, 356, 18);
    ctx.fillStyle = "rgba(255,196,110,0.18)";
    ctx.fillRect(214, 468, 356, 4);
  },

  drawLightningBolt(ctx, x, y) {
    ctx.save();
    ctx.strokeStyle = "rgba(255,252,220,0.95)";
    ctx.lineWidth = 4;
    ctx.shadowColor = "#fff6c8";
    ctx.shadowBlur = 22;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 22, y + 58);
    ctx.lineTo(x + 4, y + 62);
    ctx.lineTo(x - 30, y + 138);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 22, y + 58);
    ctx.lineTo(x - 58, y + 96);
    ctx.stroke();
    ctx.restore();
  },

  drawDistantShip(ctx, x, y, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t / 900) * 0.05);
    ctx.fillStyle = "#0a202c";
    ctx.beginPath();
    ctx.moveTo(-42, 8); ctx.lineTo(46, 8); ctx.lineTo(32, 22); ctx.lineTo(-28, 22);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(-3, -46, 4, 54);
    ctx.fillRect(20, -34, 3, 42);
    ctx.fillStyle = "rgba(226,234,222,0.88)";
    ctx.beginPath();
    ctx.moveTo(2, -44); ctx.lineTo(2, 4); ctx.lineTo(30, 4);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-6, -40); ctx.lineTo(-6, 4); ctx.lineTo(-30, 4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd977";
    ctx.shadowColor = "#ffd977"; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.arc(38, 2, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },

  drawShelf(ctx, t) {
    ctx.fillStyle = "#33200f";
    ctx.fillRect(30, 196, 168, 12);
    ctx.fillRect(30, 306, 168, 12);
    ctx.fillRect(30, 416, 168, 12);
    ctx.fillStyle = "rgba(255,196,110,0.14)";
    ctx.fillRect(30, 196, 168, 3); ctx.fillRect(30, 306, 168, 3); ctx.fillRect(30, 416, 168, 3);
    const bottleCols = ["#2e7d6b", "#7a4a21", "#31597a", "#6b2f3a", "#2e7d6b", "#8a6428"];
    bottleCols.forEach((col, i) => {
      const x = 48 + i * 26;
      const h = 52 + ((i * 17) % 26);
      ctx.fillStyle = col;
      this.rr(ctx, x, 196 - h, 19, h, 5); ctx.fill();
      ctx.fillRect(x + 6, 188 - h, 7, 12);
      ctx.fillStyle = "rgba(255,255,255,0.28)";
      ctx.fillRect(x + 3, 196 - h + 8, 3.5, h - 18);
      ctx.fillStyle = "#e9dcbc";
      ctx.fillRect(x + 3, 196 - h + 24, 13, 15);
    });
    // Books leaning, one fallen.
    const bookCols = ["#7a2f2f", "#24505c", "#8a6428", "#3d5a34", "#5a3a6b", "#7a4a21"];
    bookCols.forEach((col, i) => {
      ctx.save();
      ctx.translate(52 + i * 24, 306);
      if (i === 5) ctx.rotate(0.32);
      ctx.fillStyle = col;
      ctx.fillRect(-9, -72 - (i % 3) * 7, 18, 72 + (i % 3) * 7);
      ctx.fillStyle = "rgba(240,220,170,0.75)";
      ctx.fillRect(-9, -58 - (i % 3) * 7, 18, 3);
      ctx.fillRect(-9, -22, 18, 3);
      ctx.restore();
    });
    // Jars, a rope coil and a brass telescope on the low shelf.
    [58, 98, 138].forEach((x, i) => {
      ctx.fillStyle = ["#9db8b4", "#c9a86a", "#8fb6ba"][i];
      this.rr(ctx, x - 15, 372, 30, 44, 7); ctx.fill();
      ctx.fillStyle = "#5a3d1c";
      ctx.fillRect(x - 16, 364, 32, 9);
      ctx.fillStyle = "rgba(255,255,255,0.3)";
      ctx.fillRect(x - 10, 378, 4, 30);
    });
    ctx.strokeStyle = "#a9834f";
    ctx.lineWidth = 6;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(178, 402 - i * 7, 17 - i * 2, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    void t;
  },

  drawClock(ctx, cx, cy, r, state) {
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = "#4a2f18";
    ctx.beginPath(); ctx.arc(cx, cy, r + 9, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    const face = ctx.createRadialGradient(cx - 14, cy - 16, 6, cx, cy, r);
    face.addColorStop(0, "#f6ecd2");
    face.addColorStop(1, "#d9c69c");
    ctx.fillStyle = face;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#8a6428";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, r - 2, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#2b1d05";
    ctx.font = "700 " + Math.round(r * 0.3) + "px Georgia, serif";
    ctx.textAlign = "center";
    for (let n = 1; n <= 12; n++) {
      const a = (n / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.fillText(String(n), cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78 + r * 0.11);
    }
    // Stopped at 11:47 — the clue hiding in plain sight.
    const hourA = ((11 + 47 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
    const minA = (47 / 60) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = "#1d1408";
    ctx.lineCap = "round";
    ctx.lineWidth = Math.max(4, r * 0.09);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(hourA) * r * 0.52, cy + Math.sin(hourA) * r * 0.52);
    ctx.stroke();
    ctx.lineWidth = Math.max(3, r * 0.06);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(minA) * r * 0.76, cy + Math.sin(minA) * r * 0.76);
    ctx.stroke();
    ctx.fillStyle = "#8a2f2f";
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.09, 0, Math.PI * 2); ctx.fill();
    if (r > 44) this.plaque(ctx, cx, cy + r + 16, state.keypadSolved ? "11:47 — REMEMBERED" : "STOPPED AT 11:47");
  },

  drawLensMechanism(ctx, state, t) {
    const cx = 792, cy = 288;
    // Pedestal of riveted iron.
    const iron = ctx.createLinearGradient(706, 0, 878, 0);
    iron.addColorStop(0, "#1c2b30"); iron.addColorStop(0.5, "#35525a"); iron.addColorStop(1, "#16242a");
    ctx.fillStyle = iron;
    ctx.beginPath();
    ctx.moveTo(724, 664); ctx.lineTo(742, 408); ctx.lineTo(842, 408); ctx.lineTo(862, 664);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(201,151,63,0.55)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(724, 664); ctx.lineTo(742, 408); ctx.lineTo(842, 408); ctx.lineTo(862, 664);
    ctx.stroke();
    this.rr(ctx, 716, 440, 152, 128, 12);
    ctx.fillStyle = "rgba(10,28,34,0.72)"; ctx.fill();
    ctx.strokeStyle = "rgba(160,210,210,0.28)"; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = "#0f1c21";
    ctx.fillRect(706, 652, 172, 18);
    ctx.fillStyle = "#c9973f";
    [736, 792, 848].forEach((x) => { ctx.beginPath(); ctx.arc(x, 640, 4, 0, Math.PI * 2); ctx.fill(); });
    // Yoke arms holding the great lens.
    ctx.strokeStyle = "#22383f";
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(742, 420); ctx.quadraticCurveTo(690, 320, 712, 232);
    ctx.moveTo(842, 420); ctx.quadraticCurveTo(894, 320, 872, 232);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,196,110,0.25)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(736, 414); ctx.quadraticCurveTo(688, 318, 708, 238);
    ctx.stroke();
    // The lens itself: concentric Fresnel rings, lit by the dial colours.
    const lit = state.dialSolved;
    const pulse = lit ? 0.75 + Math.sin(t / 420) * 0.25 : 0.35;
    const halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, 168);
    halo.addColorStop(0, lit ? "rgba(255,205,110," + (0.5 * pulse) + ")" : "rgba(150,200,205,0.13)");
    halo.addColorStop(1, "rgba(255,205,110,0)");
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(cx, cy, 168, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#101e24";
    ctx.beginPath(); ctx.arc(cx, cy, 104, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#8a6428";
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(cx, cy, 101, 0, Math.PI * 2); ctx.stroke();
    for (let ring = 5; ring >= 1; ring--) {
      const r = ring * 17;
      const col = LH.puzzles.DIAL_COLOURS[state.dials[(ring - 1) % 3]];
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = col.fill;
      ctx.globalAlpha = lit ? 0.95 : 0.82;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "rgba(10,24,30,0.65)";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.28)";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, r - 4, Math.PI * 1.08, Math.PI * 1.52); ctx.stroke();
    }
    const core = ctx.createRadialGradient(cx - 6, cy - 8, 2, cx, cy, 24);
    core.addColorStop(0, lit ? "#fff7d6" : "#9fc4c8");
    core.addColorStop(1, lit ? "#f2a93b" : "#3d646e");
    ctx.fillStyle = core;
    ctx.beginPath(); ctx.arc(cx, cy, 21, 0, Math.PI * 2); ctx.fill();
    this.plaque(ctx, cx, 402, lit ? "THE LENS BURNS" : "GREAT LENS · 3 DIALS");
    // The three colour dials on the pedestal front.
    state.dials.forEach((value, i) => {
      this.drawDial(ctx, 730 + i * 62, 486, 27, value, state.dialSolved);
    });
    ctx.fillStyle = "#b9d2d2";
    ctx.font = "italic 14px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("turn each dial to the star chart's colours", cx, 558);
    // Oil gauge pipe.
    ctx.strokeStyle = "#8a6428";
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(852, 560); ctx.lineTo(852, 628); ctx.stroke();
    ctx.fillStyle = "#f2a93b";
    ctx.fillRect(848, 596, 8, 30);
  },

  drawDial(ctx, cx, cy, r, value, solved) {
    const col = LH.puzzles.DIAL_COLOURS[value];
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
    const brass = ctx.createRadialGradient(cx - r * 0.4, cy - r * 0.4, 2, cx, cy, r);
    brass.addColorStop(0, "#e8c877"); brass.addColorStop(1, "#7c5620");
    ctx.fillStyle = brass;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = col.fill;
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2); ctx.fill();
    if (solved) {
      ctx.shadowColor = col.glow; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
    }
    // Knurl ticks and a pointer notch that rotates with the value.
    ctx.strokeStyle = "#4d3510";
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r * 0.86, cy + Math.sin(a) * r * 0.86);
      ctx.lineTo(cx + Math.cos(a) * r * 0.98, cy + Math.sin(a) * r * 0.98);
      ctx.stroke();
    }
    const pa = value * (Math.PI / 2) - Math.PI / 2;
    ctx.fillStyle = "#fff3d0";
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(pa) * r * 0.66, cy + Math.sin(pa) * r * 0.66);
    ctx.lineTo(cx + Math.cos(pa + 2.6) * r * 0.3, cy + Math.sin(pa + 2.6) * r * 0.3);
    ctx.lineTo(cx + Math.cos(pa - 2.6) * r * 0.3, cy + Math.sin(pa - 2.6) * r * 0.3);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#f0dfae";
    ctx.font = "700 " + Math.max(10, Math.round(r * 0.34)) + "px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(col.name, cx, cy + r + 17);
  },

  drawIronDoor(ctx, state, t) {
    const x = 972, y = 118, w = 224, h = 548;
    // Stone arch surround.
    ctx.fillStyle = "#0d2a33";
    ctx.beginPath();
    ctx.moveTo(x - 26, y + h);
    ctx.lineTo(x - 26, y + 90);
    ctx.quadraticCurveTo(x + w / 2, y - 58, x + w + 26, y + 90);
    ctx.lineTo(x + w + 26, y + h);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(160,210,210,0.16)";
    ctx.lineWidth = 3; ctx.stroke();
    if (state.escaped) {
      // Dawn pours through the open doorway.
      const dawn = ctx.createLinearGradient(0, y, 0, y + h);
      dawn.addColorStop(0, "#ffe9b0"); dawn.addColorStop(0.55, "#f7b96a"); dawn.addColorStop(1, "#d97b4a");
      ctx.fillStyle = dawn;
      ctx.beginPath();
      ctx.moveTo(x, y + h); ctx.lineTo(x, y + 86);
      ctx.quadraticCurveTo(x + w / 2, y - 34, x + w, y + 86);
      ctx.lineTo(x + w, y + h);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fff7d6";
      ctx.beginPath(); ctx.arc(x + w / 2, y + 300, 44, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(120,60,30,0.55)";
      ctx.beginPath();
      ctx.moveTo(x, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w - 34, y + 430); ctx.lineTo(x + 30, y + 430);
      ctx.closePath(); ctx.fill();
      // The door itself, swung wide against the wall.
      ctx.fillStyle = "#1a2e35";
      ctx.beginPath();
      ctx.moveTo(x - 6, y + h); ctx.lineTo(x - 58, y + h - 26); ctx.lineTo(x - 58, y + 120); ctx.lineTo(x - 6, y + 92);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#c9973f"; ctx.lineWidth = 3; ctx.stroke();
    } else {
      const iron = ctx.createLinearGradient(x, 0, x + w, 0);
      iron.addColorStop(0, "#24383f"); iron.addColorStop(0.45, "#3a565f"); iron.addColorStop(1, "#1a2c33");
      ctx.fillStyle = iron;
      ctx.beginPath();
      ctx.moveTo(x, y + h); ctx.lineTo(x, y + 86);
      ctx.quadraticCurveTo(x + w / 2, y - 34, x + w, y + 86);
      ctx.lineTo(x + w, y + h);
      ctx.closePath(); ctx.fill();
      // Planks, bands and rivets.
      ctx.strokeStyle = "rgba(8,20,26,0.6)";
      ctx.lineWidth = 3;
      [0.25, 0.5, 0.75].forEach((f) => {
        ctx.beginPath(); ctx.moveTo(x + w * f, y + 60); ctx.lineTo(x + w * f, y + h); ctx.stroke();
      });
      [y + 150, y + 330, y + 505].forEach((by) => {
        ctx.fillStyle = "#14242b";
        ctx.fillRect(x + 4, by, w - 8, 26);
        ctx.fillStyle = "#c9973f";
        for (let i = 0; i < 6; i++) {
          ctx.beginPath(); ctx.arc(x + 24 + i * 36, by + 13, 4.2, 0, Math.PI * 2); ctx.fill();
        }
      });
      // Porthole with storm glass.
      ctx.fillStyle = "#0e2c3a";
      ctx.beginPath(); ctx.arc(x + w / 2, y + 118, 34, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#c9973f"; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(x + w / 2, y + 118, 34, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "rgba(220,245,240,0.55)"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x + w / 2, y + 118, 25, Math.PI * 1.05, Math.PI * 1.5); ctx.stroke();
      // Wheel handle and the empty crank socket.
      ctx.strokeStyle = "#8a6428"; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(x + 158, y + 418, 31, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 6;
      for (let i = 0; i < 3; i++) {
        const a = i * (Math.PI * 2 / 3) + 0.5;
        ctx.beginPath();
        ctx.moveTo(x + 158, y + 418);
        ctx.lineTo(x + 158 + Math.cos(a) * 31, y + 418 + Math.sin(a) * 31);
        ctx.stroke();
      }
      ctx.fillStyle = LH.inventory.has(state, "crank") ? "#5a3d1c" : "#0a181f";
      ctx.fillRect(x + 146, y + 406, 24, 24);
      ctx.strokeStyle = "#e8c877"; ctx.lineWidth = 2.5;
      ctx.strokeRect(x + 146, y + 406, 24, 24);
      // The bolt, slid home once the keypad agrees.
      const slide = state.keypadSolved ? Math.min(1, state.boltAnim) : 0;
      ctx.fillStyle = "#14242b";
      this.rr(ctx, x + 12, y + 256, 104, 29, 6); ctx.fill();
      ctx.fillStyle = "#93a5ab";
      this.rr(ctx, x + 20 - slide * 4, y + 262, 58 + slide * 34, 17, 5); ctx.fill();
      ctx.fillStyle = "#5b6a70";
      ctx.fillRect(x + 20, y + 262, 14, 17);
      ctx.fillStyle = "#e8d5a3";
      ctx.font = "700 11px Georgia, serif";
      ctx.textAlign = "left";
      ctx.fillText(state.keypadSolved ? "BOLT DRAWN" : "BOLT", x + 122, y + 275);
      this.drawKeypadPanel(ctx, x + 16, y + 300, 92, 128, state, t);
      this.plaque(ctx, x + w / 2, y + h - 40, state.keypadSolved ? "BOLT DRAWN · FIT THE CRANK" : "IRON DOOR · KEYPAD LOCK");
    }
    void t;
  },

  drawKeypadPanel(ctx, x, y, w, h, state, t) {
    const shake = t < state.keypadShakeUntil ? Math.sin(t / 28) * 3 : 0;
    ctx.save();
    ctx.translate(shake, 0);
    const brass = ctx.createLinearGradient(x, y, x + w, y + h);
    brass.addColorStop(0, "#a67c2e"); brass.addColorStop(0.5, "#d9ab4e"); brass.addColorStop(1, "#7c5620");
    this.rr(ctx, x, y, w, h, 9);
    ctx.fillStyle = brass; ctx.fill();
    ctx.strokeStyle = "#4d3510"; ctx.lineWidth = 2; ctx.stroke();
    // Display: four slots, filled as you type.
    this.rr(ctx, x + 9, y + 9, w - 18, 26, 5);
    ctx.fillStyle = state.keypadSolved ? "#1d4a2a" : "#10222b"; ctx.fill();
    ctx.font = "700 19px 'Courier New', monospace";
    ctx.textAlign = "center";
    const shown = state.keypadSolved ? "1147" : (state.keypadEntry + "····").slice(0, 4);
    ctx.fillStyle = state.keypadSolved ? "#9fe8a8" : "#ffd977";
    ctx.fillText(shown.split("").join(" "), x + w / 2, y + 29);
    // Twelve brass keys, digits readable even in the cover shot.
    const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "↵"];
    keys.forEach((k, i) => {
      const kx = x + 10 + (i % 3) * ((w - 20) / 3);
      const ky = y + 44 + Math.floor(i / 3) * ((h - 54) / 4);
      const kw = (w - 20) / 3 - 5, kh = (h - 54) / 4 - 5;
      this.rr(ctx, kx, ky, kw, kh, 5);
      ctx.fillStyle = k === "↵" ? "#2e6b4f" : "#2b1d05";
      ctx.fill();
      ctx.fillStyle = "#ffe9b0";
      ctx.font = "700 15px Georgia, serif";
      ctx.fillText(k, kx + kw / 2, ky + kh / 2 + 5.5);
    });
    ctx.restore();
  },

  drawFloor(ctx, state) {
    const g = ctx.createLinearGradient(0, 560, 0, 712);
    g.addColorStop(0, "#3d2812");
    g.addColorStop(1, "#1d1208");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 712); ctx.lineTo(0, 596);
    ctx.quadraticCurveTo(640, 548, 1280, 596);
    ctx.lineTo(1280, 712);
    ctx.closePath(); ctx.fill();
    // Boards converging with the round room.
    ctx.strokeStyle = "rgba(10,6,2,0.55)";
    ctx.lineWidth = 2.5;
    for (let i = 0; i <= 12; i++) {
      const xTop = 60 + i * 97;
      ctx.beginPath();
      ctx.moveTo(xTop, 584 - Math.abs(i - 6) * 2);
      ctx.lineTo(640 + (xTop - 640) * 1.45, 712);
      ctx.stroke();
    }
    [622, 656, 690].forEach((y) => {
      ctx.beginPath();
      ctx.moveTo(0, y + 16);
      ctx.quadraticCurveTo(640, y - 22, 1280, y + 16);
      ctx.stroke();
    });
    // A worn rug under the hatch.
    ctx.fillStyle = state.escaped ? "#7a4a3a" : "#5c3038";
    ctx.beginPath();
    ctx.moveTo(470, 712); ctx.lineTo(540, 606); ctx.lineTo(900, 606); ctx.lineTo(990, 712);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#c9973f";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(492, 706); ctx.lineTo(556, 614); ctx.lineTo(884, 614); ctx.lineTo(962, 706);
    ctx.stroke();
    ctx.fillStyle = "rgba(240,220,170,0.35)";
    for (let i = 0; i < 5; i++) {
      const x = 600 + i * 62;
      ctx.save();
      ctx.translate(x, 664);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-7, -7, 14, 14);
      ctx.restore();
    }
  },

  drawMapTable(ctx, state, t) {
    // Legs and body.
    ctx.fillStyle = "#2c1a0c";
    ctx.fillRect(104, 560, 22, 108);
    ctx.fillRect(448, 560, 22, 108);
    const wood = ctx.createLinearGradient(0, 492, 0, 640);
    wood.addColorStop(0, "#6b4423"); wood.addColorStop(1, "#3d2812");
    ctx.fillStyle = wood;
    ctx.beginPath();
    ctx.moveTo(72, 540); ctx.lineTo(104, 496); ctx.lineTo(492, 496); ctx.lineTo(512, 540);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#4a2f18";
    ctx.fillRect(88, 540, 408, 92);
    ctx.strokeStyle = "rgba(255,196,110,0.16)";
    ctx.lineWidth = 2;
    ctx.strokeRect(88, 540, 408, 92);
    // The drawer: shut, sprung open by the lens, then emptied.
    const dx = 268, dy = 556, dw = 196, dh = 60;
    if (state.drawerOpen) {
      ctx.fillStyle = "#170d05";
      ctx.fillRect(dx, dy, dw, dh);
      ctx.fillStyle = "#5a3d1c";
      ctx.beginPath();
      ctx.moveTo(dx - 8, dy + dh); ctx.lineTo(dx + 8, dy + dh + 22);
      ctx.lineTo(dx + dw + 16, dy + dh + 22); ctx.lineTo(dx + dw + 8, dy + dh);
      ctx.closePath(); ctx.fill();
      if (!state.keyTaken) {
        ctx.save();
        ctx.translate(dx + dw / 2, dy + dh + 8);
        ctx.scale(1.15, 1.15);
        LH.inventory.drawItemIcon(ctx, "key", 0, 0);
        ctx.restore();
      } else if (!state.oilTaken) {
        LH.inventory.drawItemIcon(ctx, "oil", dx + dw / 2, dy + dh + 6);
      }
      this.plaque(ctx, dx + dw / 2, dy - 30, state.keyTaken ? "DRAWER — OPEN" : "DRAWER SPRUNG OPEN!");
    } else {
      ctx.fillStyle = "#553619";
      this.rr(ctx, dx, dy, dw, dh, 5); ctx.fill();
      ctx.strokeStyle = "#2c1a0c"; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.strokeStyle = "#c9973f";
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(dx + dw / 2, dy + 26, 13, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      ctx.fillStyle = "#c9973f";
      ctx.beginPath(); ctx.arc(dx + dw / 2 - 13, dy + 26, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(dx + dw / 2 + 13, dy + 26, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#2b1d05";
      ctx.beginPath(); ctx.arc(dx + dw / 2, dy + 47, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(dx + dw / 2 - 2, dy + 47, 4, 8);
    }
    // A second, plain cupboard door.
    ctx.fillStyle = "#4a2f18";
    this.rr(ctx, 108, 556, 132, 60, 5); ctx.fill();
    ctx.strokeStyle = "#2c1a0c"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = "#c9973f";
    ctx.beginPath(); ctx.arc(224, 586, 6, 0, Math.PI * 2); ctx.fill();
    this.drawStarChart(ctx, state);
    this.drawLogbook(ctx, state, t);
    // Candlestick and a mug gone cold.
    ctx.fillStyle = "#e9dcbc";
    ctx.fillRect(126, 452, 13, 44);
    ctx.fillStyle = "#f4c95d";
    ctx.shadowColor = "#ffb84d"; ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.ellipse(132.5, 444 + Math.sin(t / 130) * 1.6, 5, 10, Math.sin(t / 170) * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#31597a";
    this.rr(ctx, 462, 472, 30, 26, 4); ctx.fill();
    ctx.strokeStyle = "#31597a"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(496, 485, 9, -1.2, 1.2); ctx.stroke();
  },

  // The star chart: three coloured stars in a row — the dial clue,
  // hidden in plain sight on the map table.
  drawStarChart(ctx, state) {
    ctx.save();
    ctx.translate(356, 500);
    ctx.transform(1, 0.06, -0.16, 0.62, 0, 0);
    ctx.fillStyle = "#e6d7b4";
    ctx.shadowColor = "rgba(0,0,0,0.45)";
    ctx.shadowBlur = 10; ctx.shadowOffsetY = 5;
    ctx.fillRect(-104, -58, 208, 116);
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#16323e";
    ctx.fillRect(-96, -50, 192, 100);
    const rand = seededRandom(77);
    ctx.fillStyle = "rgba(240,246,230,0.85)";
    for (let i = 0; i < 46; i++) {
      ctx.beginPath();
      ctx.arc(-92 + rand() * 184, -46 + rand() * 92, rand() * 1.7 + 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(185,210,210,0.4)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-58, 6); ctx.lineTo(0, -24); ctx.lineTo(58, 6);
    ctx.stroke();
    LH.puzzles.DIAL_ANSWER.forEach((value, i) => {
      const col = LH.puzzles.DIAL_COLOURS[value];
      const x = -58 + i * 58, y = i === 1 ? -24 : 6;
      ctx.fillStyle = col.fill;
      ctx.shadowColor = col.glow;
      ctx.shadowBlur = state.dialSolved ? 20 : 11;
      this.starPath(ctx, x, y, 17, 7.5);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#f0dfae";
      ctx.font = "700 12px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(col.name, x, y + 36);
    });
    ctx.fillStyle = "#e8d5a3";
    ctx.font = "italic 13px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("the keeper's stars, in order", 0, -38);
    ctx.restore();
  },

  starPath(ctx, cx, cy, outer, inner) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? inner : outer;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  },

  drawLogbook(ctx, state, t) {
    ctx.save();
    ctx.translate(196, 508);
    ctx.rotate(-0.07);
    ctx.fillStyle = "#5c2e2e";
    this.rr(ctx, -58, -30, 116, 62, 5); ctx.fill();
    ctx.fillStyle = "#efe3c2";
    this.rr(ctx, -52, -25, 104, 52, 3); ctx.fill();
    ctx.strokeStyle = "rgba(90,70,40,0.55)";
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-44, -13 + i * 11);
      ctx.lineTo(6 - (i % 2) * 14, -13 + i * 11);
      ctx.moveTo(12, -13 + i * 11);
      ctx.lineTo(44 - (i % 3) * 8, -13 + i * 11);
      ctx.stroke();
    }
    ctx.strokeStyle = "#8a6428";
    ctx.beginPath(); ctx.moveTo(0, -25); ctx.lineTo(0, 27); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = "#e8d5a3";
    ctx.font = "italic 14px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(state.noteRead ? "logbook — read" : "keeper's logbook", 196, 552);
    void t;
  },

  drawChainedHatch(ctx, state, t) {
    const cx = 668;
    // Perspective hatch in the floorboards.
    ctx.fillStyle = state.hatchOpen ? "#060f13" : "#4a2f18";
    ctx.beginPath();
    ctx.moveTo(556, 700); ctx.lineTo(592, 612); ctx.lineTo(748, 612); ctx.lineTo(788, 700);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#1d1208";
    ctx.lineWidth = 4; ctx.stroke();
    if (!state.hatchOpen) {
      ctx.strokeStyle = "rgba(20,12,4,0.7)";
      ctx.lineWidth = 3;
      [624, 646, 668, 690].forEach((x) => {
        ctx.beginPath();
        ctx.moveTo(cx + (x - cx) * 0.82, 614);
        ctx.lineTo(cx + (x - cx) * 1.18, 698);
        ctx.stroke();
      });
      // The chain, sagging across, and its brass padlock.
      ctx.strokeStyle = "#9aa7ad";
      ctx.lineWidth = 5;
      ctx.setLineDash([9, 6]);
      ctx.beginPath();
      ctx.moveTo(578, 628);
      ctx.quadraticCurveTo(cx, 676, 764, 628);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(586, 690);
      ctx.quadraticCurveTo(cx, 640, 756, 690);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.save();
      ctx.translate(cx, 652);
      ctx.strokeStyle = "#c8d3d8";
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(0, -12, 15, Math.PI, 0); ctx.stroke();
      const brass = ctx.createLinearGradient(-20, -8, 20, 30);
      brass.addColorStop(0, "#e8c877"); brass.addColorStop(1, "#8a6428");
      this.rr(ctx, -21, -8, 42, 38, 7);
      ctx.fillStyle = brass; ctx.fill();
      ctx.strokeStyle = "#4d3510"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#2b1d05";
      ctx.beginPath(); ctx.arc(0, 8, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-2.4, 8, 4.8, 11);
      ctx.restore();
      this.plaque(ctx, cx, 580, "CHAINED HATCH · PADLOCK");
    } else {
      // Open: dark below, the lid thrown back, chain pooled beside it.
      ctx.fillStyle = "#3d2812";
      ctx.beginPath();
      ctx.moveTo(748, 612); ctx.lineTo(792, 560); ctx.lineTo(824, 578); ctx.lineTo(788, 700);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#1d1208"; ctx.lineWidth = 3; ctx.stroke();
      ctx.strokeStyle = "#9aa7ad";
      ctx.lineWidth = 5;
      ctx.setLineDash([9, 6]);
      ctx.beginPath();
      ctx.ellipse(528, 688, 42, 12, 0.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      if (!state.crankTaken) {
        ctx.save();
        ctx.translate(cx, 656);
        ctx.scale(1.5, 1.5);
        LH.inventory.drawItemIcon(ctx, "crank", 0, 0);
        ctx.restore();
        ctx.fillStyle = "#ffd977";
        ctx.font = "700 15px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText("the iron crank!", cx, 700);
      }
      this.plaque(ctx, cx, 580, "HATCH OPEN");
    }
    void t;
  },

  drawSleepingCat(ctx, t) {
    const breathe = Math.sin(t / 900) * 1.6;
    ctx.save();
    ctx.translate(902, 678);
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath(); ctx.ellipse(0, 16, 52, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#54666e";
    ctx.beginPath(); ctx.ellipse(0, 2 - breathe * 0.4, 46, 20 + breathe, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(20,32,38,0.55)";
    ctx.lineWidth = 4;
    [-18, -2, 14].forEach((sx) => {
      ctx.beginPath(); ctx.arc(sx, 0, 15, Math.PI * 1.15, Math.PI * 1.75); ctx.stroke();
    });
    ctx.beginPath(); ctx.arc(-38, -4, 17, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-50, -16); ctx.lineTo(-46, -30); ctx.lineTo(-38, -18);
    ctx.moveTo(-34, -18); ctx.lineTo(-27, -30); ctx.lineTo(-22, -15);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#54666e";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(42, 8);
    ctx.quadraticCurveTo(66, 4, 62, -14 + Math.sin(t / 1400) * 3);
    ctx.stroke();
    ctx.strokeStyle = "rgba(200,220,220,0.5)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-44, -4, 5, 0.3, 2.4); ctx.stroke();
    ctx.fillStyle = "rgba(185,210,210,0.75)";
    ctx.font = "italic 15px Georgia, serif";
    ctx.textAlign = "left";
    const z = (t / 1600) % 1;
    ctx.globalAlpha = 1 - z;
    ctx.fillText("z", -58, -30 - z * 22);
    ctx.globalAlpha = 1;
    ctx.restore();
  },

  drawSwingingLamp(ctx, state, t) {
    const sway = Math.sin(t / 1150) * 0.09;
    const pivotX = 452, pivotY = 66, len = 118;
    const lx = pivotX + Math.sin(sway) * len;
    const ly = pivotY + Math.cos(sway) * len;
    // Warm pool of light that breathes with the flame.
    const flicker = 0.9 + Math.sin(t / 97) * 0.05 + Math.sin(t / 41) * 0.04;
    const glow = ctx.createRadialGradient(lx, ly, 6, lx, ly, 430 * flicker);
    glow.addColorStop(0, "rgba(255,196,110,0.46)");
    glow.addColorStop(0.5, "rgba(255,170,80,0.18)");
    glow.addColorStop(1, "rgba(255,170,80,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 58, 1280, 654);
    ctx.strokeStyle = "#14100a";
    ctx.lineWidth = 3.5;
    ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.moveTo(pivotX, pivotY); ctx.lineTo(lx, ly - 26); ctx.stroke();
    ctx.setLineDash([]);
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(sway * 0.7);
    ctx.fillStyle = "#22383f";
    ctx.beginPath();
    ctx.moveTo(-24, -14); ctx.lineTo(24, -14); ctx.lineTo(15, -30); ctx.lineTo(-15, -30);
    ctx.closePath(); ctx.fill();
    const glass = ctx.createRadialGradient(0, 6, 2, 0, 6, 30);
    glass.addColorStop(0, "#fff3c8");
    glass.addColorStop(0.45, "#f4c95d");
    glass.addColorStop(1, "rgba(242,169,59,0.25)");
    ctx.fillStyle = glass;
    this.rr(ctx, -19, -14, 38, 44, 9); ctx.fill();
    ctx.fillStyle = "#fff8dc";
    ctx.shadowColor = "#ffb84d"; ctx.shadowBlur = 24;
    ctx.beginPath();
    ctx.ellipse(0, 8, 6.5, 13 * flicker, sway * 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "#14100a";
    ctx.lineWidth = 3;
    this.rr(ctx, -19, -14, 38, 44, 9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, 30); ctx.stroke();
    ctx.fillStyle = "#8a6428";
    ctx.fillRect(-22, 30, 44, 9);
    ctx.restore();
    void state;
  },

  drawLensBeam(ctx, state, t) {
    const sweep = Math.sin(t / 2400) * 26;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const beam = ctx.createLinearGradient(792, 288, 300, 250 + sweep);
    beam.addColorStop(0, "rgba(255,220,150,0.42)");
    beam.addColorStop(1, "rgba(255,220,150,0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(792, 288);
    ctx.lineTo(268, 196 + sweep);
    ctx.lineTo(268, 330 + sweep);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    void state;
  },

  drawRainOnGlass(ctx, t) {
    ctx.strokeStyle = "rgba(210,238,244,0.35)";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    const rand = seededRandom(53);
    ctx.beginPath();
    for (let i = 0; i < 26; i++) {
      const x = 248 + rand() * 288;
      const y = 130 + ((rand() * 330 + t * 0.045 * (0.6 + rand())) % 330);
      ctx.moveTo(x, y);
      ctx.lineTo(x - 1.5, y + 13 + rand() * 16);
    }
    ctx.stroke();
  },

  drawVignette(ctx, state, t) {
    const flash = t < state.lightningAt + 180 && !state.escaped;
    if (flash) {
      ctx.fillStyle = "rgba(220,238,250,0.20)";
      ctx.fillRect(0, 58, 1280, 654);
    }
    const v = ctx.createRadialGradient(640, 380, 330, 640, 400, 860);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, state.escaped ? "rgba(40,18,4,0.34)" : "rgba(2,10,14,0.52)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 58, 1280, 654);
  },

  drawBanner(ctx, state, t) {
    const g = ctx.createLinearGradient(0, 0, 0, 58);
    g.addColorStop(0, "#0e303b");
    g.addColorStop(1, "#071e26");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 58);
    ctx.fillStyle = "#c9973f";
    ctx.fillRect(0, 58, 1280, 2);
    ctx.textAlign = "left";
    ctx.fillStyle = "#f0dfae";
    ctx.font = "700 21px Georgia, serif";
    ctx.fillText("THE LAST LIGHTHOUSE KEEPER", 22, 27);
    ctx.fillStyle = "#8fb6ba";
    ctx.font = "italic 13.5px Georgia, serif";
    ctx.fillText("one room · three locks · dawn is coming", 22, 48);
    // Objective pill, always readable.
    this.rr(ctx, 408, 9, 566, 40, 20);
    ctx.fillStyle = "rgba(240,223,174,0.12)";
    ctx.fill();
    ctx.strokeStyle = "rgba(201,151,63,0.75)";
    ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = "#ffe9b0";
    ctx.font = "700 15.5px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(LH.hints.objective(state), 691, 35);
    // Timer and the three small buttons.
    const secs = state.escaped && state.finishedIn ? state.finishedIn
      : Math.floor((t - state.startedAt) / 1000);
    const mm = String(Math.floor(secs / 60)).padStart(2, "0");
    const ss = String(secs % 60).padStart(2, "0");
    ctx.fillStyle = "#b9d2d2";
    ctx.font = "700 17px 'Courier New', monospace";
    ctx.fillText(mm + ":" + ss, 1018, 36);
    this.bannerButtons().forEach((b) => {
      this.rr(ctx, b.x, b.y, b.w, b.h, 8);
      ctx.fillStyle = "#12333d"; ctx.fill();
      ctx.strokeStyle = "#2c5563"; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = "#e8d5a3";
      ctx.font = "700 12.5px Georgia, serif";
      ctx.fillText(b.id === "sound" && LH.audio.isMuted() ? "MUTED" : b.label, b.x + b.w / 2, b.y + 21);
    });
  },

  bannerButtons() {
    return [
      { id: "hint", label: "HINT", x: 1052, y: 13, w: 62, h: 32 },
      { id: "sound", label: "SOUND", x: 1122, y: 13, w: 66, h: 32 },
      { id: "restart", label: "RESTART", x: 1196, y: 13, w: 72, h: 32 },
    ];
  },

  drawHoverTag(ctx, state) {
    const spot = state.hover;
    ctx.save();
    ctx.strokeStyle = "rgba(255,217,119,0.95)";
    ctx.lineWidth = 2.6;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -(performance.now() / 60) % 14;
    this.rr(ctx, spot.x, spot.y, spot.w, spot.h, 12);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = "700 15px Georgia, serif";
    const label = spot.label;
    const w = ctx.measureText(label).width + 28;
    const lx = Math.max(10, Math.min(1270 - w, spot.x + spot.w / 2 - w / 2));
    const ly = Math.max(66, spot.y - 40);
    this.rr(ctx, lx, ly, w, 30, 8);
    ctx.fillStyle = "rgba(7,26,33,0.94)"; ctx.fill();
    ctx.strokeStyle = "#c9973f"; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = "#ffe9b0";
    ctx.textAlign = "center";
    ctx.fillText(label, lx + w / 2, ly + 20);
    ctx.restore();
  },

  drawMessageToast(ctx, state) {
    ctx.font = "italic 16.5px Georgia, serif";
    const w = Math.min(880, ctx.measureText(state.message).width + 52);
    const x = 640 - w / 2, y = 68;
    this.rr(ctx, x, y, w, 38, 19);
    ctx.fillStyle = "rgba(7,26,33,0.92)"; ctx.fill();
    ctx.strokeStyle = "rgba(201,151,63,0.8)"; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = "#f0dfae";
    ctx.textAlign = "center";
    ctx.fillText(state.message, 640, y + 25);
  },

  // ---- Zoom panels: logbook, star chart, clock, dials, keypad ----
  panelRect() { return { x: 330, y: 104, w: 620, h: 560 }; },

  drawZoomPanel(ctx, state, t) {
    ctx.fillStyle = "rgba(3,14,19,0.66)";
    ctx.fillRect(0, 58, 1280, 654);
    const p = this.panelRect();
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.65)";
    ctx.shadowBlur = 34; ctx.shadowOffsetY = 12;
    const g = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
    g.addColorStop(0, "#173a44");
    g.addColorStop(1, "#0a232c");
    this.rr(ctx, p.x, p.y, p.w, p.h, 18);
    ctx.fillStyle = g; ctx.fill();
    ctx.restore();
    ctx.strokeStyle = "#c9973f";
    ctx.lineWidth = 2.4;
    this.rr(ctx, p.x, p.y, p.w, p.h, 18); ctx.stroke();
    // Close button.
    const c = this.panelCloseRect();
    ctx.fillStyle = "#7a2f2f";
    ctx.beginPath(); ctx.arc(c.x + c.w / 2, c.y + c.h / 2, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#e8c877"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#ffe9b0";
    ctx.font = "700 17px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("✕", c.x + c.w / 2, c.y + c.h / 2 + 6);
    if (state.panel === "logbook") this.drawLogbookPanel(ctx, state);
    else if (state.panel === "chart") this.drawChartPanel(ctx, state);
    else if (state.panel === "clock") this.drawClockPanel(ctx, state);
    else if (state.panel === "dial") this.drawDialPanel(ctx, state, t);
    else if (state.panel === "keypad") this.drawKeypadZoom(ctx, state, t);
  },

  panelCloseRect() {
    const p = this.panelRect();
    return { x: p.x + p.w - 48, y: p.y + 14, w: 36, h: 36 };
  },

  panelTitle(ctx, text, sub) {
    const p = this.panelRect();
    ctx.fillStyle = "#f0dfae";
    ctx.font = "700 30px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(text, p.x + p.w / 2, p.y + 56);
    if (sub) {
      ctx.fillStyle = "#8fb6ba";
      ctx.font = "italic 16px Georgia, serif";
      ctx.fillText(sub, p.x + p.w / 2, p.y + 84);
    }
  },

  drawLogbookPanel(ctx, state) {
    const p = this.panelRect();
    this.panelTitle(ctx, "The Keeper's Logbook", "last entry, written in a steady hand");
    const px = p.x + 70, py = p.y + 116, pw = p.w - 140, ph = 330;
    ctx.fillStyle = "#efe3c2";
    this.rr(ctx, px, py, pw, ph, 8); ctx.fill();
    ctx.strokeStyle = "#8a6428"; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = "rgba(138,100,40,0.35)";
    ctx.beginPath(); ctx.moveTo(px + pw / 2, py + 14); ctx.lineTo(px + pw / 2, py + ph - 14); ctx.stroke();
    ctx.fillStyle = "#33270f";
    ctx.font = "italic 19px Georgia, serif";
    ctx.textAlign = "left";
    const left = [
      "Storm rising. The lens",
      "must burn in the colours",
      "of my three stars, or the",
      "ships will not see us.",
      "",
      "I have hidden the brass",
      "key where the light",
      "itself will point.",
    ];
    const right = [
      "The clock stopped at",
      "eleven forty-seven.",
      "The door remembers",
      "that hour — it always",
      "has. Four digits.",
      "",
      "Crank below, chain",
      "above. Cat asleep.",
      "— E. Vane, keeper",
    ];
    left.forEach((line, i) => ctx.fillText(line, px + 30, py + 52 + i * 33));
    right.forEach((line, i) => ctx.fillText(line, px + pw / 2 + 28, py + 52 + i * 33));
    ctx.fillStyle = "#ffd977";
    ctx.font = "700 16px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(state.noteRead ? "✎  Keeper's note added to your inventory" : "", p.x + p.w / 2, py + ph + 42);
  },

  drawChartPanel(ctx, state) {
    const p = this.panelRect();
    this.panelTitle(ctx, "The Star Chart", "three stars the keeper steered by — in order");
    const px = p.x + 60, py = p.y + 118, pw = p.w - 120, ph = 320;
    ctx.fillStyle = "#102b38";
    this.rr(ctx, px, py, pw, ph, 10); ctx.fill();
    ctx.strokeStyle = "#c9973f"; ctx.lineWidth = 2; ctx.stroke();
    const rand = seededRandom(77);
    ctx.fillStyle = "rgba(240,246,230,0.9)";
    for (let i = 0; i < 90; i++) {
      ctx.beginPath();
      ctx.arc(px + 16 + rand() * (pw - 32), py + 16 + rand() * (ph - 32), rand() * 2 + 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(185,210,210,0.45)";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(px + 110, py + 210);
    ctx.lineTo(px + pw / 2, py + 96);
    ctx.lineTo(px + pw - 110, py + 210);
    ctx.stroke();
    ctx.setLineDash([]);
    LH.puzzles.DIAL_ANSWER.forEach((value, i) => {
      const col = LH.puzzles.DIAL_COLOURS[value];
      const x = px + 110 + i * ((pw - 220) / 2);
      const y = i === 1 ? py + 96 : py + 210;
      ctx.fillStyle = col.fill;
      ctx.shadowColor = col.glow;
      ctx.shadowBlur = 26;
      this.starPath(ctx, x, y, 44, 19);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#f0dfae";
      ctx.font = "700 22px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText((i + 1) + " · " + col.name, x, y + 78);
    });
    ctx.fillStyle = "#b9d2d2";
    ctx.font = "italic 17px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(state.dialSolved
      ? "The lens already burns in exactly this order."
      : "Set the three lens dials to these colours, left to right.", p.x + p.w / 2, py + ph + 46);
  },

  drawClockPanel(ctx, state) {
    const p = this.panelRect();
    this.panelTitle(ctx, "The Stopped Clock", "its hands have not moved since the storm began");
    this.drawClock(ctx, p.x + p.w / 2, p.y + 300, 150, state);
    ctx.fillStyle = "#b9d2d2";
    ctx.font = "italic 18px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("Eleven forty-seven. The logbook says the door remembers.", p.x + p.w / 2, p.y + 512);
  },

  dialPanelCentres() {
    const p = this.panelRect();
    return [0, 1, 2].map((i) => ({ x: p.x + 150 + i * 160, y: p.y + 286, r: 66 }));
  },

  drawDialPanel(ctx, state, t) {
    const p = this.panelRect();
    this.panelTitle(ctx, "Lock 1 · The Lens Dials", "click a dial to turn it — match the star chart");
    // Miniature of the chart's three stars as the target.
    LH.puzzles.DIAL_ANSWER.forEach((value, i) => {
      const col = LH.puzzles.DIAL_COLOURS[value];
      const x = p.x + 150 + i * 160;
      ctx.fillStyle = col.fill;
      ctx.shadowColor = col.glow; ctx.shadowBlur = 16;
      this.starPath(ctx, x, p.y + 140, 24, 10.5);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#b9d2d2";
      ctx.font = "700 14px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("STAR " + (i + 1), x, p.y + 186);
      const match = state.dials[i] === value;
      ctx.fillStyle = match ? "#9fe8a8" : "#5f7f87";
      ctx.font = "700 20px Georgia, serif";
      ctx.fillText(match ? "✓" : "↓", x, p.y + 212);
    });
    this.dialPanelCentres().forEach((c, i) => {
      this.drawDial(ctx, c.x, c.y, c.r, state.dials[i], state.dialSolved);
    });
    ctx.fillStyle = state.dialSolved ? "#9fe8a8" : "#b9d2d2";
    ctx.font = state.dialSolved ? "700 19px Georgia, serif" : "italic 17px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(state.dialSolved
      ? "✓ The lens burns — and a drawer has clicked open in the map table."
      : "Keys 1 · 2 · 3 turn the dials too. Wrong colours just sit there, smug.",
      p.x + p.w / 2, p.y + 452);
    void t;
  },

  keypadPanelButtons() {
    const p = this.panelRect();
    const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "↵"];
    return keys.map((k, i) => ({
      key: k,
      x: p.x + 170 + (i % 3) * 96,
      y: p.y + 238 + Math.floor(i / 3) * 72,
      w: 84, h: 60,
    }));
  },

  drawKeypadZoom(ctx, state, t) {
    const p = this.panelRect();
    this.panelTitle(ctx, "Lock 3 · The Brass Keypad", "the door remembers the hour the clock stopped");
    const shake = t < state.keypadShakeUntil ? Math.sin(t / 28) * 4 : 0;
    ctx.save();
    ctx.translate(shake, 0);
    // Display.
    this.rr(ctx, p.x + 170, p.y + 122, 280, 72, 12);
    ctx.fillStyle = state.keypadSolved ? "#1d4a2a" : "#08181f";
    ctx.fill();
    ctx.strokeStyle = "#c9973f"; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.font = "700 46px 'Courier New', monospace";
    ctx.textAlign = "center";
    const shown = state.keypadSolved ? "1147" : (state.keypadEntry + "····").slice(0, 4);
    ctx.fillStyle = state.keypadSolved ? "#9fe8a8" : "#ffd977";
    ctx.fillText(shown.split("").join(" "), p.x + p.w / 2, p.y + 172);
    this.keypadPanelButtons().forEach((b) => {
      const brass = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
      brass.addColorStop(0, b.key === "↵" ? "#2e6b4f" : "#3a2a10");
      brass.addColorStop(1, b.key === "↵" ? "#1d4a2a" : "#1d1408");
      this.rr(ctx, b.x, b.y, b.w, b.h, 11);
      ctx.fillStyle = brass; ctx.fill();
      ctx.strokeStyle = "#c9973f"; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.fillStyle = "#ffe9b0";
      ctx.font = "700 30px Georgia, serif";
      ctx.fillText(b.key, b.x + b.w / 2, b.y + b.h / 2 + 11);
    });
    ctx.restore();
    ctx.fillStyle = state.keypadSolved ? "#9fe8a8" : "#b9d2d2";
    ctx.font = state.keypadSolved ? "700 19px Georgia, serif" : "italic 17px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(state.keypadSolved
      ? "✓ 11:47 — the bolt has slid home. Fit the crank and open the door."
      : "Four digits. Your keyboard works here too — the clock is on the wall.",
      p.x + p.w / 2, p.y + 542);
  },

  drawEnding(ctx, state, t) {
    // Light spilling across the floor from the open door.
    const spill = ctx.createLinearGradient(1084, 420, 560, 712);
    spill.addColorStop(0, "rgba(255,214,140,0.34)");
    spill.addColorStop(1, "rgba(255,214,140,0)");
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.moveTo(986, 666); ctx.lineTo(1182, 666); ctx.lineTo(880, 712); ctx.lineTo(520, 712);
    ctx.closePath(); ctx.fill();
    // The keeper's silhouette in the doorway, cat at heel.
    ctx.fillStyle = "rgba(43,24,10,0.88)";
    const kx = 1084, ky = 470;
    ctx.beginPath(); ctx.arc(kx, ky - 92, 15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(kx - 30, ky + 62);
    ctx.quadraticCurveTo(kx - 28, ky - 30, kx - 17, ky - 74);
    ctx.quadraticCurveTo(kx, ky - 84, kx + 17, ky - 74);
    ctx.quadraticCurveTo(kx + 28, ky - 30, kx + 30, ky + 62);
    ctx.closePath(); ctx.fill();
    // Sou'wester hat and an arm raised with the lantern.
    ctx.beginPath(); ctx.ellipse(kx, ky - 104, 27, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(kx, ky - 112, 15, 10, 0, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = "rgba(43,24,10,0.88)";
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(kx + 16, ky - 58);
    ctx.quadraticCurveTo(kx + 38, ky - 44, kx + 36, ky - 26);
    ctx.stroke();
    ctx.fillStyle = "#ffd977";
    ctx.shadowColor = "#ffb84d"; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.arc(kx + 34, ky - 18, 8, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    // Card.
    const cw = 620, ch = 172, cx0 = 330, cy0 = 452;
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.6)";
    ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
    this.rr(ctx, cx0, cy0, cw, ch, 18);
    ctx.fillStyle = "rgba(7,30,38,0.94)"; ctx.fill();
    ctx.restore();
    ctx.strokeStyle = "#e8b64c"; ctx.lineWidth = 2.6;
    this.rr(ctx, cx0, cy0, cw, ch, 18); ctx.stroke();
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffe9b0";
    ctx.font = "700 38px Georgia, serif";
    ctx.fillText("YOU ESCAPED AT DAWN", 640, cy0 + 56);
    const secs = state.finishedIn || 0;
    const mm = String(Math.floor(secs / 60)).padStart(2, "0");
    const ss = String(secs % 60).padStart(2, "0");
    ctx.fillStyle = "#b9d2d2";
    ctx.font = "italic 18px Georgia, serif";
    ctx.fillText("Lens lit, hatch unchained, door remembered — in " + mm + ":" + ss + ". The ships are safe.", 640, cy0 + 92);
    const b = this.playAgainRect();
    this.rr(ctx, b.x, b.y, b.w, b.h, 11);
    ctx.fillStyle = "#8a6428"; ctx.fill();
    ctx.strokeStyle = "#ffe9b0"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#fff3d0";
    ctx.font = "700 19px Georgia, serif";
    ctx.fillText("↻  PLAY AGAIN  (R)", 640, b.y + 32);
    void t;
  },

  playAgainRect() { return { x: 500, y: 556, w: 280, h: 48 }; },
};
