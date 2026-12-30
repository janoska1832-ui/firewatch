'use strict';
const downloadList=document.querySelector('#download-list');
const create=(tag,text,className)=>{const a=document.createElement(tag);if(text)a.textContent=text;if(className)a.className=className;return a;};
const core=FirewatchReleases;
const cfg=core.repoConfig(window.FIREWATCH_CONFIG,location);
const sizeLabel=n=>n<1024*1024?Math.round(n/1024)+' KiB':n<1024*1024*1024?(n/1024/1024).toFixed(1)+' MiB':(n/1024/1024/1024).toFixed(2)+' GiB';
const normalize=t=>t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const controls=document.querySelector('#refresh-releases');
const initialCards=[...document.querySelectorAll('.game-card')].map(card=>{const el=card.querySelector('.status');const key=card.querySelector('[data-project]')?.dataset.project;return {card,el,text:el?.textContent.trim(),className:el?.className,key,category:card.dataset.category,note:key&&typeof projects!=='undefined'?projects[key]?.note:null};});
if(cfg){document.querySelector('#open-releases').href=core.urls(cfg).releases;document.querySelector('#github-link').href=core.urls(cfg).repo;}
function render(releases){
 downloadList.replaceChildren();
 const count=document.querySelector('#download-count');
 const fmt=new Intl.NumberFormat('hu-HU');
 count.textContent=releases.every(r=>r.download_count!==null)?fmt.format(releases.reduce((sum,r)=>sum+r.download_count,0)):'—';
 if(!releases.length){downloadList.append(create('p','Még nincs közzétett, végleges magyarítás. A készülő kiadások állapota a Magyarítások résznél követhető.','download-empty'));return;}
 for(const r of releases){
  const card=create('article','','download-card');
  const fallbackArt=(!r.cover_url&&(/PPSA02342/i.test(r.game_id||'')||normalize(r.title).startsWith('it takes two')))?'assets/itt-illustration.webp':null;
  if(r.cover_url||fallbackArt){const img=create('img','','download-cover');img.alt=r.title+(fallbackArt?' – hangulati illusztráció':' borítóképe');img.src=r.cover_url||fallbackArt;img.loading='lazy';const caption=fallbackArt?create('span','Hangulati illusztráció','download-art-credit'):null;img.addEventListener('error',()=>{img.remove();caption?.remove();});card.append(img);if(caption)card.append(caption);}
  card.append(create('span','Letölthető','status available'),create('h3',r.title),create('span',[r.platform,r.game_id,r.version].filter(Boolean).join(' · '),'version'));
  if(r.description)card.append(create('p',r.description));
  card.append(create('p','Készítő: '+r.author+' · ZIP · '+sizeLabel(r.file_size)+(r.download_count===null?'':' · '+fmt.format(r.download_count)+' letöltés'),'download-meta'));
  const detail=create('details');detail.append(create('summary','Telepítési útmutató'),create('p',r.instructions||'Olvasd el a csomaghoz mellékelt útmutatót.'));
  if(r.file_hash)detail.append(create('p','SHA-256: '+r.file_hash,'digest'));card.append(detail);
  const actions=create('div','','download-actions');
  const a=create('a','Magyarítás letöltése','button primary');a.href=r.url;a.target='_blank';a.rel='noopener';actions.append(a);
  const copy=create('button','Letöltési link másolása','button secondary');copy.type='button';actions.append(copy);
  const feedback=create('p','','download-feedback');feedback.setAttribute('role','status');feedback.hidden=true;
  const fallback=create('input','','download-address');fallback.type='text';fallback.readOnly=true;fallback.value=r.url;fallback.setAttribute('aria-label','A ZIP közvetlen letöltési címe');fallback.hidden=true;
  function showLink(text){feedback.hidden=false;feedback.textContent=text;fallback.hidden=false;}
  a.addEventListener('click',()=>showLink('A böngésző kezeli a letöltést. Ha nem indul el, másold a címet egy külön böngészőlapra.'));
  copy.addEventListener('click',async()=>{showLink('A közvetlen letöltési cím. Illeszd be egy külön böngészőlap címsorába.');try{await navigator.clipboard.writeText(r.url);feedback.textContent='Link másolva.';}catch{fallback.focus();fallback.select();feedback.textContent='Másold a kijelölt címet (Ctrl+C).';}});
  fallback.addEventListener('click',()=>fallback.select());
  card.append(actions,feedback,fallback);downloadList.append(card);
  const releaseId=(r.game_id||'').match(/(?:PPSA|CUSA)\d+/i)?.[0]?.toUpperCase();
  const known=[...document.querySelectorAll('.game-card')].find(el=>{
   const title=normalize(el.querySelector('h3')?.textContent||'');
   const releaseTitle=normalize(r.title);
   const id=el.querySelector('.meta')?.textContent.match(/(?:PPSA|CUSA)\d+/i)?.[0]?.toUpperCase();
   return (releaseId&&id===releaseId)||(title&&(releaseTitle===title||releaseTitle.startsWith(title+' ')));
  });
  if(known){
   known.dataset.category='available';
   const status=known.querySelector('.status');status.className='status available';status.replaceChildren(create('i'),document.createTextNode(' Letölthető'));
   const key=known.querySelector('[data-project]')?.dataset.project;
   if(key&&typeof projects!=='undefined'&&projects[key])projects[key].note=key==='alan'?initialCards.find(item=>item.key===key).note:'Közzétett magyarítás elérhető a Letöltések részben. Ellenőrizd a játékverziót és az útmutatót.';
   if(!known.querySelector('.card-download')&&!known.querySelector('.latest-download')){const link=create('a','Letöltés','button primary card-download');link.href=r.url;link.target='_blank';link.rel='noopener';known.querySelector('.game-body').append(link);}
  }
 }
}
async function load(force=false){
 if(!cfg){downloadList.replaceChildren(create('p','A letöltési lista jelenleg nem elérhető.','download-empty'));return;}
 controls.disabled=true;
 document.querySelectorAll('.card-download').forEach(el=>el.remove());
 for(const item of initialCards){item.card.dataset.category=item.category;if(item.el){item.el.className=item.className;item.el.replaceChildren(create('i'),document.createTextNode(' '+item.text));}if(item.key&&item.note&&typeof projects!=='undefined')projects[item.key].note=item.note;}
 // Csak böngészőnkénti rövid idejű gyorsítótár; a GitHub a hiteles forrás.
 const key='firewatch-releases-'+cfg.owner+'/'+cfg.repo;
 try{
  let rows=null;
  if(!force){try{const cached=JSON.parse(sessionStorage.getItem(key)||'null');if(cached&&Date.now()-cached.time<2*60*1000&&Array.isArray(cached.rows))rows=cached.rows;}catch{}}
  if(!rows){const r=await fetch(core.urls(cfg).api,{headers:{Accept:'application/vnd.github+json'},cache:'no-cache'});if(!r.ok)throw new Error('GitHub '+r.status);rows=await r.json();if(!Array.isArray(rows))throw new Error('Invalid release list');try{sessionStorage.setItem(key,JSON.stringify({time:Date.now(),rows}));}catch{}}
  render(rows.flatMap(r=>core.normalizeRelease(r,cfg)).sort((a,b)=>String(b.published_at||"").localeCompare(String(a.published_at||""))));
 }catch(e){document.querySelector('#download-count').textContent='—';const empty=create('div','','download-empty');empty.append(create('p','A letöltések jelenleg nem érhetők el. Próbáld meg a GitHub-kiadások oldalán.'));const a=create('a','GitHub-kiadások megnyitása','button secondary');a.href=core.urls(cfg).releases;a.target='_blank';a.rel='noopener';empty.append(a);downloadList.replaceChildren(empty);}
 finally{controls.disabled=false;const active=document.querySelector('[data-filter].active');if(active)active.click();}
}
controls.addEventListener('click',()=>load(true));
load();

async function loadStars(){
 if(!cfg)return;
 try{
  const url=core.urls(cfg).api.split('/releases?')[0];
  const response=await fetch(url,{headers:{Accept:'application/vnd.github+json'}});
  if(!response.ok)return;
  const repo=await response.json();
  if(Number.isSafeInteger(repo.stargazers_count)&&repo.stargazers_count>=0)document.querySelector('#star-count').textContent=new Intl.NumberFormat('hu-HU').format(repo.stargazers_count);
 }catch{}
}
loadStars();
