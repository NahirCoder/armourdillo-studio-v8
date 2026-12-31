window.ArmourDillo = window.ArmourDillo || {};

(function (AD) {
  AD.Camera3D = {
    resolveCamera(camMode, actionCamOverride, tSec, durSec) {
      const shots = [
        { mode: 'full_stage',    zoom: 1.0,  panX: 0,   panY: 0,    roll: 0,      pitch: 0.02,  yaw: 0 },
        { mode: 'hero_closeup',  zoom: 1.48, panX: -20, panY: 112,  roll: -0.02,  pitch: -0.05, yaw: 0.12 },
        { mode: 'low_angle',     zoom: 1.24, panX: 15,  panY: -45,  roll: 0.04,   pitch: 0.22,  yaw: -0.15 },
        { mode: 'dutch_action',  zoom: 1.18, panX: -25, panY: 20,   roll: -0.11,  pitch: 0.05,  yaw: 0.18 },
        { mode: 'visor_extreme', zoom: 2.15, panX: -45, panY: 185,  roll: 0.03,   pitch: -0.08, yaw: 0.16 }
      ];

      let base;
      if (camMode === 'auto_director') {
        if (actionCamOverride && actionCamOverride.zoom) {
          base = Object.assign({ zoom: 1.0, panX: 0, panY: 0, roll: 0, pitch: 0, yaw: 0 }, actionCamOverride);
        } else {
          const seg = 3.2;
          const idx = Math.floor(tSec / seg) % shots.length;
          const nextIdx = (idx + 1) % shots.length;
          const localT = (tSec % seg) / seg;
          const blend = localT > 0.82 ? AD.smoothstep((localT - 0.82) / 0.18) : 0;
          const a = shots[idx];
          const b = shots[nextIdx];
          base = {
            zoom:  AD.lerp(a.zoom,  b.zoom,  blend),
            panX:  AD.lerp(a.panX,  b.panX,  blend),
            panY:  AD.lerp(a.panY,  b.panY,  blend),
            roll:  AD.lerp(a.roll,  b.roll,  blend),
            pitch: AD.lerp(a.pitch, b.pitch, blend),
            yaw:   AD.lerp(a.yaw,   b.yaw,   blend)
          };
        }
      } else {
        const match = shots.find(s => s.mode === camMode) || shots[0];
        base = Object.assign({}, match);
        if (actionCamOverride && actionCamOverride.blendWeight) {
          const w = actionCamOverride.blendWeight;
          base.zoom  = AD.lerp(base.zoom,  actionCamOverride.zoom  || base.zoom, w);
          base.panX  = AD.lerp(base.panX,  actionCamOverride.panX  || 0, w);
          base.panY  = AD.lerp(base.panY,  actionCamOverride.panY  || 0, w);
          base.roll  = AD.lerp(base.roll,  actionCamOverride.roll  || 0, w);
          base.pitch = AD.lerp(base.pitch, actionCamOverride.pitch || 0, w);
        }
      }

      // Subtle living handheld camera micro-drift
      base.panX += Math.sin(tSec * 1.4) * 5;
      base.panY += Math.cos(tSec * 1.1) * 3;
      base.roll += Math.sin(tSec * 0.9) * 0.008;

      if (actionCamOverride) {
        if (actionCamOverride.shakeAmp) {
          const amp = actionCamOverride.shakeAmp;
          base.shakeX = Math.sin(tSec * 68) * amp + Math.cos(tSec * 43) * amp * 0.4;
          base.shakeY = Math.cos(tSec * 75) * amp * 0.85;
          base.shakeRoll = Math.sin(tSec * 52) * amp * 0.003;
        }
        if (actionCamOverride.extraZoom) base.zoom *= actionCamOverride.extraZoom;
        if (actionCamOverride.extraPanX) base.panX += actionCamOverride.extraPanX;
        if (actionCamOverride.extraPanY) base.panY += actionCamOverride.extraPanY;
      }

      base.shakeX = base.shakeX || 0;
      base.shakeY = base.shakeY || 0;
      base.shakeRoll = base.shakeRoll || 0;
      return base;
    },

    applyStageTransform(ctx, stageCenterX, stageCenterY, cam) {
      ctx.translate(stageCenterX + cam.panX + cam.shakeX, stageCenterY + cam.panY + cam.shakeY);
      ctx.rotate(cam.roll + cam.shakeRoll);
      ctx.scale(cam.zoom, cam.zoom);
    }
  };
})(window.ArmourDillo);