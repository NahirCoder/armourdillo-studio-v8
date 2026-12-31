window.ArmourDillo = window.ArmourDillo || {};

(function (AD) {
  const DIRECTOR_SEQ = [
    { id: 'point_up_hook',    dur: 3.5, cam: 'hero_closeup' },
    { id: 'sub_smash',        dur: 4.5, cam: 'full_stage' },
    { id: 'hacker_1000iq',    dur: 4.5, cam: 'visor_extreme' },
    { id: 'backflip_3d',      dur: 3.5, cam: 'dutch_action' },
    { id: 'like_bell_combo',  dur: 4.0, cam: 'full_stage' },
    { id: 'crown_flex_aura',  dur: 3.5, cam: 'low_angle' },
    { id: 'cyber_dash_blitz', dur: 3.0, cam: 'dutch_action' },
    { id: 'w_or_l_debate',    dur: 3.5, cam: 'full_stage' }
  ];

  function basePose(tSec) {
    const breathe = Math.sin(tSec * 2.8);
    return {
      x: 0,
      y: 0,
      wholeRot: 0,
      scaleX: 1,
      scaleY: 1,
      pelvisOffsetX: 0,
      pelvisOffsetY: breathe * 12,
      bodyYaw: Math.sin(tSec * 1.1) * 0.12,
      bodyPitch: 0,
      torsoRot: breathe * 0.015,
      torsoSquashX: 1 - breathe * 0.012,
      torsoSquashY: 1 + breathe * 0.012,
      hipsRot: 0,
      headRot: Math.sin(tSec * 2.1) * 0.03,
      headYaw: Math.sin(tSec * 1.6) * 0.14,
      headPitch: Math.cos(tSec * 2.0) * 0.04,
      tailRot: 0,
      tailBend: 0,
      tailWaveAmp: 16,
      tailWaveSpeed: 4.2,
      legLRot: 0,
      legRRot: 0,
      legLLift: 0,
      legRLift: 0,
      useOpenArms: false,
      visorMode: 'glint',
      alpha: 1
    };
  }

  function evaluateSingleAction(actionId, actT, tSec, durSec) {
    const pose = basePose(tSec);
    const propsBack = [];
    const propsFront = [];
    let camOverride = null;

    if (actionId === 'sub_smash') {
      // Phase 1: Walk in / ready -> Phase 2: Jump & Slam SUBSCRIBE button -> Phase 3: SUBSCRIBED flip + celebration
      pose.useOpenArms = true;
      pose.x = -340;
      const p = actT;
      let subDone = false;
      let impact = 0;

      if (p < 0.25) {
        const k = AD.smoothstep(p / 0.25);
        pose.x = AD.lerp(-650, -290, k);
        pose.bodyYaw = 0.25;
        pose.legLRot = Math.sin(tSec * 16) * 0.22;
        pose.legRRot = -Math.sin(tSec * 16) * 0.22;
        pose.armL = { elbowX: 80, elbowY: 95, handX: 110, handY: -10 };
        pose.armR = { elbowX: 70, elbowY: 75, handX: 120, handY: -30 };
      } else if (p < 0.52) {
        const k = (p - 0.25) / 0.27;
        const jumpArc = Math.sin(k * Math.PI);
        pose.x = AD.lerp(-290, -100, k);
        pose.pelvisOffsetY = -jumpArc * 260;
        pose.wholeRot = jumpArc * 0.14;
        pose.armR = { elbowX: 90, elbowY: -120 * jumpArc + 40, handX: 165, handY: -80 + k * 210 };
        pose.armL = { elbowX: -65, elbowY: 60, handX: -45, handY: 70 };
        pose.legLRot = -0.25 * jumpArc;
        pose.legRRot = 0.3 * jumpArc;
      } else if (p < 0.68) {
        subDone = true;
        const k = (p - 0.52) / 0.16;
        impact = Math.max(0, 1 - k * 1.4);
        pose.x = -120;
        pose.pelvisOffsetY = (1 - impact) * 20;
        pose.torsoSquashX = 1 + impact * 0.14;
        pose.torsoSquashY = 1 - impact * 0.12;
        pose.armR = { elbowX: 110, elbowY: 60, handX: 175, handY: 110 };
        pose.armL = { elbowX: -85, elbowY: -40, handX: -55, handY: -90 };
        camOverride = { shakeAmp: impact * 24, zoom: 1.12, panX: 40, panY: 10, blendWeight: 0.75 };
      } else {
        subDone = true;
        pose.x = -260;
        pose.useOpenArms = false; // crosses arms like a boss!
        pose.bodyYaw = 0.22;
        pose.headPitch = -0.06;
        camOverride = { zoom: 1.28, panX: -120, panY: 70, blendWeight: 0.6 };
      }

      const popups = subDone ? [
        { text: '+1 SUB 🔥', x: 225, y: -90 - ((p - 0.52) * 320), alpha: 1 - Math.max(0, (p - 0.65) / 0.35), col: '#ffd60a' },
        { text: 'GG!', x: 350, y: -60 - ((p - 0.52) * 240), alpha: 1 - Math.max(0, (p - 0.65) / 0.35), col: '#00f5ff' }
      ] : [];

      propsFront.push({
        type: 'youtube_cta',
        x: 210,
        y: 360,
        scale: 0.84,
        subscribed: subDone,
        smashImpact: impact,
        likeFlash: subDone ? 0.5 : 0,
        bellPulse: subDone ? 0.6 : 0,
        popups
      });
    }

    else if (actionId === 'like_bell_combo') {
      pose.useOpenArms = true;
      pose.x = -280;
      const p = actT;
      const hitLike = p > 0.28;
      const hitBell = p > 0.56;
      const likeSurge = (p > 0.28 && p < 0.52) ? Math.sin(((p - 0.28) / 0.24) * Math.PI) : (hitLike ? 0.35 : 0);
      const bellPulse = (p > 0.56) ? Math.max(0.3, Math.sin(((p - 0.56) / 0.44) * Math.PI)) : 0;

      pose.armR = {
        elbowX: 115,
        elbowY: hitBell ? -20 : 40,
        handX: 185,
        handY: Math.sin(tSec * 14) * 55 + 40
      };
      pose.armL = { elbowX: -75, elbowY: 75, handX: -35, handY: 90 };

      propsFront.push({
        type: 'youtube_cta',
        x: 210,
        y: 355,
        scale: 0.84,
        subscribed: hitBell,
        likeFlash: likeSurge,
        likeIncrement: hitLike ? (p - 0.28) * 18000 : 0,
        bellPulse: bellPulse,
        smashImpact: hitBell && p < 0.66 ? 0.9 : 0
      });
      if (hitLike && p < 0.58) {
        camOverride = { shakeAmp: 12, zoom: 1.15, panX: 30, panY: 0, blendWeight: 0.7 };
      }
    }

    else if (actionId === 'hacker_1000iq') {
      // Lean forward, open armored hands rapidly typing on holographic neon keyboard, visor reflects green code!
      pose.useOpenArms = true;
      pose.visorMode = 'hacker';
      pose.bodyPitch = 0.14;
      pose.headPitch = 0.12;
      pose.headYaw = Math.sin(tSec * 5.2) * 0.18;
      pose.pelvisOffsetY = 25;

      const tapL = Math.sin(tSec * 28);
      const tapR = Math.sin(tSec * 28 + Math.PI);
      pose.armL = { elbowX: 35, elbowY: 130, handX: 105, handY: 35 + tapL * 32 };
      pose.armR = { elbowX: -25, elbowY: 130, handX: -95, handY: 35 + tapR * 32 };

      propsFront.push({ type: 'hacker_rig', x: 0, y: 120, alpha: 0.96 });
      camOverride = { zoom: 1.68, panX: -20, panY: 135, pitch: -0.05, blendWeight: 0.85 };
    }

    else if (actionId === 'backflip_3d') {
      // True 6-phase 2.5D backflip with crouch anticipation, tuck squash, spinning flip, & impact stomp!
      const p = actT;
      if (p < 0.18) {
        // Crouch anticipation
        const k = AD.smoothstep(p / 0.18);
        pose.pelvisOffsetY = k * 145;
        pose.torsoSquashX = 1 + k * 0.16;
        pose.torsoSquashY = 1 - k * 0.18;
        pose.legLRot = -0.25 * k;
        pose.legRRot = 0.25 * k;
        pose.bodyPitch = 0.22 * k;
      } else if (p < 0.72) {
        // Airborne tucked flip!
        const airT = (p - 0.18) / 0.54;
        const arc = Math.sin(airT * Math.PI);
        pose.pelvisOffsetY = -arc * 430 + 60;
        pose.wholeRot = -airT * Math.PI * 2;
        pose.torsoSquashX = 0.92 + arc * 0.08;
        pose.torsoSquashY = 0.82; // tucked compact!
        pose.legLLift = -150 * arc;
        pose.legRLift = -150 * arc;
        pose.legLRot = -0.45 * arc;
        pose.legRRot = 0.45 * arc;
        pose.tailWaveAmp = 42;
        pose.ghostTrails = [
          Object.assign({}, pose, { wholeRot: -(airT - 0.05) * Math.PI * 2, pelvisOffsetY: -Math.sin(Math.max(0, airT - 0.05) * Math.PI) * 430 + 60, alpha: 0.25, rimGlow: false }),
          Object.assign({}, pose, { wholeRot: -(airT - 0.10) * Math.PI * 2, pelvisOffsetY: -Math.sin(Math.max(0, airT - 0.10) * Math.PI) * 430 + 60, alpha: 0.14, rimGlow: false })
        ];
        camOverride = { zoom: 1.08, roll: Math.sin(airT * Math.PI) * -0.14, panY: 50 * arc, blendWeight: 0.85 };
      } else if (p < 0.86) {
        // Heavy superhero stomp landing!
        const lk = (p - 0.72) / 0.14;
        const imp = 1 - lk;
        pose.pelvisOffsetY = imp * 130;
        pose.torsoSquashX = 1 + imp * 0.22;
        pose.torsoSquashY = 1 - imp * 0.20;
        propsBack.push({ type: 'ground_crack', x: 0, y: 615, alpha: imp });
        camOverride = { shakeAmp: imp * 32, zoom: 1.15, blendWeight: 0.9 };
      } else {
        // Hero pose hold
        pose.headYaw = 0.22;
        pose.bodyYaw = 0.18;
      }
    }

    else if (actionId === 'point_up_hook') {
      pose.useOpenArms = true;
      pose.headPitch = -0.16;
      pose.headYaw = 0.14;
      const bounce = Math.sin(tSec * 9) * 16;
      pose.armR = { elbowX: 45, elbowY: -135, handX: 15, handY: -190 + bounce };
      pose.armL = { elbowX: -75, elbowY: 75, handX: -35, handY: 85 };
      propsFront.push({ type: 'speech_chip', text: '👀 WAIT FOR IT!', x: 340, y: -110 + bounce * 0.4, rot: -0.05 });
      camOverride = { zoom: 1.42, panX: -40, panY: 110, blendWeight: 0.75 };
    }

    else if (actionId === 'visor_laser_rage') {
      pose.visorMode = 'rage';
      pose.useOpenArms = true;
      pose.headPitch = -0.12;
      pose.armL = { elbowX: -120, elbowY: -80, handX: -85, handY: -120 };
      pose.armR = { elbowX: 120, elbowY: -80, handX: 85, handY: -120 };
      propsFront.push({ type: 'laser_beams', originX: 88, originY: -625, power: 1.1, spread: 48 });
      propsFront.push({ type: 'speech_chip', text: '⚡ NO WAY!!', x: -370, y: -320, col: '#ff003c', rot: -0.08 });
      camOverride = { shakeAmp: 18, zoom: 1.56, panX: -25, panY: 130, blendWeight: 0.85 };
    }

    else if (actionId === 'cyber_dash_blitz') {
      const p = actT;
      let dx = 0;
      if (p < 0.35) dx = AD.lerp(-1400, 120, AD.easeOutBack(p / 0.35));
      else if (p < 0.68) dx = 120;
      else dx = AD.lerp(120, 1500, AD.smoothstep((p - 0.68) / 0.32));

      pose.x = dx;
      pose.bodyYaw = p < 0.68 ? 0.35 : -0.35;
      pose.wholeRot = (p < 0.35 || p > 0.68) ? 0.14 : 0;
      pose.legLRot = Math.sin(tSec * 22) * 0.32;
      pose.legRRot = -Math.sin(tSec * 22) * 0.32;
      pose.ghostTrails = [
        Object.assign({}, pose, { x: dx - 140, alpha: 0.28, rimGlow: false }),
        Object.assign({}, pose, { x: dx - 280, alpha: 0.14, rimGlow: false })
      ];
    }

    else if (actionId === 'moonwalk_glide') {
      const cycle = Math.sin(tSec * 5.5);
      pose.x = 340 - actT * 680;
      pose.facingLeft = true;
      pose.bodyYaw = 0.28;
      pose.headPitch = 0.08;
      pose.legLRot = cycle * 0.26;
      pose.legRRot = -cycle * 0.26;
      pose.pelvisOffsetY = Math.abs(cycle) * -14;
      propsFront.push({ type: 'speech_chip', text: '🕺 SMOOTH!', x: -340, y: -330, rot: -0.06 });
    }

    else if (actionId === 'crown_flex_aura') {
      pose.bodyYaw = Math.sin(tSec * 2.5) * 0.32;
      pose.headPitch = -0.10;
      propsFront.push({ type: 'crown_holo', x: 0, y: -690 });
      propsFront.push({ type: 'speech_chip', text: '👑 1,000 IQ KING', x: 390, y: -280, col: '#ffd60a', rot: 0.04 });
      camOverride = { zoom: 1.35, panY: 85, blendWeight: 0.7 };
    }

    else if (actionId === 'w_or_l_debate') {
      pose.useOpenArms = true;
      pose.armL = { elbowX: -95, elbowY: -60, handX: -45, handY: -95 };
      pose.armR = { elbowX: 95, elbowY: -60, handX: 45, handY: -95 };
      pose.x = -260;
      propsFront.push({ type: 'w_or_l_slate', x: 320, y: -60 });
    }

    else if (actionId === 'popcorn_watch') {
      pose.x = -160;
      pose.headYaw = 0.16;
      pose.pelvisOffsetY = Math.sin(tSec * 7) * 14;
      propsFront.push({ type: 'popcorn_bucket', x: 255, y: 125 });
      propsFront.push({ type: 'speech_chip', text: '🍿 DIS GON BE GOOD', x: 345, y: -155, rot: 0.04 });
    }

    else if (actionId === 'jaw_drop_shock') {
      const pulse = Math.sin(tSec * 18) * 0.04;
      pose.scaleX = 1 + pulse;
      pose.scaleY = 1 - pulse;
      pose.headPitch = -0.12;
      propsFront.push({ type: 'speech_chip', text: '💀 BRO WHAT?!', x: 350, y: -330, col: '#ff2a85', rot: -0.05 });
      camOverride = { zoom: 1.85, panX: -35, panY: 165, shakeAmp: 7, blendWeight: 0.9 };
    }

    else if (actionId === 'vibe_headbang') {
      const beat = Math.abs(Math.sin(tSec * 9.5));
      pose.pelvisOffsetY = -beat * 48;
      pose.headPitch = beat * 0.24 - 0.06;
      pose.headRot = Math.sin(tSec * 4.75) * 0.15;
      pose.bodyYaw = Math.sin(tSec * 4.75) * 0.25;
      pose.hpPulse = 0.55 + beat * 0.45;
      propsFront.push({ type: 'speech_chip', text: '🎵 VIBE CHECK', x: 365, y: -280, rot: 0.05 });
    }

    else if (actionId === 'sneak_peek_corner') {
      const peek = Math.sin(actT * Math.PI);
      pose.x = -860 + peek * 460;
      pose.bodyYaw = 0.35;
      pose.headYaw = 0.32;
      propsFront.push({ type: 'speech_chip', text: '👀 PEEKING...', x: -120, y: -320, rot: 0.04 });
    }

    else if (actionId === 'gamer_rage_slam') {
      const slam = (actT > 0.38 && actT < 0.72) ? 1 - ((actT - 0.38) / 0.34) : 0;
      pose.visorMode = 'rage';
      pose.pelvisOffsetY = slam * 150;
      pose.torsoSquashX = 1 + slam * 0.2;
      pose.torsoSquashY = 1 - slam * 0.18;
      if (slam > 0) {
        propsBack.push({ type: 'ground_crack', x: 0, y: 615, alpha: slam, col: '#ff003c' });
        camOverride = { shakeAmp: slam * 34, zoom: 1.25, blendWeight: 0.9 };
      }
    }

    else if (actionId === 'hero_landing') {
      const dropT = AD.clamp(actT / 0.38, 0, 1);
      if (dropT < 1) {
        pose.pelvisOffsetY = -Math.pow(1 - dropT, 2) * 950;
      } else {
        const after = AD.clamp((actT - 0.38) / 0.25, 0, 1);
        const imp = 1 - after;
        pose.pelvisOffsetY = imp * 135;
        pose.torsoSquashX = 1 + imp * 0.22;
        pose.torsoSquashY = 1 - imp * 0.20;
        if (imp > 0.05) {
          propsBack.push({ type: 'ground_crack', x: 0, y: 615, alpha: imp });
          camOverride = { shakeAmp: imp * 30, zoom: 1.18, blendWeight: 0.85 };
        }
      }
    }

    else if (actionId === 'glitch_teleport') {
      const glitchWindow = (actT > 0.36 && actT < 0.56);
      if (glitchWindow) {
        pose.x = Math.sin(tSec * 90) * 180;
        pose.alpha = 0.45 + Math.sin(tSec * 120) * 0.4;
        pose.ghostTrails = [
          Object.assign({}, pose, { x: pose.x - 190, alpha: 0.32 }),
          Object.assign({}, pose, { x: pose.x + 190, alpha: 0.32 })
        ];
      } else {
        pose.x = actT >= 0.56 ? 190 : -190;
      }
    }

    else if (actionId === 'sad_rain_vibe') {
      pose.headPitch = 0.24;
      pose.headRot = 0.08;
      pose.pelvisOffsetY = Math.sin(tSec * 2.2) * 8 + 30;
      pose.tailWaveAmp = 4;
      propsFront.push({ type: 'speech_chip', text: '💔 PAIN...', x: 340, y: -270, col: '#38bdf8', rot: -0.04 });
      camOverride = { zoom: 1.38, panY: 95, blendWeight: 0.7 };
    }

    else if (actionId === 'peace_out_warp') {
      pose.useOpenArms = true;
      pose.armR = { elbowX: 85, elbowY: -95, handX: 55, handY: -125 };
      pose.armL = { elbowX: -65, elbowY: 75, handX: -35, handY: 85 };
      if (actT > 0.62) {
        const f = (actT - 0.62) / 0.38;
        pose.alpha = Math.max(0, 1 - f);
        pose.scaleX = 1 + f * 0.4;
        pose.scaleY = 1 - f * 0.3;
      }
      propsFront.push({ type: 'speech_chip', text: '✌️ PEACE!', x: 345, y: -260, rot: 0.05 });
    }

    return { pose, propsBack, propsFront, camOverride };
  }

  AD.Actions = {
    evaluate(actionId, progress, durSec) {
      const tSec = progress * durSec;
      if (actionId === 'auto_director') {
        let total = 0;
        for (let i = 0; i < DIRECTOR_SEQ.length; i++) total += DIRECTOR_SEQ[i].dur;
        const tMod = tSec % total;
        let acc = 0;
        let current = DIRECTOR_SEQ[0];
        let localT = 0;
        for (let i = 0; i < DIRECTOR_SEQ.length; i++) {
          const item = DIRECTOR_SEQ[i];
          if (tMod >= acc && tMod < acc + item.dur) {
            current = item;
            localT = (tMod - acc) / item.dur;
            break;
          }
          acc += item.dur;
        }
        return evaluateSingleAction(current.id, localT, tSec, durSec);
      }

      const cycleDur = 4.2;
      const actT = (tSec % cycleDur) / cycleDur;
      return evaluateSingleAction(actionId, actT, tSec, durSec);
    }
  };
})(window.ArmourDillo);