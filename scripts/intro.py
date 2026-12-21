"""Exportă din animația aplicației o previzualizare MP4 la 60 de cadre/s."""
from base64 import b64decode
from math import ceil
from pathlib import Path
import subprocess
import sys
from playwright.sync_api import sync_playwright


def export(target):
    if target.suffix != '.mp4':
        raise ValueError('Indică un fișier .mp4')
    fps = 60
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(offline=True)
        page.goto((Path(__file__).resolve().parents[1] / 'app/index.html').as_uri())
        ms = page.evaluate("""() => {
            document.getElementById('skipIntro').click()
            const c=window.frameSurface=document.createElement('canvas')
            c.width=1280
            c.height=720
            return BingoIntro.duration
        }""")
        args = ['ffmpeg', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', str(fps),
                '-c:v', 'png', '-i', '-', '-an', '-vcodec', 'libx264', '-preset', 'medium',
                '-crf', '15', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(target)]
        with subprocess.Popen(args, stdin=subprocess.PIPE) as encoder:
            for i in range(ceil(ms * fps / 1000)):
                data = page.evaluate("""t => {
                    BingoIntro.paint(frameSurface,t)
                    return frameSurface.toDataURL('image/png').split(',')[1]
                }""", i * 1000 / fps)
                encoder.stdin.write(b64decode(data))
            encoder.stdin.close()
            if encoder.wait():
                raise RuntimeError('Eroare la codarea video.')
        browser.close()


if __name__ == '__main__':
    export(Path(sys.argv[1]))
