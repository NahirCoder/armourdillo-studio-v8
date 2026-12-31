window.ArmourDillo = window.ArmourDillo || {};

(function (AD) {
  let activeTimer = null;
  let activeRecorder = null;
  let cancelled = false;

  AD.Exporter = {
    cancel() {
      cancelled = true;
      if (activeTimer) {
        clearTimeout(activeTimer);
        activeTimer = null;
      }
      if (activeRecorder && activeRecorder.state !== 'inactive') {
        activeRecorder.stop();
      }
    },

    downloadOverlayPng(overlayCanvas) {
      const link = document.createElement('a');
      link.download = 'ArmourDillo-Overlay.png';
      link.href = overlayCanvas.toDataURL('image/png');
      link.click();
    },

    downloadStaticBgPng(opts, progress) {
      const bg = document.createElement('canvas');
      bg.width = 1080;
      bg.height = 1920;
      AD.Backgrounds.drawFrame(bg.getContext('2d'), opts, progress, opts.duration, false, false);
      const link = document.createElement('a');
      link.download = `ArmourDillo-BG-${opts.theme}-${opts.bgAnim}.png`;
      link.href = bg.toDataURL('image/png');
      link.click();
    },

    exportVideo(opts, transparentFgOnly, callbacks) {
      const durSec = AD.clamp(Math.round(opts.duration || 25), 3, 60);
      const fps = 30;
      const totalFrames = durSec * fps; // up to 1,800 exact frames!
      const frameMs = 1000 / fps;

      const recCanvas = document.createElement('canvas');
      recCanvas.width = 1080;
      recCanvas.height = 1920;
      const rCtx = recCanvas.getContext('2d');

      if (typeof MediaRecorder === 'undefined' || !recCanvas.captureStream) {
        callbacks.onStatus('⚠ Browser does not support MediaRecorder — use PNG Frames or Static PNG!', 0);
        callbacks.onDone();
        return;
      }

      const candidates = transparentFgOnly
        ? [['video/webm;codecs=vp9', 'webm'], ['video/webm;codecs=vp8', 'webm'], ['video/webm', 'webm']]
        : [['video/mp4;codecs=avc1.42E01E', 'mp4'], ['video/mp4;codecs=avc1', 'mp4'], ['video/mp4', 'mp4'], ['video/webm;codecs=vp8', 'webm'], ['video/webm;codecs=vp9', 'webm']];

      let mimeType = 'video/webm', ext = 'webm';
      for (let i = 0; i < candidates.length; i++) {
        if (MediaRecorder.isTypeSupported(candidates[i][0])) {
          mimeType = candidates[i][0];
          ext = candidates[i][1];
          break;
        }
      }

      const stream = recCanvas.captureStream(0);
      const videoTrack = stream.getVideoTracks()[0];
      const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 5200000 });
      activeRecorder = recorder;
      cancelled = false;
      const chunks = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        activeRecorder = null;
        if (cancelled) {
          callbacks.onStatus('⏹ Export cancelled.', 0);
          callbacks.onDone();
          return;
        }
        const blob = new Blob(chunks, { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = transparentFgOnly
          ? `ArmourDillo-MascotFG-${opts.mascotAnim}-${durSec}s.${ext}`
          : `ArmourDillo-BG-${opts.theme}-${opts.bgAnim}-${durSec}s.${ext}`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 6000);
        callbacks.onStatus(`✓ Exported ${durSec}s (${totalFrames} exact frames @ 30fps) as .${ext.toUpperCase()}!`, 100);
        callbacks.onDone();
      };

      let frame = 0;
      AD.Backgrounds.drawFrame(rCtx, opts, 0, durSec, false, transparentFgOnly);
      recorder.start();
      if (videoTrack && videoTrack.requestFrame) videoTrack.requestFrame();

      const startTime = performance.now();
      function stepFrame() {
        if (cancelled) return;
        frame++;
        const progress = Math.min(1, frame / totalFrames);
        AD.Backgrounds.drawFrame(rCtx, opts, progress, durSec, false, transparentFgOnly);
        if (videoTrack && videoTrack.requestFrame) videoTrack.requestFrame();

        const pct = Math.round(progress * 100);
        callbacks.onStatus(
          `Recording ${durSec}s [${ext.toUpperCase()}]... Frame ${frame}/${totalFrames} (${pct}%)`,
          pct
        );

        if (frame >= totalFrames) {
          setTimeout(() => {
            if (recorder.state !== 'inactive') recorder.stop();
          }, 80);
          return;
        }
        const nextWait = Math.max(0, startTime + (frame + 1) * frameMs - performance.now());
        activeTimer = setTimeout(stepFrame, nextWait);
      }

      activeTimer = setTimeout(stepFrame, frameMs);
    },

    async exportFrameSequence(opts, callbacks) {
      const durSec = AD.clamp(Math.round(opts.duration || 25), 3, 60);
      const totalFrames = durSec * 30;
      cancelled = false;

      if (!window.showDirectoryPicker) {
        callbacks.onStatus('⚠ PNG Sequence folder picker requires Chrome/Edge on localhost (start_studio.bat)!', 0);
        callbacks.onDone();
        return;
      }

      let dirHandle;
      try {
        dirHandle = await window.showDirectoryPicker({ mode: 'readwrite' });
      } catch (e) {
        callbacks.onStatus('⏹ PNG sequence export cancelled.', 0);
        callbacks.onDone();
        return;
      }

      const recCanvas = document.createElement('canvas');
      recCanvas.width = 1080;
      recCanvas.height = 1920;
      const rCtx = recCanvas.getContext('2d');

      for (let f = 0; f < totalFrames; f++) {
        if (cancelled) {
          callbacks.onStatus('⏹ PNG export cancelled.', 0);
          callbacks.onDone();
          return;
        }
        const progress = f / totalFrames;
        AD.Backgrounds.drawFrame(rCtx, opts, progress, durSec, false, false);
        const blob = await new Promise(res => recCanvas.toBlob(res, 'image/png'));
        const fileName = `frame_${String(f).padStart(4, '0')}.png`;
        const fileHandle = await dirHandle.getFileHandle(fileName, { create: true });
        const writable = await fileHandle.createWritable();
        await writable.write(blob);
        await writable.close();

        const pct = Math.round(((f + 1) / totalFrames) * 100);
        callbacks.onStatus(`Writing PNG Frame ${f + 1}/${totalFrames} (${pct}%)...`, pct);
      }

      callbacks.onStatus(`✓ Saved ${totalFrames} lossless PNGs! Run tools/frames_to_mp4.py to compile.`, 100);
      callbacks.onDone();
    }
  };
})(window.ArmourDillo);