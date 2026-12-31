# ArmourDillo Shorts Studio v8.0 (2.5D/3D Pro Cyber Mascot Edition)

A lightweight, zero-dependency, 4GB-RAM-friendly YouTube Shorts Studio built specifically for **ArmourDillo (`@Armour-Dillo`)** and **Shotcut Zero-Resize 1080×1920 @ 30fps** workflows.

## Key Upgrades Over v7.0
- **Exact Character 14-Part Articulated Rig (`rig_slicer.py` + `auto_slicer.js`):** Slices your exact `1024×1536` ArmourDillo PNG into feathered head, visor glow mask, headphone glow mask, curved tail, torso, seamlessly inpainted open-chest torso, crossed arms, hips, left/right shins, left/right crown sneakers, plus armored forearm/glove sprites cut straight from your mascot's own metallic plates.
- **2.5D Perspective Strip Deformation & 3D Virtual Camera:** Real perspective foreshortening, sinusoidal tail chains, 2-bone IK arms, dynamic visor code/laser reflections, motion-blur trails, impact camera shakes, and **6 Camera Modes** (`Auto Director`, `Full Stage`, `Hero Close-Up`, `Visor Extreme`, `Low Angle`, `Dutch Action`).
- **20 Choreographed Multi-Phase Actions:** Fixes every v7 limitation—true 6-phase tucked 2.5D backflip (`backflip_3d`), 3D holographic hacker rig with visor code reflection (`hacker_1000iq`), realistic YouTube Like/Bell/Subscribe smash bar (`sub_smash`, `like_bell_combo`), smooth articulated moonwalk (`moonwalk_glide`), and `auto_director` multi-angle remix.
- **Up to 60 Seconds / 1,800 Exact Frames (`30fps`):** Live timeline scrubber (`0.0s–60.0s`), deterministic frame-stepper, plus optional PNG-sequence to FFmpeg compiler (`tools/frames_to_mp4.py`).
- **32 Color Palettes & 16 Background FX:** Expanded palettes and motion backgrounds with live stats pill counters.

## Quick Start
1. Place your exact character PNG at `assets/mascot/armourdillo_master.png`.
2. Optional (if Python 3 + Pillow + NumPy are installed): run `slice_character.bat` once to bake `assets/rig/*.png` and `js/rig_assets_embedded.js`.
3. Double-click `start_studio.bat` (or open `index.html` directly in Chrome/Edge).
4. If you skipped step 2, simply upload your PNG in the **Upload Exact Mascot / Avatar PNG** box inside the Studio—it auto-slices in ~0.4s and saves in browser IndexedDB!

## Shotcut Zero-Resize Stack (1080×1920 @ 30fps)
- `V1` (Bottom): `ArmourDillo-BG-*.mp4` (Animated BG + Ticking Stats + 2.5D Mascot)
- `V2` (Middle): 16:9 Minecraft clip (`x=4, y=657, w=1072, h=606` — **NO RESIZE**)
- `V3` (Top): `ArmourDillo-Overlay.png` (Sharp card frame + transparent cutouts)
- `V4`: Reaction text, static PNG meme pop-ups (`<800×800`), active captions