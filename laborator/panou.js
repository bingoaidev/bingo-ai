// Șablon constant. Valorile introduse de utilizator se scriu exclusiv ca text.
export const template=`
<div class="section-head cap"><div><p class="eyebrow">BINGO • ATELIER</p><h2 id="labTitle">Piese 3D</h2></div><button id="leaveLab" class="dismiss" aria-label="Închide atelierul">×</button></div>
<div class="stack labBody">
<div id="labInputs" class="stack">
 <div class="two">
  <button id="shootPart"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h4l2-3h6l2 3h4v13H3Z"/><circle cx="12" cy="13" r="4"/></svg> Cameră</button>
  <button id="choosePart" class="secondary">Galerie</button>
 </div>
 <input id="partCamera" type="file" capture="environment" accept="image/*" hidden>
 <input id="partImage" type="file" accept="image/*" hidden>
 <div class="row"><input id="labAsk" aria-label="Ce vrei să vezi în 3D?" placeholder="Ce piesă vrei să vezi?" maxlength="400"><button id="showLab" class="secondary">Arată</button></div>
 <p id="labHint" class="muted" role="status"></p>
</div>
<div id="labTabs" class="labFlex">
 <button data-model="starter">Electromotor</button><button data-model="injector">Injector</button><button data-model="piston">Piston</button>
</div>
<div class="stack" id="labScene">
 <div id="labBoard">
  <div class="section-head"><strong id="labSceneTitle"></strong><small id="labMode"></small></div>
  <canvas id="mechanic" role="img" aria-label="Model interactiv. Trage pentru a roti. Alege și din lista de componente."></canvas>
  <div class="section-head labTransform">
   <button id="labReset" aria-label="Revino la unghiul inițial">↺</button>
   <button id="labMove" hidden aria-pressed="false">Mută</button>
   <span id="labGesture">Trage pentru rotire</span>
   <button id="labMinus" aria-label="Micșorează">−</button><button id="labPlus" aria-label="Mărește">+</button>
  </div>
 </div>
 <div id="labLayers" class="labFlex" hidden>
  <button data-mode="photo">Poză</button><button data-mode="sketch">Schiță</button><button data-mode="overlay">Peste poză</button><button data-mode="metal">3D</button>
 </div>
 <div id="labAnim" class="stack">
  <div class="row">
   <button id="labExplode">Reunește</button>
   <input type="range" min="0" max="100" step="1" value="100" id="labRange" aria-label="Distanță între componente">
   <output id="labPct" for="labRange">100%</output>
  </div>
  <div class="section-head"><strong>Componente</strong><button class="link" id="labMovie">▶ Lecție animată</button></div>
 </div>
 <div id="labPhotoActions" class="stack" hidden>
  <div class="two"><button id="labOCR" class="secondary">Citește codul</button><button id="labVision">Identifică prin AI</button></div>
  <p class="muted" id="labPrivacy">Fotografia rămâne aici. Pentru AI online îți cerem acordul separat.</p>
  <button class="link" id="labRemove">Elimină fotografia</button>
 </div>
</div>
<p class="status small" id="labStatus" role="status"></p>
<div id="labLesson" class="stack">
 <div id="componentList" aria-label="Componentele ansamblului"></div>
 <article id="component" aria-live="polite">
  <div class="section-head"><span class="eyebrow" id="labCount"></span><span id="labFamily"></span></div>
  <h3 id="componentName"></h3><p id="componentRole"></p>
  <details id="mountInfo"><summary>Poziție și durată de viață</summary><p id="componentPlace"></p><p id="componentLife"></p><p class="muted">Nu există un prag universal în kilometri. Verifică documentația motorului tău.</p></details>
 </article>
 <p id="labRisk" class="small"></p>
 <details id="labGuide"><summary>Ce presupune înlocuirea</summary><p id="labProcedure"></p><p id="labSources" class="row"></p></details>
</div>
<div id="labMatch" class="stack">
 <h3>Verifică piesa pentru mașina ta</h3>
 <p id="labCar" class="muted"></p>
 <p class="small">Ai codul inscripționat pe piesă? Îl poți citi din poză sau introduce mai jos. Seria de șasiu ajută la identificarea mașinii.</p>
 <div class="row"><input id="labCode" maxlength="40" autocapitalize="characters" placeholder="Cod de piesă / OE" aria-label="Cod de piesă"><button id="labCheck" class="secondary">Verifică</button></div>
 <div id="labReading" hidden><label>Text citit pe dispozitiv<textarea id="labRaw" rows="2" readonly></textarea></label><p class="muted">Verifică literele și cifrele pe piesă.</p></div>
 <p class="small" role="status" id="labResult"></p>
 <button id="labSearch" class="secondary">Caută codul pe internet</button>
 <button id="labVIN" class="secondary">Verifică mașina după VIN</button>
 <p class="muted">Reprezentare didactică, aliniată manual. Poza și seria de șasiu nu certifică geometria interioară, uzura sau compatibilitatea. Consultă schema producătorului înainte de reparație.</p>
</div>
</div>`;
