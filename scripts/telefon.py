"""Creează un singur HTML de test din aplicația curentă, fără acces la rețea."""
import base64
import re
import sys
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "app"


def image(path, kind):
    content = base64.b64encode((APP / path).read_bytes()).decode('ascii')
    return 'data:image/' + kind + ';base64,' + content


def build():
    html = (APP / 'index.html').read_text(encoding="utf-8")
    css = (APP / 'stil.css').read_text(encoding="utf-8")
    for path in ["img/anvelopa.webp", "img/fata.webp"]:
        css = css.replace(path, image(path, "webp"))
    html = re.sub(r'<link [^>]+>', '', html)
    html = html.replace('icons/bingo-192.png', image("icons/bingo-192.png", "png"))
    html = html.replace('</title>', '''</title>
<meta name="bingo-mode" content="standalone">
<style>''' + css + '''
#legalPanel{color:inherit;border:0;border-radius:20px;width:min(94vw,640px);padding:16px}
#legalPanel::backdrop{background:#102b3c70}
#legalPanel .doc-legal{box-shadow:none;padding:0;border:0}
</style>''')
    html = html.replace('Versiunea de test v0.7.7', 'Test local v0.7.7 · Fără notificări push. Poți exporta termenele în calendar.')
    policy = (APP / "confidentialitate.html").read_text(encoding="utf-8").split("<body>")[1].split("</body>")[0]
    policy = re.sub(r'<p><a href="\./">.*?</a></p>', '', policy)
    html = html.replace('<a id="legal" href="confidentialitate.html">Confidențialitate și termeni</a>',
                        '<button id="legal" class="secondary">Confidențialitate și termeni</button>')
    html = html.replace('<script src="app.js"></script>', '''<dialog id="legalPanel">
<form method="dialog"><button>Înapoi la aplicație</button></form>''' + policy + '''</dialog>
<script>document.getElementById("legal").addEventListener("click",()=>document.getElementById("legalPanel").showModal());</script>
<script>''' + (APP / 'app.js').read_text(encoding='utf-8') + '</script>')
    html = html.replace('<script src="termene.js"></script>', '<script>' + (APP / 'termene.js').read_text(encoding='utf-8') + '</script>')
    for script in ['fotografii.js','atelier.js','club.js','maestro.js','descopera.js','scanare.js','asistent.js']:
        html = html.replace(f'<script src="{script}"></script>', '<script>'+(APP/script).read_text(encoding="utf-8")+'</script>')
    for photo in (APP/'auto').glob('*.jpg'):
        src='auto/'+photo.name
        assert html.count('"'+src+'"') == 1
        html=html.replace('"'+src+'"','"'+image(src,'jpeg')+'"')
    import subprocess
    subprocess.run(['node',str(APP.parent/'scripts/ocr.mjs')],check=True)
    subprocess.run(['node',str(APP.parent/'scripts/laborator.mjs')],check=True)
    lab=(APP/'gen/laborator.js').read_text()
    assert '</script' not in lab.lower()
    html=html.replace('</html>','<script>'+lab+'</script></html>')
    engine=(APP/'ocr/engine.js').read_text()
    assert '</script' not in engine.lower()
    embedded='<script type="application/octet-stream" id="ocrSource">'+engine+'</script>'
    for clip in sorted((APP/'clipuri').glob('*.webm')):
        embedded+='<script type="application/octet-stream" id="video-'+clip.stem+'">'+base64.b64encode(clip.read_bytes()).decode('ascii')+'</script>'
    html=html.replace('</html>',embedded+'</html>')
    assert not re.search(r'<script src=|<link |<img src="(?!data:)', html)
    return html


if __name__ == '__main__':
    target = Path(sys.argv[1]).resolve()
    if APP in target.parents or target.name == 'BINGO_v07_telefon.html' or target.suffix != '.html':
        raise ValueError("Alege o destinație HTML în afara aplicației și a originalului.")
    target.write_text(build(), encoding="utf-8")
