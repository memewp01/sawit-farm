// ep4 "Kita" cast renderer — OUR OWN character designs (Sunpeb, 2026-12-03: "jangan bajak
// laut terlalu mirip rikiclip, bedain, bikin karakter original sendiri"). The Ricks Clips
// file only contributes pacing/camera/light measurements; the people are ours:
// ~5-heads-tall figures with necks and shoulders (NOT the giant round head), warm skin
// tones (not paper white), almond eyes with pupils, noses, ears, real hairstyles and a
// hijab, and Indonesian outfits — safari suit, batik, flannel, apron, dress.
// Same canvas-card contract as engine/draw (768x1024, feet at y=1000) so ToonKita can
// stand in for the engine Toon without touching shared engine code.
import type { Arm, Eyes, Mouth, Prop } from "../engine/draw";

export type KitaFace = "oval" | "round" | "square" | "long";
export type KitaHair = "messy" | "sidepart" | "buzz" | "spiky" | "wavy" | "bun" | "none";
export type KitaOutfit = "safari" | "batik" | "tee" | "shirt" | "flannel" | "dress" | "apron";

export type KitaSpec = {
  skin: string;
  hair?: string; hairStyle?: KitaHair; greyTemples?: boolean;
  hijab?: string; // replaces hair (ibu)
  face?: KitaFace;
  outfit: KitaOutfit; outfitColor: string; outfitColor2?: string;
  pants: string; shoes?: string;
  glasses?: "rect" | "round";
  facialHair?: "moustache" | "beard";
  nametag?: boolean;
  height?: number; // 0.6 (child) .. 1.0
  wide?: number; // body width factor
  headScale?: number; // kids get a relatively bigger head
};
export type KitaPose = {
  t: number;
  walk?: number;
  eyes?: Eyes; mouth?: Mouth; talk?: boolean;
  armL?: Arm; armR?: Arm; prop?: Prop; propHand?: "L" | "R";
  look?: number; // -1 .. 1 pupils left/right
  shiver?: boolean; sit?: boolean;
};

const INK = "#1d1712";
const darker = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k);
  return `rgb(${Math.min(255, r)},${Math.min(255, g)},${Math.min(255, b)})`;
};

type Pt = [number, number];
// tapered limb segment: a quad from p1 to p2, widths w1 -> w2
function seg(g: CanvasRenderingContext2D, p1: Pt, p2: Pt, w1: number, w2: number, fill: string) {
  const dx = p2[0] - p1[0], dy = p2[1] - p1[1];
  const L = Math.hypot(dx, dy) || 1;
  const nx = (-dy / L), ny = (dx / L);
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(p1[0] + nx * w1, p1[1] + ny * w1);
  g.lineTo(p2[0] + nx * w2, p2[1] + ny * w2);
  g.lineTo(p2[0] - nx * w2, p2[1] - ny * w2);
  g.lineTo(p1[0] - nx * w1, p1[1] - ny * w1);
  g.closePath(); g.fill();
}
function segStroke(g: CanvasRenderingContext2D, p1: Pt, p2: Pt, w: number) {
  g.strokeStyle = INK; g.lineWidth = w; g.lineCap = "round";
  g.beginPath(); g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.stroke();
}
function hand(g: CanvasRenderingContext2D, x: number, y: number, s: number, skin: string) {
  g.fillStyle = skin; g.strokeStyle = INK; g.lineWidth = 5;
  g.beginPath(); g.ellipse(x, y, s * 0.85, s, 0, 0, Math.PI * 2); g.fill(); g.stroke();
}

function drawPropKita(g: CanvasRenderingContext2D, p: Prop, x: number, y: number, t: number, side = 1) {
  g.lineWidth = 6; g.strokeStyle = INK;
  if (p === "newspaper") {
    g.save(); g.translate(x + side * 40, y - 6); g.rotate(-0.07 * side);
    g.fillStyle = "#f3edda"; g.fillRect(-78, -100, 156, 178); g.strokeRect(-78, -100, 156, 178);
    g.fillStyle = INK; g.font = "900 25px Georgia"; g.textAlign = "center"; g.fillText("KABAR PAGI", 0, -64);
    g.fillRect(-62, -52, 124, 4);
    for (let i = 0; i < 7; i++) { g.fillStyle = "rgba(20,20,20,0.5)"; g.fillRect(-62, -38 + i * 15, i % 3 === 2 ? 78 : 124, 6); }
    g.restore();
  } else if (p === "sandwich") {
    g.fillStyle = "#ecc987"; g.beginPath(); g.moveTo(x - 42, y + 10); g.lineTo(x + 42, y + 10); g.lineTo(x, y - 42); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#7cb24a"; g.fillRect(x - 31, y - 2, 62, 7);
    g.fillStyle = "#d65a4a"; g.fillRect(x - 25, y + 4, 50, 5);
  } else if (p === "plate") {
    g.fillStyle = "#f6f2e8"; g.beginPath(); g.ellipse(x, y - 2, 50, 15, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#d9a44a"; g.beginPath(); g.ellipse(x - 6, y - 13, 24, 11, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  } else if (p === "mug") {
    g.fillStyle = "#c94f38"; g.beginPath(); g.roundRect(x - 21, y - 48, 42, 54, 6); g.fill(); g.stroke();
    g.beginPath(); g.arc(x + 25, y - 21, 13, -1.2, 1.2); g.stroke();
  }
}

// Draws one "Kita" character into a 768 x 1024 canvas; feet stand on y = 1000.
export function drawKita(g: CanvasRenderingContext2D, s: KitaSpec, p: KitaPose) {
  g.clearRect(0, 0, 768, 1024);
  const H = 940 * (s.height ?? 1), cx0 = 384, ground = 1000;
  const W = s.wide ?? 1;
  const walk = p.walk ?? 0, ph = p.t * 7.5 * (walk || 1);
  const bob = walk ? Math.abs(Math.sin(ph)) * 9 : Math.sin(p.t * 2.2) * 2.5;
  const cx = cx0 + (p.shiver ? Math.sin(p.t * 60) * 3 : 0);
  const sit = !!p.sit;
  const skin = s.skin, skinD = darker(skin, 0.8);

  // ---- proportions (ours: head ~0.205 of height, long legs, real shoulders) ----
  const legLen = H * 0.40;
  const hipY = ground - legLen - bob * 0.3;
  const torsoH = H * 0.345, torsoTop = hipY - torsoH;
  const shoulderW = H * 0.315 * W, waistW = H * 0.235 * W;
  const headH = H * 0.205 * (s.headScale ?? 1);
  const faceW = { oval: 0.76, round: 0.9, square: 0.85, long: 0.68 }[s.face ?? "oval"];
  const headW = headH * faceW;
  const headCY = torsoTop - H * 0.028 - headH / 2 + 6;
  const dress = s.outfit === "dress";
  const hemY = dress ? hipY + H * 0.21 : hipY + H * 0.02;

  // ---- legs (trousers with width + shoes, never stick lines) ----
  const legSpread = waistW * 0.30;
  const shoe = s.shoes ?? "#2e2622";
  const drawShoe = (x: number, y: number) => {
    g.fillStyle = shoe; g.strokeStyle = INK; g.lineWidth = 5;
    g.beginPath(); g.roundRect(x - H * 0.042, y - H * 0.026, H * 0.088, H * 0.03, H * 0.012); g.fill(); g.stroke();
  };
  for (const side of [-1, 1]) {
    const hip: Pt = [cx + side * legSpread, hipY - 2];
    if (sit) {
      const knee: Pt = [cx + side * (legSpread + H * 0.085), hipY + H * 0.155];
      const ankle: Pt = [knee[0] + side * H * 0.006, ground - H * 0.028];
      seg(g, hip, knee, H * 0.034, H * 0.027, s.pants);
      seg(g, knee, ankle, H * 0.026, H * 0.02, s.pants);
      drawShoe(ankle[0], ground);
    } else if (walk) {
      const sw = Math.sin(ph + (side > 0 ? Math.PI : 0));
      const foot: Pt = [cx + side * legSpread + sw * H * 0.05, ground - H * 0.028 - Math.max(0, Math.cos(ph + (side > 0 ? Math.PI : 0))) * H * 0.02];
      const knee: Pt = [(hip[0] + foot[0]) / 2 + sw * H * 0.012, (hip[1] + foot[1]) / 2];
      seg(g, hip, knee, H * 0.034, H * 0.027, s.pants);
      seg(g, knee, foot, H * 0.026, H * 0.02, s.pants);
      drawShoe(foot[0], foot[1] + H * 0.028);
    } else {
      const ankle: Pt = [cx + side * (legSpread + H * 0.008), ground - H * 0.028];
      seg(g, hip, ankle, H * 0.034, H * 0.02, s.pants);
      drawShoe(ankle[0], ground);
    }
  }

  // ---- arms: two segments, sleeved upper + forearm ----
  const sleeveFull: Record<KitaOutfit, [number, number]> = {
    safari: [1, 1], flannel: [1, 1], dress: [1, 1], batik: [1, 0], shirt: [1, 0], apron: [1, 0], tee: [0.55, 0],
  };
  const [fUp, fFore] = sleeveFull[s.outfit];
  const shY = torsoTop + H * 0.05;
  const armPts = (side: -1 | 1, a: Arm): { S: Pt; E: Pt; Hd: Pt } => {
    const S: Pt = [cx + side * (shoulderW / 2 - H * 0.012), shY];
    const swing = walk ? Math.sin(ph + (side < 0 ? 0 : Math.PI)) * H * 0.045 : Math.sin(p.t * 2.2 + side) * H * 0.004;
    let E: Pt, Hd: Pt;
    switch (a) {
      case "hips": E = [S[0] + side * H * 0.105, S[1] + H * 0.115]; Hd = [cx + side * waistW * 0.46, hipY - H * 0.055]; break;
      case "wave": { const w = Math.sin(p.t * 9) * H * 0.02; E = [S[0] + side * H * 0.115, S[1] + H * 0.01]; Hd = [S[0] + side * H * 0.155 + w, S[1] - H * 0.205]; break; }
      case "point": E = [S[0] + side * H * 0.125, S[1] + H * 0.075]; Hd = [S[0] + side * H * 0.295, S[1] + H * 0.015]; break;
      case "hold": E = [S[0] + side * H * 0.105, S[1] + H * 0.125]; Hd = [cx + side * H * 0.048, S[1] + H * 0.235]; break;
      case "up": E = [S[0] + side * H * 0.12, S[1] - H * 0.055]; Hd = [S[0] + side * H * 0.165, S[1] - H * 0.265]; break;
      case "cross": E = [S[0] + side * H * 0.115, S[1] + H * 0.135]; Hd = [cx - side * H * 0.075, S[1] + H * 0.095]; break;
      case "shrug": E = [S[0] + side * H * 0.125, S[1] + H * 0.085]; Hd = [S[0] + side * H * 0.20, S[1] - H * 0.015]; break;
      case "drink": E = [S[0] + side * H * 0.12, S[1] + H * 0.115]; Hd = [cx + side * headW * 0.42, headCY + headH * 0.30]; break;
      case "warm": E = [S[0] + side * H * 0.095, S[1] + H * 0.125]; Hd = [cx + side * H * 0.028, S[1] + H * 0.155]; break;
      default: E = [S[0] + side * H * 0.085 + swing * 0.4, S[1] + H * 0.145]; Hd = [S[0] + side * H * 0.055 + swing, S[1] + H * 0.295];
    }
    return { S, E, Hd };
  };
  const drawArm = (A: { S: Pt; E: Pt; Hd: Pt }) => {
    // upper arm: sleeve fraction fUp, rest skin
    const mid1: Pt = [A.S[0] + (A.E[0] - A.S[0]) * fUp, A.S[1] + (A.E[1] - A.S[1]) * fUp];
    seg(g, A.S, mid1, H * 0.030, H * 0.026, s.outfitColor);
    if (fUp < 1) seg(g, mid1, A.E, H * 0.026, H * 0.021, skin);
    // forearm: sleeve fraction fFore, rest skin
    const mid2: Pt = [A.E[0] + (A.Hd[0] - A.E[0]) * fFore, A.E[1] + (A.Hd[1] - A.E[1]) * fFore];
    if (fFore > 0) seg(g, A.E, mid2, H * 0.024, H * 0.020, s.outfitColor);
    seg(g, fFore > 0 ? mid2 : A.E, A.Hd, H * 0.020, H * 0.016, skin);
    hand(g, A.Hd[0], A.Hd[1], H * 0.030, skin);
  };
  const aL = armPts(-1, p.armL ?? "down"), aR = armPts(1, p.armR ?? "down");
  const front = (a: Arm) => ["hold", "cross", "drink", "warm"].includes(a);
  if (!front(p.armL ?? "down")) drawArm(aL);
  if (!front(p.armR ?? "down")) drawArm(aR);

  // ---- torso ----
  const tw = shoulderW / 2, ww = waistW / 2;
  const torsoPath = () => {
    g.beginPath();
    g.moveTo(cx - tw, torsoTop + H * 0.035);
    g.quadraticCurveTo(cx - tw - H * 0.006, torsoTop + torsoH * 0.45, cx - ww, hipY);
    if (dress) { g.lineTo(cx - H * 0.175 * W, hemY); g.quadraticCurveTo(cx, hemY + H * 0.018, cx + H * 0.175 * W, hemY); g.lineTo(cx + ww, hipY); }
    else g.lineTo(cx + ww, hipY);
    g.quadraticCurveTo(cx + tw + H * 0.006, torsoTop + torsoH * 0.45, cx + tw, torsoTop + H * 0.035);
    g.quadraticCurveTo(cx, torsoTop - H * 0.012, cx - tw, torsoTop + H * 0.035);
    g.closePath();
  };
  torsoPath();
  g.fillStyle = s.outfitColor; g.fill();
  // outfit pattern / panels (clipped to the torso)
  g.save(); torsoPath(); g.clip();
  if (s.outfit === "batik" && s.outfitColor2) {
    g.fillStyle = s.outfitColor2; g.globalAlpha = 0.5;
    for (let ry = 0; ry < 6; ry++) for (let rx = 0; rx < 5; rx++) {
      const px = cx - shoulderW / 2 + rx * (shoulderW / 4) + (ry % 2) * shoulderW / 8, py = torsoTop + ry * (torsoH / 5.2) + 14;
      g.save(); g.translate(px, py); g.rotate(Math.PI / 4); g.fillRect(-9, -9, 18, 18); g.restore();
    }
    g.globalAlpha = 0.35; g.fillStyle = "#f4e3c2";
    for (let ry = 0; ry < 6; ry++) for (let rx = 0; rx < 5; rx++) { g.beginPath(); g.arc(cx - shoulderW / 2 + rx * (shoulderW / 4) + (ry % 2) * shoulderW / 8 + 16, torsoTop + ry * (torsoH / 5.2) + 30, 4.5, 0, Math.PI * 2); g.fill(); }
    g.globalAlpha = 1;
  } else if (s.outfit === "flannel" && s.outfitColor2) {
    g.globalAlpha = 0.4; g.fillStyle = s.outfitColor2;
    for (let x = cx - shoulderW / 2 + 12; x < cx + shoulderW / 2; x += 44) g.fillRect(x, torsoTop - 4, 13, torsoH + H * 0.24);
    g.globalAlpha = 0.28;
    for (let y = torsoTop + 22; y < hemY; y += 44) g.fillRect(cx - shoulderW / 2 - 4, y, shoulderW + 8, 11);
    g.globalAlpha = 1;
  } else if (s.outfit === "tee" && s.outfitColor2) {
    g.fillStyle = s.outfitColor2;
    g.fillRect(cx - shoulderW / 2 - 4, torsoTop + torsoH * 0.30, shoulderW + 8, H * 0.028);
    g.fillRect(cx - shoulderW / 2 - 4, torsoTop + torsoH * 0.44, shoulderW + 8, H * 0.028);
  } else if (s.outfit === "apron" && s.outfitColor2) {
    g.fillStyle = s.outfitColor2;
    g.beginPath(); g.roundRect(cx - waistW * 0.42, torsoTop + torsoH * 0.30, waistW * 0.84, torsoH * 0.86, 10); g.fill();
    g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
  }
  g.restore();
  torsoPath(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke();
  // collar + outfit details
  g.lineWidth = 5; g.strokeStyle = INK;
  if (s.outfit === "safari") {
    g.fillStyle = darker(s.outfitColor, 0.8);
    g.fillRect(cx - shoulderW * 0.16, torsoTop - 2, shoulderW * 0.32, H * 0.035); // collar band
    g.fillStyle = darker(s.outfitColor, 0.88);
    for (const sx of [-1, 1]) for (const py of [0.30, 0.72]) { // 4 pocket flaps
      g.beginPath(); g.roundRect(cx + sx * shoulderW * 0.24 - H * 0.036, torsoTop + torsoH * py, H * 0.072, H * 0.034, 4); g.fill(); g.stroke();
    }
    g.fillStyle = s.outfitColor2 ?? "#3a3d38"; g.fillRect(cx - ww, hipY - H * 0.035, waistW, H * 0.032); // belt
    g.fillStyle = "#c9a227"; g.fillRect(cx - H * 0.016, hipY - H * 0.033, H * 0.032, H * 0.028);
    if (s.nametag) { g.fillStyle = "#f4f1e2"; g.beginPath(); g.roundRect(cx + shoulderW * 0.10, torsoTop + torsoH * 0.16, H * 0.075, H * 0.026, 3); g.fill(); g.lineWidth = 3; g.stroke(); }
    g.fillStyle = darker(s.outfitColor, 0.7);
    for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(cx, torsoTop + torsoH * (0.42 + i * 0.13), 5, 0, Math.PI * 2); g.fill(); }
  } else if (s.outfit === "batik" || s.outfit === "shirt" || s.outfit === "flannel" || s.outfit === "apron") {
    g.beginPath(); // open collar V
    g.moveTo(cx - H * 0.045, torsoTop + 2); g.lineTo(cx, torsoTop + H * 0.055); g.lineTo(cx + H * 0.045, torsoTop + 2); g.stroke();
    g.fillStyle = "rgba(0,0,0,0.25)";
    for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(cx, torsoTop + torsoH * (0.34 + i * 0.16), 4.5, 0, Math.PI * 2); g.fill(); }
  } else if (s.outfit === "tee") {
    g.strokeStyle = darker(s.outfitColor, 0.7); g.lineWidth = 8;
    g.beginPath(); g.arc(cx, torsoTop + 2, H * 0.042, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  }
  if (front(p.armL ?? "down")) drawArm(aL);
  if (front(p.armR ?? "down")) drawArm(aR);

  // ---- neck ----
  g.fillStyle = skinD;
  g.fillRect(cx - H * 0.034, torsoTop - H * 0.030, H * 0.068, H * 0.045);

  // ---- head ----
  const rx = headW / 2, ry = headH / 2, hy = headCY;
  const headPath = () => {
    g.beginPath();
    if ((s.face ?? "oval") === "square") g.roundRect(cx - rx, hy - ry, headW, headH, [rx * 0.52, rx * 0.52, rx * 0.30, rx * 0.30]);
    else g.ellipse(cx, hy, rx, ry, 0, 0, Math.PI * 2);
  };
  // ears
  if (!s.hijab) {
    g.fillStyle = skin; g.strokeStyle = INK; g.lineWidth = 5;
    for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(cx + sd * rx * 0.99, hy + ry * 0.08, H * 0.020, H * 0.028, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
  }
  if (s.hijab) {
    // drape: covers the whole head and falls to the shoulders; the face is a skin oval inside
    g.fillStyle = s.hijab; g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath();
    g.moveTo(cx - rx * 1.12, hy + ry * 0.55);
    g.bezierCurveTo(cx - rx * 1.22, hy - ry * 0.75, cx - rx * 0.55, hy - ry * 1.18, cx, hy - ry * 1.18);
    g.bezierCurveTo(cx + rx * 0.55, hy - ry * 1.18, cx + rx * 1.22, hy - ry * 0.75, cx + rx * 1.12, hy + ry * 0.55);
    g.lineTo(cx + rx * 1.02, torsoTop + H * 0.085);
    g.quadraticCurveTo(cx, torsoTop + H * 0.03, cx - rx * 1.02, torsoTop + H * 0.085);
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = skin;
    g.beginPath(); g.ellipse(cx, hy + ry * 0.05, rx * 0.80, ry * 0.86, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = darker(s.hijab, 0.75); g.lineWidth = 4; g.stroke();
  } else {
    headPath(); g.fillStyle = skin; g.fill(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke();
  }

  // beard (jaw-hugging, drawn before the mouth)
  if (s.facialHair === "beard" && !s.hijab) {
    g.fillStyle = s.hair ?? "#4a3626"; g.strokeStyle = INK; g.lineWidth = 4;
    g.beginPath();
    g.moveTo(cx - rx * 0.78, hy + ry * 0.18);
    g.bezierCurveTo(cx - rx * 0.72, hy + ry * 0.95, cx - rx * 0.35, hy + ry * 1.04, cx, hy + ry * 1.04);
    g.bezierCurveTo(cx + rx * 0.35, hy + ry * 1.04, cx + rx * 0.72, hy + ry * 0.95, cx + rx * 0.78, hy + ry * 0.18);
    g.bezierCurveTo(cx + rx * 0.40, hy + ry * 0.62, cx - rx * 0.40, hy + ry * 0.62, cx - rx * 0.78, hy + ry * 0.18);
    g.closePath(); g.fill(); g.stroke();
  }

  // ---- face: almond eyes with pupils, a nose, brows ----
  const blink = (p.t % 3.7) < 0.12;
  const eyes: Eyes = blink ? "closed" : p.eyes ?? "dot";
  const eyeY = hy - ry * 0.06, eyeDX = rx * 0.37, look = (p.look ?? 0) * rx * 0.10;
  const eyeW = rx * 0.30, eyeH = ry * 0.155;
  g.strokeStyle = INK; g.fillStyle = INK;
  for (const sd of [-1, 1]) {
    const exx = cx + sd * eyeDX;
    if (eyes === "closed") { g.lineWidth = 5.5; g.beginPath(); g.moveTo(exx - eyeW / 2, eyeY); g.quadraticCurveTo(exx, eyeY + eyeH * 0.7, exx + eyeW / 2, eyeY); g.stroke(); }
    else if (eyes === "happy") { g.lineWidth = 6; g.beginPath(); g.moveTo(exx - eyeW / 2, eyeY + 2); g.quadraticCurveTo(exx, eyeY - eyeH * 1.15, exx + eyeW / 2, eyeY + 2); g.stroke(); }
    else if (eyes === "wide") {
      g.fillStyle = "#fff"; g.lineWidth = 4.5; g.beginPath(); g.ellipse(exx, eyeY, eyeW * 0.52, eyeH * 1.05, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = INK; g.beginPath(); g.arc(exx + look * 0.6, eyeY, eyeH * 0.42, 0, Math.PI * 2); g.fill();
    } else {
      g.fillStyle = "#fff"; g.lineWidth = 4.5; g.beginPath(); g.ellipse(exx, eyeY, eyeW / 2, eyes === "half" ? eyeH * 0.55 : eyeH, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = "#2a1c10"; g.beginPath(); g.arc(exx + look, eyeY, eyeH * 0.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#fff"; g.beginPath(); g.arc(exx + look + eyeH * 0.16, eyeY - eyeH * 0.16, eyeH * 0.15, 0, Math.PI * 2); g.fill();
      g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(exx - eyeW / 2, eyeY - eyeH * 0.72); g.quadraticCurveTo(exx, eyeY - eyeH * 1.05, exx + eyeW / 2, eyeY - eyeH * 0.72); g.stroke();
      if (eyes === "half") { g.beginPath(); g.moveTo(exx - eyeW / 2, eyeY - eyeH * 0.25); g.lineTo(exx + eyeW / 2, eyeY - eyeH * 0.25); g.stroke(); }
    }
    // brows
    g.strokeStyle = INK; g.lineWidth = 7.5; g.lineCap = "round";
    const by = eyeY - ry * 0.30;
    g.beginPath();
    if (eyes === "angry") { g.moveTo(exx - sd * eyeW * 0.55, by - ry * 0.05); g.lineTo(exx + sd * eyeW * 0.5, by + ry * 0.09); }
    else if (eyes === "sad") { g.moveTo(exx - sd * eyeW * 0.55, by + ry * 0.07); g.lineTo(exx + sd * eyeW * 0.5, by - ry * 0.06); }
    else if (eyes === "wide") { g.moveTo(exx - eyeW * 0.5, by - ry * 0.07); g.quadraticCurveTo(exx, by - ry * 0.16, exx + eyeW * 0.5, by - ry * 0.07); }
    else { g.moveTo(exx - eyeW * 0.52, by); g.quadraticCurveTo(exx, by - ry * 0.045, exx + eyeW * 0.52, by); }
    g.stroke();
  }
  // nose (a small hook — the channel's faces have none; ours do)
  g.strokeStyle = darker(skin, 0.62); g.lineWidth = 5; g.lineCap = "round";
  g.beginPath(); g.moveTo(cx + rx * 0.03, eyeY + ry * 0.14); g.lineTo(cx - rx * 0.055, eyeY + ry * 0.33); g.quadraticCurveTo(cx, eyeY + ry * 0.40, cx + rx * 0.075, eyeY + ry * 0.36); g.stroke();
  // moustache (slim, drooped ends)
  if (s.facialHair === "moustache") {
    g.fillStyle = s.hair ?? "#3a2a1e";
    for (const sd of [-1, 1]) {
      g.beginPath();
      g.moveTo(cx, hy + ry * 0.40);
      g.quadraticCurveTo(cx + sd * rx * 0.24, hy + ry * 0.335, cx + sd * rx * 0.44, hy + ry * 0.44);
      g.quadraticCurveTo(cx + sd * rx * 0.24, hy + ry * 0.50, cx, hy + ry * 0.475);
      g.closePath(); g.fill();
    }
  }
  // mouth
  let mouth: Mouth = p.mouth ?? "smile";
  if (p.talk) mouth = Math.sin(p.t * 22) > 0.1 ? "open" : "flat";
  const my = hy + ry * (s.facialHair === "moustache" ? 0.60 : 0.54);
  g.lineWidth = 6; g.strokeStyle = INK; g.fillStyle = "#7a2a20";
  g.beginPath();
  if (mouth === "smile") { g.arc(cx, my - ry * 0.10, rx * 0.20, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); }
  else if (mouth === "grin") { g.moveTo(cx - rx * 0.26, my - ry * 0.05); g.quadraticCurveTo(cx, my + ry * 0.22, cx + rx * 0.26, my - ry * 0.05); g.closePath(); g.fill(); g.stroke(); }
  else if (mouth === "open") { g.ellipse(cx, my, rx * 0.13, ry * 0.11, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
  else if (mouth === "o") { g.ellipse(cx, my, rx * 0.09, ry * 0.12, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
  else if (mouth === "frown") { g.arc(cx, my + ry * 0.13, rx * 0.17, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
  else if (mouth === "wavy") { g.moveTo(cx - rx * 0.2, my); g.quadraticCurveTo(cx - rx * 0.1, my - ry * 0.08, cx, my); g.quadraticCurveTo(cx + rx * 0.1, my + ry * 0.08, cx + rx * 0.2, my); g.stroke(); }
  else { g.moveTo(cx - rx * 0.15, my); g.lineTo(cx + rx * 0.15, my); g.stroke(); }
  // glasses
  if (s.glasses) {
    g.strokeStyle = "#26221e"; g.lineWidth = 5.5;
    for (const sd of [-1, 1]) {
      const exx = cx + sd * eyeDX;
      if (s.glasses === "rect") { g.beginPath(); g.roundRect(exx - eyeW * 0.78, eyeY - eyeH * 1.25, eyeW * 1.56, eyeH * 2.5, 7); g.stroke(); }
      else { g.beginPath(); g.arc(exx, eyeY, eyeH * 1.35, 0, Math.PI * 2); g.stroke(); }
      g.beginPath(); g.moveTo(exx + sd * eyeW * 0.78, eyeY - eyeH * 0.4); g.lineTo(cx + sd * rx * 0.98, eyeY - eyeH * 0.55); g.stroke();
    }
    g.beginPath(); g.moveTo(cx - eyeDX + eyeW * 0.78, eyeY - eyeH * 0.3); g.lineTo(cx + eyeDX - eyeW * 0.78, eyeY - eyeH * 0.3); g.stroke();
  }

  // ---- hair (real hairstyles, not the channel's hat parade) ----
  if (!s.hijab && s.hair && (s.hairStyle ?? "messy") !== "none") {
    const hc = s.hair, style = s.hairStyle ?? "messy";
    g.fillStyle = hc; g.strokeStyle = INK; g.lineWidth = 5;
    const topY = hy - ry;
    if (style === "buzz") {
      g.beginPath(); g.ellipse(cx, hy - ry * 0.10, rx * 0.99, ry * 0.92, 0, Math.PI * 1.02, Math.PI * 1.98); g.closePath(); g.fill();
    } else if (style === "spiky") {
      g.beginPath(); g.moveTo(cx - rx * 0.95, hy - ry * 0.28);
      for (let i = 0; i < 6; i++) {
        const x0 = cx - rx * 0.95 + (i * rx * 1.9) / 6;
        g.lineTo(x0 + rx * 0.13, topY - ry * 0.28 - (i % 2) * ry * 0.08);
        g.lineTo(x0 + rx * 0.28, hy - ry * 0.34);
      }
      g.quadraticCurveTo(cx, hy - ry * 0.62, cx - rx * 0.95, hy - ry * 0.28); g.closePath(); g.fill(); g.stroke();
    } else if (style === "messy") {
      g.beginPath(); g.moveTo(cx - rx * 0.98, hy - ry * 0.18);
      const bumps = 7;
      for (let i = 0; i < bumps; i++) {
        const x0 = cx - rx * 0.98 + (i * rx * 1.96) / bumps;
        g.quadraticCurveTo(x0 + rx * 0.14, topY - ry * (0.22 + (i % 3) * 0.09), x0 + rx * 0.28, hy - ry * (0.30 + (i % 2) * 0.10));
      }
      g.quadraticCurveTo(cx + rx * 0.4, hy - ry * 0.52, cx, hy - ry * 0.44);
      g.quadraticCurveTo(cx - rx * 0.5, hy - ry * 0.55, cx - rx * 0.98, hy - ry * 0.18);
      g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(cx + rx * 0.30, hy - ry * 0.50); g.quadraticCurveTo(cx + rx * 0.52, hy - ry * 0.78, cx + rx * 0.72, hy - ry * 0.55); g.quadraticCurveTo(cx + rx * 0.5, hy - ry * 0.42, cx + rx * 0.30, hy - ry * 0.50); g.fill(); // cowlick
    } else if (style === "sidepart") {
      g.beginPath();
      g.moveTo(cx - rx * 0.99, hy - ry * 0.05);
      g.bezierCurveTo(cx - rx * 1.02, hy - ry * 0.85, cx - rx * 0.4, hy - ry * 1.06, cx + rx * 0.1, hy - ry * 1.04);
      g.bezierCurveTo(cx + rx * 0.75, hy - ry * 1.0, cx + rx * 1.0, hy - ry * 0.6, cx + rx * 0.99, hy - ry * 0.10);
      g.bezierCurveTo(cx + rx * 0.55, hy - ry * 0.38, cx + rx * 0.1, hy - ry * 0.30, cx - rx * 0.30, hy - ry * 0.42);
      g.bezierCurveTo(cx - rx * 0.62, hy - ry * 0.36, cx - rx * 0.85, hy - ry * 0.28, cx - rx * 0.99, hy - ry * 0.05);
      g.closePath(); g.fill(); g.stroke();
      if (s.greyTemples) {
        g.fillStyle = "#b9b4aa";
        for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(cx + sd * rx * 0.93, hy - ry * 0.16, rx * 0.13, ry * 0.20, 0, 0, Math.PI * 2); g.fill(); }
      }
    } else if (style === "wavy") {
      g.beginPath(); g.moveTo(cx - rx * 0.99, hy - ry * 0.10);
      for (let i = 0; i < 5; i++) {
        const x0 = cx - rx * 0.99 + (i * rx * 1.98) / 5;
        g.quadraticCurveTo(x0 + rx * 0.20, topY - ry * 0.30, x0 + rx * 0.40, hy - ry * 0.22);
      }
      g.quadraticCurveTo(cx + rx * 0.5, hy - ry * 0.52, cx, hy - ry * 0.46);
      g.quadraticCurveTo(cx - rx * 0.55, hy - ry * 0.55, cx - rx * 0.99, hy - ry * 0.10);
      g.closePath(); g.fill(); g.stroke();
    } else if (style === "bun") {
      g.beginPath(); g.ellipse(cx, hy - ry * 0.08, rx * 0.99, ry * 0.94, 0, Math.PI * 1.03, Math.PI * 1.97); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.arc(cx + rx * 0.42, topY - ry * 0.10, rx * 0.30, 0, Math.PI * 2); g.fill(); g.stroke();
    }
  }

  // props held in hand
  const prop = p.prop ?? "none";
  if (prop !== "none") {
    const A = (p.propHand ?? "R") === "R" ? aR : aL;
    drawPropKita(g, prop, A.Hd[0], A.Hd[1], p.t, (p.propHand ?? "R") === "R" ? 1 : -1);
  }
  return { headCY: hy, hipY };
}
