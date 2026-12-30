"""Essai toon (8,75 s) : images 30 i/s + voix, sous-titres et son déjà faits du conte. Usage : python3 montage_essai.py images conte.mp4 sortie.mp4"""
import glob, os, subprocess, sys, tempfile
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(H))
import montage as M
src, conte, out = sys.argv[1:4]; F = sorted(glob.glob(src + "/f*.jpg")); D = len(F) / 30
a = os.path.join(tempfile.mkdtemp(), "a.wav"); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", conte, "-t", str(D), "-af", f"afade=t=out:st={D - .35}:d=0.35", a], check=True)
ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1080x1920", "-r", "30", "-i", "-", "-i", a, "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", out], stdin=subprocess.PIPE)
for i, f in enumerate(F):
    t = i / 30; im = Image.open(f).convert("RGBA")
    for x, y, s in M.CAPS:
        if x <= t < y: M.R.draw_caption(im, s, t - x if x > 0 else 1, y - t, 1520, 80)
    if t < 5: M.R.draw_caption(im, "LA VILLE DES RÂLEURS", 1, 5 - t, 165, 46)
    ff.stdin.write(im.convert("RGB").tobytes())
ff.stdin.close(); ff.wait(); print(len(F), "images", round(D, 2), "s")
