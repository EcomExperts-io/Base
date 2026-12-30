#!/usr/bin/env python3
"""Many pictures on one sheet, so they can be read in one go.

  python3 sheet.py pages <folder> <out.jpg> [text in the file name] [columns]
  python3 sheet.py film <film.webm> <start> <seconds> <frames a second> <out.jpg> [columns]

A sheet is for finding what to look at. Open the picture itself before judging text or sharpness.
"""
import glob, os, subprocess, sys, tempfile
from PIL import Image, ImageDraw


def sheet(files, labels, out, cols, width, tallest=1500):
    tiles = []
    for f in files:
        im = Image.open(f).convert("RGB")
        im = im.resize((width, max(1, round(im.height * width / im.width))))
        tiles.append(im.crop((0, 0, width, min(im.height, tallest))))
    rows = [tiles[i : i + cols] for i in range(0, len(tiles), cols)]
    heights = [max(t.height for t in r) + 18 for r in rows]
    page = Image.new("RGB", (cols * (width + 8), sum(heights)), "white")
    draw = ImageDraw.Draw(page)
    y = n = 0
    for r, h in zip(rows, heights):
        for c, t in enumerate(r):
            draw.text((c * (width + 8) + 2, y + 3), labels[n], fill="black")
            page.paste(t, (c * (width + 8), y + 18))
            n += 1
        y += h
    page.save(out, quality=80)
    print(out, page.size, len(tiles), "pictures")


mode = sys.argv[1] if len(sys.argv) > 1 else ""
if mode == "pages":
    folder, out = sys.argv[2:4]
    text = sys.argv[4] if len(sys.argv) > 4 else ""
    cols = int(sys.argv[5]) if len(sys.argv) > 5 else 4
    files = sorted(f for f in glob.glob(folder + "/*.jpg") + glob.glob(folder + "/*.png") if text in os.path.basename(f))
    for part in range(0, len(files), cols * 3):
        name = out if len(files) <= cols * 3 else out.replace(".jpg", f"-{part // (cols * 3) + 1}.jpg")
        group = files[part : part + cols * 3]
        sheet(group, [os.path.basename(f)[:60] for f in group], name, cols, 420)
elif mode == "film":
    film, start, seconds, fps, out = sys.argv[2:7]
    cols = int(sys.argv[7]) if len(sys.argv) > 7 else 5
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(["ffmpeg", "-loglevel", "error", "-ss", start, "-i", film, "-t", seconds, "-vf", f"fps={fps}", d + "/f%04d.png"], check=True)
        files = sorted(glob.glob(d + "/*.png"))
        sheet(files, [f"{float(start) + i / float(fps):.2f}s" for i in range(len(files))], out, cols, 400)
else:
    print(__doc__)
