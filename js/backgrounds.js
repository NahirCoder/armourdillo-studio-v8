window.ArmourDillo = window.ArmourDillo || {};

(function (AD) {
  let spriteCacheKey = '';
  let glowSprites = [];

  function ensureGlowSprites(theme) {
    const key = `${theme.c1}|${theme.c2}|${theme.c3}|${theme.c4}`;
    if (spriteCacheKey === key && glowSprites.length === 4) return;
    spriteCacheKey = key;
    glowSprites = [theme.c1, theme.c2, theme.c3, theme.c4].map(col => {
      const c = document.createElement('canvas');
      c.width = 64; c.height = 64;
      const g = c.getContext('2d');
      const grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.2, col);
      grad.addColorStop(0.48, col + '88');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, 64, 64);
      return c;
    });
  }

  const PARTICLES = Array.from({ length: 115 }, (_, i) => {
    const s1 = AD.seeded(i, 12.9898), s2 = AD.seeded(i, 78.233), s3 = AD.seeded(i, 39.425), s4 = AD.seeded(i, 93.117);
    const zone = (i % 12 < 5) ? 'top' : 'bottom';
    return {
      baseX: 12 + s1 * 1056,
      baseY: zone === 'top' ? (15 + s2 * 230) : (1430 + s2 * 485),
      s1, s2, s3, s4,
      size: 13 + Math.floor(s3 * 25),
      phase: s4,
      cycles: 1 + (i % 3),
      driftX: (s1 - 0.5) * 95,
      driftY: -(60 + s3 * 135),
      swayAmp: 12 + s2 * 26,
      colorIdx: i % 4
    };
  });

  const MATRIX_COLS = Array.from({ length: 30 }, (_, i) => ({
    x: 18 + i * 36, speed: 1 + (i % 4), phase: AD.seeded(i + 500, 31.7), len: 5 + (i % 6), colorIdx: i % 4
  }));

  const RAIN_DROPS = Array.from({ length: 95 }, (_, i) => ({
    x: AD.seeded(i + 700, 19.1) * 1160 - 40,
    y: AD.seeded(i + 700, 47.3) * 1920,
    len: 28 + AD.seeded(i + 700, 83.9) * 44,
    speed: 3 + (i % 4),
    phase: AD.seeded(i + 700, 61.2)
  }));

  const CONFETTI = Array.from({ length: 85 }, (_, i) => ({
    x: AD.seeded(i + 900, 14.7) * 1080,
    y: AD.seeded(i + 900, 37.9) * 1920,
    w: 10 + AD.seeded(i + 900, 71.1) * 12,
    h: 6 + AD.seeded(i + 900, 93.3) * 8,
    speed: 1 + (i % 3),
    spin: (AD.seeded(i + 900, 29.5) - 0.5) * 12,
    sway: 25 + AD.seeded(i + 900, 55.2) * 35,
    phase: AD.seeded(i + 900, 81.4),
    colorIdx: i % 4
  }));

  const FIREWORKS = Array.from({ length: 8 }, (_, i) => ({
    cx: 120 + AD.seeded(i + 1100, 23.1) * 840,
    cy: (i % 2 === 0) ? (55 + AD.seeded(i + 1100, 41.7) * 155) : (1515 + AD.seeded(i + 1100, 67.3) * 320),
    phase: i / 8,
    colorIdx: i % 4,
    sparks: 16
  }));

  const HOLOCUBES = Array.from({ length: 18 }, (_, i) => ({
    x: 60 + AD.seeded(i + 1300, 17.7) * 960,
    y: (i % 2 === 0) ? (40 + AD.seeded(i + 1300, 33.1) * 160) : (1490 + AD.seeded(i + 1300, 57.9) * 360),
    size: 26 + AD.seeded(i + 1300, 79.3) * 28,
    speed: (i % 2 === 0 ? 1 : -1) * (1.2 + (i % 3) * 0.6),
    phase: AD.seeded(i + 1300, 91.5),
    colorIdx: i % 4
  }));

  function drawAuroraBase(c, theme, progress, dimFactor) {
    const a1 = progress * Math.PI * 2;
    const blobs = [
      { x: 180 + Math.cos(a1) * 180,       y: 170 + Math.sin(a1) * 110,  r: 640, col: theme.bg1 },
      { x: 900 + Math.sin(a1) * 170,       y: 240 + Math.cos(a1) * 100,  r: 580, col: theme.bg3 },
      { x: 240 + Math.sin(a1 + 1.5) * 200, y: 1720 + Math.cos(a1) * 130, r: 740, col: theme.bg2 },
      { x: 880 + Math.cos(a1 + 2.2) * 180, y: 1660 + Math.sin(a1) * 140, r: 680, col: theme.bg1 }
    ];
    c.save();
    c.globalAlpha = dimFactor;
    blobs.forEach(b => {
      const g = c.createRadialGradient(b.x, b.y, 15, b.x, b.y, b.r);
      g.addColorStop(0, b.col + 'cc');
      g.addColorStop(0.5, b.col + '44');
      g.addColorStop(1, 'rgba(4,6,13,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 1080, 1920);
    });
    c.restore();
  }

  function drawBackgroundFX(c, animType, theme, animProgress, count, card) {
    const pCols = [theme.c1, theme.c2, theme.c3, theme.c4];
    const a1 = animProgress * Math.PI * 2;
    const a2 = animProgress * Math.PI * 4;

    if (animType === 'embers') {
      drawAuroraBase(c, theme, animProgress, 1);
      c.save();
      for (let b = 0; b < 6; b++) {
        const bx = ((b * 260 + animProgress * 540) % 1500) - 240;
        const bg = c.createLinearGradient(bx, 0, bx + 220, 1920);
        bg.addColorStop(0, 'rgba(0,0,0,0)');
        bg.addColorStop(0.5, pCols[b % 4] + '28');
        bg.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = bg;
        c.beginPath(); c.moveTo(bx, 0); c.lineTo(bx + 150, 0); c.lineTo(bx - 160, 1920); c.lineTo(bx - 310, 1920); c.closePath(); c.fill();
      }
      c.restore();
      for (let i = 0; i < count; i++) {
        const p = PARTICLES[i], t = (animProgress * p.cycles + p.phase) % 1, alpha = Math.sin(Math.PI * t);
        if (alpha <= 0.03) continue;
        const x = p.baseX + Math.sin(t * Math.PI * 2 + a2 * 0.25) * p.swayAmp + p.driftX * t;
        const y = p.baseY + p.driftY * t;
        c.save(); c.globalAlpha = alpha * 0.9;
        c.drawImage(glowSprites[p.colorIdx], x - p.size * 0.5, y - p.size * 0.5, p.size * 2, p.size * 2);
        c.restore();
      }
    } else if (animType === 'warpspeed') {
      drawAuroraBase(c, theme, animProgress, 0.95);
      c.save();
      const cx = 540, cy = 960, total = Math.max(55, count);
      for (let i = 0; i < total; i++) {
        const angle = AD.seeded(i + 40, 13.37) * Math.PI * 2;
        const t = (animProgress * (2 + (i % 3)) + AD.seeded(i + 40, 71.9)) % 1;
        const dist1 = 180 + Math.pow(t, 1.8) * 1150, dist2 = dist1 + 45 + t * 180;
        c.globalAlpha = Math.sin(Math.PI * t) * 0.85;
        c.strokeStyle = pCols[i % 4];
        c.lineWidth = 2 + t * 4;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(cx + Math.cos(angle) * dist1, cy + Math.sin(angle) * dist1);
        c.lineTo(cx + Math.cos(angle) * dist2, cy + Math.sin(angle) * dist2);
        c.stroke();
      }
      c.restore();
    } else if (animType === 'matrix') {
      drawAuroraBase(c, theme, animProgress, 0.65);
      c.save();
      for (let i = 0; i < MATRIX_COLS.length; i++) {
        const col = MATRIX_COLS[i], t = (animProgress * col.speed + col.phase) % 1, headY = -200 + t * 2350;
        for (let b = 0; b < col.len; b++) {
          const by = headY - b * 32;
          if (by < -30 || by > 1930) continue;
          c.globalAlpha = (1 - b / col.len) * (b === 0 ? 0.95 : 0.65);
          c.fillStyle = b === 0 ? '#ffffff' : pCols[col.colorIdx];
          c.fillRect(col.x, by, 22, 22);
        }
      }
      c.restore();
    } else if (animType === 'rain') {
      drawAuroraBase(c, theme, animProgress, 0.6);
      c.save(); c.lineCap = 'round';
      for (let i = 0; i < RAIN_DROPS.length; i++) {
        const d = RAIN_DROPS[i], t = (animProgress * d.speed + d.phase) % 1;
        const ry = ((d.y + t * 1920) % 2050) - 80, rx = d.x - t * 180;
        c.globalAlpha = 0.3 + (i % 3) * 0.16;
        c.strokeStyle = i % 4 === 0 ? theme.c4 : theme.c1;
        c.lineWidth = 2 + (i % 2);
        c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 14, ry + d.len); c.stroke();
      }
      c.restore();
    } else if (animType === 'shockwave') {
      drawAuroraBase(c, theme, animProgress, 1);
      c.save();
      for (let r = 0; r < 6; r++) {
        const rt = (animProgress * 4 + r / 6) % 1, expand = rt * 320;
        c.globalAlpha = Math.sin(Math.PI * rt) * 0.55;
        c.strokeStyle = pCols[r % 4];
        c.lineWidth = 5 - rt * 2.5;
        AD.roundRectPath(c, card.x - expand * 0.45, card.y - expand * 0.65, card.w + expand * 0.9, card.h + expand * 1.3, card.r + expand * 0.4);
        c.stroke();
      }
      c.restore();
    } else if (animType === 'aurora') {
      drawAuroraBase(c, theme, animProgress, 1);
      c.save();
      for (let w = 0; w < 5; w++) {
        const yBase = w < 2 ? (70 + w * 75) : (1520 + (w - 2) * 120);
        c.beginPath(); c.moveTo(0, yBase);
        for (let x = 0; x <= 1080; x += 40) {
          c.lineTo(x, yBase + Math.sin(x * 0.008 + a1 * (1 + w % 2) + w) * 42 + Math.cos(x * 0.004 - a1) * 24);
        }
        c.strokeStyle = pCols[w % 4]; c.globalAlpha = 0.35; c.lineWidth = 18; c.lineCap = 'round'; c.stroke();
      }
      c.restore();
    } else if (animType === 'confetti') {
      drawAuroraBase(c, theme, animProgress, 0.95);
      c.save();
      for (let i = 0; i < CONFETTI.length; i++) {
        const cf = CONFETTI[i], t = (animProgress * cf.speed + cf.phase) % 1;
        const cy = ((cf.y + t * 1920) % 2000) - 40, cx = cf.x + Math.sin(t * Math.PI * 4 + i) * cf.sway;
        c.save(); c.translate(cx, cy); c.rotate(t * cf.spin * Math.PI);
        c.globalAlpha = 0.85; c.fillStyle = pCols[cf.colorIdx]; c.fillRect(-cf.w / 2, -cf.h / 2, cf.w, cf.h);
        c.restore();
      }
      c.restore();
    } else if (animType === 'cybergrid') {
      drawAuroraBase(c, theme, animProgress, 0.85);
      c.save();
      const drawGridHalf = (yStart, yEnd) => {
        c.strokeStyle = theme.c1;
        for (let x = -700; x <= 1780; x += 110) {
          c.globalAlpha = 0.25; c.lineWidth = 2;
          c.beginPath(); c.moveTo(540 + (x - 540) * 0.25, yStart); c.lineTo(x, yEnd); c.stroke();
        }
        for (let r = 0; r < 9; r++) {
          const rt = (r / 9 + animProgress * 2) % 1, p = Math.pow(rt, 1.8), gy = yStart + (yEnd - yStart) * p;
          c.globalAlpha = 0.15 + p * 0.35; c.strokeStyle = r % 2 === 0 ? theme.c1 : theme.c3;
          c.beginPath(); c.moveTo(0, gy); c.lineTo(1080, gy); c.stroke();
        }
      };
      drawGridHalf(250, 0); drawGridHalf(card.y + card.h, 1920);
      c.restore();
    } else if (animType === 'chaosbolts') {
      drawAuroraBase(c, theme, animProgress, 0.9);
      c.save();
      for (let b = 0; b < 10; b++) {
        const bt = (animProgress * 6 + b * 0.37) % 1, alpha = Math.max(0, Math.sin(Math.PI * bt * 2));
        if (alpha <= 0.1) continue;
        const isTop = b % 2 === 0;
        let lx = 80 + ((b * 197 + Math.floor(animProgress * 12) * 83) % 920);
        let ly = isTop ? 0 : (card.y + card.h), stepY = isTop ? 55 : 95;
        c.strokeStyle = pCols[b % 4]; c.globalAlpha = alpha * 0.9; c.lineWidth = 4;
        c.beginPath(); c.moveTo(lx, ly);
        for (let s = 0; s < 5; s++) {
          lx += (AD.seeded(b * 10 + s + Math.floor(animProgress * 20), 9.1) - 0.5) * 140;
          ly += stepY; c.lineTo(lx, ly);
        }
        c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 1.5; c.stroke();
      }
      c.restore();
    } else if (animType === 'vortex') {
      drawAuroraBase(c, theme, animProgress, 0.95);
      c.save(); const cx = 540, cy = 960, total = Math.max(70, count);
      for (let i = 0; i < total; i++) {
        const arm = i % 4, dist = 420 + (i / total) * 620;
        const angle = a1 * (1 + (i % 2) * 0.5) + arm * (Math.PI / 2) + dist * 0.0045;
        const vx = cx + Math.cos(angle) * dist * 0.65, vy = cy + Math.sin(angle) * dist * 1.15, sz = 18 + (i % 4) * 8;
        c.globalAlpha = 0.78;
        c.drawImage(glowSprites[arm], vx - sz / 2, vy - sz / 2, sz, sz);
      }
      c.restore();
    } else if (animType === 'fireworks') {
      drawAuroraBase(c, theme, animProgress, 0.8);
      c.save();
      for (let f = 0; f < FIREWORKS.length; f++) {
        const fw = FIREWORKS[f], t = (animProgress * 2 + fw.phase) % 1, alpha = Math.sin(Math.PI * t);
        if (alpha <= 0.05) continue;
        const radius = Math.pow(t, 0.7) * 190;
        for (let s = 0; s < fw.sparks; s++) {
          const ang = (s / fw.sparks) * Math.PI * 2;
          const sx = fw.cx + Math.cos(ang) * radius, sy = fw.cy + Math.sin(ang) * radius + t * t * 65;
          c.globalAlpha = alpha;
          c.drawImage(glowSprites[(fw.colorIdx + (s % 2)) % 4], sx - 14, sy - 14, 28, 28);
        }
      }
      c.restore();
    } else if (animType === 'ash') {
      drawAuroraBase(c, theme, animProgress, 0.45);
      c.save();
      for (let i = 0; i < count; i++) {
        const p = PARTICLES[i], t = (animProgress * 0.7 + p.phase) % 1;
        const y = ((p.s2 * 1920 + t * 1920) % 1960) - 20, x = p.baseX + Math.sin(t * Math.PI * 2 + i) * 35;
        c.globalAlpha = 0.25 + (i % 3) * 0.15;
        c.fillStyle = i % 3 === 0 ? theme.c4 : theme.c1;
        c.fillRect(x, y, 4 + (i % 5), 4 + (i % 5));
      }
      c.restore();
    } else if (animType === 'holocubes') {
      drawAuroraBase(c, theme, animProgress, 0.9);
      c.save();
      HOLOCUBES.forEach((cb, i) => {
        const ang = a1 * cb.speed + cb.phase * 6.28;
        const cy = cb.y + Math.sin(a1 * 2 + i) * 18;
        const s = cb.size;
        const pts = [];
        for (let k = 0; k < 8; k++) {
          const px = (k & 1 ? 1 : -1) * s;
          const py = (k & 2 ? 1 : -1) * s;
          const pz = (k & 4 ? 1 : -1) * s;
          const rx = px * Math.cos(ang) - pz * Math.sin(ang);
          const rz = px * Math.sin(ang) + pz * Math.cos(ang);
          const ps = 180 / (180 + rz);
          pts.push({ x: cb.x + rx * ps, y: cy + py * ps });
        }
        const edges = [[0,1],[1,3],[3,2],[2,0],[4,5],[5,7],[7,6],[6,4],[0,4],[1,5],[2,6],[3,7]];
        c.strokeStyle = pCols[cb.colorIdx];
        c.globalAlpha = 0.55;
        c.lineWidth = 2.5;
        edges.forEach(([u, v]) => {
          c.beginPath(); c.moveTo(pts[u].x, pts[u].y); c.lineTo(pts[v].x, pts[v].y); c.stroke();
        });
      });
      c.restore();
    } else if (animType === 'synthhorizon') {
      drawAuroraBase(c, theme, animProgress, 0.95);
      c.save();
      for (let i = 0; i < 14; i++) {
        const yTop = (i * 18 + (animProgress * 240)) % 250;
        const yBot = 1920 - ((i * 34 + (animProgress * 460)) % 470);
        c.globalAlpha = 0.45;
        c.strokeStyle = i % 2 === 0 ? theme.c1 : theme.c3;
        c.lineWidth = 3;
        c.beginPath(); c.moveTo(0, yTop); c.lineTo(1080, yTop); c.stroke();
        c.beginPath(); c.moveTo(0, yBot); c.lineTo(1080, yBot); c.stroke();
      }
      c.restore();
    } else if (animType === 'speedlines') {
      drawAuroraBase(c, theme, animProgress, 0.85);
      c.save();
      const total = 48;
      for (let i = 0; i < total; i++) {
        const ang = (i / total) * Math.PI * 2 + Math.sin(a1 * 3 + i) * 0.04;
        const rIn = 480 + ((animProgress * 7 + i * 0.13) % 1) * 280;
        const rOut = 1280;
        c.globalAlpha = 0.42;
        c.strokeStyle = pCols[i % 4];
        c.lineWidth = 3 + (i % 3) * 2;
        c.beginPath();
        c.moveTo(540 + Math.cos(ang) * rIn, 960 + Math.sin(ang) * rIn);
        c.lineTo(540 + Math.cos(ang) * rOut, 960 + Math.sin(ang) * rOut);
        c.stroke();
      }
      c.restore();
    } else if (animType === 'sculkspores') {
      drawAuroraBase(c, theme, animProgress, 0.72);
      for (let i = 0; i < count; i++) {
        const p = PARTICLES[i], t = (animProgress * 1.4 + p.phase) % 1;
        const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 6 + i);
        const x = p.baseX + Math.sin(t * Math.PI * 2 + i) * 35;
        const y = p.baseY + Math.cos(t * Math.PI * 2 + i) * 28;
        c.save();
        c.globalAlpha = pulse * 0.88;
        c.drawImage(glowSprites[i % 2 === 0 ? 0 : 2], x - 14, y - 14, 28, 28);
        c.restore();
      }
    }
  }

  function drawStatIcons(c, pill, statY, theme, pulseBoost, likeStyle) {
    const cx = pill.x + 34, cy = statY + AD.STAT_H / 2;
    c.save();
    if (pill.id === 'likes') {
      if (likeStyle === 'heart') {
        const s = 1 + pulseBoost * 0.08;
        c.translate(cx, cy); c.scale(s, s); c.fillStyle = theme.c3;
        c.beginPath(); c.moveTo(0, 12);
        c.bezierCurveTo(-16, 0, -16, -13, -7, -13); c.bezierCurveTo(-2, -13, 0, -8, 0, -6);
        c.bezierCurveTo(0, -8, 2, -13, 7, -13); c.bezierCurveTo(16, -13, 16, 0, 0, 12); c.fill();
      } else {
        c.fillStyle = theme.c3;
        c.beginPath(); c.moveTo(cx, cy - 15);
        c.bezierCurveTo(cx + 12, cy - 4, cx + 13, cy + 12, cx, cy + 14);
        c.bezierCurveTo(cx - 13, cy + 12, cx - 12, cy - 2, cx - 3, cy - 8);
        c.bezierCurveTo(cx - 4, cy - 2, cx, cy - 5, cx, cy - 15); c.fill();
        c.fillStyle = theme.c4; c.beginPath(); c.arc(cx, cy + 6, 4.5 + pulseBoost * 1.5, 0, Math.PI * 2); c.fill();
      }
    } else if (pill.id === 'comments') {
      c.fillStyle = theme.c1;
      AD.roundRectPath(c, cx - 14, cy - 12, 28, 20, 7); c.fill();
      c.beginPath(); c.moveTo(cx - 7, cy + 7); c.lineTo(cx - 12, cy + 15); c.lineTo(cx + 1, cy + 7); c.fill();
      c.fillStyle = '#090d18'; c.fillRect(cx - 8, cy - 5, 16, 3); c.fillRect(cx - 8, cy + 1, 11, 3);
    } else {
      c.strokeStyle = theme.c4; c.lineWidth = 3;
      c.beginPath(); c.moveTo(cx - 16, cy);
      c.quadraticCurveTo(cx, cy - 15, cx + 16, cy);
      c.quadraticCurveTo(cx, cy + 15, cx - 16, cy); c.stroke();
      c.fillStyle = theme.c1; c.beginPath(); c.arc(cx, cy, 5.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(cx + 1.5, cy - 1.5, 2, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }

  function formatNum(n) {
    return Math.floor(n).toLocaleString('en-US');
  }

  function drawStatsPillsOnBg(c, statY, theme, progress, opts) {
    const cfg = AD.COUNTER_PRESETS[opts.counterPreset] || AD.COUNTER_PRESETS.viral;
    const curve = 0.5 * progress + 0.5 * Math.pow(progress, 1.45);
    const eased = AD.clamp(curve + Math.sin(progress * Math.PI * 24) * 0.003 * progress, 0, 1);
    const likes = cfg.likeStart + (cfg.likeEnd - cfg.likeStart) * eased;
    const comments = cfg.comStart + (cfg.comEnd - cfg.comStart) * eased;
    const views = cfg.viewStart + (cfg.viewEnd - cfg.viewStart) * eased;
    const pulseBoost = Math.abs(Math.sin(progress * Math.PI * 16));
    const crossed1M = views >= 1000000;

    AD.STAT_PILLS.forEach(pill => {
      c.save();
      AD.roundRectPath(c, pill.x - 1, statY - 1, pill.w + 2, AD.STAT_H + 2, AD.STAT_R);
      const pillBg = c.createLinearGradient(pill.x, statY, pill.x + pill.w, statY + AD.STAT_H);
      pillBg.addColorStop(0, '#0f162b');
      pillBg.addColorStop(1, '#1a1538');
      c.fillStyle = pillBg;
      c.fill();

      const shineX = pill.x + ((progress * 4 + (pill.id === 'views' ? 0.3 : 0)) % 1.4) * pill.w - 40;
      const shine = c.createLinearGradient(shineX, statY, shineX + 70, statY + AD.STAT_H);
      shine.addColorStop(0, 'rgba(255,255,255,0)');
      shine.addColorStop(0.5, theme.c1 + '2c');
      shine.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = shine;
      c.fill();
      c.restore();

      drawStatIcons(c, pill, statY, theme, pulseBoost, opts.likeIconStyle);
      c.save();
      c.textBaseline = 'middle';
      const ty = statY + AD.STAT_H / 2 + 1;
      if (pill.id === 'likes') {
        c.font = '900 28px "Segoe UI", Arial, sans-serif';
        c.fillStyle = '#ffffff';
        c.fillText(formatNum(likes), pill.x + 66, ty);
      } else if (pill.id === 'comments') {
        c.font = '900 28px "Segoe UI", Arial, sans-serif';
        c.fillStyle = '#ffffff';
        c.fillText(formatNum(comments), pill.x + 66, ty);
      } else {
        c.font = '800 24px "Segoe UI", Arial, sans-serif';
        c.fillStyle = '#e2e8f0';
        c.fillText('Views', pill.x + 62, ty);
        c.font = '900 28px "Segoe UI", Arial, sans-serif';
        c.fillStyle = crossed1M ? theme.c4 : '#ffffff';
        c.fillText(formatNum(views), pill.x + 140, ty);
      }
      c.restore();
    });
  }

  function renderMascotStage(c, rig, theme, progress, durSec, opts) {
    const tSec = progress * durSec;
    const evalRes = AD.Actions.evaluate(opts.mascotAnim, progress, durSec);
    const cam = AD.Camera3D.resolveCamera(opts.cameraMode, evalRes.camOverride, tSec, durSec);

    const isFullStage = opts.stageMode === 'fullstage';
    const stageRect = isFullStage ? { x: 0, y: 0, w: 1080, h: 1920 } : { x: 0, y: 1455, w: 1080, h: 460 };
    const stageCenterX = 540;
    const stageCenterY = isFullStage ? 1180 : 1712;
    const baseRigScale = isFullStage ? 0.62 : 0.285;

    c.save();
    c.beginPath();
    c.rect(stageRect.x, stageRect.y, stageRect.w, stageRect.h);
    c.clip();

    AD.Camera3D.applyStageTransform(c, stageCenterX, stageCenterY, cam);
    c.scale(baseRigScale, baseRigScale);

    // Props behind character (like ground cracks)
    if (evalRes.propsBack && evalRes.propsBack.length) {
      evalRes.propsBack.forEach(pr => AD.UIProps.drawProp(c, pr, theme, tSec));
    }

    if (rig && rig.ready) {
      AD.Mesh25D.drawRigPose(c, rig, evalRes.pose, theme, tSec, cam);
    } else {
      AD.Mesh25D.drawFallbackBadge(c, theme);
    }

    // Props in front of character (YouTube CTA, Hacker Rigs, Speech Chips, Lasers)
    if (evalRes.propsFront && evalRes.propsFront.length) {
      evalRes.propsFront.forEach(pr => AD.UIProps.drawProp(c, pr, theme, tSec));
    }

    c.restore();
  }

  AD.Backgrounds = {
    drawFrame(c, opts, progress, durSec, keepCutoutTransparent, transparentBgOnly) {
      const theme = AD.THEMES[opts.theme] || AD.THEMES.hyper;
      ensureGlowSprites(theme);
      const { card, statY } = AD.getLayout(opts.cardLayoutMode);
      const animCycles = Math.max(1, Math.round(durSec / 20));
      const animProgress = (progress * animCycles) % 1;

      c.clearRect(0, 0, 1080, 1920);

      if (!transparentBgOnly) {
        c.fillStyle = '#04060d';
        c.fillRect(0, 0, 1080, 1920);

        drawBackgroundFX(c, opts.bgAnim, theme, animProgress, opts.particleDensity, card);

        c.save();
        c.globalAlpha = 0.28 + 0.26 * Math.sin(animProgress * Math.PI * 4);
        AD.roundRectPath(c, card.x - 2, card.y - 2, card.w + 4, card.h + 4, card.r + 2);
        c.strokeStyle = AD.makeMultiGrad(c, card.x, card.y, card.x + card.w, card.y + card.h, theme);
        c.lineWidth = 8;
        c.stroke();
        c.restore();

        if (opts.scannerToggle) {
          const perim = 2 * (card.w + card.h), d = ((animProgress * 3) % 1) * perim;
          let lx = card.x, ly = card.y;
          if (d < card.w) { lx = card.x + d; ly = card.y; }
          else if (d < card.w + card.h) { lx = card.x + card.w; ly = card.y + (d - card.w); }
          else if (d < 2 * card.w + card.h) { lx = card.x + card.w - (d - card.w - card.h); ly = card.y + card.h; }
          else { lx = card.x; ly = card.y + card.h - (d - 2 * card.w - card.h); }
          c.save();
          c.drawImage(glowSprites[0], lx - 32, ly - 32, 64, 64);
          c.drawImage(glowSprites[3], lx - 18, ly - 18, 36, 36);
          c.restore();
        }

        drawStatsPillsOnBg(c, statY, theme, progress, opts);
      }

      if (opts.mascotToggle) {
        renderMascotStage(c, opts.rig, theme, progress, durSec, opts);
      }

      if (keepCutoutTransparent && !transparentBgOnly) {
        c.save();
        c.globalCompositeOperation = 'destination-out';
        c.fillStyle = '#000000';
        AD.roundRectPath(c, AD.VID.x, AD.VID.y, AD.VID.w, AD.VID.h, AD.VID.r);
        c.fill();
        c.restore();
      }
    }
  };
})(window.ArmourDillo);