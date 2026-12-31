#!/usr/bin/env python3
"""
ArmourDillo Studio v8.0 — Lossless PNG Frame Sequence -> H.264 MP4 Compiler
Uses your existing FFmpeg (default C:\\yt\\models\\ffmpeg.exe or PATH) to encode
a frame_0000.png..frame_1799.png folder exported from the Studio into an ultra-crisp
60fps/30fps H.264 MP4 with zero MediaRecorder compression artifacts!
"""

import glob
import os
import shutil
import subprocess
import sys


def find_ffmpeg():
    candidates = [
        r"C:\yt\models\ffmpeg.exe",
        shutil.which("ffmpeg"),
        "ffmpeg.exe",
    ]
    for c in candidates:
        if c and os.path.exists(c):
            return c
    return None


def main():
    if len(sys.argv) < 2:
        print("Usage: python tools/frames_to_mp4.py <folder_with_frame_PNGs> [output.mp4]")
        sys.exit(1)

    in_dir = os.path.abspath(sys.argv[1])
    out_mp4 = sys.argv[2] if len(sys.argv) >= 3 else os.path.join(in_dir, "ArmourDillo-BG-Lossless.mp4")
    ffmpeg = find_ffmpeg()
    if not ffmpeg:
        print("[ERROR] ffmpeg.exe not found in C:\\yt\\models\\ffmpeg.exe or PATH.")
        sys.exit(1)

    frames = sorted(glob.glob(os.path.join(in_dir, "frame_*.png")))
    if not frames:
        print(f"[ERROR] No frame_*.png files found in {in_dir}")
        sys.exit(1)

    print(f"[OK] Found {len(frames)} frames ({len(frames)/30.0:.2f}s @ 30fps). Encoding with {ffmpeg}...")
    cmd = [
        ffmpeg, "-y",
        "-framerate", "30",
        "-i", os.path.join(in_dir, "frame_%04d.png"),
        "-c:v", "libx264",
        "-preset", "fast",
        "-crf", "16",
        "-pix_fmt", "yuv420p",
        out_mp4
    ]
    subprocess.run(cmd, check=True)
    print(f"[SUCCESS] Saved: {out_mp4}")


if __name__ == "__main__":
    main()