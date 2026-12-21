"""Regenerează local cele nouă animații originale. Necesită Chromium Playwright și FFmpeg cu VP9."""
from base64 import b64decode
from pathlib import Path
import subprocess
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
folder=root/'app'/'clipuri'
folder.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page(service_workers='block')
    page.goto((root/'app/index.html').as_uri())
    page.add_script_tag(content=(root/'app/atelier.js').read_text().split('// O singură fotografie')[0].replace('return {edit,readProfile,refresh}', 'return {edit,readProfile,refresh,scene}'))
    for name in ['motor','wheels','history','gears','paint','mileage','timing','roof','trim']:
        frames=page.evaluate((root/'scripts/cadre.js').read_text(),dict(name=name,frames=144,width=360,height=440))
        path=folder/(name+'.webm')
        subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','16','-i','-',
            '-an','-vcodec','libvpx-vp9','-pix_fmt','yuv420p','-b:v','0','-crf','38','-row-mt','1','-threads','3','-speed','3','-g','48',str(path)],
            input=b''.join(b64decode(frame) for frame in frames),check=True)
        print(name,path.stat().st_size,flush=True)
    browser.close()
