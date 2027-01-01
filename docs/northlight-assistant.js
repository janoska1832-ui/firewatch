(function(root){
'use strict';
const base='https://github.com/janoska1832-ui/firewatch';
const links={alan:base+'/releases/tag/PPSA02572',itt:base+'/releases/tag/ppsa02342-v01.700-hu1',smurfs:base+'/releases/tag/ppsa21607-v01.002-hu1',releases:base+'/releases',repo:base,feedback:base+'/issues'};
const norm=x=>String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const reply=(text,url,label)=>({text,url,label});
function gameFor(q){
 if(/alan|wake|ppsa02572/.test(q))return 'alan';
 if(/takes?\s*two|tales?\s*two|ppsa02342|ppsa02343|\bitt\b/.test(q))return 'itt';
 if(/smurf|torp|ppsa21607/.test(q))return 'smurfs';
 if(/job\s*simulator|ppsa10146/.test(q))return 'job';
 if(/townfall|silent hill/.test(q))return 'townfall';
 if(/pacific\s*drive|ppsa10965/.test(q))return 'pacific';
 return '';
}
const gameNames={alan:'Alan Wake 2',itt:'It Takes Two',smurfs:'The Smurfs – Dreams',job:'Job Simulator',townfall:'Silent Hill: Townfall',pacific:'Pacific Drive'};
function answer(question,context='',news=[]){
 let q=norm(question);
 const explicit=gameFor(q);
 // Only carry the previous game into short, clearly related follow-up questions.
 const follow=/^(es |akkor |na es |de )?(melyik|milyen|mi a|mi az|mennyi|hogyan|hogy|hol|van|lesz|kell|jo |mukodik|nem |nincs |hiba|telepites|letoltes|szinkron|felirat|firmware|verzio|regio|kompatibilitas|frissites|mappa|fajl|zip|pkg|az |ez |ehhez |hozza |ezzel |azzal )/.test(q);
 const otherGame=/gta|phantom blade|spider.man|god of war|resident evil|horizon|ppsa\d+/.test(q)&&!explicit;
 const general=/milyen magyaritasok|osszes (jatek|letoltes|magyaritas)|melyik jatekok|milyen jatekok|melyik magyaritasok|letoltesek listaja/.test(q);
 const game=explicit||(!general&&!otherGame&&follow&&q.length<80?context:'');
 if(game&&!explicit)q+=' '+norm(gameNames[game]||'');
 const alan=game==='alan',itt=game==='itt',smurfs=game==='smurfs';
 if(/^(masik jatek|uj kerdes|uj jatek|kezdenem elolrol)$/.test(norm(question)))return reply('Rendben, melyik játék érdekel?');
 if(/^(kosz|koszi|koszonom|koszonjuk|rendben|ertem|ok|oke|szuper)[!. ]*$/.test(norm(question)))return reply('Szívesen!');
 if(/hirek|hir(\b|ek)|modded warfare|homebrew|jailbreak|nexhen|ps5sx3|emulacio|mi ujsag|mizu|ps plus/.test(q)&&!explicit){
  const found=news.filter(n=>!(/modded warfare|jailbreak|nexhen|ps5sx3|emulacio/.test(q))||/modded warfare|jailbreak|nexhen|ps5sx3|emulacio/i.test(norm(n)));
  const list=(found.length?found:news).slice(0,3);
  return reply(list.length?'A Hírek rovatban most ezekről olvashatsz: '+list.join('; ')+'. A többi cikket is megtalálod a rovatban.':'A legfrissebb híreket a Hírek rovatban találod.','#hirek','Hírek megnyitása');
 }
 if(/virus|defender|karanten|riasztas|vedelem blokkol/.test(q))return reply('Ha a vírusvédelem jelez, ne kapcsold ki és ne futtasd a fájlt. Ellenőrizd, hogy a hivatalos Firewatch-kiadásból származik-e, és jelezd a pontos hibát.',links.feedback,'Hibajelzés');
 if(/nem talal|hianyzik|nem letezik|rossz mappa|melyik mappa|fajlcsere|nem latja/.test(q))return reply('A kibontott játék megfelelő főmappáját válaszd ki. Ellenőrizd a játékazonosítót és a kiadás útmutatóját. Ha a telepítő még mindig nem találja a fájlokat, ne erőltesd a cserét.',alan?links.alan:itt?links.itt:smurfs?links.smurfs:links.feedback,'Útmutató vagy hibajelzés');
 if(/nem magyar|angol marad|angolul van|nincs felirat|nyelv.*nem/.test(q))return reply('Nézd meg a játék nyelvi beállításait és a kiadás leírását. Ellenőrizd, hogy a megfelelő játékverzióhoz telepítetted-e a magyarítást. Ha továbbra is angol marad, írd meg, melyik játék és melyik jelenet érintett.',links.feedback,'Hibajelzés');
 if(/win(dows)?\s*(10|11)|rendszerkovetelmeny|macos|linux/.test(q))return reply('A közzétett telepítők Windowsra készültek. Más rendszeren nem igazolt a működésük. A pontos követelményeket a kiadás leírásában ellenőrizd.','#letoltesek','Kiadások');
 if(/phantom blade/.test(q))return reply('A Phantom Blade Zero egy olvasói javaslat. Egyelőre nincs bejelentett magyarítás.','#szavazas','Játékjavaslatok');
 if(/jatekfordito|pak editor|unity assets|forras\s*kod|api\s*kulcs|hogyan.*keszult/.test(q))return reply('A saját programok leírása a Programok menüpontban van. A belső fejlesztői fájlok nem nyilvánosak.','#eszkozok','Programok');
 if(/hiba|nem mukod|nem indul|osszeom|sikertelen|visszaall|hiba\s*kod/.test(q))return reply('Ellenőrizd a játékazonosítót, régiót és verziót, valamint a kiadás útmutatóját. Ha hiba történt, ne folytasd a fájlcserét; használd a saját biztonsági másolatodat. Visszajelzéshez írd le a játékot, verziót és a pontos hibaüzenetet. Ne küldj személyes adatot.',links.feedback,'Hibajelzés a GitHubon');
 if(/tamogat|csillag|star|megoszt|nepszerusit|adomany/.test(q))return reply('A magyarítások ingyenesek. Adj egy csillagot a GitHub-projektnek a Star gombbal, vagy oszd meg a Firewatch Northlight weboldalát. Köszönjük a támogatást!',links.repo,'GitHub-projekt és Star');
 if(/vizjel|masolas|ingyen|fizet|elad|szerzo|jog|ujjlenyomat/.test(q))return reply('A nyilvános magyarítások ingyenesek. Kérünk, ne értékesítsd és ne tüntesd fel őket saját munkádként. Az Alan Wake 2 v1.5 kiadás leírása tájékoztat a Firewatch Northlight vízjelről és az integritásellenőrzésről.',links.alan,'Alan Wake 2 kiadási tudnivalók');
 if(/szavaz|javaslat|javasol|ajanl|kovetkezo jatek|jatekkeres/.test(q))return reply('Szavazz a következő PS5-magyarításra, vagy javasolj saját játékot. A szavazás névtelen, nem kell hozzá GitHub-fiók. Több jelöltre is szavazhatsz, az Egyéb mezőben saját ötletet írhatsz.','#szavazas','Közösségi szavazás');
 if(game==='pacific'){
  if(/telepit|install|hogyan|mappa|pak|kicsomag/.test(q))return reply('A Pacific Drive magyarításához töltsd le a Windows x64 EXE-t, ellenőrizd a PPSA10965 – USA, v01.015.000 verziót, majd válaszd a saját eredeti pendriverpro-ps5.pak fájlt. A telepítő kibontja és SHA-256-tal ellenőrzi a magyarítást, biztonsági mentést készít. A végleges telepítő teljes tesztje még nincs igazolva.','pacific-drive.html#telepites','Telepítési útmutató');
  return reply('A Pacific Drive magyar felirata és AI-szinkronja már elérhető; az eddigi konzoltesztek alapján ígéretesen stabil. PPSA10965 – USA, v01.015.000. Eredeti PC-s fordítás és AI-szinkron: N o o B; PS5-port és teszt: Firewatch Northlight. Google Drive, kb. 3,12 GB EXE. A teljes játék és DLC tesztje még nincs igazolva.','letoltes-pacific-drive.html','Pacific Drive letöltés');
 }
 if(/n\s*o\s*o\s*b|gep\.monster|townfall/.test(q))return reply('N o o B engedélyt adott a saját PC-s AI-szinkronjainak és fordításainak ingyenes PS5-ös portolására, a készítő, a technológia és az AI-hibák feltüntetésével. A Silent Hill: Townfallhoz ő készítette az AI-szinkront; a Pacific Drive-hoz saját AI-szinkront és új magyar szöveges fordítást jelentett be. A Pacific Drive magyar felirata és AI-szinkronja az első PS5-teszten működött. Az eredeti PC-s munkát N o o B készítette, a PS5-portot Firewatch; a magyarítás letölthető.','#hir-magyar-szinkron-ps5','A teljes hír');
 if(/szinkron|hang|dubbing/.test(q)){
  if(itt)return reply('Az It Takes Two nyilvános Firewatch-kiadása saját magyar feliratot tartalmaz, magyar szinkront nem. A SzinkronSarok szinkronjára nincs közzétételi engedély.',links.itt,'It Takes Two kiadás');
  if(alan||smurfs)return reply('Ehhez a játékhoz jelenleg magyar felirat érhető el a Firewatch oldalán, nem magyar szinkron.',alan?links.alan:links.smurfs,'Magyar felirat');
  if(/job simulator|ppsa10146/.test(q))return reply('A Job Simulator magyar felirata fejlesztés alatt van; szinkronos kiadás nincs bejelentve.','#magyaritasok','Játékprojektek');
  return reply('N o o B a saját AI-szinkronjai ingyenes PS5-ös átültetéséhez adott engedélyt. Más készítőkhöz külön engedély kell. A Pacific Drive első PS5-tesztje sikerült; a Silent Hill: Townfall külön vizsgálatra vár. A Pacific Drive magyarítása már elérhető.','#hir-magyar-szinkron-ps5','Magyar szinkron hírek');
 }
 if(game==='job')return reply('A Job Simulator magyar felirata még készül, egyelőre nem tölthető le.','#magyaritasok','Játékprojektek');
 if(/firmware|kompatibil|verzio|regio|teszt|mukodik|ppsa\d+/.test(q)&&!(/letolt|telepit|download/.test(q))){
  if(itt)return reply('It Takes Two: a kiadás PPSA02342, v01.700.000 néven szerepel. A kiadási leírás PPSA02343 jelölést is említ a tesztelt csomagnál. Ellenőrizd a teljes útmutatót, ne feltételezd, hogy minden régió vagy kiadás egyezik.',links.itt,'Kompatibilitás és útmutató');
  if(smurfs)return reply('The Smurfs – Dreams: PPSA21607 – EUR, v01.002. Csak az egyező kiadáshoz használd a magyarítást.',links.smurfs,'Kompatibilitás és útmutató');
  if(alan)return reply('Alan Wake 2: PPSA02572 – EUR, v01.200.009. A kiinduló magyarított nyelvi fájlok PS5 13.60 firmware-en tesztelve voltak. A jelenlegi vízjeles telepítő teljes ellenőrzése még hátravan. Más verzióra nem adunk garanciát.',links.alan,'Alan Wake 2 kiadás');
  return reply('Melyik játékról van szó? A kompatibilitás játékonként és kiadásonként eltér. Írd be a játék nevét vagy nézd meg a kiadás útmutatóját.','#magyaritasok','Játékok és verziók');
 }
 if(/telepit|install|pkg|hogyan|zip|kicsomag/.test(q)){
  if(alan)return reply('Alan Wake 2: csomagold ki a magyarítást, indítsd el a Firewatch.exe fájlt, olvasd el a tájékoztatót, válaszd ki a saját kibontott játékod főmappáját, és kövesd a telepítő útmutatóját. A jelenlegi telepítő teljes tesztje még hátravan. Előtte készíts biztonsági mentést.',links.alan,'Teljes telepítési útmutató');
  if(itt||smurfs)return reply('A saját, jogszerűen beszerzett játékhoz tartozó, egyező verziójú magyarítást csomagold ki, olvasd el a kiadási útmutatót, és csak biztonsági mentés után indítsd a mellékelt telepítőt.',itt?links.itt:links.smurfs,'Teljes telepítési útmutató');
  return reply('Válaszd ki a játékodhoz tartozó magyarítást, ellenőrizd az azonosítót és a verziót, készíts biztonsági mentést, majd kövesd az adott kiadás telepítési útmutatóját. Az egyes játékok telepítői eltérhetnek. Melyik játékhoz szeretnél segítséget?','#letoltesek','Letöltések és útmutatók');
 }
 if(alan)return reply('Az Alan Wake 2 magyar felirata letölthető. Kiadás: Firewatch Northlight v1.5, PPSA02572 – EUR, v01.200.009. A csomagot és az útmutatót itt találod:',links.alan,'Alan Wake 2 – magyarítás');
 if(itt)return reply('Az It Takes Two PS5 magyar felirata elérhető. A kiadás nem tartalmaz magyar szinkront. Az útmutató és a csomag itt található:',links.itt,'It Takes Two – magyarítás');
 if(smurfs)return reply('A The Smurfs – Dreams PS5 magyar felirata elérhető. A támogatott verzió: PPSA21607 – EUR, v01.002.',links.smurfs,'The Smurfs – Dreams – magyarítás');
 if(/letolt|download|jatek|magyaritas|elérhet|elerhet|kiadas/.test(q))return reply('A nyilvános magyarításokat a Letöltések részben találod. Jelenleg a Pacific Drive magyarítása a Google Drive-ról, az Alan Wake 2, It Takes Two és The Smurfs – Dreams kiadása a GitHubról érhető el.','#letoltesek','Összes letöltés');
 if(/kapcsolat|visszajel|uzenet|firewatch|ki vagy/.test(q))return reply('Ez egy automatikus súgó, nem élő ügyfélszolgálat. Firewatchnak a GitHub hibajelzéseknél írhatsz.',links.feedback,'Visszajelzés küldése');
 if(/^(szia|hello|helo|jo napot)[!. ]*$/.test(q))return reply('Szia! Melyik magyarítás érdekel? Írd be a játék nevét, vagy válassz egy gyakori kérdést.');
 return reply('Erre nem találok választ az útmutatóban. Próbáld meg a játék nevét beírni, vagy kérdezz a GitHubon.',links.feedback,'GitHub-visszajelzés');
}
if(typeof module==='object'&&module.exports){module.exports={answer,gameFor,norm};return;}
const launcher=document.getElementById('nl-launch'),panel=document.getElementById('nl-panel'),close=document.getElementById('nl-close'),form=document.getElementById('nl-form'),input=document.getElementById('nl-input'),log=document.getElementById('nl-log');
if(!launcher||!panel||!close||!form||!input||!log)return;
function toggle(open){panel.hidden=!open;launcher.setAttribute('aria-expanded',String(open));if(open){close.focus();log.scrollTop=log.scrollHeight;}else launcher.focus();}
function addMessage(text,type,url,label){const el=document.createElement('div');el.className='nl-message '+(type==='user'?'nl-user':'nl-bot');el.textContent=text;if(url){const a=document.createElement('a');a.href=url;a.textContent=label||'Megnyitás';if(url.startsWith('https://')){a.target='_blank';a.rel='noopener';}else a.addEventListener('click',()=>{toggle(false);});el.append(a);}log.append(el);while(log.children.length>25)log.firstElementChild.remove();log.scrollTop=log.scrollHeight;}
let lastGame='';
function ask(value){const question=String(value).trim().slice(0,240);if(!question)return;const normalized=norm(question);if(/^(masik jatek|uj kerdes|uj jatek|kezdenem elolrol)$/.test(normalized))lastGame='';const selected=gameFor(normalized);if(selected)lastGame=selected;else if(/gta|phantom blade|spider.man|god of war|resident evil|horizon|ppsa\d+/.test(normalized))lastGame='';addMessage(question,'user');const news=Array.from(document.querySelectorAll('#news-stories article h3, .news-more article h3'),n=>n.textContent.trim()).filter(Boolean);const response=answer(question,lastGame,news);addMessage(response.text,'bot',response.url,response.label);input.value='';}
launcher.addEventListener('click',()=>toggle(panel.hidden));close.addEventListener('click',()=>toggle(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden&&panel.contains(document.activeElement)){e.preventDefault();toggle(false);}});
form.addEventListener('submit',e=>{e.preventDefault();ask(input.value);input.focus();});
document.querySelectorAll('[data-nl-question]').forEach(button=>button.addEventListener('click',()=>ask(button.dataset.nlQuestion)));
})(typeof globalThis!=='undefined'?globalThis:this);