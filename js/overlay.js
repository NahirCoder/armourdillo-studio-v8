window.ArmourDillo = window.ArmourDillo || {};

(function (AD) {
  function drawCardSurface(c, card, theme, cardStyle) {
    c.save();
    AD.roundRectPath(c, card.x, card.y, card.w, card.h, card.r);
    c.clip();

    if (cardStyle === 'pitch') {
      c.fillStyle = '#05060a';
      c.fillRect(card.x, card.y, card.w, card.h);
    } else if (cardStyle === 'frosted') {
      const fGrad = c.createLinearGradient(card.x, card.y, card.x + card.w, card.y + card.h);
      fGrad.addColorStop(0, 'rgba(18, 25, 45, 0.88)');
      fGrad.addColorStop(0.5, 'rgba(12, 16, 30, 0.86)');
      fGrad.addColorStop(1, 'rgba(28, 16, 40, 0.88)');
      c.fillStyle = fGrad;
      c.fillRect(card.x, card.y, card.w, card.h);
    } else {
      const baseGrad = c.createLinearGradient(card.x, card.y, card.x + card.w, card.y + card.h);
      baseGrad.addColorStop(0, 'rgba(13, 18, 34, 0.97)');
      baseGrad.addColorStop(0.5, 'rgba(9, 12, 22, 0.96)');
      baseGrad.addColorStop(1, 'rgba(22, 12, 32, 0.97)');
      c.fillStyle = baseGrad;
      c.fillRect(card.x, card.y, card.w, card.h);
    }

    const g1 = c.createRadialGradient(card.x + 150, card.y + 110, 10, card.x + 150, card.y + 110, 340);
    g1.addColorStop(0, theme.c1 + '38');
    g1.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g1;
    c.fillRect(card.x, card.y, card.w, 420);

    const g2 = c.createRadialGradient(card.x + card.w - 130, card.y + 110, 10, card.x + card.w - 130, card.y + 110, 330);
    g2.addColorStop(0, theme.c3 + '30');
    g2.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g2;
    c.fillRect(card.x, card.y, card.w, 420);

    if (cardStyle === 'grid' || cardStyle === 'obsidian') {
      c.strokeStyle = cardStyle === 'grid' ? theme.c1 + '1a' : 'rgba(255,255,255,0.03)';
      c.lineWidth = 1;
      for (let gx = card.x; gx < card.x + card.w; gx += 44) {
        c.beginPath(); c.moveTo(gx, card.y); c.lineTo(gx, card.y + card.h); c.stroke();
      }
      for (let gy = card.y; gy < card.y + card.h; gy += 44) {
        c.beginPath(); c.moveTo(card.x, gy); c.lineTo(card.x + card.w, gy); c.stroke();
      }
    }
    c.restore();
  }

  function drawCardBorder(c, card, theme, borderStyle) {
    c.save();
    const grad = AD.makeMultiGrad(c, card.x, card.y, card.x + card.w, card.y + card.h, theme);
    if (borderStyle === 'dashed') {
      AD.roundRectPath(c, card.x, card.y, card.w, card.h, card.r);
      c.setLineDash([28, 12]);
      c.lineWidth = 3.5;
      c.strokeStyle = grad;
      c.stroke();
      c.setLineDash([]);
    } else if (borderStyle === 'double') {
      AD.roundRectPath(c, card.x, card.y, card.w, card.h, card.r);
      c.lineWidth = 3.5; c.strokeStyle = grad; c.stroke();
      AD.roundRectPath(c, card.x + 6, card.y + 6, card.w - 12, card.h - 12, card.r - 5);
      c.lineWidth = 1.5; c.strokeStyle = theme.c1 + 'aa'; c.stroke();
    } else {
      AD.roundRectPath(c, card.x, card.y, card.w, card.h, card.r);
      c.lineWidth = 3.5; c.strokeStyle = grad; c.stroke();
      AD.roundRectPath(c, card.x + 2, card.y + 2, card.w - 4, card.h - 4, Math.max(4, card.r - 2));
      c.lineWidth = 1; c.strokeStyle = 'rgba(255,255,255,0.22)'; c.stroke();
      if (borderStyle === 'brackets') {
        const len = 56;
        c.lineWidth = 5; c.lineCap = 'square';
        [
          [card.x, card.y, 1, 1, theme.c1],
          [card.x + card.w, card.y, -1, 1, theme.c3],
          [card.x, card.y + card.h, 1, -1, theme.c2],
          [card.x + card.w, card.y + card.h, -1, -1, theme.c4]
        ].forEach(([cx, cy, dx, dy, col]) => {
          c.strokeStyle = col;
          c.beginPath(); c.moveTo(cx + dx * len, cy); c.lineTo(cx, cy); c.lineTo(cx, cy + dy * len); c.stroke();
        });
      }
    }
    c.restore();
  }

  function layoutAndDrawHook(c, text, centerX, boxTop, boxBottom, maxWidth, baseColor, theme, hookStyle) {
    const lineHeight = 52;
    const paragraphs = text.split('\n');
    const allLines = [];
    const hlPalette = hookStyle === 'contrast' ? [theme.c4, theme.c1] : [theme.accent, theme.c4, theme.c3, theme.c1];

    function getFont(isItalic) {
      return (isItalic ? 'italic ' : '') + '800 41px "Segoe UI", Arial, sans-serif';
    }

    let hlGroupIndex = 0;
    paragraphs.forEach(para => {
      const chunks = [];
      let isHL = false, isItalic = false, buf = '', activeCol = hlPalette[0];
      for (let i = 0; i < para.length; i++) {
        const ch = para[i];
        if (ch === '*' && (isHL || para.indexOf('*', i + 1) !== -1)) {
          if (buf) { chunks.push({ text: buf, hl: isHL, col: activeCol, italic: isItalic }); buf = ''; }
          isHL = !isHL;
          if (isHL) { activeCol = hlPalette[hlGroupIndex % hlPalette.length]; hlGroupIndex++; }
        } else if (ch === '_' && (isItalic || para.indexOf('_', i + 1) !== -1)) {
          if (buf) { chunks.push({ text: buf, hl: isHL, col: activeCol, italic: isItalic }); buf = ''; }
          isItalic = !isItalic;
        } else {
          buf += ch;
        }
      }
      if (buf) chunks.push({ text: buf, hl: isHL, col: activeCol, italic: isItalic });

      const units = [];
      let currentWord = [];
      chunks.forEach(ch => {
        ch.text.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            if (currentWord.length) { units.push({ isSpace: false, parts: currentWord }); currentWord = []; }
            units.push({ isSpace: true, parts: [{ text: part, hl: ch.hl, col: ch.col, italic: ch.italic }] });
          } else {
            currentWord.push({ text: part, hl: ch.hl, col: ch.col, italic: ch.italic });
          }
        });
      });
      if (currentWord.length) units.push({ isSpace: false, parts: currentWord });

      function measureUnit(u) {
        let w = 0;
        u.parts.forEach(p => { c.font = getFont(p.italic); w += c.measureText(p.text).width; });
        return w;
      }

      let line = [], lineW = 0;
      units.forEach(u => {
        const uw = measureUnit(u);
        if (lineW + uw > maxWidth && line.length > 0 && !u.isSpace) {
          allLines.push(line);
          line = [u];
          lineW = uw;
        } else {
          line.push(u);
          lineW += uw;
        }
      });
      if (line.length > 0) allLines.push(line);
    });

    const totalHeight = allLines.length * lineHeight;
    let y = boxTop + Math.max(8, (boxBottom - boxTop - totalHeight) / 2);
    c.save();
    c.textBaseline = 'top';
    allLines.forEach(line => {
      while (line.length > 0 && line[line.length - 1].isSpace) line.pop();
      while (line.length > 0 && line[0].isSpace) line.shift();
      let totalW = 0;
      line.forEach(u => u.parts.forEach(p => { c.font = getFont(p.italic); totalW += c.measureText(p.text).width; }));
      let cursorX = centerX - totalW / 2;
      line.forEach(u => {
        u.parts.forEach(p => {
          c.font = getFont(p.italic);
          const pw = c.measureText(p.text).width;
          if (p.hl && hookStyle === 'pill' && p.text.trim()) {
            c.save();
            c.shadowBlur = 0;
            AD.roundRectPath(c, cursorX - 5, y - 2, pw + 10, 48, 10);
            c.fillStyle = p.col + '33';
            c.fill();
            c.lineWidth = 2;
            c.strokeStyle = p.col;
            c.stroke();
            c.restore();
            c.shadowColor = p.col + '99';
            c.shadowBlur = 10;
            c.fillStyle = '#ffffff';
          } else if (p.hl) {
            c.shadowColor = p.col + 'aa';
            c.shadowBlur = 14;
            c.fillStyle = p.col;
          } else {
            c.shadowColor = 'rgba(0,0,0,0.9)';
            c.shadowBlur = 8;
            c.fillStyle = baseColor;
          }
          c.fillText(p.text, cursorX, y);
          cursorX += pw;
        });
      });
      y += lineHeight;
    });
    c.restore();
  }

  AD.Overlay = {
    render(ctx, opts) {
      const { mode, card, statY } = AD.getLayout(opts.cardLayoutMode);
      const theme = AD.THEMES[opts.theme] || AD.THEMES.hyper;

      ctx.clearRect(0, 0, 1080, 1920);
      ctx.save();
      ctx.shadowColor = theme.glow;
      ctx.shadowBlur = 36;
      AD.roundRectPath(ctx, card.x, card.y, card.w, card.h, card.r);
      ctx.fillStyle = '#090b12';
      ctx.fill();
      ctx.restore();

      drawCardSurface(ctx, card, theme, opts.cardStyle);
      drawCardBorder(ctx, card, theme, opts.borderStyle);

      // Circular Avatar (uses head crop or full uploaded logo)
      const avSize = 116;
      const avCenterX = card.x + 34 + avSize / 2;
      const avCenterY = card.y + 24 + avSize / 2;
      const avRadius = avSize / 2;

      if (opts.avatarImage) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(avCenterX, avCenterY, avRadius, 0, Math.PI * 2);
        ctx.clip();
        const drawSize = avSize * 1.15;
        ctx.drawImage(opts.avatarImage, avCenterX - drawSize / 2, avCenterY - drawSize / 2 + 4, drawSize, drawSize);
        ctx.restore();
      } else {
        ctx.save();
        ctx.beginPath();
        ctx.arc(avCenterX, avCenterY, avRadius, 0, Math.PI * 2);
        ctx.fillStyle = '#141928';
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = '900 38px "Segoe UI", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('AD', avCenterX, avCenterY);
        ctx.restore();
      }

      ctx.save();
      ctx.beginPath();
      ctx.arc(avCenterX, avCenterY, avRadius, 0, Math.PI * 2);
      ctx.lineWidth = 4;
      ctx.strokeStyle = AD.makeMultiGrad(ctx, avCenterX - avRadius, avCenterY - avRadius, avCenterX + avRadius, avCenterY + avRadius, theme);
      ctx.shadowColor = theme.c1;
      ctx.shadowBlur = 14;
      ctx.stroke();
      ctx.restore();

      const textX = card.x + 34 + avSize + 20;
      ctx.save();
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 45px "Segoe UI", Arial, sans-serif';
      ctx.shadowColor = theme.c1 + '66';
      ctx.shadowBlur = 12;
      ctx.fillText('ArmourDillo', textX, card.y + 32);
      const nameW = ctx.measureText('ArmourDillo').width;
      ctx.restore();

      const vX = textX + nameW + 24, vY = card.y + 56;
      ctx.save();
      ctx.beginPath(); ctx.arc(vX, vY, 15, 0, Math.PI * 2); ctx.fillStyle = theme.c1; ctx.fill();
      ctx.strokeStyle = '#05070c'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(vX - 6, vY); ctx.lineTo(vX - 1.5, vY + 5); ctx.lineTo(vX + 7, vY - 5); ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.textBaseline = 'top';
      ctx.fillStyle = theme.accent;
      ctx.font = '700 29px "Segoe UI", Arial, sans-serif';
      ctx.fillText('@Armour-Dillo', textX, card.y + 88);
      ctx.restore();

      const badgeText = (opts.badgeText || '').trim() || 'Unstable SMP';
      ctx.font = '800 24px "Segoe UI", Arial, sans-serif';
      const badgeW = Math.max(185, ctx.measureText(badgeText).width + 62);
      const badgeH = 50;
      const badgeX = card.x + card.w - 30 - badgeW;
      const badgeY = card.y + 44;

      AD.roundRectPath(ctx, badgeX, badgeY, badgeW, badgeH, 25);
      ctx.fillStyle = theme.badgeBg; ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = AD.makeMultiGrad(ctx, badgeX, badgeY, badgeX + badgeW, badgeY + badgeH, theme);
      ctx.stroke();
      ctx.fillStyle = theme.c4;
      ctx.fillRect(badgeX + 19, badgeY + 17, 16, 16);
      ctx.fillStyle = '#ffffff';
      ctx.textBaseline = 'middle';
      ctx.fillText(badgeText, badgeX + 45, badgeY + badgeH / 2 + 1);

      ctx.save();
      const sepGrad = ctx.createLinearGradient(card.x + 30, 0, card.x + card.w - 30, 0);
      sepGrad.addColorStop(0, 'rgba(0,0,0,0)');
      sepGrad.addColorStop(0.25, theme.c1 + '88');
      sepGrad.addColorStop(0.5, theme.c3 + '88');
      sepGrad.addColorStop(0.75, theme.c4 + '88');
      sepGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.strokeStyle = sepGrad; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(card.x + 30, card.y + 160); ctx.lineTo(card.x + card.w - 30, card.y + 160); ctx.stroke();
      ctx.restore();

      layoutAndDrawHook(ctx, opts.hookText || '', 540, 402, 646, 970, '#ffffff', theme, opts.hookStyle);

      // Transparent Shotcut 16:9 Clip Window
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = '#000000';
      AD.roundRectPath(ctx, AD.VID.x, AD.VID.y, AD.VID.w, AD.VID.h, AD.VID.r);
      ctx.fill();
      ctx.restore();

      ctx.save();
      AD.roundRectPath(ctx, AD.VID.x, AD.VID.y, AD.VID.w, AD.VID.h, AD.VID.r);
      ctx.lineWidth = 3;
      ctx.strokeStyle = AD.makeMultiGrad(ctx, AD.VID.x, AD.VID.y, AD.VID.x + AD.VID.w, AD.VID.y + AD.VID.h, theme);
      ctx.stroke();
      ctx.restore();

      const watermark = (opts.watermarkText || '').trim();
      if (watermark) {
        ctx.save();
        ctx.font = '800 25px "Segoe UI", Arial, sans-serif';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
        ctx.shadowColor = 'rgba(0,0,0,0.95)';
        ctx.shadowBlur = 8;
        ctx.textBaseline = 'bottom';
        const wmW = ctx.measureText(watermark).width;
        ctx.fillText(watermark, AD.VID.x + AD.VID.w - wmW - 22, AD.VID.y + AD.VID.h - 14);
        ctx.restore();
      }

      if (mode === 'full' || mode === 'debateOnly') {
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.font = '900 31px "Segoe UI", Arial, sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = theme.c3 + '88';
        ctx.shadowBlur = 10;
        ctx.fillText(opts.debateQuestion || '', 540, 1273);
        ctx.restore();
      }

      if (mode === 'full') {
        const vpY = 1313, vpH = 42, vpW = 492;
        AD.roundRectPath(ctx, 540 - vpW - 12, vpY, vpW, vpH, 13);
        ctx.fillStyle = theme.c1 + '22'; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = theme.c1; ctx.stroke();
        ctx.save();
        ctx.font = '800 23px "Segoe UI", Arial, sans-serif';
        ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(opts.pillLeft || '', 540 - vpW / 2 - 12, vpY + vpH / 2 + 1);
        ctx.restore();

        AD.roundRectPath(ctx, 540 + 12, vpY, vpW, vpH, 13);
        ctx.fillStyle = theme.c3 + '22'; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = theme.c3; ctx.stroke();
        ctx.save();
        ctx.font = '800 23px "Segoe UI", Arial, sans-serif';
        ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(opts.pillRight || '', 540 + vpW / 2 + 12, vpY + vpH / 2 + 1);
        ctx.restore();
      }

      AD.STAT_PILLS.forEach(p => {
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = '#000000';
        AD.roundRectPath(ctx, p.x, statY, p.w, AD.STAT_H, AD.STAT_R);
        ctx.fill();
        ctx.restore();

        ctx.save();
        AD.roundRectPath(ctx, p.x, statY, p.w, AD.STAT_H, AD.STAT_R);
        ctx.lineWidth = 2;
        ctx.strokeStyle = AD.makeMultiGrad(ctx, p.x, statY, p.x + p.w, statY + AD.STAT_H, theme);
        ctx.stroke();
        ctx.restore();
      });
    }
  };
})(window.ArmourDillo);