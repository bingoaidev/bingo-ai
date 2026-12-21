"""Produce local filmul didactic, fără fotografii, date din profil sau apeluri AI."""
import sys
import subprocess
from pathlib import Path
from base64 import b64decode
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
output=Path(sys.argv[1]).resolve()
assert output.suffix=='.mp4' and not output.exists()
with TemporaryDirectory() as td, sync_playwright() as pw:
    path=Path(td)/'lectie.js'
    env=next(root/d/'node_modules' for d in ['mobil','worker'] if (root/d/'node_modules/three').is_dir())
    subprocess.run([str(env/'.bin/esbuild'),'scripts/lectie-injector.js','--bundle','--outfile='+str(path),
                    '--alias:three='+str(env/'three/build/three.module.js')],cwd=root,check=True)
    b=pw.chromium.launch(args=['--enable-unsafe-swiftshader'])
    p=b.new_page(offline=True)
    p.add_script_tag(path=str(path))
    def frame(t):
        return b64decode(p.evaluate('time=>window.frame(time)',t))
    if '--plan' in sys.argv:
        for i,t in enumerate([1.5,6,10,16,21,26,32,38]):
            output.with_name('cadru'+str(i)+'.jpg').write_bytes(frame(t))
    else:
        fps=24
        args=['ffmpeg','-hide_banner','-loglevel','error','-n','-f','image2pipe','-c:v','mjpeg','-framerate',str(fps),'-i','-',
            '-an','-vcodec','libx264','-preset','veryfast','-threads','3','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',str(output)]
        with subprocess.Popen(args,stdin=subprocess.PIPE) as pipe:
            for i in range(fps*40):
                pipe.stdin.write(frame(i/fps))
                if i%120==0:print('sec',i/fps,flush=True)
            pipe.stdin.close()
            assert pipe.wait()==0
    b.close()
if '--webm' in sys.argv and '--plan' not in sys.argv:
    target=root/'app/clipuri/injector.webm'
    subprocess.run(['ffmpeg','-loglevel','error','-i',str(output),'-an','-vf','scale=432:768:flags=lanczos,fps=16',
                    '-c:v','libvpx-vp9','-crf','38','-b:v','0','-threads','3','-row-mt','1','-speed','3','-g','64',
                    '-pix_fmt','yuv420p','-y',str(target)],check=True)
