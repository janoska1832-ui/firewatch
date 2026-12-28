'use strict';
const downloadList=document.querySelector('#download-list');
const create=(tag,text,className)=>{const a=document.createElement(tag);if(text)a.textContent=text;if(className)a.className=className;return a;};
const core=FirewatchReleases;
const cfg=core.repoConfig(window.FIREWATCH_CONFIG,location);
const sizeLabel=n=>n<1024*1024?Math.round(n/1024)+' KiB':n<1024*1024*1024?(n/1024/1024).toFixed(1)+' MiB':(n/1024/1024/1024).toFixed(2)+' GiB';
const normalize=t=>t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const controls=document.querySelector('#refresh-releases');
const initialCards=[...document.querySelectorAll('.game-card')].map(card=>{const el=card.querySelector('.status');const key=card.querySelector('[data-project]')?.dataset.project;return {card,el,text:el?.textContent.trim(),className:el?.className,key,note:key&&typeof projects!=='undefined'?projects[key]?.note:null};});
if(cfg){document.querySelector('#open-releases').href=core.urls(cfg).releases;document.querySelector('#github-link').href=core.urls(cfg).repo;}
function render(releases){
 downloadList.replaceChildren();
 if(!releases.length){downloadList.append(create('p','Még nincs közzétett, végleges magyarítás. A készülő kiadások állapota a Magyarítások résznél követhető.','download-empty'));return;}
 for(const r of releases){
  const card=create('article','','download-card');
  if(r.cover_url){const img=create('img','','download-cover');img.alt=r.title+' borítóképe';img.src=r.cover_url;img.loading='lazy';img.addEventListener('error',()=>img.remove());card.append(img);}
  card.append(create('span','Letölthető','status testing'),create('h3',r.title),create('span',[r.platform,r.game_id,r.version].filter(Boolean).join(' · '),'version'));
  if(r.description)card.append(create('p',r.description));
  card.append(create('p','Készítő: '+r.author+' · ZIP · '+sizeLabel(r.file_size),'download-meta'));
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
  const known=[...document.querySelectorAll('.game-card')].find(el=>normalize(el.querySelector('h3')?.textContent||'')===normalize(r.title)||(r.game_id&&el.querySelector('.meta')?.textContent.includes(r.game_id)));
  if(known){
   const status=known.querySelector('.status');status.className='status testing';status.replaceChildren(create('i'),document.createTextNode(' Letölthető'));
   const key=known.querySelector('[data-project]')?.dataset.project;
   if(key&&typeof projects!=='undefined'&&projects[key])projects[key].note='Közzétett magyarítás elérhető a Letöltések részben. Ellenőrizd a játékverziót és az útmutatót.';
   if(!known.querySelector('.card-download')){const link=create('a','Letöltés','button primary card-download');link.href=r.url;link.target='_blank';link.rel='noopener';known.querySelector('.game-body').append(link);}
  }
 }
}
async function load(force=false){
 if(!cfg){downloadList.replaceChildren(create('p','A letöltési lista jelenleg nem elérhető.','download-empty'));return;}
 controls.disabled=true;
 document.querySelectorAll('.card-download').forEach(el=>el.remove());
 for(const item of initialCards){if(item.el){item.el.className=item.className;item.el.replaceChildren(create('i'),document.createTextNode(' '+item.text));}if(item.key&&item.note&&typeof projects!=='undefined')projects[item.key].note=item.note;}
 // Csak böngészőnkénti rövid idejű gyorsítótár; a GitHub a hiteles forrás.
 const key='firewatch-releases-'+cfg.owner+'/'+cfg.repo;
 try{
  let rows=null;
  if(!force){try{const cached=JSON.parse(sessionStorage.getItem(key)||'null');if(cached&&Date.now()-cached.time<2*60*1000&&Array.isArray(cached.rows))rows=cached.rows;}catch{}}
  if(!rows){const r=await fetch(core.urls(cfg).api,{headers:{Accept:'application/vnd.github+json'},cache:'no-cache'});if(!r.ok)throw new Error('GitHub '+r.status);rows=await r.json();if(!Array.isArray(rows))throw new Error('Invalid release list');try{sessionStorage.setItem(key,JSON.stringify({time:Date.now(),rows}));}catch{}}
  render(rows.flatMap(r=>core.normalizeRelease(r,cfg)));
 }catch(e){const empty=create('div','','download-empty');empty.append(create('p','A letöltések jelenleg nem érhetők el. Próbáld meg a GitHub-kiadások oldalán.'));const a=create('a','GitHub-kiadások megnyitása','button secondary');a.href=core.urls(cfg).releases;a.target='_blank';a.rel='noopener';empty.append(a);downloadList.replaceChildren(empty);}
 finally{controls.disabled=false;}
}
controls.addEventListener('click',()=>load(true));
load();
