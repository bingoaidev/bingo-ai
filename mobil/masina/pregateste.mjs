import { readFileSync, writeFileSync, mkdirSync, copyFileSync, cpSync } from 'node:fs';
import assert from 'node:assert/strict';

export function masina(){
 const read=path=>readFileSync(path,'utf8');
 const file='android/settings.gradle';
 if(!read(file).includes("include ':auto-os'"))writeFileSync(file,read(file)+"\ninclude ':auto-os'\n");
 cpSync('masina/auto-os','android/auto-os',{recursive:true});
 const gradle='android/app/build.gradle';
 for(const name of ['app-projected','app']){
  const dependency='androidx.car.app:'+name+':1.7.0';
  if(!read(gradle).includes(dependency))
   writeFileSync(gradle,read(gradle).replace('dependencies {','dependencies {\n    implementation "'+dependency+'"'));
  assert.ok(read(gradle).includes(dependency))
 }
 for(const target of ['app','auto-os']){
  const main='android/'+target+'/src/main';
  const dest=main+'/java/ro/bingoai/garaj/masina';
  for(const path of [dest,main+'/res/xml',main+'/res/drawable'])mkdirSync(path,{recursive:true});
  copyFileSync('masina/ServiceAuto.java',dest+'/ServiceAuto.java');
  if(target==='auto-os')copyFileSync('../app/icons/bingo-512.png',main+'/res/drawable/bingo_launcher.png');
  writeFileSync(main+'/res/xml/automotive_app_desc.xml','<automotiveApp><uses name="template"/></automotiveApp>\n');
  const manifest=main+'/AndroidManifest.xml';
  const extra=target==='app'?'<meta-data android:name="com.google.android.gms.car.application" android:resource="@xml/automotive_app_desc"/>':'';
  const service=`
        <!-- BINGO POI -->
        ${extra}
        <meta-data android:name="androidx.car.app.minCarApiLevel" android:value="1"/>
        <service android:name="ro.bingoai.garaj.masina.ServiceAuto" android:exported="true" android:label="BINGO Auto">
            <intent-filter>
                <action android:name="androidx.car.app.CarAppService"/>
                <category android:name="androidx.car.app.category.POI"/>
            </intent-filter>
        </service>
        <!-- /BINGO POI -->
    `;
  const xml=read(manifest).replace(/\s*<!-- BINGO POI -->[\s\S]*?<!-- \/BINGO POI -->\s*/,'').replace(/\s*<\/application>/,service+'</application>');
  assert.equal(xml.match(/car.app.category.POI/g)?.length,1);
  assert.equal(xml.includes('com.google.android.gms.car.application'),target==='app');
  assert.equal(xml.includes('androidx.car.app.activity.CarAppActivity'),target==='auto-os');
  writeFileSync(manifest,xml)
 }
}
