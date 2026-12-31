window.ArmourDillo = window.ArmourDillo || {};

(function (AD) {
  function drawYouTubeCTA(ctx, prop, theme, tSec) {
    const x = prop.x || 0;
    const y = prop.y || 0;
    const scale = prop.scale || 1;
    const subDone = !!prop.subscribed;
    const likeSurge = prop.likeFlash || 0;
    const bellRing = prop.bellPulse || 0;
    const smashImpact = prop.smashImpact || 0;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Outer glass dock
    const w = 980, h = 152;
    AD.roundRectPath(ctx, -w / 2, -h / 2, w, h, 36);
    const bgG = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
    bgG.addColorStop(0, 'rgba(13, 18, 34, 0.96)');
    bgG.addColorStop(1, 'rgba(22, 14, 38, 0.96)');
    ctx.fillStyle = bgG;
    ctx.shadowColor = smashImpact > 0 ? '#ffffff' : theme.c1;
    ctx.shadowBlur = 28 + smashImpact * 30;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = AD.makeMultiGrad(ctx, -w / 2, -h / 2, w / 2, h / 2, theme);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // 1. LIKE PILL (Left)
    const lx = -310, lw = 250, lh = 96;
    ctx.save();
    ctx.translate(lx, 0);
    ctx.scale(1 + likeSurge * 0.14, 1 + likeSurge * 0.14);
    AD.roundRectPath(ctx, -lw / 2, -lh / 2, lw, lh, 48);
    ctx.fillStyle = likeSurge > 0.2 ? theme.c1 + '44' : '#182238';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = likeSurge > 0.2 ? theme.c1 : '#334155';
    ctx.stroke();
    ctx.font = '900 34px "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = likeSurge > 0.2 ? '#7dd3fc' : '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const likesCount = Math.round(124800 + (prop.likeIncrement || 0));
    ctx.fillText('👍 ' + Math.floor(likesCount / 1000) + 'K', 0, 2);
    ctx.restore();

    // 2. BELL PILL (Middle)
    const bx = -105, br = 48;
    ctx.save();
    ctx.translate(bx, 0);
    const bellRot = Math.sin(tSec * 42) * bellRing * 0.35;
    ctx.rotate(bellRot);
    ctx.scale(1 + bellRing * 0.15, 1 + bellRing * 0.15);
    ctx.beginPath();
    ctx.arc(0, 0, br, 0, Math.PI * 2);
    ctx.fillStyle = bellRing > 0.1 ? theme.c4 + '44' : '#182238';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = bellRing > 0.1 ? theme.c4 : '#334155';
    ctx.stroke();
    ctx.font = '900 40px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🔔', 0, 2);
    if (bellRing > 0.1) {
      ctx.strokeStyle = theme.c4;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, br + 14 + Math.sin(tSec * 25) * 6, -0.7, 0.7);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, br + 14 + Math.sin(tSec * 25) * 6, Math.PI - 0.7, Math.PI + 0.7);
      ctx.stroke();
    }
    ctx.restore();

    // 3. SUBSCRIBE / SUBSCRIBED BUTTON (Right)
    const sx = 225, sw = 440, sh = 102;
    ctx.save();
    ctx.translate(sx, 0);
    const popScale = 1 + smashImpact * 0.16;
    ctx.scale(popScale, popScale);
    AD.roundRectPath(ctx, -sw / 2, -sh / 2, sw, sh, 51);
    if (subDone) {
      const subG = ctx.createLinearGradient(-sw / 2, 0, sw / 2, 0);
      subG.addColorStop(0, theme.c1);
      subG.addColorStop(1, theme.c2);
      ctx.fillStyle = subG;
      ctx.shadowColor = theme.c1;
      ctx.shadowBlur = 24;
    } else {
      ctx.fillStyle = '#e11d48';
      ctx.shadowColor = '#fb7185';
      ctx.shadowBlur = 20;
    }
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    ctx.fillStyle = subDone ? '#050814' : '#ffffff';
    ctx.font = '900 38px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(subDone ? 'SUBSCRIBED ✓' : 'SUBSCRIBE', 0, 2);
    ctx.restore();

    // Impact Shockwave & Floating "+1 SUB" Particles
    if (smashImpact > 0.05) {
      ctx.save();
      ctx.globalAlpha = smashImpact;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6 * smashImpact;
      const rad = (1 - smashImpact) * 260 + 40;
      ctx.beginPath();
      ctx.arc(sx, 0, rad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (prop.popups && prop.popups.length) {
      prop.popups.forEach(pp => {
        ctx.save();
        ctx.globalAlpha = AD.clamp(pp.alpha, 0, 1);
        ctx.font = '900 34px "Segoe UI", Arial, sans-serif';
        ctx.fillStyle = pp.col || theme.c4;
        ctx.textAlign = 'center';
        ctx.fillText(pp.text, pp.x, pp.y);
        ctx.restore();
      });
    }

    ctx.restore();
  }

  function drawHackerRig(ctx, prop, theme, tSec) {
    const x = prop.x || 0;
    const y = prop.y || 0;
    const alpha = prop.alpha !== undefined ? prop.alpha : 1;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);

    // 1. Floating 3-Panel Curved Holographic Screens above hands
    const panels = [
      { ox: -470, oy: -250, w: 300, h: 210, rot: -0.14, title: 'COORDS TRACKER', mode: 'radar' },
      { ox: 0,    oy: -290, w: 350, h: 230, rot: 0,     title: '1,000 IQ OVERRIDE', mode: 'cube' },
      { ox: 470,  oy: -250, w: 300, h: 210, rot: 0.14,  title: 'SMP LOGS // LIVE', mode: 'code' }
    ];

    panels.forEach((pn, idx) => {
      ctx.save();
      ctx.translate(pn.ox, pn.oy + Math.sin(tSec * 3.5 + idx) * 10);
      ctx.rotate(pn.rot);
      AD.roundRectPath(ctx, -pn.w / 2, -pn.h / 2, pn.w, pn.h, 18);
      ctx.fillStyle = 'rgba(5, 18, 28, 0.86)';
      ctx.shadowColor = theme.c1;
      ctx.shadowBlur = 22;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 3;
      ctx.strokeStyle = idx === 1 ? theme.c4 : theme.c1;
      ctx.stroke();

      // Header bar
      ctx.fillStyle = idx === 1 ? theme.c4 : theme.c1;
      ctx.font = '900 20px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(pn.title, 0, -pn.h / 2 + 26);

      if (pn.mode === 'radar') {
        ctx.strokeStyle = '#22c55e88';
        ctx.lineWidth = 2;
        [26, 52].forEach(r => {
          ctx.beginPath(); ctx.arc(0, 18, r, 0, Math.PI * 2); ctx.stroke();
        });
        const ang = tSec * 4.5;
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(Math.cos(ang) * 58, 18 + Math.sin(ang) * 58); ctx.stroke();
      } else if (pn.mode === 'cube') {
        // Rotating 3D wireframe Minecraft block
        const a = tSec * 2.2;
        const s = 44;
        const pts = [];
        for (let k = 0; k < 8; k++) {
          const px = (k & 1 ? 1 : -1) * s;
          const py = (k & 2 ? 1 : -1) * s;
          const pz = (k & 4 ? 1 : -1) * s;
          const rx = px * Math.cos(a) - pz * Math.sin(a);
          const rz = px * Math.sin(a) + pz * Math.cos(a);
          const pScale = 220 / (220 + rz);
          pts.push({ x: rx * pScale, y: 18 + py * pScale });
        }
        const edges = [[0,1],[1,3],[3,2],[2,0],[4,5],[5,7],[7,6],[6,4],[0,4],[1,5],[2,6],[3,7]];
        ctx.strokeStyle = theme.c1;
        ctx.lineWidth = 3;
        edges.forEach(([u, v]) => {
          ctx.beginPath(); ctx.moveTo(pts[u].x, pts[u].y); ctx.lineTo(pts[v].x, pts[v].y); ctx.stroke();
        });
      } else {
        ctx.fillStyle = '#4ade80';
        ctx.font = 'bold 17px Consolas, monospace';
        ctx.textAlign = 'left';
        const lines = ['> BREACH_BASE: OK', '> TNT_ARMED: TRUE', '> IQ_SCORE: 1000+', '> ESCAPE: LOCKED'];
        for (let l = 0; l < lines.length; l++) {
          const off = (Math.floor(tSec * 6) + l) % lines.length;
          ctx.fillText(lines[off], -pn.w / 2 + 18, -32 + l * 32);
        }
      }
      ctx.restore();
    });

    // 2. Tilted Holographic Neon Keyboard in front of Armadillo's typing hands
    ctx.save();
    ctx.translate(0, 145);
    ctx.beginPath();
    ctx.moveTo(-360, -52);
    ctx.lineTo(360, -52);
    ctx.lineTo(435, 58);
    ctx.lineTo(-435, 58);
    ctx.closePath();
    ctx.fillStyle = 'rgba(6, 22, 34, 0.88)';
    ctx.shadowColor = theme.c1;
    ctx.shadowBlur = 24;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = theme.c1;
    ctx.stroke();

    // Animated flashing holographic keys
    const rows = 3, cols = 12;
    for (let r = 0; r < rows; r++) {
      const rowT = (r + 0.5) / rows;
      const ky = -38 + rowT * 84;
      const halfSpan = 335 + rowT * 60;
      for (let c = 0; c < cols; c++) {
        const kx = -halfSpan + (c + 0.5) * ((halfSpan * 2) / cols);
        const lit = ((Math.floor(tSec * 24) + r * 5 + c * 7) % 11) === 0;
        ctx.fillStyle = lit ? '#ffffff' : (c % 2 === 0 ? theme.c1 + '66' : theme.c2 + '55');
        ctx.fillRect(kx - 18, ky - 9, 36, 18);
      }
    }
    ctx.restore();
    ctx.restore();
  }

  function drawLaserBeams(ctx, prop, theme, tSec) {
    const ox = prop.originX || 0;
    const oy = prop.originY || 0;
    const power = prop.power || 1;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const spread = prop.spread || 52;
    [-spread, spread].forEach((dx, idx) => {
      const tx = ox + dx * 6.5 + Math.sin(tSec * 30 + idx) * 28;
      const ty = oy - 680;
      ctx.strokeStyle = '#ff003c';
      ctx.lineWidth = 28 * power;
      ctx.lineCap = 'round';
      ctx.shadowColor = '#ff003c';
      ctx.shadowBlur = 40;
      ctx.beginPath(); ctx.moveTo(ox + dx * 0.4, oy); ctx.lineTo(tx, ty); ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 9 * power;
      ctx.beginPath(); ctx.moveTo(ox + dx * 0.4, oy); ctx.lineTo(tx, ty); ctx.stroke();
    });
    ctx.restore();
  }

  function drawGroundCrack(ctx, prop, theme) {
    const x = prop.x || 0;
    const y = prop.y || 0;
    const alpha = prop.alpha !== undefined ? prop.alpha : 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = prop.col || theme.c1;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.shadowColor = prop.col || theme.c1;
    ctx.shadowBlur = 22;
    const spokes = [
      [[0, 0], [-140, -35], [-260, -10]],
      [[0, 0], [150, -30], [280, 12]],
      [[0, 0], [-190, 42], [-340, 28]],
      [[0, 0], [175, 45], [320, 32]],
      [[0, 0], [-40, 62], [-95, 92]],
      [[0, 0], [65, 66], [130, 95]]
    ];
    spokes.forEach(path => {
      ctx.beginPath();
      ctx.moveTo(path[0][0], path[0][1]);
      for (let i = 1; i < path.length; i++) ctx.lineTo(path[i][0], path[i][1]);
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawWOrLSlate(ctx, prop, theme, tSec) {
    const x = prop.x || 0;
    const y = prop.y || 0;
    const flip = Math.cos(tSec * 5.2);
    const showW = flip >= 0;
    const wScale = Math.max(0.14, Math.abs(flip));
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(wScale, 1);
    AD.roundRectPath(ctx, -230, -76, 460, 152, 26);
    ctx.fillStyle = '#090e1c';
    ctx.shadowColor = showW ? theme.c1 : theme.c3;
    ctx.shadowBlur = 28;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = showW ? theme.c1 : theme.c3;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 54px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(showW ? '🔥 W PLAY' : '💀 L MOMENT', 0, 2);
    ctx.restore();
  }

  function drawCrownHolo(ctx, prop, tSec) {
    const x = prop.x || 0;
    const y = prop.y || 0;
    const spin = Math.cos(tSec * 3.4);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(Math.max(0.25, Math.abs(spin)), 1);
    ctx.fillStyle = '#ffd60a';
    ctx.shadowColor = '#ffd60a';
    ctx.shadowBlur = 32;
    ctx.beginPath();
    ctx.moveTo(-78, 36);
    ctx.lineTo(-92, -36);
    ctx.lineTo(-36, 4);
    ctx.lineTo(0, -56);
    ctx.lineTo(36, 4);
    ctx.lineTo(92, -36);
    ctx.lineTo(78, 36);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.restore();
  }

  function drawPopcornBucket(ctx, prop, tSec) {
    const x = prop.x || 0;
    const y = prop.y || 0;
    ctx.save();
    ctx.translate(x, y);
    // Bucket body
    ctx.beginPath();
    ctx.moveTo(-64, -45); ctx.lineTo(64, -45);
    ctx.lineTo(48, 86); ctx.lineTo(-48, 86); ctx.closePath();
    ctx.fillStyle = '#e11d48';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-34, -45, 20, 130);
    ctx.fillRect(14, -45, 20, 130);
    ctx.lineWidth = 4; ctx.strokeStyle = '#090d16'; ctx.stroke();

    // Kernels + animated flying kernel arc
    const kernels = [[-36, -54], [-10, -68], [22, -62], [42, -48], [0, -82]];
    kernels.forEach(([kx, ky]) => {
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(kx, ky, 18, 0, Math.PI * 2); ctx.fill();
    });
    const arcT = (tSec * 2.1) % 1;
    const fx = Math.sin(arcT * Math.PI) * 70;
    const fy = -75 - Math.sin(arcT * Math.PI) * 145;
    ctx.fillStyle = '#fef08a';
    ctx.beginPath(); ctx.arc(fx, fy, 15, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawSpeechChip(ctx, prop, theme) {
    const x = prop.x || 0;
    const y = prop.y || 0;
    const txt = prop.text || '';
    if (!txt) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(prop.rot || 0);
    ctx.font = '900 40px "Segoe UI", Arial, sans-serif';
    const w = ctx.measureText(txt).width + 64;
    AD.roundRectPath(ctx, -w / 2, -38, w, 76, 22);
    ctx.fillStyle = '#090e1c';
    ctx.shadowColor = prop.col || theme.c1;
    ctx.shadowBlur = 22;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 4;
    ctx.strokeStyle = prop.col || theme.c1;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(txt, 0, 2);
    ctx.restore();
  }

  AD.UIProps = {
    drawProp(ctx, prop, theme, tSec) {
      if (!prop) return;
      switch (prop.type) {
        case 'youtube_cta':    drawYouTubeCTA(ctx, prop, theme, tSec); break;
        case 'hacker_rig':     drawHackerRig(ctx, prop, theme, tSec); break;
        case 'laser_beams':    drawLaserBeams(ctx, prop, theme, tSec); break;
        case 'ground_crack':   drawGroundCrack(ctx, prop, theme); break;
        case 'w_or_l_slate':   drawWOrLSlate(ctx, prop, theme, tSec); break;
        case 'crown_holo':     drawCrownHolo(ctx, prop, tSec); break;
        case 'popcorn_bucket': drawPopcornBucket(ctx, prop, tSec); break;
        case 'speech_chip':    drawSpeechChip(ctx, prop, theme); break;
      }
    }
  };
})(window.ArmourDillo);