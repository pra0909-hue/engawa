// ENGAWA v0.1 — Hand-Inked Ghibli Watercolor 2D Sprite Atelier
// 5-frame resident sheets (idle, walkA, walkB, sit, sip-tea/look-up) + bright watercolor flora & props.

import * as THREE from 'three';

function hash32(x) {
  let h = (x >>> 0) || 1;
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d) >>> 0;
  h ^= h >>> 15;
  h = Math.imul(h, 0x846ca68b) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}

const HAIR_COLORS = ['#3b2c25', '#5a3a26', '#2a2a33', '#7a5234', '#4d322b', '#66482b'];
const ELDER_HAIR = ['#ddd7cc', '#c8c3b9', '#a6a097', '#ebe6db'];
const SKIN_TONES = ['#f6d9c1', '#edd0b2', '#e4ba96', '#f2d2b8'];
const TUNIC_COLORS = [
  '#4f9286', // coastal teal
  '#d98061', // terracotta coral
  '#e3b85e', // saffron ochre
  '#6c91bc', // sea slate blue
  '#7fa364', // sage moss
  '#bb7687', // berry rose
  '#dfd5c5', // undyed linen
  '#8f7a66', // warm bark
];
const SCARF_COLORS = ['#f6e9ce', '#dd6d54', '#5084b0', '#8aba7e', '#e9c46a', '#cd7e91'];

function drawSoftEllipse(ctx, cx, cy, rx, ry, fill, stroke = null, lw = 2.0) {
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

function drawRoundedLimb(ctx, x1, y1, x2, y2, w, color, ink = '#3c2b23') {
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = ink;
  ctx.lineWidth = w + 3.0;
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.stroke();
}

function paintResidentFrame(ctx, ox, frameIdx, spec) {
  const { appearanceSeed, sex, ageBracket, tunicIdx, scarfIdx, hairStyle, gutTone } = spec;
  const h = hash32(appearanceSeed);
  const ink = '#3e2d24';
  const skin = SKIN_TONES[(h >>> 2) % SKIN_TONES.length];
  const isElder = ageBracket === 'elder';
  const isChild = ageBracket === 'child';
  const isYouth = ageBracket === 'youth';
  const isFemale = sex === 0;
  const hair = isElder
    ? ELDER_HAIR[(h >>> 5) % ELDER_HAIR.length]
    : HAIR_COLORS[(h >>> 5) % HAIR_COLORS.length];
  const tunic = TUNIC_COLORS[tunicIdx % TUNIC_COLORS.length];
  const scarf = SCARF_COLORS[scarfIdx % SCARF_COLORS.length];

  ctx.save();
  ctx.translate(ox + 64, 114);

  // Pose: 0=idle, 1=walkA, 2=walkB, 3=sit, 4=sip-tea/look-up, 5=sleep
  if (frameIdx === 5) {
    // Cozy tucked-in sleeping portrait resting low on a soft cream pillow (no legs or staff)
    const headR = isChild ? 18.8 : isYouth ? 17.6 : 16.8;
    const headY = -30;

    // Soft cream pillow
    drawSoftEllipse(ctx, 0, -28, 30, 15, '#fbf4e4', '#9c8b76', 1.8);
    drawSoftEllipse(ctx, -6, -32, 16, 7, '#fffdf7');

    // Back hair fanned gently on the pillow
    if (hairStyle === 1 || hairStyle === 3 || hairStyle === 6) {
      ctx.fillStyle = hair;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.ellipse(-6, headY + 6, headR * 1.15, headR * 0.92, -0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Slightly tilted serene head
    ctx.save();
    ctx.translate(0, headY);
    ctx.rotate(-0.14);
    drawSoftEllipse(ctx, 0, 0, headR, headR * 0.92, skin, ink, 2.2);
    ctx.save();
    ctx.globalAlpha = 0.24;
    drawSoftEllipse(ctx, -headR * 0.24, -headR * 0.22, headR * 0.42, headR * 0.34, '#fff8ea');
    ctx.restore();

    // Rosy cheeks
    ctx.fillStyle = 'rgba(235, 145, 126, 0.38)';
    ctx.beginPath();
    ctx.ellipse(-5.5, 4.2, 3.6, 2.0, 0, 0, Math.PI * 2);
    ctx.ellipse(7.5, 4.0, 3.4, 1.9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Peaceful closed curved sleeping eyes + gentle smile
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.75;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-4.2, 0.2, 2.9, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(5.4, 0.2, 2.9, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.arc(0.8, 5.2, 2.4, 0.25, Math.PI - 0.25);
    ctx.stroke();

    // Hair cap & ornament
    ctx.fillStyle = hair;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(-0.2, -2.6, headR * 1.03, Math.PI * 0.94, Math.PI * 2.08);
    ctx.quadraticCurveTo(headR * 0.70, -headR * 0.22, headR * 0.26, -headR * 0.42);
    ctx.quadraticCurveTo(-headR * 0.14, -headR * 0.18, -headR * 0.46, -headR * 0.46);
    ctx.quadraticCurveTo(-headR * 0.90, -headR * 0.12, -headR * 1.0, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (hairStyle === 2 || hairStyle === 5) {
      drawSoftEllipse(ctx, -6, -headR * 0.92, 5.8, 5.0, hair, ink, 1.8);
    } else if (hairStyle === 7) {
      ctx.fillStyle = scarf;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0.0, -headR * 0.45, headR * 1.02, 3.6, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // Cozy folded white collar (eri) + shoulder blanket wrap
    ctx.beginPath();
    ctx.moveTo(-26, 2);
    ctx.quadraticCurveTo(-24, -18, 0, -20);
    ctx.quadraticCurveTo(24, -18, 26, 2);
    ctx.closePath();
    ctx.fillStyle = tunic;
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.1;
    ctx.stroke();

    // Folded cream quilt edge over shoulders
    ctx.beginPath();
    ctx.moveTo(-24, -11);
    ctx.quadraticCurveTo(0, -22, 24, -11);
    ctx.quadraticCurveTo(20, -6, 0, -13);
    ctx.quadraticCurveTo(-20, -6, -24, -11);
    ctx.closePath();
    ctx.fillStyle = '#fbf4e6';
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Soft scarf trim accent
    ctx.strokeStyle = scarf;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-18, -4);
    ctx.quadraticCurveTo(0, -11, 18, -4);
    ctx.stroke();

    ctx.restore();
    return;
  }

  const bob = frameIdx === 1 || frameIdx === 2 ? -3.0 : (frameIdx === 3 || frameIdx === 4) ? 13.0 : 0;
  const legSwing = frameIdx === 1 ? 8 : frameIdx === 2 ? -8 : 0;
  const armSwing = frameIdx === 1 ? -7 : frameIdx === 2 ? 7 : 0;
  const lean = isElder ? 2.5 : frameIdx === 4 ? -2.0 : frameIdx === 3 ? 2.2 : 0;
  ctx.translate(lean, bob);

  const sc = isChild ? 0.72 : isYouth ? 0.90 : 1.0;
  const headR = isChild ? 19.2 : isYouth ? 17.6 : 16.6;
  const torsoH = isChild ? 26 : isYouth ? 33 : isElder ? 34 : 38;
  const legLen = isChild ? 14 : isYouth ? 20 : 23;
  const torsoW = (isFemale ? 15.8 : 16.6) * sc;
  const hipY = -legLen - (frameIdx >= 3 ? 2 : 0);
  const shY = hipY - torsoH;
  const headY = shY - headR * 0.86;

  // Elder walking staff when standing or walking
  if (isElder && frameIdx < 3) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(22, 2);
    ctx.lineTo(17, shY - 12);
    ctx.stroke();
    ctx.strokeStyle = '#855f3e';
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }

  // Long back hair
  if (hairStyle === 1 || hairStyle === 3 || hairStyle === 6) {
    ctx.fillStyle = hair;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(-5, headY + 12, headR * 0.92, headR * 1.15, 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Legs
  const pantCol = '#5e4c40';
  if (frameIdx >= 3) {
    drawRoundedLimb(ctx, -4, hipY + 3, -9, -5, 6.4 * sc, pantCol, ink);
    drawRoundedLimb(ctx, 5, hipY + 3, 12, -5, 6.4 * sc, pantCol, ink);
  } else {
    drawRoundedLimb(ctx, -4, hipY, -4 - legSwing, -2, 6.8 * sc, pantCol, ink);
    drawRoundedLimb(ctx, 5, hipY, 5 + legSwing, -2, 6.8 * sc, pantCol, ink);
    drawSoftEllipse(ctx, -4 - legSwing + 2, -1, 5.2 * sc, 3.0 * sc, '#6f4d37', ink, 1.4);
    drawSoftEllipse(ctx, 5 + legSwing + 2, -1, 5.2 * sc, 3.0 * sc, '#6f4d37', ink, 1.4);
  }

  // Back arm
  drawRoundedLimb(ctx, -torsoW * 0.72, shY + 6, -torsoW * 0.9 - armSwing * 0.65, hipY - 2, 5.4 * sc, skin, ink);

  // Tunic / dress
  ctx.beginPath();
  if (isFemale) {
    ctx.moveTo(-torsoW * 0.72, shY);
    ctx.quadraticCurveTo(-torsoW * 1.28, hipY + 4, -torsoW * 1.22, hipY + 8);
    ctx.lineTo(torsoW * 1.22, hipY + 8);
    ctx.quadraticCurveTo(torsoW * 1.28, hipY + 2, torsoW * 0.72, shY);
    ctx.closePath();
  } else {
    ctx.moveTo(-torsoW * 0.78, shY);
    ctx.quadraticCurveTo(-torsoW * 0.98, hipY - 2, -torsoW * 0.92, hipY + 3);
    ctx.lineTo(torsoW * 0.92, hipY + 3);
    ctx.quadraticCurveTo(torsoW * 0.98, hipY - 2, torsoW * 0.78, shY);
    ctx.closePath();
  }
  const tGrad = ctx.createLinearGradient(-torsoW, shY, torsoW, hipY + 8);
  tGrad.addColorStop(0, '#fff7e8');
  tGrad.addColorStop(0.2, tunic);
  tGrad.addColorStop(1, '#3b4a4e');
  ctx.fillStyle = tunic;
  ctx.fill();
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = tGrad;
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.3;
  ctx.stroke();

  // Scarf / shawl
  ctx.fillStyle = scarf;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.ellipse(0, shY + 3, torsoW * 0.85, 5.2 * sc, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if ((h >>> 20) % 2 === 0) {
    ctx.beginPath();
    ctx.moveTo(-torsoW * 0.45, shY + 5);
    ctx.quadraticCurveTo(-torsoW * 1.15, shY + 13, -torsoW * 1.35 + (frameIdx === 1 ? -4 : 0), shY + 21);
    ctx.lineTo(-torsoW * 0.75, shY + 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Waist belt
  ctx.strokeStyle = '#4e3628';
  ctx.lineWidth = 2.6 * sc;
  ctx.beginPath();
  ctx.moveTo(-torsoW * 0.82, hipY - 5);
  ctx.lineTo(torsoW * 0.82, hipY - 5);
  ctx.stroke();

  // Front arm + ceramic teacup on frame 4
  const fxHand = frameIdx === 4 ? torsoW * 0.92 : torsoW * 0.85 + armSwing * 0.65;
  const fyHand = frameIdx === 4 ? shY + 12 : frameIdx === 3 ? shY + 20 : hipY - 4;
  drawRoundedLimb(ctx, torsoW * 0.65, shY + 6, fxHand, fyHand, 5.5 * sc, skin, ink);
  if (frameIdx === 4) {
    drawSoftEllipse(ctx, fxHand + 5, fyHand - 2, 5.8, 5.0, '#d8c7a7', ink, 1.5);
    drawSoftEllipse(ctx, fxHand + 5, fyHand - 5, 4.6, 1.9, '#6f9b5e', '#4c6d40', 0.9);
    ctx.strokeStyle = 'rgba(255, 252, 240, 0.72)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(fxHand + 4, fyHand - 9);
    ctx.quadraticCurveTo(fxHand + 7, fyHand - 15, fxHand + 3, fyHand - 20);
    ctx.stroke();
  }

  // Head
  drawSoftEllipse(ctx, 1, headY, headR, headR * 0.94, skin, ink, 2.3);
  ctx.save();
  ctx.globalAlpha = 0.25;
  drawSoftEllipse(ctx, -headR * 0.26, headY - headR * 0.22, headR * 0.45, headR * 0.36, '#fff8ea');
  ctx.restore();

  // Rosy cheeks
  ctx.fillStyle = 'rgba(235, 145, 126, 0.40)';
  ctx.beginPath();
  ctx.ellipse(-2, headY + 4, 3.6, 2.1, 0, 0, Math.PI * 2);
  ctx.ellipse(10.5, headY + 4, 3.2, 1.9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Expressive eyes & mouth
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineWidth = 1.8;
  if (frameIdx === 4) {
    // happy squinting sipping smile
    ctx.beginPath();
    ctx.arc(0.5, headY + 0.6, 2.3, Math.PI + 0.2, -0.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(9.2, headY + 0.6, 2.3, Math.PI + 0.2, -0.2);
    ctx.stroke();
  } else {
    drawSoftEllipse(ctx, 0.5, headY - 0.5, 2.0, 2.5, ink);
    drawSoftEllipse(ctx, 9.2, headY - 0.5, 2.0, 2.5, ink);
    ctx.fillStyle = '#fff9ee';
    ctx.beginPath();
    ctx.arc(1.1, headY - 1.4, 0.85, 0, Math.PI * 2);
    ctx.arc(9.8, headY - 1.4, 0.85, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  if (gutTone > 0.14 || frameIdx === 4) ctx.arc(5, headY + 4.8, 3.0, 0.2, Math.PI - 0.2);
  else if (gutTone < -0.28) ctx.arc(5, headY + 7.6, 2.4, Math.PI + 0.35, -0.35);
  else { ctx.moveTo(2.8, headY + 6.1); ctx.lineTo(7.2, headY + 5.9); }
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Hair cap
  ctx.fillStyle = hair;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.arc(0.5, headY - 2.5, headR * 1.03, Math.PI * 0.94, Math.PI * 2.08);
  ctx.quadraticCurveTo(headR * 0.72, headY - headR * 0.22, headR * 0.30, headY - headR * 0.42);
  ctx.quadraticCurveTo(-headR * 0.12, headY - headR * 0.18, -headR * 0.45, headY - headR * 0.46);
  ctx.quadraticCurveTo(-headR * 0.90, headY - headR * 0.12, -headR * 1.0, headY + 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (hairStyle === 2 || hairStyle === 5) {
    drawSoftEllipse(ctx, -4, headY - headR * 0.95, 6.2, 5.4, hair, ink, 1.9);
  } else if (hairStyle === 4) {
    ctx.beginPath();
    ctx.moveTo(-2, headY - headR * 0.92);
    ctx.quadraticCurveTo(4, headY - headR * 1.48, 9, headY - headR * 1.24);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3.0;
    ctx.stroke();
    ctx.strokeStyle = hair;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else if (hairStyle === 7) {
    ctx.fillStyle = scarf;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.ellipse(0.5, headY - headR * 0.45, headR * 1.04, 4.0, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = '#fff5dc';
  ctx.beginPath();
  ctx.ellipse(-headR * 0.35, headY - headR * 0.65, headR * 0.36, 3.0, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

export class EngawaSpriteAtelier {
  constructor() {
    this.resTextures = new Map();
  }

  getResidentTexture(spec) {
    const moodBin = spec.gutTone > 0.14 ? 1 : spec.gutTone < -0.28 ? -1 : 0;
    const key = `${spec.id}_${spec.appearanceSeed}_${spec.tunicIdx}_${moodBin}`;
    const entry = this.resTextures.get(spec.id);
    if (entry && entry.key === key) return entry.tex;
    if (entry) entry.tex.dispose();

    const cv = document.createElement('canvas');
    cv.width = 768; // 6 frames x 128
    cv.height = 128;
    const ctx = cv.getContext('2d');
    for (let f = 0; f < 6; f++) {
      paintResidentFrame(ctx, f * 128, f, spec);
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.repeat.set(1 / 6, 1.0);
    tex.needsUpdate = true;
    this.resTextures.set(spec.id, { key, tex });
    return tex;
  }

  makeWatercolorPaperTexture() {
    const cv = document.createElement('canvas');
    cv.width = 256;
    cv.height = 256;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#f6f2e9';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 650; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const r = 4 + Math.random() * 14;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,252,240,0.22)' : 'rgba(130,150,138,0.08)';
      ctx.beginPath();
      ctx.ellipse(x, y, r * 1.4, r * 0.75, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 6);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  makeGrassTuftTexture(season = 1) {
    const cv = document.createElement('canvas');
    cv.width = 128;
    cv.height = 128;
    const ctx = cv.getContext('2d');
    const ink = season === 3 ? 'rgba(92, 58, 28, 0.28)' : season === 4 ? 'rgba(58, 76, 62, 0.18)' : 'rgba(42, 72, 42, 0.26)';
    const pal = season === 3
      ? ['#a38242', '#be9549', '#cfa854', '#92753d', '#dcb664']
      : season === 4
        ? ['#8ca38b', '#9db39b', '#adc2aa', '#7e967e', '#bccfbb']
        : ['#4f9243', '#60a84c', '#74bb56', '#447f39', '#88cc62'];
    const blades = [
      [18, 126, 4, 68, pal[3], 8],
      [30, 126, 18, 46, pal[0], 8.5],
      [44, 126, 36, 26, pal[1], 9],
      [58, 126, 54, 18, pal[2], 9.5],
      [70, 126, 76, 28, pal[4], 9],
      [82, 126, 94, 42, pal[1], 8.5],
      [96, 126, 114, 58, pal[0], 8],
      [108, 126, 124, 76, pal[3], 7.5],
      [52, 126, 68, 44, pal[4], 7.5],
    ];
    for (const [bx, by, tx, ty, col, bw] of blades) {
      ctx.beginPath();
      ctx.moveTo(bx - bw, by);
      ctx.quadraticCurveTo((bx + tx) * 0.5 - 4, (by + ty) * 0.5, tx, ty);
      ctx.quadraticCurveTo((bx + tx) * 0.5 + 5, (by + ty) * 0.5, bx + bw, by);
      ctx.closePath();
      ctx.fillStyle = col;
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    if (season !== 4) {
      const flowers = season === 3
        ? [[34, 48, '#f5d9a4'], [88, 46, '#f29f62'], [60, 26, '#fff3d1']]
        : season === 1
          ? [[28, 52, '#fff5f0'], [62, 24, '#ffd3dc'], [94, 46, '#fff8de'], [46, 58, '#d4ecfa']]
          : [[28, 52, '#fff9e6'], [62, 24, '#ffe17a'], [94, 46, '#fff7dc'], [46, 58, '#c2e2f7']];
      for (const [fx, fy, fc] of flowers) {
        ctx.fillStyle = fc;
        ctx.beginPath(); ctx.arc(fx, fy, 4.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#d98f46';
        ctx.beginPath(); ctx.arc(fx, fy, 1.9, 0, Math.PI * 2); ctx.fill();
      }
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  makeTreeTexture(variant = 0, season = 1) {
    // 0 = Ghibli broadleaf oak, 1 = organic tapering coastal cedar, 2 = sunlit fruit tree, 3 = coastal flowering shrub
    const cv = document.createElement('canvas');
    cv.width = 256;
    cv.height = 256;
    const ctx = cv.getContext('2d');
    const ink = '#4e3729';

    const leafPal = season === 3
      ? { shd: '#8c5332', base: '#c97c3e', mid: '#e6a54b', hi: '#f7d46f' }
      : season === 4
        ? { shd: '#4f685c', base: '#698574', mid: '#87a392', hi: '#acc2b3' }
        : season === 1 && variant === 2
          ? { shd: '#b87687', base: '#e59fb0', mid: '#f7c5cf', hi: '#ffe9ee' } // spring blossom tree!
          : { shd: '#33724d', base: '#4a984f', mid: '#6ec057', hi: '#9be06e' };

    const pinePal = season === 3
      ? { shd: '#4a6b48', base: '#638854', mid: '#84a965', hi: '#a9cc7a' }
      : season === 4
        ? { shd: '#4a6258', base: '#627d70', mid: '#7e9b8b', hi: '#a2bcad' }
        : { shd: '#33724d', base: '#4a984f', mid: '#6ec057', hi: '#9be06e' };

    const drawLeafPuff = (cx, cy, rx, ry, col, stroke = true) => {
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
      if (stroke) {
        ctx.strokeStyle = 'rgba(56, 72, 46, 0.14)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    };

    if (variant === 3) {
      drawLeafPuff(92, 198, 42, 34, leafPal.shd, true);
      drawLeafPuff(164, 200, 44, 34, leafPal.shd, true);
      drawLeafPuff(128, 182, 54, 42, leafPal.base, true);
      drawLeafPuff(106, 166, 36, 28, leafPal.mid, false);
      drawLeafPuff(148, 164, 38, 28, leafPal.mid, false);
      drawLeafPuff(126, 148, 28, 20, leafPal.hi, false);
      const blossoms = season === 1
        ? [[96, 166, '#ffd4dc'], [134, 152, '#fff8e2'], [158, 174, '#b8e8ec'], [118, 188, '#ffe794']]
        : [[96, 166, '#fff8e2'], [134, 152, '#a7e2e8'], [158, 174, '#ffe182'], [118, 188, '#fff7e0']];
      for (const [fx, fy, fc] of blossoms) {
        ctx.fillStyle = fc;
        ctx.beginPath(); ctx.arc(fx, fy, 6.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#cf8d44';
        ctx.beginPath(); ctx.arc(fx, fy, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    } else if (variant === 1) {
      ctx.fillStyle = '#855e41';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(117, 248); ctx.quadraticCurveTo(122, 194, 125, 118);
      ctx.lineTo(132, 118); ctx.quadraticCurveTo(135, 194, 140, 248);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      const shadowBoughs = [
        [102, 188, 42, 26], [156, 190, 40, 25], [128, 176, 52, 28],
        [106, 150, 36, 25], [152, 154, 34, 24], [128, 140, 44, 26],
        [114, 112, 30, 24], [144, 116, 28, 22], [128, 102, 34, 25],
        [120, 74, 24, 24],  [138, 78, 22, 22],  [128, 52, 22, 26],
        [128, 32, 14, 18],
      ];
      for (const [bx, by, rx, ry] of shadowBoughs) drawLeafPuff(bx + 3, by + 5, rx, ry, pinePal.shd, true);
      const baseBoughs = [
        [96, 182, 36, 22], [152, 184, 34, 21], [126, 168, 48, 25],
        [102, 146, 32, 22], [148, 148, 30, 20], [125, 134, 40, 24],
        [110, 108, 27, 22], [141, 112, 24, 19], [126, 96, 31, 22],
        [116, 70, 21, 22],  [134, 74, 19, 19],  [126, 48, 19, 24],
        [126, 30, 12, 16],
      ];
      for (const [bx, by, rx, ry] of baseBoughs) drawLeafPuff(bx, by, rx, ry, pinePal.base, false);
      const midWashes = [
        [90, 174, 24, 15], [120, 160, 32, 18], [146, 176, 18, 12],
        [98, 138, 22, 15], [122, 124, 28, 16],
        [108, 100, 19, 14], [124, 88, 22, 14],
        [116, 64, 15, 15], [124, 42, 13, 15],
      ];
      for (const [bx, by, rx, ry] of midWashes) drawLeafPuff(bx, by, rx, ry, pinePal.mid, false);
      const hiTips = [
        [86, 168, 14, 9], [116, 152, 17, 10],
        [94, 132, 13, 9], [118, 116, 15, 9],
        [106, 94, 11, 8], [120, 80, 12, 8],
        [116, 56, 9, 9], [122, 34, 7, 8],
      ];
      for (const [bx, by, rx, ry] of hiTips) drawLeafPuff(bx, by, rx, ry, pinePal.hi, false);
    } else {
      ctx.fillStyle = '#855e41';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(106, 248);
      ctx.quadraticCurveTo(118, 208, 116, 152);
      ctx.lineTo(94, 126); ctx.lineTo(105, 120); ctx.lineTo(128, 142);
      ctx.lineTo(154, 118); ctx.lineTo(162, 128); ctx.lineTo(140, 154);
      ctx.quadraticCurveTo(140, 208, 152, 248);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      drawLeafPuff(84, 134, 52, 42, leafPal.shd, true);
      drawLeafPuff(172, 136, 54, 42, leafPal.shd, true);
      drawLeafPuff(128, 138, 66, 46, leafPal.shd, true);
      drawLeafPuff(76, 112, 50, 42, leafPal.base, false);
      drawLeafPuff(178, 114, 50, 40, leafPal.base, false);
      drawLeafPuff(128, 96, 68, 52, leafPal.base, false);
      drawLeafPuff(92, 86, 44, 34, leafPal.mid, false);
      drawLeafPuff(156, 88, 42, 32, leafPal.mid, false);
      drawLeafPuff(122, 64, 48, 34, leafPal.mid, false);
      drawLeafPuff(106, 56, 30, 20, leafPal.hi, false);
      drawLeafPuff(72, 92, 22, 16, leafPal.hi, false);
      drawLeafPuff(146, 70, 20, 14, leafPal.hi, false);

      ctx.fillStyle = 'rgba(255, 252, 222, 0.58)';
      for (const [dx, dy, dr] of [[96, 52, 5], [116, 44, 4], [78, 86, 4], [134, 62, 4.5], [160, 84, 3.8]]) {
        ctx.beginPath(); ctx.arc(dx, dy, dr, 0, Math.PI * 2); ctx.fill();
      }
      if (variant === 2 && season !== 1) {
        const fruits = [[86, 118], [114, 96], [142, 116], [168, 102], [126, 72], [96, 78], [156, 128]];
        for (const [fx, fy] of fruits) {
          ctx.fillStyle = season === 4 ? '#f29f46' : '#f08252';
          ctx.strokeStyle = ink;
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(fx, fy, 7.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffe9bd';
          ctx.beginPath(); ctx.arc(fx - 2.4, fy - 2.6, 2.4, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  }

  makeShadowDiscTexture() {
    const cv = document.createElement('canvas');
    cv.width = 64; cv.height = 64;
    const ctx = cv.getContext('2d');
    const gr = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
    gr.addColorStop(0, 'rgba(22, 34, 42, 0.42)');
    gr.addColorStop(0.65, 'rgba(22, 34, 42, 0.16)');
    gr.addColorStop(1, 'rgba(22, 34, 42, 0)');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(cv);
  }

  makeFlameTexture() {
    const cv = document.createElement('canvas');
    cv.width = 128; cv.height = 128;
    const ctx = cv.getContext('2d');
    const g = ctx.createRadialGradient(64, 92, 8, 64, 70, 52);
    g.addColorStop(0, 'rgba(255, 240, 175, 0.98)');
    g.addColorStop(0.45, 'rgba(255, 146, 54, 0.92)');
    g.addColorStop(0.82, 'rgba(224, 72, 32, 0.46)');
    g.addColorStop(1, 'rgba(224, 72, 32, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(26, 114);
    ctx.quadraticCurveTo(22, 62, 64, 14);
    ctx.quadraticCurveTo(106, 62, 102, 114);
    ctx.quadraticCurveTo(64, 126, 26, 114);
    ctx.fill();
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  makeSmokeTexture() {
    const cv = document.createElement('canvas');
    cv.width = 64; cv.height = 64;
    const ctx = cv.getContext('2d');
    const gr = ctx.createRadialGradient(32, 32, 3, 32, 32, 30);
    gr.addColorStop(0, 'rgba(248, 244, 236, 0.56)');
    gr.addColorStop(0.6, 'rgba(232, 228, 222, 0.25)');
    gr.addColorStop(1, 'rgba(232, 228, 222, 0)');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  makeSeabirdTexture() {
    const cv = document.createElement('canvas');
    cv.width = 128; cv.height = 128;
    const ctx = cv.getContext('2d');
    ctx.translate(64, 64);
    ctx.fillStyle = '#fffdf7';
    ctx.strokeStyle = '#5d6b75';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-42, -12);
    ctx.quadraticCurveTo(-18, -32, 0, -2);
    ctx.quadraticCurveTo(18, -32, 42, -12);
    ctx.quadraticCurveTo(16, -8, 0, 8);
    ctx.quadraticCurveTo(-16, -8, -42, -12);
    ctx.fill();
    ctx.stroke();
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  dispose() {
    for (const e of this.resTextures.values()) e.tex.dispose();
    this.resTextures.clear();
  }
}
