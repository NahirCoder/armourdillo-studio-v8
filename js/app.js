window.ArmourDillo = window.ArmourDillo || {};

(function (AD) {
  const overlayCanvas = document.getElementById('canvas');
  const overlayCtx = overlayCanvas.getContext('2d');
  const bgCanvas = document.getElementById('bgCanvas');
  const bgCtx = bgCanvas.getContext('2d');

  const els = {
    avatarInput: document.getElementById('avatarInput'),
    channelLogoInput: document.getElementById('channelLogoInput'),
    channelLogoStatus: document.getElementById('channelLogoStatus'),
    logoStatus: document.getElementById('logoStatus'),
    rigStatus: document.getElementById('rigStatus'),
    themeSelect: document.getElementById('themeSelect'),
    bgAnimSelect: document.getElementById('bgAnimSelect'),
    mascotAnimSelect: document.getElementById('mascotAnimSelect'),
    cameraModeSelect: document.getElementById('cameraModeSelect'),
    stageModeSelect: document.getElementById('stageModeSelect'),
    mascotToggle: document.getElementById('mascotToggle'),
    cardLayoutMode: document.getElementById('cardLayoutMode'),
    cardStyle: document.getElementById('cardStyle'),
    borderStyle: document.getElementById('borderStyle'),
    hookStyle: document.getElementById('hookStyle'),
    badgeText: document.getElementById('badgeText'),
    watermarkText: document.getElementById('watermarkText'),
    hookText: document.getElementById('hookText'),
    debateQuestion: document.getElementById('debateQuestion'),
    pillLeft: document.getElementById('pillLeft'),
    pillRight: document.getElementById('pillRight'),
    animDuration: document.getElementById('animDuration'),
    counterPreset: document.getElementById('counterPreset'),
    likeIconStyle: document.getElementById('likeIconStyle'),
    particleDensity: document.getElementById('particleDensity'),
    scannerToggle: document.getElementById('scannerToggle'),
    previewBgToggle: document.getElementById('previewBgToggle'),
    timelineSlider: document.getElementById('timelineSlider'),
    playPauseBtn: document.getElementById('playPauseBtn'),
    stepBackBtn: document.getElementById('stepBackBtn'),
    stepFwdBtn: document.getElementById('stepFwdBtn'),
    timeReadout: document.getElementById('timeReadout'),
    frameReadout: document.getElementById('frameReadout'),
    presetSelect: document.getElementById('presetSelect'),
    applyPresetBtn: document.getElementById('applyPresetBtn'),
    exportProjectBtn: document.getElementById('exportProjectBtn'),
    importProjectInput: document.getElementById('importProjectInput'),
    randomizeBtn: document.getElementById('randomizeBtn'),
    downloadOverlay: document.getElementById('downloadOverlay'),
    downloadBgAnim: document.getElementById('downloadBgAnim'),
    downloadFgMascot: document.getElementById('downloadFgMascot'),
    downloadFrameSeq: document.getElementById('downloadFrameSeq'),
    downloadBg: document.getElementById('downloadBg'),
    stopExportBtn: document.getElementById('stopExportBtn'),
    recStatus: document.getElementById('recStatus'),
    recProgressBar: document.getElementById('recProgressBar')
  };

  let state = {
    rig: null,
    avatarImage: null,
    isPlaying: true,
    currentFrame: 0,
    lastTick: performance.now(),
    presets: AD.BUILTIN_PRESETS.slice()
  };

  function populateDropdowns() {
    // 32 Palettes grouped cleanly
    const groups = {};
    Object.keys(AD.THEMES).forEach(k => {
      const t = AD.THEMES[k];
      if (!groups[t.group]) {
        groups[t.group] = document.createElement('optgroup');
        groups[t.group].label = t.group;
        els.themeSelect.appendChild(groups[t.group]);
      }
      const opt = document.createElement('option');
      opt.value = k;
      opt.textContent = t.name;
      groups[t.group].appendChild(opt);
    });
    els.themeSelect.value = 'hyper';

    AD.BG_ANIMS.forEach(a => {
      const o = document.createElement('option');
      o.value = a.id; o.textContent = a.name;
      els.bgAnimSelect.appendChild(o);
    });

    AD.ACTIONS.forEach(a => {
      const o = document.createElement('option');
      o.value = a.id; o.textContent = a.name;
      els.mascotAnimSelect.appendChild(o);
    });

    AD.CAM_MODES.forEach(c => {
      const o = document.createElement('option');
      o.value = c.id; o.textContent = c.name;
      els.cameraModeSelect.appendChild(o);
    });

    refreshPresetDropdown();
  }

  function refreshPresetDropdown() {
    while (els.presetSelect.options.length > 1) els.presetSelect.remove(1);
    state.presets.forEach(p => {
      const o = document.createElement('option');
      o.value = p.id; o.textContent = p.name;
      els.presetSelect.appendChild(o);
    });
  }

  function getDurationSec() {
    const raw = parseInt(els.animDuration.value, 10);
    return isNaN(raw) ? 25 : AD.clamp(raw, 3, 60);
  }

  function readOpts() {
    return {
      theme: els.themeSelect.value,
      bgAnim: els.bgAnimSelect.value,
      mascotAnim: els.mascotAnimSelect.value,
      cameraMode: els.cameraModeSelect.value,
      stageMode: els.stageModeSelect.value,
      mascotToggle: els.mascotToggle.checked,
      cardLayoutMode: els.cardLayoutMode.value,
      cardStyle: els.cardStyle.value,
      borderStyle: els.borderStyle.value,
      hookStyle: els.hookStyle.value,
      badgeText: els.badgeText.value,
      watermarkText: els.watermarkText.value,
      hookText: els.hookText.value,
      debateQuestion: els.debateQuestion.value,
      pillLeft: els.pillLeft.value,
      pillRight: els.pillRight.value,
      duration: getDurationSec(),
      counterPreset: els.counterPreset.value,
      likeIconStyle: els.likeIconStyle.value,
      particleDensity: parseInt(els.particleDensity.value, 10),
      scannerToggle: els.scannerToggle.checked,
      rig: state.rig,
      avatarImage: state.avatarImage
    };
  }

  function saveCurrentSettings() {
    AD.Storage.saveSettings({
      theme: els.themeSelect.value,
      bgAnim: els.bgAnimSelect.value,
      mascotAnim: els.mascotAnimSelect.value,
      cameraMode: els.cameraModeSelect.value,
      stageMode: els.stageModeSelect.value,
      mascotToggle: els.mascotToggle.checked,
      cardLayoutMode: els.cardLayoutMode.value,
      cardStyle: els.cardStyle.value,
      borderStyle: els.borderStyle.value,
      hookStyle: els.hookStyle.value,
      badgeText: els.badgeText.value,
      watermarkText: els.watermarkText.value,
      hookText: els.hookText.value,
      debateQuestion: els.debateQuestion.value,
      pillLeft: els.pillLeft.value,
      pillRight: els.pillRight.value,
      duration: getDurationSec(),
      counterPreset: els.counterPreset.value,
      likeIconStyle: els.likeIconStyle.value,
      particleDensity: els.particleDensity.value,
      scannerToggle: els.scannerToggle.checked
    });
  }

  function applySettingsObject(s) {
    if (!s) return;
    const map = [
      ['theme', 'themeSelect'], ['bgAnim', 'bgAnimSelect'], ['mascotAnim', 'mascotAnimSelect'],
      ['cameraMode', 'cameraModeSelect'], ['stageMode', 'stageModeSelect'], ['cardLayoutMode', 'cardLayoutMode'],
      ['cardStyle', 'cardStyle'], ['borderStyle', 'borderStyle'], ['hookStyle', 'hookStyle'],
      ['badgeText', 'badgeText'], ['watermarkText', 'watermarkText'], ['hookText', 'hookText'],
      ['debateQuestion', 'debateQuestion'], ['pillLeft', 'pillLeft'], ['pillRight', 'pillRight'],
      ['duration', 'animDuration'], ['counterPreset', 'counterPreset'], ['likeIconStyle', 'likeIconStyle'],
      ['particleDensity', 'particleDensity']
    ];
    map.forEach(([key, elName]) => {
      if (s[key] !== undefined && els[elName]) els[elName].value = s[key];
    });
    if (s.mascotToggle !== undefined) els.mascotToggle.checked = !!s.mascotToggle;
    if (s.scannerToggle !== undefined) els.scannerToggle.checked = !!s.scannerToggle;
    syncTimelineMax();
    renderOverlayNow();
  }

  function syncTimelineMax() {
    const dur = getDurationSec();
    const maxF = dur * 30;
    els.timelineSlider.max = String(maxF);
    if (state.currentFrame > maxF) state.currentFrame = 0;
    els.timelineSlider.value = String(Math.floor(state.currentFrame));
  }

  function renderOverlayNow() {
    AD.Overlay.render(overlayCtx, readOpts());
  }

  function updateTimelineUI(durSec, totalFrames) {
    const f = Math.floor(state.currentFrame) % Math.max(1, totalFrames);
    const sec = f / 30;
    els.timeReadout.textContent = `${sec.toFixed(2)}s / ${durSec.toFixed(2)}s`;
    els.frameReadout.textContent = `Frame ${f} / ${totalFrames}`;
    els.timelineSlider.value = String(f);
  }

  function loop(now) {
    const durSec = getDurationSec();
    const totalFrames = durSec * 30;
    const dt = (now - state.lastTick) / 1000;
    state.lastTick = now;

    if (state.isPlaying) {
      state.currentFrame = (state.currentFrame + dt * 30) % totalFrames;
    }

    const progress = (state.currentFrame % totalFrames) / totalFrames;
    updateTimelineUI(durSec, totalFrames);

    if (els.previewBgToggle.checked) {
      AD.Backgrounds.drawFrame(bgCtx, readOpts(), progress, durSec, true, false);
    } else {
      bgCtx.clearRect(0, 0, 1080, 1920);
    }
    requestAnimationFrame(loop);
  }

  async function loadSavedChannelLogo() {
    const savedLogo = await AD.Storage.loadItem('channel_logo_v8');
    if (!savedLogo) return;
    const im = new Image();
    await new Promise(resolve => {
      im.onload = resolve;
      im.onerror = resolve;
      im.src = savedLogo;
    });
    if (im.complete && im.naturalWidth > 0) {
      state.avatarImage = im;
      els.channelLogoStatus.textContent = '✓ Saved channel logo loaded';
      renderOverlayNow();
    }
  }

  async function initRigAndLogo() {
    await loadSavedChannelLogo();
    // Priority 1: Pre-baked embedded rig generated by tools/rig_slicer.py
    if (window.AD_EMBEDDED_RIG) {
      const rig = await AD.AutoSlicer.loadFromEmbedded(window.AD_EMBEDDED_RIG);
      if (rig) {
        state.rig = rig;
        els.logoStatus.textContent = '✓ Baked 14-Part Exact Rig Loaded!';
        els.rigStatus.textContent = 'Ready: Head, Visor FX, Inpainted Open Chest, Tail, IK Arms, Sneakers';
        renderOverlayNow();
        return;
      }
    }

    // Priority 2: Cached IndexedDB rig from user PNG upload
    const cached = await AD.Storage.loadItem('rig_bundle_v8');
    if (cached) {
      const rig = await AD.AutoSlicer.loadFromEmbedded(cached);
      if (rig) {
        state.rig = rig;
        state.avatarImage = rig.parts.head || null;
        els.logoStatus.textContent = '✓ Saved 14-Part Exact Rig Loaded (IndexedDB)!';
        els.rigStatus.textContent = 'Auto-sliced exact ArmourDillo PNG active';
        renderOverlayNow();
        return;
      }
    }

    els.logoStatus.textContent = 'Upload your ArmourDillo PNG above to auto-slice!';
    els.rigStatus.textContent = 'Tip: Or double-click slice_character.bat once to bake permanently.';
  }

  function setExportBusy(busy) {
    els.downloadBgAnim.disabled = busy;
    els.downloadFgMascot.disabled = busy;
    els.downloadFrameSeq.disabled = busy;
    els.stopExportBtn.style.display = busy ? 'block' : 'none';
  }

  // Event Listeners
  // The channel logo is independent from the 3D mascot rig.
  els.channelLogoInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const im = new Image();
      im.onload = async () => {
        state.avatarImage = im;
        await AD.Storage.saveItem('channel_logo_v8', ev.target.result);
        els.channelLogoStatus.textContent = '✓ Channel logo saved separately';
        renderOverlayNow();
      };
      im.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });

  els.avatarInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const im = new Image();
      im.onload = async () => {
        els.logoStatus.textContent = 'Slicing 14 articulated 2.5D layers...';
        const rig = AD.AutoSlicer.sliceFromImage(im);
        state.rig = rig;
        const bundle = AD.AutoSlicer.serializeRigForStorage(rig);
        await AD.Storage.saveItem('rig_bundle_v8', bundle);
        els.logoStatus.textContent = '✓ Exact 14-Part Rig Sliced & Saved!';
        els.rigStatus.textContent = 'Head, Visor Code Shader, Inpainted Chest, Tail, IK Arms Ready!';
        renderOverlayNow();
      };
      im.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });

  [
    'themeSelect', 'bgAnimSelect', 'mascotAnimSelect', 'cameraModeSelect', 'stageModeSelect',
    'mascotToggle', 'cardLayoutMode', 'cardStyle', 'borderStyle', 'hookStyle',
    'badgeText', 'watermarkText', 'hookText', 'debateQuestion', 'pillLeft', 'pillRight',
    'animDuration', 'counterPreset', 'likeIconStyle', 'particleDensity', 'scannerToggle'
  ].forEach(id => {
    els[id].addEventListener('input', () => { syncTimelineMax(); renderOverlayNow(); saveCurrentSettings(); });
    els[id].addEventListener('change', () => { syncTimelineMax(); renderOverlayNow(); saveCurrentSettings(); });
  });

  document.querySelectorAll('.dur-chip').forEach(ch => {
    ch.addEventListener('click', () => {
      els.animDuration.value = ch.dataset.sec;
      syncTimelineMax();
      saveCurrentSettings();
    });
  });

  els.playPauseBtn.addEventListener('click', () => {
    state.isPlaying = !state.isPlaying;
    els.playPauseBtn.textContent = state.isPlaying ? '⏸ Pause' : '▶ Play';
  });

  els.stepBackBtn.addEventListener('click', () => {
    state.isPlaying = false;
    els.playPauseBtn.textContent = '▶ Play';
    const total = getDurationSec() * 30;
    state.currentFrame = (Math.floor(state.currentFrame) - 1 + total) % total;
  });

  els.stepFwdBtn.addEventListener('click', () => {
    state.isPlaying = false;
    els.playPauseBtn.textContent = '▶ Play';
    const total = getDurationSec() * 30;
    state.currentFrame = (Math.floor(state.currentFrame) + 1) % total;
  });

  els.timelineSlider.addEventListener('input', () => {
    state.isPlaying = false;
    els.playPauseBtn.textContent = '▶ Play';
    state.currentFrame = parseInt(els.timelineSlider.value, 10) || 0;
  });

  els.randomizeBtn.addEventListener('click', () => {
    const themeKeys = Object.keys(AD.THEMES);
    els.themeSelect.value = themeKeys[Math.floor(Math.random() * themeKeys.length)];
    els.bgAnimSelect.value = AD.BG_ANIMS[Math.floor(Math.random() * AD.BG_ANIMS.length)].id;
    renderOverlayNow();
    saveCurrentSettings();
  });

  els.applyPresetBtn.addEventListener('click', () => {
    const pid = els.presetSelect.value;
    const p = state.presets.find(x => x.id === pid);
    if (p) {
      applySettingsObject(p);
      saveCurrentSettings();
      els.recStatus.textContent = `✓ Applied preset: ${p.name}`;
    }
  });

  els.exportProjectBtn.addEventListener('click', () => {
    const opts = readOpts();
    delete opts.rig;
    delete opts.avatarImage;
    const blob = new Blob([JSON.stringify(opts, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `armourdillo-project-${opts.theme}.json`;
    a.click();
  });

  els.importProjectInput.addEventListener('change', (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = (ev) => {
      try {
        const obj = JSON.parse(ev.target.result);
        applySettingsObject(obj);
        saveCurrentSettings();
        els.recStatus.textContent = '✓ Project JSON imported!';
      } catch (err) {
        els.recStatus.textContent = '⚠ Invalid JSON project file.';
      }
    };
    r.readAsText(f);
  });

  els.downloadOverlay.addEventListener('click', () => AD.Exporter.downloadOverlayPng(overlayCanvas));
  els.downloadBg.addEventListener('click', () => {
    const total = getDurationSec() * 30;
    AD.Exporter.downloadStaticBgPng(readOpts(), (state.currentFrame % total) / total);
  });

  els.downloadBgAnim.addEventListener('click', () => {
    setExportBusy(true);
    AD.Exporter.exportVideo(readOpts(), false, {
      onStatus: (msg, pct) => {
        els.recStatus.textContent = msg;
        els.recProgressBar.style.width = `${pct}%`;
      },
      onDone: () => setExportBusy(false)
    });
  });

  els.downloadFgMascot.addEventListener('click', () => {
    setExportBusy(true);
    AD.Exporter.exportVideo(readOpts(), true, {
      onStatus: (msg, pct) => {
        els.recStatus.textContent = msg;
        els.recProgressBar.style.width = `${pct}%`;
      },
      onDone: () => setExportBusy(false)
    });
  });

  els.downloadFrameSeq.addEventListener('click', () => {
    setExportBusy(true);
    AD.Exporter.exportFrameSequence(readOpts(), {
      onStatus: (msg, pct) => {
        els.recStatus.textContent = msg;
        els.recProgressBar.style.width = `${pct}%`;
      },
      onDone: () => setExportBusy(false)
    });
  });

  els.stopExportBtn.addEventListener('click', () => AD.Exporter.cancel());

  // Boot
  populateDropdowns();
  const saved = AD.Storage.loadSettings();
  if (saved) applySettingsObject(saved);
  syncTimelineMax();
  renderOverlayNow();
  initRigAndLogo();
  requestAnimationFrame(loop);

  // Try optional HTTP presets override if running via start_studio.bat
  if (window.location.protocol !== 'file:') {
    fetch('presets/studio_presets.json')
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data && Array.isArray(data.presets) && data.presets.length) {
          state.presets = data.presets;
          refreshPresetDropdown();
        }
      })
      .catch(() => {});
  }
})(window.ArmourDillo);

================================================================================
END OF MASTER REPOSITORY BLUEPRINT
================================================================================
```

---

### Quick Tip Before You Paste Into ChatGPT
1. Save **FILE 2** as `armourdillo-studio-v8-master.txt`, upload or paste it into ChatGPT, and tell it:
   > *"Build every folder and file in Section C and Section E into a downloadable ZIP for `armourdillo-studio-v8`, keeping every file name, extension, and line of code verbatim, then walk me through putting my PNG in and creating the GitHub repo."*
2. Once you extract the ZIP and put your exact mascot PNG (`input_file_1.png`) at `assets\mascot\armourdillo_master.png`, double-click `slice_character.bat` (or just upload it inside `index.html`), hit Play on **`hacker_1000iq`**, **`sub_smash`**, **`backflip_3d`**, or **`auto_director`**, and drag the scrubber—you'll see your **exact** Armadillo turning in 2.5D, reflecting green code across its visor, smashing a real YouTube Subscribe button, and doing a multi-phase tucked backflip with ground cracks and camera shake, all ready for Shotcut!