window.ArmourDillo = window.ArmourDillo || {};

(function (AD) {
  /**
   * Draws an exact sliced PNG part using multi-strip 2.5D perspective warping.
   * Gives genuine curved 3D yaw turn, pitch foreshortening, sinusoidal wave/bend
   * (tail ripples, tuck squash), and zero flat cardboard rotation!
   */
  function drawStrippedPart(ctx, img, box, pivotX, pivotY, opts) {
    if (!img || !box || box.w <= 1 || box.h <= 1) return;

    const strips = opts.strips || 10;
    const axis = opts.axis || 'y'; // 'y' = horizontal strips, 'x' = vertical strips
    const yaw = opts.yaw || 0;
    const pitch = opts.pitch || 0;
    const bend = opts.bend || 0;
    const waveAmp = opts.waveAmp || 0;
    const waveFreq = opts.waveFreq || 0;
    const wavePhase = opts.wavePhase || 0;
    const squashX = opts.squashX || 1;
    const squashY = opts.squashY || 1;

    const relX = box.x - pivotX;
    const relY = box.y - pivotY;
    const cosYaw = Math.max(0.28, Math.cos(yaw));
    const cosPitch = Math.max(0.32, Math.cos(pitch));

    ctx.save();
    ctx.scale(squashX, squashY);

    if (axis === 'y') {
      const sliceH = box.h / strips;
      const srcSliceH = img.height / strips;
      for (let i = 0; i < strips; i++) {
        const t = (i + 0.5) / strips;
        const sy = i * srcSliceH;
        const sh = (i === strips - 1) ? (img.height - sy) : srcSliceH + 0.7;

        // Perspective taper from pitch & cylindrical yaw shift
        const perspScale = (1 + (t - 0.5) * Math.sin(pitch) * 0.34) * cosYaw;
        const cylinderShift = Math.sin(yaw) * Math.sin(t * Math.PI) * (box.w * 0.14);
        const curveBend = bend * (1 - t) * (1 - t) + Math.sin(t * waveFreq + wavePhase) * waveAmp * (1 - t);

        const dw = box.w * perspScale;
        const dh = sliceH * cosPitch + 0.9;
        const dx = relX * perspScale + (box.w * perspScale - dw) * 0.5 + cylinderShift + curveBend;
        const dy = (relY + i * sliceH) * cosPitch;

        ctx.drawImage(img, 0, sy, img.width, sh, dx, dy, dw, dh);
      }
    } else {
      const sliceW = box.w / strips;
      const srcSliceW = img.width / strips;
      for (let i = 0; i < strips; i++) {
        // t=1 at tail base (right side), t=0 at tail tip (left side)
        const t = (i + 0.5) / strips;
        const tipWeight = Math.pow(1 - t, 1.35);
        const sx = i * srcSliceW;
        const sw = (i === strips - 1) ? (img.width - sx) : srcSliceW + 0.7;

        const dyShift = bend * tipWeight + Math.sin(t * waveFreq + wavePhase) * waveAmp * tipWeight;
        const dx = relX + i * sliceW;
        const dy = relY + dyShift;

        ctx.drawImage(img, sx, 0, sw, img.height, dx, dy, sliceW + 0.8, box.h);
      }
    }
    ctx.restore();
  }

  function drawArticulatedArm(ctx, rig, shoulder, elbow, hand, theme, flipX) {
    const armImg = rig.parts.forearm_armor;
    const gloveImg = rig.parts.glove_hand;

    // Upper sleeve (shaded dark hoodie fabric matching exact character palette)
    const ang1 = Math.atan2(elbow.y - shoulder.y, elbow.x - shoulder.x);
    const len1 = Math.hypot(elbow.x - shoulder.x, elbow.y - shoulder.y);
    ctx.save();
    ctx.translate(shoulder.x, shoulder.y);
    ctx.rotate(ang1);
    const sleeveG = ctx.createLinearGradient(0, -34, 0, 34);
    sleeveG.addColorStop(0, '#1e2b4d');
    sleeveG.addColorStop(0.55, '#0b1021');
    sleeveG.addColorStop(1, '#04060d');
    AD.roundRectPath(ctx, -18, -32, len1 + 26, 64, 28);
    ctx.fillStyle = sleeveG;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = theme.c1;
    ctx.stroke();
    ctx.restore();

    // Forearm metallic armor plate extracted directly from character PNG
    const ang2 = Math.atan2(hand.y - elbow.y, hand.x - elbow.x);
    const len2 = Math.hypot(hand.x - elbow.x, hand.y - elbow.y);
    ctx.save();
    ctx.translate(elbow.x, elbow.y);
    ctx.rotate(ang2);
    if (armImg) {
      const targetLen = Math.max(120, len2 + 24);
      ctx.save();
      if (flipX) ctx.scale(1, -1);
      ctx.drawImage(armImg, -14, -40, targetLen, 80);
      ctx.restore();
    } else {
      AD.roundRectPath(ctx, -10, -28, len2 + 12, 56, 22);
      ctx.fillStyle = '#475569';
      ctx.fill();
    }

    // Gloved hand / fist extracted from exact PNG
    ctx.translate(len2, 0);
    if (gloveImg) {
      ctx.save();
      if (flipX) ctx.scale(1, -1);
      ctx.drawImage(gloveImg, -28, -38, 86, 76);
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(10, 0, 28, 0, Math.PI * 2);
      ctx.fillStyle = '#090d18';
      ctx.fill();
    }
    ctx.restore();
  }

  function drawVisorFX(ctx, visorImg, box, pivotX, pivotY, pose, theme, tSec) {
    if (!visorImg || !box) return;
    const dx = box.x - pivotX;
    const dy = box.y - pivotY;
    const mode = pose.visorMode || 'glint';

    ctx.save();
    // Base vibrant visor glow layer
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = mode === 'rage' ? 0.95 : 0.55;
    ctx.drawImage(visorImg, dx, dy, box.w, box.h);

    // Build visor clip path over the exact visor bounding region
    ctx.beginPath();
    ctx.rect(dx, dy, box.w, box.h);
    ctx.clip();

    if (mode === 'rage') {
      const pulse = 0.65 + 0.35 * Math.sin(tSec * 24);
      const rg = ctx.createLinearGradient(dx, dy, dx + box.w, dy + box.h);
      rg.addColorStop(0, `rgba(255, 20, 60, ${pulse})`);
      rg.addColorStop(0.5, `rgba(255, 214, 10, ${pulse * 0.9})`);
      rg.addColorStop(1, `rgba(255, 0, 80, ${pulse})`);
      ctx.fillStyle = rg;
      ctx.fillRect(dx, dy, box.w, box.h);
    } else if (mode === 'hacker') {
      // Live scrolling Matrix / code glyphs reflected across exact visor surface!
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(0, 255, 170, 0.25)';
      ctx.fillRect(dx, dy, box.w, box.h);
      ctx.font = 'bold 20px Consolas, monospace';
      ctx.fillStyle = '#5effb8';
      const cols = 7;
      for (let c = 0; c < cols; c++) {
        const cx = dx + 14 + c * 33;
        const scroll = ((tSec * 160 + c * 41) % (box.h + 40)) - 20;
        const glyph = ((Math.floor(tSec * 12) + c * 3) % 2 === 0) ? '10' : '01';
        ctx.fillText(glyph, cx, dy + scroll);
      }
    } else {
      // Dynamic cyber lens reflection sweep
      const sweep = ((tSec * 0.85) % 1.8) - 0.4;
      const sx = dx + sweep * box.w;
      const sg = ctx.createLinearGradient(sx - 55, dy, sx + 55, dy + box.h);
      sg.addColorStop(0, 'rgba(255,255,255,0)');
      sg.addColorStop(0.5, 'rgba(255,255,255,0.75)');
      sg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(dx, dy, box.w, box.h);
    }
    ctx.restore();
  }

  function drawHeadphoneFX(ctx, hpImg, box, pivotX, pivotY, pose, theme, tSec) {
    if (!hpImg || !box) return;
    const pulse = pose.hpPulse || (0.35 + 0.25 * Math.sin(tSec * 7));
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = AD.clamp(pulse, 0, 1);
    ctx.shadowColor = theme.c1;
    ctx.shadowBlur = 26;
    ctx.drawImage(hpImg, box.x - pivotX, box.y - pivotY, box.w, box.h);
    ctx.restore();
  }

  function drawSingleRigInstance(ctx, rig, pose, theme, tSec, cam) {
    const p = rig.pivots;
    const b = rig.boxes;
    const imgs = rig.parts;
    const flipX = pose.facingLeft ? -1 : 1;
    const yawTotal = (pose.bodyYaw || 0) + (cam ? cam.yaw * 0.65 : 0);
    const pitchTotal = (pose.bodyPitch || 0) + (cam ? cam.pitch * 0.65 : 0);

    ctx.save();
    ctx.translate(pose.x || 0, pose.y || 0);
    ctx.scale(flipX, 1);
    ctx.rotate(pose.wholeRot || 0);
    ctx.scale(pose.scaleX || 1, pose.scaleY || 1);

    // Character root moves relative to pelvis pivot (530, 875)
    const rootX = p.pelvis.x;
    const rootY = p.pelvis.y;
    ctx.translate(pose.pelvisOffsetX || 0, pose.pelvisOffsetY || 0);

    // 1. Armored Tail (drawn behind hips, 10-strip sinusoidal whip)
    ctx.save();
    ctx.translate(p.tail.x - rootX, p.tail.y - rootY);
    ctx.rotate(pose.tailRot || 0);
    drawStrippedPart(ctx, imgs.tail, b.tail, p.tail.x, p.tail.y, {
      strips: 10,
      axis: 'x',
      bend: pose.tailBend || 0,
      waveAmp: pose.tailWaveAmp !== undefined ? pose.tailWaveAmp : 14,
      waveFreq: 3.5,
      wavePhase: tSec * (pose.tailWaveSpeed || 4.2)
    });
    ctx.restore();

    // 2. Left & Right Articulated Legs + Sneakers (with ankle counter-rotation to stay flat on floor!)
    const drawLegBranch = (legImg, legBox, footImg, footBox, hipPiv, footPiv, hipRot, kneeLift, footRot) => {
      ctx.save();
      ctx.translate(hipPiv.x - rootX, hipPiv.y - rootY + (kneeLift || 0));
      ctx.rotate(hipRot || 0);
      drawStrippedPart(ctx, legImg, legBox, hipPiv.x, hipPiv.y, {
        strips: 6, axis: 'y', yaw: yawTotal * 0.6, pitch: pitchTotal * 0.6
      });
      ctx.save();
      ctx.translate(footPiv.x - hipPiv.x, footPiv.y - hipPiv.y);
      ctx.rotate(footRot !== undefined ? footRot : -(hipRot || 0));
      drawStrippedPart(ctx, footImg, footBox, footPiv.x, footPiv.y, {
        strips: 5, axis: 'y', yaw: yawTotal * 0.5, pitch: pitchTotal * 0.8
      });
      ctx.restore();
      ctx.restore();
    };

    // Draw back leg first depending on facing/walk
    drawLegBranch(
      imgs.leg_left, b.leg_left, imgs.foot_left, b.foot_left,
      p.legL, p.footL, pose.legLRot, pose.legLLift, pose.footLRot
    );
    drawLegBranch(
      imgs.leg_right, b.leg_right, imgs.foot_right, b.foot_right,
      p.legR, p.footR, pose.legRRot, pose.legRLift, pose.footRRot
    );

    // 3. Cargo Pants Hips
    ctx.save();
    ctx.translate(p.hips.x - rootX, p.hips.y - rootY);
    ctx.rotate(pose.hipsRot || 0);
    drawStrippedPart(ctx, imgs.hips, b.hips, p.hips.x, p.hips.y, {
      strips: 8, axis: 'y', yaw: yawTotal * 0.85, pitch: pitchTotal * 0.7
    });
    ctx.restore();

    // 4. Upper Body Branch (Torso + Arms + Head) pivoted at waist (p.torso)
    ctx.save();
    ctx.translate(p.torso.x - rootX, p.torso.y - rootY);
    ctx.rotate(pose.torsoRot || 0);

    const torsoImg = pose.useOpenArms ? (imgs.torso_open || imgs.torso) : imgs.torso;
    const torsoBox = pose.useOpenArms ? (b.torso_open || b.torso) : b.torso;

    drawStrippedPart(ctx, torsoImg, torsoBox, p.torso.x, p.torso.y, {
      strips: 10,
      axis: 'y',
      yaw: yawTotal,
      pitch: pitchTotal,
      squashX: pose.torsoSquashX || 1,
      squashY: pose.torsoSquashY || 1
    });

    // Back Open Arm (if using open arms, e.g., left arm behind torso when pointing right)
    if (pose.useOpenArms && pose.armL) {
      const shL = { x: p.shoulderL.x - p.torso.x, y: p.shoulderL.y - p.torso.y };
      const elL = { x: shL.x + pose.armL.elbowX, y: shL.y + pose.armL.elbowY };
      const haL = { x: elL.x + pose.armL.handX,  y: elL.y + pose.armL.handY };
      drawArticulatedArm(ctx, rig, shL, elL, haL, theme, true);
    }

    // Crossed Arms layer (for Hero, Idle, Backflip, Shock, etc. — exact original crossed arms!)
    if (!pose.useOpenArms && imgs.arms_crossed) {
      drawStrippedPart(ctx, imgs.arms_crossed, b.arms_crossed, p.torso.x, p.torso.y, {
        strips: 6, axis: 'y', yaw: yawTotal, pitch: pitchTotal
      });
    }

    // 5. Head Branch (pivoted at neck p.head)
    ctx.save();
    ctx.translate(p.head.x - p.torso.x, p.head.y - p.torso.y);
    ctx.rotate(pose.headRot || 0);
    const headYaw = yawTotal + (pose.headYaw || 0);
    const headPitch = pitchTotal + (pose.headPitch || 0);
    drawStrippedPart(ctx, imgs.head, b.head, p.head.x, p.head.y, {
      strips: 10, axis: 'y', yaw: headYaw, pitch: headPitch
    });
    drawHeadphoneFX(ctx, imgs.headphone_glow, b.headphone_glow, p.head.x, p.head.y, pose, theme, tSec);
    drawVisorFX(ctx, imgs.visor_glow, b.visor_glow, p.head.x, p.head.y, pose, theme, tSec);
    ctx.restore();

    // Front Open Arm (drawn in front of torso/chest!)
    if (pose.useOpenArms && pose.armR) {
      const shR = { x: p.shoulderR.x - p.torso.x, y: p.shoulderR.y - p.torso.y };
      const elR = { x: shR.x + pose.armR.elbowX, y: shR.y + pose.armR.elbowY };
      const haR = { x: elR.x + pose.armR.handX,  y: elR.y + pose.armR.handY };
      drawArticulatedArm(ctx, rig, shR, elR, haR, theme, false);
    }

    ctx.restore(); // end torso branch
    ctx.restore(); // end root
  }

  AD.Mesh25D = {
    drawRigPose(ctx, rig, pose, theme, tSec, cam) {
      if (!rig || !rig.ready) return;

      // Ground neon contact shadow (stays at floor level y = +625 in character space)
      const shadowScale = AD.clamp(1 - Math.abs(pose.pelvisOffsetY || 0) / 700, 0.35, 1.15);
      const sx = pose.x || 0;
      const sy = 622; // Ground relative to pelvis y=875 -> floor y=1502 (~627px below pelvis)
      ctx.save();
      const shG = ctx.createRadialGradient(sx, sy, 20, sx, sy, 310 * shadowScale);
      shG.addColorStop(0, theme.c1 + '88');
      shG.addColorStop(0.55, theme.c3 + '33');
      shG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = shG;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 310 * shadowScale, 46 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Optional motion-blur / cyber afterimage ghost trail
      if (pose.ghostTrails && pose.ghostTrails.length) {
        for (let g = 0; g < pose.ghostTrails.length; g++) {
          const gp = pose.ghostTrails[g];
          ctx.save();
          ctx.globalAlpha = gp.alpha || 0.22;
          ctx.filter = `drop-shadow(0 0 18px ${theme.c1})`;
          drawSingleRigInstance(ctx, rig, gp, theme, tSec, cam);
          ctx.restore();
        }
      }

      // Main exact character with rim glow
      ctx.save();
      ctx.globalAlpha = pose.alpha !== undefined ? pose.alpha : 1;
      if (pose.rimGlow !== false) {
        ctx.shadowColor = pose.visorMode === 'rage' ? '#ff003c' : theme.c1;
        ctx.shadowBlur = pose.rimBlur || 24;
      }
      drawSingleRigInstance(ctx, rig, pose, theme, tSec, cam);
      ctx.restore();
    },

    drawFallbackBadge(ctx, theme) {
      ctx.save();
      AD.roundRectPath(ctx, -290, -110, 580, 220, 24);
      ctx.fillStyle = '#0c1324';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = theme.c1;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 34px "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('UPLOAD EXACT MASCOT PNG', 0, -26);
      ctx.fillStyle = theme.accent;
      ctx.font = '700 24px "Segoe UI", Arial, sans-serif';
      ctx.fillText('Auto-slices 14 2.5D layers in 0.4s!', 0, 30);
      ctx.restore();
    }
  };
})(window.ArmourDillo);