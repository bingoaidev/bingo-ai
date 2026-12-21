// Generează motorul OCR autonom din dependențele fixate în package-lock.json.
import { readFileSync,writeFileSync,mkdirSync,existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const dir=['mobil','worker'].map(d=>resolve(root,d,'node_modules')).find(d=>existsSync(d+'/tesseract.js-core/tesseract-core-lstm.wasm.js'));
if(!dir)throw Error('Instalează dependențele în mobil sau worker.');
const core=dir+'/tesseract.js-core/';
const model=gunzipSync(readFileSync(dir+'/@tesseract.js-data/ron/4.0.0_best_int/ron.traineddata.gz'));
const read=path=>readFileSync(path,'utf8');
const license='/* Tesseract.js Core — Apache 2.0. Date de limbă română din tessdata, prin @tesseract.js-data/ron. \n'+read(core+'LICENSE')+'\n*/\n';
const code=license+read(core+'tesseract-core-lstm.wasm.js')+'\n;const RON="'+model.toString('base64')+'";\n'+read(root+'scripts/lector.js');
mkdirSync(root+'app/ocr',{recursive:true});
writeFileSync(root+'app/ocr/engine.js',code);
