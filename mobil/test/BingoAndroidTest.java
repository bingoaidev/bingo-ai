package ro.bingoai.garaj.test;

import android.app.NotificationManager;
import android.content.Context;
import android.os.Build;
import android.os.SystemClock;
import android.service.notification.StatusBarNotification;
import androidx.lifecycle.Lifecycle;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.Test;
import org.junit.runner.RunWith;
import static org.junit.Assert.*;

/** Numai pe emulatorul nou din fluxul de verificare. Testul al doilea rulează în alt proces. */
@RunWith(AndroidJUnit4.class)
public class BingoAndroidTest {
    private final Context app = InstrumentationRegistry.getInstrumentation().getTargetContext();
    private ActivityScenario<MainActivity> scenario;

    private boolean js(String code) throws Exception {
        CountDownLatch done = new CountDownLatch(1);
        AtomicReference<String> result = new AtomicReference<>();
        scenario.onActivity(a -> a.getBridge().getWebView().evaluateJavascript(
            "(()=>{try{const el=k=>document.getElementById(k);return !!(" + code
            + ")}catch(e){return false}})()", value -> { result.set(value); done.countDown(); }));
        assertTrue("WebView fără răspuns",done.await(8,TimeUnit.SECONDS));
        return "true".equals(result.get());
    }

    private void waitFor(String stage, String code) throws Exception {
        long end = SystemClock.elapsedRealtime() + 18000;
        do {
            if(js(code))return;
            SystemClock.sleep(120);
        } while(SystemClock.elapsedRealtime()<end);
        fail("Android WebView · " + stage);
    }

    private void run(String stage, String body) throws Exception {
        assertTrue(stage,js("(()=>{"+body+";return true})()"));
    }

    private void ready() throws Exception {
        assertEquals("ro.bingoai.garaj.test",app.getPackageName());
        assertTrue("Doar mediu virtual",Build.HARDWARE.contains("ranchu")||Build.HARDWARE.contains("goldfish"));
        waitFor("pornire și adaptor Android","window.BingoAndroidCheck && window.BingoChecks &&"
            + "window.BingoIntro?.duration===1860 && !el('intro').open && document.readyState==='complete'");
    }

    @Test public void initial() throws Exception {
        try(ActivityScenario<MainActivity> launch=ActivityScenario.launch(MainActivity.class)) {
            scenario=launch;
            ready();
            assertTrue("Instalare nouă",js("el('setup').offsetWidth>0"));
            run("profil de test","el('setup').querySelector('button').click();"
                +"for(const [id,v] of Object.entries({make:'volvo',model:'xc60',year:'2011',km:'126000',color:'negru'})){"
                +"el(id).value=v;el(id).dispatchEvent(new Event('input',{bubbles:true}))}"
                +"el('onlinePhoto').checked=false;document.querySelector('[data-on=\"click:saveProfile\"]').click()");
            waitFor("garaj și fotografie locală","el('garage').offsetWidth>0 && el('catalogPhoto').naturalWidth>0"
                +" && el('make').value==='VOLVO' && el('model').value==='XC60' && el('color').value==='NEGRU'");
            run("fișă și observator","el('wordmark').click();window.resumedIntro=false;"
                +"new MutationObserver(()=>{if(el('intro').open)window.resumedIntro=true})"
                +".observe(el('intro'),{attributes:true,attributeFilter:['open']})");
            scenario.moveToState(Lifecycle.State.CREATED);
            SystemClock.sleep(650);
            scenario.moveToState(Lifecycle.State.RESUMED);
            waitFor("revenire din fundal și fișă intactă","window.resumedIntro && !el('intro').open && el('initials').open");
            run("termen și verificări","el('initials').close();document.querySelector('[data-on=\"click:tab:docs\"]').click();"
                +"const day=new Date(Date.now()+120*86400000).toISOString().slice(0,10);"
                +"el('oil').value='120000';el('interval').value='8000';"
                +"el('rca').value=day;el('rca').dispatchEvent(new Event('change',{bubbles:true}));"
                +"document.querySelector('[data-on=\"click:tab:settings\"]').click();el('deviceCheck').open=true");
            waitFor("stocare locală și IndexedDB","el('checkPhotos').dataset.state==='ok' && el('checkStorage').dataset.state==='ok'");
            NotificationManager manager=app.getSystemService(NotificationManager.class);
            assertTrue("Permisiunea de notificare lipsește pe emulator",manager.areNotificationsEnabled());
            run("notificare imediată","el('sampleAlert').click()");
            waitFor("răspuns de la adaptor","!el('sampleAlert').disabled && el('sampleResult').textContent.length");
            assertTrue("Adaptorul nu a confirmat proba",js("el('sampleResult').textContent.includes('trimisă')"));
            boolean found=false;
            for(int i=0;i<50 && !found;i++) {
                for(StatusBarNotification n:manager.getActiveNotifications())if(n.getId()==9079)found=true;
                if(!found)SystemClock.sleep(100);
            }
            assertTrue("Notificare de probă absentă din Android",found);
            manager.cancel(9079);
            assertTrue("Proba a modificat preferința",js("!localStorage.getItem('bingo_alarme_android_v1')"));
            run("activează termenele","el('localToggle').click()");
            waitFor("șase zile pentru RCA","el('localStatus').textContent.includes('Zile programate – 6')");
            SystemClock.sleep(900);
        }
    }

    @Test public void restored() throws Exception {
        try(ActivityScenario<MainActivity> launch=ActivityScenario.launch(MainActivity.class)) {
            scenario=launch;
            ready();
            waitFor("profil recuperat fără rețea","el('app').offsetWidth>0 && el('car').textContent.includes('VOLVO')"
                +" && el('rca').value && localStorage.getItem('bingo_alarme_android_v1')==='on'");
            run("verifică programările","document.querySelector('[data-on=\"click:tab:settings\"]').click();el('deviceCheck').open=true");
            waitFor("șase zile după repornire","el('checkAlerts').textContent.includes('programate 6') && !el('localToggle').disabled");
            run("consultă termenele locale","el('msg').click();document.querySelector('[data-local=docs]').click()");
            waitFor("asistentul vede RCA după actualizare","el('assistant').offsetWidth>0 && !el('garageAnswer').hidden"
                +" && el('garageSummary').textContent.includes('RCA')"
                +" && el('garageSummary').textContent.includes(el('rca').value.split('-').reverse().join('.'))");
            run("consultă uleiul","document.querySelector('[data-local=oil]').click()");
            waitFor("interval și kilometri păstrați","el('oil').value==='120000' && el('interval').value==='8000'"
                +" && el('garageSummary').textContent.includes((128000).toLocaleString('ro-RO')+' km')"
                +" && el('garageSummary').textContent.includes((2000).toLocaleString('ro-RO')+' km')");
            run("consultă jurnalul","document.querySelector('[data-local=work]').click()");
            waitFor("jurnal fără lucrări și chat neatins","el('garageSummary').textContent.includes('Nu ai înregistrat')"
                +" && !(JSON.parse(localStorage.bingo06).chat||[]).length");
            run("înapoi în garaj","document.querySelector('[data-on=\"click:tab:garage\"]').click()");
            waitFor("rezumat închis","el('garageAnswer').hidden && !el('garageSummary').textContent");
            // Schimbăm mașina doar pe emulatorul izolat. Termenele rămân ale profilului inițial.
            run("adaugă aceeași generație fără RCA","window.firstCarKey=vehicleKey();window.firstRca=el('rca').value;"
                +"el('editTop').click();const select=el('garageChoice');select.value='';select.dispatchEvent(new Event('change'));"
                +"for(const [id,v] of Object.entries({make:'volvo',model:'xc60',year:'2011',km:'43000',color:'alb'})){"
                +"el(id).value=v;el(id).dispatchEvent(new Event('input',{bubbles:true}))}"
                +"el('onlinePhoto').checked=false;document.querySelector('[data-on=\"click:saveProfile\"]').click()");
            waitFor("al doilea profil separat","el('garage').offsetWidth>0 && vehicleKey()!==window.firstCarKey"
                +" && el('kmNow').value==='43000' && !el('rca').value && el('xp').textContent==='0'");
            waitFor("fără programările primei mașini","el('localStatus').textContent.includes('Zile programate – 0.')"
                +" && el('checkAlerts').textContent.includes('fără programări')");
            run("consultă termenele profilului nou","el('msg').click();document.querySelector('[data-local=docs]').click()");
            waitFor("fără RCA de pe celălalt profil","el('garageSummary').textContent.includes('Nu ai încă termene')");
            run("verifică uleiul profilului nou","document.querySelector('[data-local=oil]').click()");
            waitFor("fără schimbul altei mașini","el('garageSummary').textContent.includes('Adaugă kilometrajul')"
                +" && !el('oil').value && !el('garageSummary').textContent.includes('Ultimul schimb')");
            run("închide asistentul","document.querySelector('[data-on=\"click:tab:garage\"]').click()");
            run("selectează profilul inițial","el('editTop').click();const select=el('garageChoice');"
                +"select.value=window.firstCarKey;select.dispatchEvent(new Event('change'));"
                +"document.querySelector('[data-on=\"click:saveProfile\"]').click();"
                +"document.querySelector('[data-on=\"click:tab:settings\"]').click();el('deviceCheck').open=true");
            waitFor("RCA și kilometraj restaurate","vehicleKey()===window.firstCarKey && el('rca').value===window.firstRca"
                +" && el('kmNow').value==='126000' && Object.keys(JSON.parse(localStorage.bingo06).garage).length===1");
            waitFor("șase zile după revenire","el('localStatus').textContent.includes('Zile programate – 6.')"
                +" && el('checkAlerts').textContent.includes('programate 6') && !el('localToggle').disabled");
            run("dezactivează","el('localToggle').click()");
            waitFor("anulare programări","el('localStatus').textContent.includes('oprite') && !localStorage.getItem('bingo_alarme_android_v1')");
            run("recitește starea","el('checkAgain').click()");
            waitFor("calendar Android gol","el('checkAlerts').textContent.includes('fără programări')");
        }
    }
}
