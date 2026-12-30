"""Conte n°1 en dessin animé 3D — montage 30 i/s. Voix, musique et bruitages : ceux du conte déjà monté (0 crédit).
Usage : python3 montage_toon.py dossier_images son.(mp4|wav) sortie.mp4   (son.wav = montage.py avec les images Blender, ou la vidéo déjà livrée)"""
import glob, os, subprocess, sys
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(H))
import montage as M
R, G = M.R, M.G0
Y = 1500                                       # sous-titres : sous les visages, au-dessus de la description TikTok


def habille(im, t):
    f = im.convert("RGBA")
    for a, b, x in M.CAPS:
        if a <= t < b: R.draw_caption(f, x, t - a if a > 0 else 1, b - t, Y, 80)
    for a, b, x in M.JOURS:
        if a <= t < b: R.draw_caption(f, x, t - a, b - t, Y, 108)
    if t < 5: R.draw_caption(f, "LA VILLE DES RÂLEURS", 1, 5 - t, 165, 46)
    if t > G + 1.35: R.draw_caption(f, "#Grmbl…#", t - G - 1.35, 9, 1385, 88)
    if t > G + .25: R.draw_caption(f, "Nouvelle histoire très bientôt · *abonne-toi*", t - G - .25, 9, 1535, 44)
    return f.convert("RGB")


if __name__ == "__main__":
    src, son, out = sys.argv[1:4]; F = sorted(glob.glob(src + "/f*.jpg"))
    ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1080x1920", "-r", "30", "-i", "-", "-i", son, "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-crf", "18", "-preset", "fast", "-pix_fmt", "yuv420p",
                           "-c:a", "copy" if son.endswith(".mp4") else "aac", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
    for i, f in enumerate(F): ff.stdin.write(habille(Image.open(f), i / 30).tobytes())
    ff.stdin.close(); ff.wait(); print(len(F), "images", round(len(F) / 30, 2), "s")
