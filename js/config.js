window.ArmourDillo = window.ArmourDillo || {};

(function (AD) {
  AD.THEMES = {
    // Viral & Hype
    hyper:           { group: '🔥 Viral & Hype', name: 'Hyper Multi-Color (Cyan/Pink/Gold)', c1:'#00f5ff', c2:'#a855f7', c3:'#ff2a85', c4:'#ffd60a', accent:'#38bdf8', accent2:'#ffd60a', glow:'rgba(0,245,255,0.52)', badgeBg:'#121329', bg1:'#0088aa', bg2:'#86198f', bg3:'#9d174d' },
    rainbow:         { group: '🔥 Viral & Hype', name: 'RGB Meme Chaos (Red/Gold/Lime/Cyan)', c1:'#ff3b5c', c2:'#ffd60a', c3:'#22c55e', c4:'#00e5ff', accent:'#ffd60a', accent2:'#00e5ff', glow:'rgba(255,214,10,0.48)', badgeBg:'#161224', bg1:'#991b1b', bg2:'#15803d', bg3:'#0369a1' },
    neon:            { group: '🔥 Viral & Hype', name: 'ArmourDillo Neon (Cyan/Purple/Mint)', c1:'#00e5ff', c2:'#3b82f6', c3:'#d946ef', c4:'#2dd4bf', accent:'#38bdf8', accent2:'#f0abfc', glow:'rgba(0,229,255,0.48)', badgeBg:'#10192d', bg1:'#0284c7', bg2:'#701a75', bg3:'#0f766e' },
    cyber_tokyo:     { group: '🔥 Viral & Hype', name: 'Cyber Tokyo 2099 (Electric/Hot Pink)', c1:'#00f5d4', c2:'#ff007f', c3:'#7b2cbf', c4:'#ffe600', accent:'#00f5d4', accent2:'#ff4da6', glow:'rgba(255,0,127,0.52)', badgeBg:'#1a0924', bg1:'#0f766e', bg2:'#9d174d', bg3:'#4c1d95' },
    royal:           { group: '🔥 Viral & Hype', name: 'King / Crown Flex (Royal/Gold/Ice)', c1:'#3b82f6', c2:'#ffd60a', c3:'#8b5cf6', c4:'#e0f2fe', accent:'#fde047', accent2:'#60a5fa', glow:'rgba(59,130,246,0.5)', badgeBg:'#0e1733', bg1:'#1d4ed8', bg2:'#854d0e', bg3:'#4c1d95' },
    obsidian_gold:   { group: '🔥 Viral & Hype', name: 'Obsidian Gold VIP (Lux Gold/Cyan)', c1:'#ffd60a', c2:'#00f5ff', c3:'#f59e0b', c4:'#fef08a', accent:'#fde047', accent2:'#38bdf8', glow:'rgba(255,214,10,0.52)', badgeBg:'#1b1408', bg1:'#854d0e', bg2:'#0e7490', bg3:'#78350f' },
    cyan:            { group: '🔥 Viral & Hype', name: 'Parrot Cyber (Aqua/Blue/Violet)', c1:'#00f5d4', c2:'#00bbf9', c3:'#6366f1', c4:'#80ffdb', accent:'#5eead4', accent2:'#7dd3fc', glow:'rgba(0,187,249,0.5)', badgeBg:'#092438', bg1:'#0e7490', bg2:'#1d4ed8', bg3:'#4338ca' },
    gold:            { group: '🔥 Viral & Hype', name: 'Hardcore Gold (Gold/Amber/Crimson)', c1:'#ffd60a', c2:'#ff9e00', c3:'#ff4d6d', c4:'#fff3b0', accent:'#fde047', accent2:'#fb923c', glow:'rgba(255,214,10,0.5)', badgeBg:'#301f07', bg1:'#a16207', bg2:'#9a3412', bg3:'#881337' },
    arctic_pulse:    { group: '🔥 Viral & Hype', name: 'Arctic Overdrive (Ice White/Sky/Violet)', c1:'#e0f2fe', c2:'#00e5ff', c3:'#818cf8', c4:'#38bdf8', accent:'#7dd3fc', accent2:'#e0f2fe', glow:'rgba(56,189,248,0.55)', badgeBg:'#081b2e', bg1:'#0369a1', bg2:'#1e3a8a', bg3:'#3730a3' },
    solar_flare:     { group: '🔥 Viral & Hype', name: 'Solar Flare (Supernova Yellow/Cyan)', c1:'#fde047', c2:'#fb7185', c3:'#00f5ff', c4:'#fb923c', accent:'#fde047', accent2:'#38bdf8', glow:'rgba(253,224,71,0.52)', badgeBg:'#2b1407', bg1:'#b45309', bg2:'#be123c', bg3:'#0e7490' },

    // Funny & Comedy
    comedy:          { group: '😂 Comedy & Random', name: 'Pure Comedy Pop (Pink/Yellow/Cyan)', c1:'#ff4da6', c2:'#ffd60a', c3:'#00f5ff', c4:'#ff7b00', accent:'#ffd60a', accent2:'#ff6ec7', glow:'rgba(255,77,166,0.52)', badgeBg:'#2b0f26', bg1:'#9d174d', bg2:'#a16207', bg3:'#0e7490' },
    troll:           { group: '😂 Comedy & Random', name: 'Meme Goblin (Toxic Lime/Purple/Gold)', c1:'#84cc16', c2:'#c026d3', c3:'#facc15', c4:'#22d3ee', accent:'#bef264', accent2:'#f472b6', glow:'rgba(132,204,22,0.5)', badgeBg:'#1b290a', bg1:'#3f6212', bg2:'#701a75', bg3:'#0e7490' },
    goofy:           { group: '😂 Comedy & Random', name: 'Goofball Circus (Coral/Teal/Banana)', c1:'#ff6b6b', c2:'#4ecdc4', c3:'#ffe66d', c4:'#c77dff', accent:'#ffe66d', accent2:'#4ecdc4', glow:'rgba(78,205,196,0.5)', badgeBg:'#241321', bg1:'#991b1b', bg2:'#0f766e', bg3:'#6b21a8' },
    banana:          { group: '😂 Comedy & Random', name: 'Pastel Candy (Mint/Strawberry/Cream)', c1:'#5eead4', c2:'#fda4af', c3:'#fde047', c4:'#93c5fd', accent:'#fde047', accent2:'#fda4af', glow:'rgba(94,234,212,0.45)', badgeBg:'#182130', bg1:'#0f766e', bg2:'#9f1239', bg3:'#1e40af' },
    toxic_sludge:    { group: '😂 Comedy & Random', name: 'Toxic Slime (Acid Green/Magenta)', c1:'#4ade80', c2:'#e879f9', c3:'#a3e635', c4:'#38bdf8', accent:'#a3e635', accent2:'#f0abfc', glow:'rgba(74,222,128,0.5)', badgeBg:'#092412', bg1:'#15803d', bg2:'#86198f', bg3:'#0369a1' },

    // War, Chaos & Betrayal
    chaos:           { group: '💥 Chaos & Betrayal', name: 'Total Server Chaos (Scarlet/Orange/Purple)', c1:'#ff1e56', c2:'#ffac41', c3:'#9d4edd', c4:'#00f5d4', accent:'#ffac41', accent2:'#ff1e56', glow:'rgba(255,30,86,0.55)', badgeBg:'#2b0815', bg1:'#991b1b', bg2:'#9a3412', bg3:'#581c87' },
    red:             { group: '💥 Chaos & Betrayal', name: 'Inferno Red (Crimson/Lava/Gold)', c1:'#ff2e4c', c2:'#ff7b00', c3:'#ffd000', c4:'#fb7185', accent:'#fbbf24', accent2:'#ff6b6b', glow:'rgba(255,46,76,0.5)', badgeBg:'#330d14', bg1:'#991b1b', bg2:'#9a3412', bg3:'#854d0e' },
    lava:            { group: '💥 Chaos & Betrayal', name: 'Fort Magma (Magma/Fire Gold/Pink)', c1:'#ff5400', c2:'#ffbd00', c3:'#ff0054', c4:'#ffd166', accent:'#fde047', accent2:'#fb7185', glow:'rgba(255,84,0,0.52)', badgeBg:'#361306', bg1:'#9a3412', bg2:'#a16207', bg3:'#881337' },
    crimson:         { group: '💥 Chaos & Betrayal', name: 'Cold Betrayal (Blood Red/Violet/Rose)', c1:'#ef233c', c2:'#8338ec', c3:'#ff758f', c4:'#ffb703', accent:'#ff758f', accent2:'#c084fc', glow:'rgba(239,35,60,0.52)', badgeBg:'#2b0914', bg1:'#7f1d1d', bg2:'#581c87', bg3:'#9f1239' },
    sculk_inferno:   { group: '💥 Chaos & Betrayal', name: 'Sculk Inferno (Teal Fire/Crimson)', c1:'#00f5d4', c2:'#ff2a54', c3:'#ff9e00', c4:'#38bdf8', accent:'#ff4d6d', accent2:'#00f5d4', glow:'rgba(255,42,84,0.5)', badgeBg:'#1d0914', bg1:'#0f766e', bg2:'#991b1b', bg3:'#9a3412' },
    crimson_eclipse: { group: '💥 Chaos & Betrayal', name: 'Crimson Eclipse (Blood/Amber/Ash)', c1:'#dc2626', c2:'#f59e0b', c3:'#991b1b', c4:'#fca5a5', accent:'#fca5a5', accent2:'#fbbf24', glow:'rgba(220,38,38,0.52)', badgeBg:'#280808', bg1:'#7f1d1d', bg2:'#92400e', bg3:'#450a0a' },
    blood_moon:      { group: '💥 Chaos & Betrayal', name: 'Blood Moon SMP (Ruby/Indigo/Cyan)', c1:'#f43f5e', c2:'#6366f1', c3:'#22d3ee', c4:'#fda4af', accent:'#fda4af', accent2:'#22d3ee', glow:'rgba(244,63,94,0.5)', badgeBg:'#240916', bg1:'#9f1239', bg2:'#312e81', bg3:'#0e7490' },

    // Deep, Sad & Moody
    sad:             { group: '💔 Deep & Sad', name: 'Rainy Heartbreak (Midnight/Tear Cyan)', c1:'#38bdf8', c2:'#475569', c3:'#818cf8', c4:'#cbd5e1', accent:'#7dd3fc', accent2:'#94a3b8', glow:'rgba(56,189,248,0.34)', badgeBg:'#0b1322', bg1:'#0c2a4d', bg2:'#1e293b', bg3:'#1e1b4b' },
    depressing:      { group: '💔 Deep & Sad', name: 'Broken Lonely Void (Charcoal/Ash/Ghost)', c1:'#94a3b8', c2:'#475569', c3:'#64748b', c4:'#e2e8f0', accent:'#cbd5e1', accent2:'#94a3b8', glow:'rgba(148,163,184,0.28)', badgeBg:'#11161f', bg1:'#1e293b', bg2:'#0f172a', bg3:'#27272a' },
    tragedy:         { group: '💔 Deep & Sad', name: 'Fallen Friend (Dark Burgundy/Slate/Rose)', c1:'#be123c', c2:'#475569', c3:'#6366f1', c4:'#fda4af', accent:'#fda4af', accent2:'#94a3b8', glow:'rgba(190,18,60,0.38)', badgeBg:'#1f0b14', bg1:'#4c0519', bg2:'#1e293b', bg3:'#1e1b4b' },
    midnight:        { group: '💔 Deep & Sad', name: '3AM Overthinking (Abyss Blue/Lavender)', c1:'#60a5fa', c2:'#a78bfa', c3:'#2dd4bf', c4:'#e2e8f0', accent:'#93c5fd', accent2:'#c4b5fd', glow:'rgba(96,165,250,0.36)', badgeBg:'#0a1124', bg1:'#172554', bg2:'#2e1065', bg3:'#134e4a' },
    phantom_violet:  { group: '💔 Deep & Sad', name: 'Phantom Drift (Deep Violet/Ghost Cyan)', c1:'#a78bfa', c2:'#38bdf8', c3:'#4c1d95', c4:'#ddd6fe', accent:'#c4b5fd', accent2:'#7dd3fc', glow:'rgba(167,139,250,0.4)', badgeBg:'#150b2b', bg1:'#3b0764', bg2:'#0c4a6e', bg3:'#1e1b4b' },

    // Minecraft Specials
    emerald:         { group: '🟩 Minecraft Specials', name: '1000 IQ Emerald (Emerald/Lime/Gold)', c1:'#10b981', c2:'#a3e635', c3:'#06b6d4', c4:'#facc15', accent:'#6ee7b7', accent2:'#fde047', glow:'rgba(16,185,129,0.48)', badgeBg:'#06291e', bg1:'#047857', bg2:'#4d7c0f', bg3:'#0e7490' },
    warden:          { group: '🟩 Minecraft Specials', name: 'Warden Deep Dark (Sculk Teal/Soul Purple)', c1:'#00f5d4', c2:'#0ea5e9', c3:'#8b5cf6', c4:'#a5f3fc', accent:'#5eead4', accent2:'#a78bfa', glow:'rgba(0,245,212,0.48)', badgeBg:'#071f2b', bg1:'#0f766e', bg2:'#0369a1', bg3:'#4c1d95' },
    void:            { group: '🟩 Minecraft Specials', name: 'End Void (Purple/Pink/Cyan)', c1:'#a855f7', c2:'#ec4899', c3:'#06b6d4', c4:'#e9d5ff', accent:'#e879f9', accent2:'#38bdf8', glow:'rgba(168,85,247,0.52)', badgeBg:'#1e0b36', bg1:'#581c87', bg2:'#9d174d', bg3:'#155e75' },
    diamond:         { group: '🟩 Minecraft Specials', name: 'Frost Diamond (Ice/Indigo/Pink)', c1:'#38bdf8', c2:'#818cf8', c3:'#f472b6', c4:'#67e8f9', accent:'#7dd3fc', accent2:'#f9a8d4', glow:'rgba(56,189,248,0.48)', badgeBg:'#0b2038', bg1:'#0284c7', bg2:'#3730a3', bg3:'#831843' },
    emerald_matrix:  { group: '🟩 Minecraft Specials', name: 'Hacker Matrix (Neon Emerald/Ice Cyan)', c1:'#22c55e', c2:'#00f5d4', c3:'#84cc16', c4:'#bbf7d0', accent:'#4ade80', accent2:'#00f5d4', glow:'rgba(34,197,94,0.5)', badgeBg:'#052212', bg1:'#15803d', bg2:'#0f766e', bg3:'#166534' }
  };

  AD.BG_ANIMS = [
    { id: 'embers',       name: '1. Inferno Embers & Beams' },
    { id: 'warpspeed',    name: '2. Hyperspace Warp Streaks' },
    { id: 'matrix',       name: '3. Minecraft Pixel Rain / Glitch' },
    { id: 'rain',         name: '4. Heavy Sad Rain & Lightning' },
    { id: 'shockwave',    name: '5. Bass Pulse Shockwave Rings' },
    { id: 'aurora',       name: '6. Liquid Aurora Waves & Bokeh' },
    { id: 'confetti',     name: '7. Meme Chaos Confetti & Stars' },
    { id: 'cybergrid',    name: '8. 3D Retro Cyber Grid' },
    { id: 'chaosbolts',   name: '9. Chaotic Lightning Storm' },
    { id: 'vortex',       name: '10. Swirling Galaxy Vortex' },
    { id: 'fireworks',    name: '11. Celebration Sky Fireworks' },
    { id: 'ash',          name: '12. Slow Drifting Ash & Mist (Sad)' },
    { id: 'holocubes',    name: '13. Floating 3D Minecraft Cubes' },
    { id: 'synthhorizon', name: '14. Dual Neon Laser Horizons' },
    { id: 'speedlines',   name: '15. Anime Impact Speed Lines' },
    { id: 'sculkspores',  name: '16. Deep Dark Sculk Spores' }
  ];

  AD.ACTIONS = [
    { id: 'auto_director',     name: '0. Auto-Director Cinematic Remix (Up to 60s!)' },
    { id: 'sub_smash',         name: '1. Subscribe CTA Smash + SUBSCRIBED Flip' },
    { id: 'like_bell_combo',   name: '2. Like Counter Surge + Bell Ring Shockwave' },
    { id: 'hacker_1000iq',     name: '3. 1000 IQ Hacker Rig + Visor Code Reflection' },
    { id: 'backflip_3d',       name: '4. True 2.5D Tucked Backflip + Stomp Shake' },
    { id: 'point_up_hook',     name: '5. Point Up at Clip (WAIT FOR IT!)' },
    { id: 'visor_laser_rage',  name: '6. Laser Visor Overdrive + Screen Shake' },
    { id: 'cyber_dash_blitz',  name: '7. Side-Profile Cyber Dash + Ghost Trails' },
    { id: 'moonwalk_glide',    name: '8. Smooth Articulated Moonwalk Glide' },
    { id: 'crown_flex_aura',   name: '9. 3D Spinning Crown Flex + Aura Burst' },
    { id: 'w_or_l_debate',     name: '10. 3D Flipping W / L Debate Card' },
    { id: 'popcorn_watch',     name: '11. Cinema Popcorn Bucket + Flying Kernels' },
    { id: 'jaw_drop_shock',    name: '12. Extreme Close-Up Shocked Zoom' },
    { id: 'vibe_headbang',     name: '13. Headphone Beat-Drop Headbang' },
    { id: 'sneak_peek_corner', name: '14. Corner Sneak Peek + Visor Glint' },
    { id: 'gamer_rage_slam',   name: '15. Ground Crack Rage Slam' },
    { id: 'hero_landing',      name: '16. Superhero Drop-In + Shockwave Cracks' },
    { id: 'glitch_teleport',   name: '17. Cyber Glitch Teleport Strike' },
    { id: 'sad_rain_vibe',     name: '18. 3AM Sad Vibe + Drooped Head' },
    { id: 'peace_out_warp',    name: '19. Peace Out + Hologram Dissolve' },
    { id: 'aura_idle',         name: '20. Subtle Breathing Idle + Tail Sway' }
  ];

  AD.CAM_MODES = [
    { id: 'auto_director', name: 'Auto-Director (Multi-Cut Angles)' },
    { id: 'full_stage',    name: 'Wide Hero 3/4 (Full Character)' },
    { id: 'hero_closeup',  name: 'Upper Torso + Visor Close-Up' },
    { id: 'visor_extreme', name: 'Extreme Visor Lens Shot' },
    { id: 'low_angle',     name: 'Low-Angle Crown Sneakers Flex' },
    { id: 'dutch_action',  name: 'Dynamic Dutch Action Tilt' }
  ];

  AD.COUNTER_PRESETS = {
    viral: { likeStart: 1840, likeEnd: 24910, comStart: 138, comEnd: 6420, viewStart: 118420, viewEnd: 2184590 },
    mega:  { likeStart: 4210, likeEnd: 86420, comStart: 312, comEnd: 14850, viewStart: 452100, viewEnd: 6458210 },
    climb: { likeStart: 620,  likeEnd: 12480, comStart: 48,  comEnd: 2840,  viewStart: 42150,  viewEnd: 894320 }
  };

  AD.BUILTIN_PRESETS = [
    {
      id: 'unstable_hype',
      name: '🔥 Unstable SMP 1000 IQ Hype',
      theme: 'hyper', bgAnim: 'warpspeed', mascotAnim: 'auto_director', cameraMode: 'auto_director',
      badgeText: 'Unstable SMP',
      hookText: 'Parrot pulled off a *1,000 IQ* war play... and Theo lost his mind 💀',
      debateQuestion: '👑 BEST UNSTABLE SMP PLAY?',
      pillLeft: '🦜 PARROT 1000 IQ', pillRight: '💀 INSANE CLUTCH',
      cardStyle: 'obsidian', borderStyle: 'gradient', hookStyle: 'pill', duration: 25
    },
    {
      id: 'sub_cta_blitz',
      name: '🚀 Viral Subscribe Smash CTA',
      theme: 'cyber_tokyo', bgAnim: 'shockwave', mascotAnim: 'sub_smash', cameraMode: 'auto_director',
      badgeText: '1000 IQ Clutch',
      hookText: 'Bro literally broke the server *WITHOUT* touching a single sword ⚡',
      debateQuestion: '🔥 DID HE DESERVE THE WIN?',
      pillLeft: '👍 PURE GENIUS', pillRight: '🚨 PURE LUCK',
      cardStyle: 'obsidian', borderStyle: 'brackets', hookStyle: 'glow', duration: 22
    },
    {
      id: 'hacker_play',
      name: '💻 1000 IQ Hacker Mode',
      theme: 'emerald_matrix', bgAnim: 'matrix', mascotAnim: 'hacker_1000iq', cameraMode: 'auto_director',
      badgeText: '1,000 IQ Trap',
      hookText: 'How he tracked the *EXACT* hidden base coords in 4 seconds 🤯',
      debateQuestion: '🧠 SCRIPTED OR GENIUS?',
      pillLeft: '💻 MASTERMIND', pillRight: '👀 TOO SUS',
      cardStyle: 'grid', borderStyle: 'double', hookStyle: 'contrast', duration: 24
    },
    {
      id: 'betrayal_tragedy',
      name: '💔 Cold SMP Betrayal',
      theme: 'crimson_eclipse', bgAnim: 'rain', mascotAnim: 'sad_rain_vibe', cameraMode: 'hero_closeup',
      badgeText: 'SMP Betrayal',
      hookText: 'He trusted his *best friend*... right before the TNT dropped 💔',
      debateQuestion: '⚖️ WAS THE BETRAYAL FAIR?',
      pillLeft: '😈 SMART MOVE', pillRight: '💔 COLD HEARTED',
      cardStyle: 'frosted', borderStyle: 'gradient', hookStyle: 'glow', duration: 23
    },
    {
      id: 'pure_comedy',
      name: '😂 Unstable Comedy Chaos',
      theme: 'comedy', bgAnim: 'confetti', mascotAnim: 'backflip_3d', cameraMode: 'auto_director',
      badgeText: 'Funny Moment',
      hookText: 'He tried to lie straight to *_ClownPierce\'s_* face... 😭💀',
      debateQuestion: '😂 BIGGEST LIE ON THE SMP?',
      pillLeft: '🤡 CAUGHT IN 4K', pillRight: '🔥 ALMOST WORKED',
      cardStyle: 'obsidian', borderStyle: 'gradient', hookStyle: 'pill', duration: 22
    }
  ];

  // Exact Shotcut Zero-Resize Cutout Constants
  AD.VID = { x: 4, y: 657, w: 1072, h: 606, r: 14 };
  AD.STAT_H = 64;
  AD.STAT_R = 16;
  AD.STAT_PILLS = [
    { id: 'likes',    x: 28,  w: 292 },
    { id: 'comments', x: 336, w: 268 },
    { id: 'views',    x: 620, w: 432 }
  ];

  AD.getLayout = function (mode) {
    if (mode === 'compact')    return { mode, card: { x: 4, y: 235, w: 1072, h: 1126, r: 24 }, statY: 1278 };
    if (mode === 'debateOnly') return { mode, card: { x: 4, y: 235, w: 1072, h: 1172, r: 24 }, statY: 1322 };
    return                            { mode, card: { x: 4, y: 235, w: 1072, h: 1217, r: 24 }, statY: 1368 };
  };

  AD.roundRectPath = function (c, x, y, w, h, r) {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    c.beginPath();
    c.moveTo(x + rad, y);
    c.lineTo(x + w - rad, y);
    c.quadraticCurveTo(x + w, y, x + w, y + rad);
    c.lineTo(x + w, y + h - rad);
    c.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    c.lineTo(x + rad, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - rad);
    c.lineTo(x, y + rad);
    c.quadraticCurveTo(x, y, x + rad, y);
    c.closePath();
  };

  AD.makeMultiGrad = function (c, x1, y1, x2, y2, theme) {
    const g = c.createLinearGradient(x1, y1, x2, y2);
    g.addColorStop(0, theme.c1);
    g.addColorStop(0.34, theme.c2);
    g.addColorStop(0.68, theme.c3);
    g.addColorStop(1, theme.c4);
    return g;
  };

  AD.seeded = function (i, salt) {
    return Math.abs(Math.sin((i + 1) * salt) * 43758.5453) % 1;
  };

  AD.clamp = function (v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  };

  AD.lerp = function (a, b, t) {
    return a + (b - a) * t;
  };

  AD.smoothstep = function (t) {
    const x = AD.clamp(t, 0, 1);
    return x * x * (3 - 2 * x);
  };

  AD.easeOutBack = function (t) {
    const x = AD.clamp(t, 0, 1) - 1;
    const s = 1.70158;
    return 1 + (s + 1) * x * x * x + s * x * x;
  };
})(window.ArmourDillo);