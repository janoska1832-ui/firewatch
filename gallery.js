(function(){'use strict';
const links=[...document.querySelectorAll('[data-gallery-index]')],dialog=document.getElementById('gallery-dialog'),image=document.getElementById('gallery-image'),counter=document.getElementById('gallery-count');
if(!dialog||typeof dialog.showModal!=='function'||!links.length)return;
let current=0,previous=null;
function show(index){current=(index+links.length)%links.length;const link=links[current];image.src=link.href;image.alt=link.querySelector('img')?.alt||'Alan Wake 2 képernyőkép';counter.textContent=(current+1)+' / '+links.length;}
links.forEach((link,index)=>link.addEventListener('click',e=>{e.preventDefault();previous=link;show(index);dialog.showModal();}));
dialog.querySelector('.gallery-close').addEventListener('click',()=>dialog.close());
document.getElementById('gallery-prev').addEventListener('click',()=>show(current-1));
document.getElementById('gallery-next').addEventListener('click',()=>show(current+1));
dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();show(current-1)}else if(e.key==='ArrowRight'){e.preventDefault();show(current+1)}});
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
dialog.addEventListener('close',()=>previous?.focus());
})();