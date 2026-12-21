// Generează doar proiectul Android de test. Fără publicare sau secrete de producție.
import { masina } from './masina/pregateste.mjs';
import { build } from 'esbuild';
import { existsSync,unlinkSync,readFileSync,writeFileSync,mkdirSync,cpSync,copyFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const read = file=>readFileSync(file,'utf8');
const app = '../app/';
const cap = command=>execFileSync(process.execPath,['node_modules/@capacitor/cli/bin/capacitor',command,'android'],
  {stdio:'inherit',env:{...process.env,CAPACITOR_TELEMETRY_DISABLED:'1',CI:'1'}});
await import('../scripts/ocr.mjs');
await import('../scripts/laborator.mjs');
mkdirSync('www',{recursive:true});
for(const f of ['img','auto','gen','clipuri','ocr','icons','stil.css','app.js','verificare.js','pornire.js','termene.js','fotografii.js','atelier.js','club.js','maestro.js','descopera.js','scanare.js','asistent.js','confidentialitate.html']){
  cpSync(app+f,'www/'+f,{recursive:true});
}
const html=read(app+'index.html')
  .replace('<link rel="manifest" href="manifest.webmanifest">','<meta name="bingo-mode" content="standalone">')
  .replace('Versiunea de test v0.7.9','BINGO pentru Android · Test 0.7.9')
  .replace('Pe workers.dev, BINGO folosește automat /api/chat.', 'Pentru chat, introdu adresa HTTPS completă a serverului BINGO.')
  .replace('</html>','<script src="nativ.js"></script></html>');
assert.ok(html.includes('name="bingo-mode"')&&html.includes('src="nativ.js"'));
writeFileSync('www/index.html',html);
await build({entryPoints:['nativ.mjs'],bundle:true,format:'iife',platform:'browser',target:'chrome95',outfile:'www/nativ.js',minify:true});
if(!existsSync('android'))cap('add');
const main='android/app/src/main';
const manifest=main+'/AndroidManifest.xml';
assert.ok(read('android/app/build.gradle').includes('ro.bingoai.garaj.test'),'Proiectul Android are un alt identificator.');
let xml=read(manifest).replace('android:allowBackup="true"','android:allowBackup="false"')
 .replace('android:icon="@mipmap/ic_launcher"','android:icon="@drawable/bingo_launcher"')
 .replace('android:roundIcon="@mipmap/ic_launcher_round"','android:roundIcon="@drawable/bingo_launcher"');
if(!xml.includes('xmlns:tools='))xml=xml.replace('<manifest ','<manifest xmlns:tools="http://schemas.android.com/tools" ');
for(const key of ['SCHEDULE_EXACT_ALARM','USE_EXACT_ALARM']){
  const remove='<uses-permission android:name="android.permission.'+key+'" tools:node="remove" />';
  if(!xml.includes(remove))xml=xml.replace('</manifest>','    '+remove+'\n</manifest>');
}
assert.ok(xml.includes('android:allowBackup="false"'));
writeFileSync(manifest,xml);
const draw=main+'/res/drawable';
mkdirSync(draw,{recursive:true});
copyFileSync(app+'icons/bingo-512.png',draw+'/bingo_launcher.png');
writeFileSync(draw+'/ic_bingo_alert.xml','<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24"><path android:fillColor="#FFFFFFFF" android:pathData="M5,5 L19,5 L22,12 L22,20 L19,20 L19,18 L5,18 L5,20 L2,20 L2,12 Z M6,7 L4,12 L20,12 L18,7 Z M5,14 L5,16 L8,16 L8,14 Z M16,14 L16,16 L19,16 L19,14 Z" android:fillType="evenOdd"/></vector>');
const styles=main+'/res/values/styles.xml';
// Ecranul de sistem precedă animația WebView. Nu afișăm o a doua siglă.
writeFileSync(draw+'/bingo_boot.xml','<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle"><size android:width="108dp" android:height="108dp"/><solid android:color="#000000"/></shape>');
const launchTheme=read(styles)
 .replace('<item name="android:background">@drawable/splash</item>',
  '<item name="windowSplashScreenBackground">#000000</item>\n        <item name="windowSplashScreenAnimatedIcon">@drawable/bingo_boot</item>')
 .replace(/(<item name="windowSplashScreenBackground">)[^<]+/,'$1#000000')
 .replace(/(<item name="windowSplashScreenAnimatedIcon">)[^<]+/,'$1@drawable/bingo_boot');
assert.ok(launchTheme.includes('windowSplashScreenBackground">#000000')&&launchTheme.includes('windowSplashScreenAnimatedIcon">@drawable/bingo_boot'));
writeFileSync(styles,launchTheme);
const gradle='android/app/build.gradle';
writeFileSync(gradle,read(gradle).replace(/versionCode [0-9]+/,'versionCode 79').replace(/versionName "[^"]*"/,'versionName "0.7.9-test"'));
// Șablonul verifică alt identificator. Înlocuim exclusiv exemplul generat de Capacitor.
const tests='android/app/src/androidTest/java';
const example=tests+'/com/getcapacitor/myapp/ExampleInstrumentedTest.java';
if(existsSync(example)&&read(example).includes('assertEquals("com.getcapacitor.app", appContext.getPackageName())'))unlinkSync(example);
mkdirSync(tests+'/ro/bingoai/garaj/test',{recursive:true});
copyFileSync('test/BingoAndroidTest.java',tests+'/ro/bingoai/garaj/test/BingoAndroidTest.java');
masina();
cap('sync');
const target=main+'/assets/';
for(const asset of ['index.html','app.js','verificare.js','pornire.js','termene.js','fotografii.js','atelier.js','club.js','maestro.js','descopera.js','scanare.js','asistent.js','nativ.js','gen/laborator.js','ocr/engine.js','clipuri/injector.webm','clipuri/motor.webm','auto/xc60-i-suv-negru.jpg','icons/bingo-512.png']){
  assert.ok(readFileSync(target+'public/'+asset).equals(readFileSync('www/'+asset)),asset);
}
const plugins=JSON.parse(read(target+'capacitor.plugins.json')).map(p=>p.pkg);
for(const plugin of ['filesystem','share','local-notifications'])assert.ok(plugins.includes('@capacitor/'+plugin),plugin);
console.log('Resurse, manifest și pluginuri verificate. Proiectul Android este pregătit pentru Gradle.');
