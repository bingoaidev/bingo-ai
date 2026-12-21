// Rol, poziție și criteriu de control. Sursele descriu principiile, nu validează geometria.
export const lessons={
 starter:{
  name:'Electromotor',line:'Demaror cu pinion și solenoid',risk:'Circuit de curent mare. Nu scurtcircuita bornele și nu alimenta o piesă liberă. Testarea se face pe un banc adecvat.',
  guide:'Înaintea înlocuirii, atelierul verifică bateria, contactele, cablurile și comanda de pornire. Codul piesei, fixarea și pinionul trebuie să corespundă motorului și transmisiei.',
  source:['HELLA · Demaror','https://www.hella.com/techworld/us/technical/car-electronics-and-electrics/starting-and-charging-system/checking-the-starter/'],
  parts:[
   ['Solenoid','La pornire, câmpul magnetic trage un miez. Acesta deplasează furca și închide contactele de putere.','Pe corpul demarorului, legat mecanic de furcă.','Contactele se pot uza. Un clic singur nu confirmă defectul.'],
   ['Furcă de cuplare','Transformă cursa miezului într-o deplasare axială a pinionului.','Pivotează în carcasă și acționează manșonul de antrenare.','Se verifică pivotul, uzura capetelor și libertatea de mișcare.'],
   ['Pinion și roată liberă','Pinionul antrenează coroana volantului. Roata liberă protejează demarorul după pornire.','Pe axul de ieșire, în dreptul coroanei.','Dinții ciobiți sau patinarea necesită controlul ambelor piese.'],
   ['Rotor și colector','Curentul trece prin colector spre bobinaj. Interacțiunea câmpurilor magnetice rotește axul.','Rotorul se învârte în interiorul statorului, sprijinit la capete.','Se verifică urmele de supraîncălzire, colectorul și jocul axului.'],
   ['Carcasă și stator','Statorul creează câmpul magnetic în jurul rotorului. Poate folosi magneți sau înfășurări.','Carcasa cilindrică unește capacele și menține axele aliniate.','Fisurile, coroziunea sau magneții desprinși cer evaluare.'],
   ['Portperii','Periile apasă pe colectorul rotativ pentru a transfera curentul.','La capătul dinspre colector, sub capacul posterior.','Lungimea minimă a periilor depinde de modelul demarorului.'],
   ['Flanșă frontală','Centrează ansamblul în raport cu coroana volantului.','La capătul dinspre pinion, pe carcasa de cuplare.','Se verifică prinderile, fisurile și centrarea.']
  ]
 },
 injector:{
  name:'Injector',line:'Diesel Common Rail cu solenoid',risk:'Combustibil la presiune periculoasă. Nu desface conductele și nu căuta scurgeri cu mâna. Intervenția necesită atelier și verificarea presiunii reziduale.',
  guide:'Atelierul confirmă defectul și codul injectorului, verifică scaunul, etanșarea și conducta de înaltă presiune. La anumite motoare se înscrie în calculator codul de corecție al noului injector. Acesta diferă de codul de piesă.',
  source:['Bosch · Common Rail','https://www.bosch-mobility.com/en/solutions/injectors/solenoid-valve-injector-cri2/'],
  more:['Delphi · Înlocuire','https://www.delphiautoparts.com/products-technologies/gasoline-fuel-systems/fuel-injection-system/gdi-systems/best-practice-advice-for-servicing-common-rail-injectors'],
  parts:[
   ['Bobină electromagnetică','Primește impulsul electric care comandă supapa de control.','În zona superioară, lângă conector.','Starea se verifică electric conform specificației injectorului.'],
   ['Supapă de control','Modifică presiunea din camera de comandă pentru a permite ridicarea acului.','Între actuator și circuitul hidraulic din corp.','Uzura poate crește debitul de retur. Se verifică pe banc.'],
   ['Corp și racord','Canalele interioare conduc motorina de la rampă spre duză și circuitul de comandă.','Corpul intră în locașul din chiulasă. Racordul primește conducta de înaltă presiune.','Coroziunea sau urmele de scurgere impun verificare în service.'],
   ['Acul duzei','Ridicarea acului deschide calea combustibilului către orificiile de pulverizare.','Culisează în ghidajul duzei. Toleranțele sunt foarte mici.','Contaminarea poate provoca blocarea. Se verifică debitul și etanșarea.'],
   ['Duză','Orificiile transformă jetul de motorină în picături fine în camera de ardere.','La capătul inferior, orientată spre cilindru.','Pulverizarea se testează pe echipament protejat. Depunerile vizibile nu stabilesc singure diagnosticul.'],
   ['Șaibă de etanșare','Etanșează zona dintre injector și chiulasă împotriva gazelor de ardere.','Pe scaunul injectorului, în jurul vârfului. Forma și grosimea diferă între motoare.','La intervenție se verifică scaunul și se folosește etanșarea prescrisă de producător.']
  ]
 },
 piston:{
  name:'Piston',line:'Ansamblu piston și bielă',risk:'Reparație internă de motor. Jocurile, orientarea, ordinea și strângerile depind de motor. Animația arată pozițiile relative, fără a indica ordinea demontării.',
  guide:'Pentru înlocuire se identifică motorul și grupa dimensională. Atelierul măsoară cilindrul și jocurile, verifică segmenții, bolțul, siguranțele și orientarea indicată pe piston. O fotografie nu permite aceste măsurători.',
  source:['Motorservice · Segmenți','https://www.ms-motorservice.com/int/en/technipedia/fitting-of-piston-rings-1073'],
  more:['MAHLE · Pistoane','https://www.mahle-aftermarket.com/media/homepage/facelift/media-center/workshop/damage-brochure/mah-schadensbroschuere-motorenteile-en-241108-screen.pdf'],
  parts:[
   ['Corpul pistonului','Presiunea gazelor acționează pe capul pistonului. Fusta ghidează mișcarea în cilindru.','În cilindru, cu capul către camera de ardere.','Zgârieturile, fisurile și jocul se evaluează prin inspecție și măsurare.'],
   ['Primul segment','Limitează trecerea gazelor în carter și transmite o parte din căldură cilindrului.','În primul canal de sub capul pistonului.','Se controlează jocul la capete și în canal conform fișei piesei.'],
   ['Al doilea segment','Ajută la etanșare și la controlul peliculei de ulei.','În al doilea canal. Profilul și orientarea contează.','Se verifică uzura și libertatea în canal.'],
   ['Segment de ungere','Reglează pelicula de ulei de pe peretele cilindrului.','În canalul inferior, în dreptul orificiilor de drenaj.','Depunerile îi pot limita mișcarea. Consumul de ulei poate avea și alte cauze.'],
   ['Bolț','Leagă articulat pistonul de bielă și transmite forța dintre ele.','Traversează umerii pistonului și ochiul mic al bielei.','Sunt necesare măsurători ale bolțului și ale alezajelor.'],
   ['Bielă','Leagă mișcarea pistonului de rotația arborelui cotit.','Ochiul mic primește bolțul, iar capul mare se articulează pe maneton.','Atelierul verifică alinierea, lagărul și starea elementelor de fixare.']
  ]
 }
};
export const refs=[
 ['starter','HELLA',['8EA011610561','8EA012527531','8EA011610221','8EA011611051'],'https://www.hella.com/partnerworld/assets/documents/1694_SA_Brochure_HELLA_EN.pdf'],
 ['injector','Bosch',['0445110011','0445110024','0445110049','0445110054'],'https://www.boschaftermarket.com/xrm/media/images/country_specific/za/services_20/download_teasers/diesel/product_communication/bosch_diesel_catalogue_indian_oem_applications.pdf#page=21'],
 ['piston','MAHLE',['2243163','2243409'],'https://www.mahle-aftermarket.com/media/local-media-north-america/pdfs-%26-thumbnails/catalogs-and-literature/multi-product/medium-duty-offering-brochure-ap-1-326.pdf#page=12']
];
