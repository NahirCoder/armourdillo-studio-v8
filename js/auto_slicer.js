window.ArmourDillo = window.ArmourDillo || {};

(function (AD) {
  const TARGET_W = 1024;
  const TARGET_H = 1536;

  function interpArr(v, xs, ys) {
    if (v <= xs[0]) return ys[0];
    if (v >= xs[xs.length - 1]) return ys[ys.length - 1];
    for (let i = 0; i < xs.length - 1; i++) {
      if (v >= xs[i] && v <= xs[i + 1]) {
        const t = (v - xs[i]) / (xs[i + 1] - xs[i]);
        return ys[i] + (ys[i + 1] - ys[i]) * t;
      }
    }
    return ys[0];
  }

  function softRange(v, a, b, feather) {
    if (feather <= 0) return (v >= a && v <= b) ? 1 : 0;
    const inA = AD.clamp((v - (a - feather)) / (2 * feather), 0, 1);
    const inB = AD.clamp(((b + feather) - v) / (2 * feather), 0, 1);
    return Math.min(inA, inB);
  }

  function cropCanvas(srcCanvas, pad) {
    const w = srcCanvas.width;
    const h = srcCanvas.height;
    const ctx = srcCanvas.getContext('2d');
    const data = ctx.getImageData(0, 0, w, h).data;
    let minX = w, maxX = -1, minY = h, maxY = -1;

    for (let y = 0; y < h; y++) {
      const rowOff = y * w * 4;
      for (let x = 0; x < w; x++) {
        if (data[rowOff + x * 4 + 3] > 6) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (maxX < minX || maxY < minY) {
      const empty = document.createElement('canvas');
      empty.width = 2; empty.height = 2;
      return { canvas: empty, box: { x: 0, y: 0, w: 2, h: 2 } };
    }

    const x0 = Math.max(0, minX - pad);
    const x1 = Math.min(w, maxX + 1 + pad);
    const y0 = Math.max(0, minY - pad);
    const y1 = Math.min(h, maxY + 1 + pad);
    const cw = x1 - x0;
    const ch = y1 - y0;

    const out = document.createElement('canvas');
    out.width = cw;
    out.height = ch;
    out.getContext('2d').drawImage(srcCanvas, x0, y0, cw, ch, 0, 0, cw, ch);
    return { canvas: out, box: { x: x0, y: y0, w: cw, h: ch } };
  }

  function makeLayerFromMask(baseData, maskFn) {
    const c = document.createElement('canvas');
    c.width = TARGET_W;
    c.height = TARGET_H;
    const g = c.getContext('2d');
    const imgData = g.createImageData(TARGET_W, TARGET_H);
    const dst = imgData.data;

    for (let y = 0; y < TARGET_H; y++) {
      for (let x = 0; x < TARGET_W; x++) {
        const idx = (y * TARGET_W + x) * 4;
        const a = baseData[idx + 3];
        if (a === 0) continue;
        const m = maskFn(x, y, baseData[idx], baseData[idx + 1], baseData[idx + 2], a);
        if (m <= 0.005) continue;
        dst[idx] = baseData[idx];
        dst[idx + 1] = baseData[idx + 1];
        dst[idx + 2] = baseData[idx + 2];
        dst[idx + 3] = Math.round(a * AD.clamp(m, 0, 1));
      }
    }
    g.putImageData(imgData, 0, 0);
    return cropCanvas(c, 4);
  }

  function buildInpaintedOpenTorso(baseData, tailMaskFn, torsoMaskFn) {
    const c = document.createElement('canvas');
    c.width = TARGET_W;
    c.height = TARGET_H;
    const g = c.getContext('2d');
    const imgData = g.createImageData(TARGET_W, TARGET_H);
    const dst = imgData.data;
    dst.set(baseData);

    const xsAnchor = [502, 580, 678];
    const leftAnchor = [322, 355, 376];
    const rightAnchor = [716, 735, 745];

    for (let y = 502; y < 678; y++) {
      let rowMin = TARGET_W, rowMax = -1;
      for (let x = 0; x < TARGET_W; x++) {
        if (baseData[(y * TARGET_W + x) * 4 + 3] > 90) {
          if (x < rowMin) rowMin = x;
          if (x > rowMax) rowMax = x;
        }
      }
      if (rowMax - rowMin < 20) continue;

      const xLeft = Math.max(rowMin, Math.round(interpArr(y, xsAnchor, leftAnchor)));
      const xRight = Math.min(rowMax, Math.round(interpArr(y, xsAnchor, rightAnchor)));
      const wv = Math.sin(AD.clamp((y - 502) / 176, 0, 1) * Math.PI);

      for (let x = 0; x < TARGET_W; x++) {
        const idx = (y * TARGET_W + x) * 4;
        if (x >= xLeft && x <= xRight) {
          const relX = (x - xLeft) / Math.max(1, xRight - xLeft);
          const shade = 1.0 - 0.36 * Math.abs(relX - 0.5);
          const edgeCyan = Math.max(0, 1 - Math.abs(relX - 0.08) * 14) + Math.max(0, 1 - Math.abs(relX - 0.90) * 14);
          const centerZip = Math.max(0, 1 - Math.abs(relX - 0.49) * 52);
          const pocketRim = Math.max(0, 1 - Math.abs(y - 625) / 8) * (relX > 0.22 && relX < 0.78 ? 1 : 0);

          const rNew = AD.clamp(8 * shade + edgeCyan * 12, 0, 255);
          const gNew = AD.clamp(16 * shade + edgeCyan * 98 + centerZip * 65 + pocketRim * 55, 0, 255);
          const bNew = AD.clamp(48 * shade + edgeCyan * 170 + centerZip * 115 + pocketRim * 110, 0, 255);

          dst[idx]     = Math.round(dst[idx] * (1 - wv) + rNew * wv);
          dst[idx + 1] = Math.round(dst[idx + 1] * (1 - wv) + gNew * wv);
          dst[idx + 2] = Math.round(dst[idx + 2] * (1 - wv) + bNew * wv);
          dst[idx + 3] = 255;
        } else if (x < xLeft - 6 || x > xRight + 6) {
          const fade = AD.clamp(1 - wv * 1.18, 0, 1);
          dst[idx + 3] = Math.round(dst[idx + 3] * fade);
        }
      }
    }

    for (let y = 0; y < TARGET_H; y++) {
      for (let x = 0; x < TARGET_W; x++) {
        const idx = (y * TARGET_W + x) * 4;
        const m = torsoMaskFn(x, y) * (1 - tailMaskFn(x, y) * 0.85);
        dst[idx + 3] = Math.round(dst[idx + 3] * m);
      }
    }
    g.putImageData(imgData, 0, 0);
    return cropCanvas(c, 4);
  }

  function extractCapsulePatch(normCanvas, x0, x1, y0, y1) {
    const pw = x1 - x0;
    const ph = y1 - y0;
    const c = document.createElement('canvas');
    c.width = pw;
    c.height = ph;
    const g = c.getContext('2d');
    g.drawImage(normCanvas, x0, y0, pw, ph, 0, 0, pw, ph);
    const imgData = g.getImageData(0, 0, pw, ph);
    const d = imgData.data;
    const rx = pw * 0.48;
    const ry = ph * 0.45;
    const cx = pw * 0.5;
    const cy = ph * 0.5;

    for (let y = 0; y < ph; y++) {
      for (let x = 0; x < pw; x++) {
        const dist = Math.sqrt(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2);
        const pillA = AD.clamp((1 - dist) * 5, 0, 1);
        const idx = (y * pw + x) * 4 + 3;
        d[idx] = Math.round(d[idx] * pillA);
      }
    }
    g.putImageData(imgData, 0, 0);
    return { canvas: c, box: { x: 0, y: 0, w: pw, h: ph } };
  }

  const STANDARD_PIVOTS = {
    pelvis:         { x: 530, y: 875 },
    hips:           { x: 530, y: 885 },
    tail:           { x: 352, y: 925 },
    torso:          { x: 528, y: 850 },
    head:           { x: 518, y: 362 },
    shoulderL:      { x: 355, y: 502 },
    shoulderR:      { x: 718, y: 508 },
    legL:           { x: 425, y: 1130 },
    footL:          { x: 370, y: 1300 },
    legR:           { x: 698, y: 1130 },
    footR:          { x: 755, y: 1300 },
    visorCenter:    { x: 604, y: 235 },
    headphoneCenter:{ x: 402, y: 244 },
    chestCrown:     { x: 482, y: 497 }
  };

  AD.AutoSlicer = {
    STANDARD_PIVOTS,

    sliceFromImage(img) {
      const norm = document.createElement('canvas');
      norm.width = TARGET_W;
      norm.height = TARGET_H;
      const nCtx = norm.getContext('2d');
      nCtx.clearRect(0, 0, TARGET_W, TARGET_H);
      nCtx.drawImage(img, 0, 0, TARGET_W, TARGET_H);
      const baseData = nCtx.getImageData(0, 0, TARGET_W, TARGET_H).data;

      const tailYs = [860, 920, 1000, 1100, 1160, 1200, 1260];
      const tailXs = [365, 355, 310, 260, 315, 315, 290];

      const tailMask = (x, y) => {
        const rx = interpArr(y, tailYs, tailXs);
        return AD.clamp((rx - x + 8) / 16, 0, 1) * softRange(x, 30, 390, 8) * softRange(y, 860, 1265, 8);
      };
      const headMask = (x, y) => {
        const cutY = x < 460 ? 384 - (460 - x) * 0.04 : 368;
        return AD.clamp((cutY - y + 10) / 20, 0, 1) * softRange(x, 260, 760, 10) * softRange(y, 0, 405, 10);
      };
      const glowPredicate = (r, g, b, a) => {
        return a > 80 && b > 150 && ((b - r > 35) || (r > 120 && b > 165));
      };
      const visorMask = (x, y, r, g, b, a) => {
        return glowPredicate(r, g, b, a) ? softRange(x, 485, 725, 6) * softRange(y, 165, 305, 6) : 0;
      };
      const hpMask = (x, y, r, g, b, a) => {
        return glowPredicate(r, g, b, a) ? softRange(x, 335, 468, 6) * softRange(y, 170, 312, 6) : 0;
      };
      const torsoRectMask = (x, y) => softRange(x, 240, 850, 10) * softRange(y, 345, 875, 10);
      const torsoMask = (x, y) => torsoRectMask(x, y) * (1 - tailMask(x, y) * 0.85);
      const armsMask = (x, y) => softRange(x, 265, 845, 12) * softRange(y, 480, 660, 12) * (1 - tailMask(x, y));
      const hipsMask = (x, y) => softRange(x, 210, 840, 10) * softRange(y, 835, 1195, 10) * (1 - tailMask(x, y));
      const legLMask = (x, y) => softRange(x, 160, 555, 10) * softRange(y, 1115, 1315, 10) * (1 - tailMask(x, y));
      const footLMask = (x, y) => softRange(x, 160, 555, 10) * softRange(y, 1285, 1525, 10);
      const legRMask = (x, y) => softRange(x, 545, 995, 10) * softRange(y, 1115, 1315, 10);
      const footRMask = (x, y) => softRange(x, 545, 995, 10) * softRange(y, 1285, 1525, 10);

      const parts = {};
      const boxes = {};

      const jobs = [
        ['head', headMask],
        ['visor_glow', visorMask],
        ['headphone_glow', hpMask],
        ['tail', tailMask],
        ['torso', torsoMask],
        ['arms_crossed', armsMask],
        ['hips', hipsMask],
        ['leg_left', legLMask],
        ['foot_left', footLMask],
        ['leg_right', legRMask],
        ['foot_right', footRMask]
      ];

      for (let i = 0; i < jobs.length; i++) {
        const [name, fn] = jobs[i];
        const res = makeLayerFromMask(baseData, fn);
        parts[name] = res.canvas;
        boxes[name] = res.box;
      }

      const openTorso = buildInpaintedOpenTorso(baseData, tailMask, torsoRectMask);
      parts.torso_open = openTorso.canvas;
      boxes.torso_open = openTorso.box;

      const fa = extractCapsulePatch(norm, 355, 510, 545, 628);
      parts.forearm_armor = fa.canvas;
      boxes.forearm_armor = fa.box;

      const gl = extractCapsulePatch(norm, 515, 610, 545, 625);
      parts.glove_hand = gl.canvas;
      boxes.glove_hand = gl.box;

      return {
        ready: true,
        sourceWidth: TARGET_W,
        sourceHeight: TARGET_H,
        groundY: 1502,
        pivots: STANDARD_PIVOTS,
        boxes,
        parts
      };
    },

    async loadFromEmbedded(embedded) {
      if (!embedded || !embedded.images || !embedded.boxes) return null;
      const keys = Object.keys(embedded.images);
      const parts = {};
      await Promise.all(keys.map(k => new Promise((resolve) => {
        const im = new Image();
        im.onload = () => { parts[k] = im; resolve(); };
        im.onerror = () => resolve();
        im.src = embedded.images[k];
      })));
      if (!parts.head || !parts.torso) return null;
      return {
        ready: true,
        sourceWidth: TARGET_W,
        sourceHeight: TARGET_H,
        groundY: 1502,
        pivots: STANDARD_PIVOTS,
        boxes: embedded.boxes,
        parts
      };
    },

    serializeRigForStorage(rig) {
      const images = {};
      Object.keys(rig.parts).forEach(k => {
        const p = rig.parts[k];
        if (p instanceof HTMLCanvasElement) {
          images[k] = p.toDataURL('image/png');
        }
      });
      return { boxes: rig.boxes, images };
    }
  };
})(window.ArmourDillo);