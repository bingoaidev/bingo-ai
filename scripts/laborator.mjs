// Același modul 3D local pentru telefon, Android și Worker. Fără CDN.
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const dir=['mobil','worker'].map(d=>resolve(root,d,'node_modules')).find(d=>existsSync(d+'/three/LICENSE')&&existsSync(d+'/esbuild/lib/main.js'));
if(!dir)throw Error('Instalează dependențele în mobil sau worker.');
const {build}=await import(pathToFileURL(dir+'/esbuild/lib/main.js'));
await build({entryPoints:[root+'laborator/main.js'],bundle:true,format:'iife',platform:'browser',target:'chrome95',minify:true,
 nodePaths:[dir],outfile:root+'app/gen/laborator.js',banner:{js:'/* '+readFileSync(dir+'/three/LICENSE','utf8')+' */'}});
