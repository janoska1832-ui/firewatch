const projects={
alan:{category:"MAGYARÍTÁS · PS5",title:"Alan Wake 2",description:"A Firewatch Northlight ingyenes magyar feliratprojektje.",points:["Játékazonosító: PPSA02572 – EUR.","Játékverzió: v01.200.009.","A kiinduló magyarított nyelvi fájlok tesztelése: PS5, 13.60 firmware.","A fordítás gépi segítséggel készült, ezért előfordulhatnak nyelvi pontatlanságok.","A kiadás egyedi Firewatch Northlight vízjellel rendelkezik; kérlek, ne tüntesd fel saját munkádként."],note:"A kiinduló nyelvi fájlok tesztelve; az új telepítő és vízjeles kiadás teljes tesztje még hátravan. A letöltési részben találod a kiadás útmutatóját."},
smurfs:{category:"MAGYARÍTÁS · PS5",title:"The Smurfs – Dreams",description:"A Firewatch magyar feliratprojektje, a PPSA21607 (EUR), v01.002 játékverzióhoz.",points:["Magyar felirat saját fejlesztésű telepítővel.","A gépi fordításban előfordulhatnak nyelvi eltérések.","Telepítés előtt készíts biztonsági másolatot."],note:"A nyilvános kiadás és a telepítési útmutató a Letöltések résznél található."},
itt:{category:"MAGYARÍTÁS · PS5",title:"It Takes Two",description:"A Firewatch saját gépi fordítással készített magyar feliratprojektje a PS5-ös változathoz.",points:["A nyilvános csomag nem tartalmaz magyar szinkront vagy más fordítócsapat munkáját.","Játékazonosító: PPSA02342; játékverzió: v01.700.000.","A kiadásban szereplő kompatibilitási információkat telepítés előtt ellenőrizd."],note:"A nyilvános kiadás és a telepítési útmutató a Letöltések résznél található."},
job:{category:"MAGYARÍTÁS · PS5 / UNITY",title:"Job Simulator",description:"A játék nyelvi objektumainak feltérképezése saját Unity-eszközzel.",points:["Angol felirat- és felirattár-objektumok keresése.","A különböző játékterületek szövegeinek elkülönítése.","A módosított ASSETS állományok ellenőrzése."],note:"Fejlesztés és tesztelés alatt. A teljes játék fordítása még nincs igazolva."},
pak:{category:"SAJÁT PROGRAM · 0.9.9",title:"Unreal PAK Editor",description:"Windowsos eszköz Unreal PAK állományok böngészésére és a lokalizációs munkák támogatására.",points:["Intelligens nyelvi fájlkeresés és folytatható, szakaszos vizsgálat.","Fájl- és mappaexport, csoportos visszaimport.","Ellenőrzött mentés, helytakarékos megoldás és visszaállítási napló.","A kompatibilitási ellenőrzés nem garantálja a konzolos futást."],note:"Jelenleg nem letölthető."},
unity:{category:"SAJÁT PROGRAM · 1.0.6",title:"Unity Assets Studio",description:"Unity játékok ASSETS állományainak vizsgálata és nyelvi objektumainak kezelése.",points:["TextAsset és támogatott MonoBehaviour adatok keresése.","Szöveg-előnézet, export és visszaimport.","Helytakarékos mentés és visszaállítás."],note:"A támogatás a játék állományformátumától függ."},
translator:{category:"SAJÁT PROGRAM · 1.6.0",title:"JátékFordító",description:"Játékszövegek fordítását segítő program, az eredeti fájlszerkezet megőrzésére összpontosítva.",points:["Helyi Argos motor és opcionális online motorok.","Az online szolgáltatókhoz saját API-kulcs és szükség esetén keret szükséges.","Szám- és azonosítóvédelem, gyorsítótár és ellenőrzési funkciók."],note:"A fordítási minőség ellenőrzést és szükség szerint emberi javítást igényel."},
installer:{category:"SAJÁT PROGRAM · 1.0",title:"Firewatch telepítő",description:"Játékra szabott, magyar nyelvű telepítő a fordítások egyszerű alkalmazásához.",points:["A felhasználó a játék könyvtárát választja ki.","A telepítő ellenőrzi a játékazonosítót és a szükséges fájlokat.","A telepítés előtt jól látható figyelmeztetés jelzi a gépi fordítást.","Helytakarékos mentés és eredeti állapot visszaállítása."],note:"A játékfüggő telepítő külön ellenőrzést igényel. A nyilvános, játékra szabott kiadásokat a Letöltések résznél találod."}
};
const dialog=document.querySelector("#project-dialog");
let previous;
document.querySelectorAll("[data-project]").forEach(b=>b.addEventListener("click",()=>{const p=projects[b.dataset.project];previous=b;document.querySelector("#dialog-category").textContent=p.category;document.querySelector("#dialog-title").textContent=p.title;document.querySelector("#dialog-description").textContent=p.description;document.querySelector("#dialog-points").replaceChildren(...p.points.map(t=>{const el=document.createElement("li");el.textContent=t;return el}));document.querySelector("#dialog-note").textContent=p.note;dialog.showModal()}));
dialog.querySelectorAll(".close,.close-action").forEach(b=>b.addEventListener("click",()=>dialog.close()));
dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
dialog.addEventListener("close",()=>previous?.focus());
document.querySelectorAll("[data-filter]").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll("[data-filter]").forEach(x=>{x.classList.toggle("active",x===b);x.setAttribute("aria-pressed",String(x===b))});document.querySelectorAll("[data-category]").forEach(c=>c.hidden=b.dataset.filter!=="all"&&c.dataset.category!==b.dataset.filter)}));
const menu=document.querySelector(".menu"),nav=document.querySelector(".navlinks");menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));menu.setAttribute("aria-label",open?"Menü bezárása":"Menü megnyitása")});nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");menu.setAttribute("aria-expanded","false");menu.setAttribute("aria-label","Menü megnyitása")}));

const shareButton=document.querySelector('#share-site');
const shareFeedback=document.querySelector('#share-feedback');
const shareAddress=document.querySelector('#share-address');
const publicSite='https://janoska1832-ui.github.io/firewatch/';
shareButton.addEventListener('click',async()=>{
 const data={title:'Firewatch Northlight',text:'Magyarul életre kel a történet. Ingyenes magyarítások.',url:publicSite};
 try{
  if(navigator.share){await navigator.share(data);return;}
  if(navigator.clipboard){await navigator.clipboard.writeText(publicSite);shareFeedback.hidden=false;shareFeedback.textContent='A projekt linkje másolva.';return;}
 }catch(e){if(e.name==='AbortError')return;}
 shareFeedback.hidden=false;shareFeedback.textContent='Másold a kijelölt projektlinket.';
 shareAddress.hidden=false;shareAddress.value=publicSite;shareAddress.focus();shareAddress.select();
});
