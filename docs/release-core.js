(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.FirewatchReleases=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 function repoConfig(config,location){
  const valid=(v)=>typeof v==='string'&&/^[A-Za-z0-9_.-]+$/.test(v)&&v!=='.'&&v!=='..';
  // A Pages saját címe elsőbbséget élvez, így átnevezett repositorynál sem szükséges a fájlt átírni.
  if(location&&/^[a-z0-9-]+\.github\.io$/i.test(location.hostname)){
   const owner=location.hostname.split('.')[0];
   const repo=location.pathname.split('/').filter(Boolean)[0];
   if(!repo||/\.html$/i.test(repo))return {owner,repo:owner+'.github.io'};
   if(valid(repo))return {owner,repo};
  }
  if(config&&valid(config.owner)&&valid(config.repo))return {owner:config.owner,repo:config.repo};
  return null;
 }
 function urls(cfg){
  const base='https://github.com/'+encodeURIComponent(cfg.owner)+'/'+encodeURIComponent(cfg.repo);
  return {repo:base,releases:base+'/releases',newRelease:base+'/releases/new',api:'https://api.github.com/repos/'+encodeURIComponent(cfg.owner)+'/'+encodeURIComponent(cfg.repo)+'/releases?per_page=100'};
 }
 function safeAssetUrl(value,cfg){
  try{
   const url=new URL(value);const prefix='/'+cfg.owner.toLowerCase()+'/'+cfg.repo.toLowerCase()+'/releases/download/';
   if(url.protocol!=='https:'||url.hostname!=='github.com'||url.username||url.password||url.port||!url.pathname.toLowerCase().startsWith(prefix))return null;
   return url.href;
  }catch{return null;}
 }
 function plainMetadata(body){
  const meta={game_id:'',version:'',platform:'',author:'',description:'',instructions:''};
  const labels={'játékazonosító':'game_id','játékverzió':'version','platform':'platform','készítő':'author','leírás':'description','telepítés':'instructions','telepítési útmutató':'instructions'};
  let field='description';const text=typeof body==='string'?body.slice(0,20000):'';
  for(let raw of text.replace(/\r/g,'').split('\n')){
   const heading=raw.match(/^\s*#{1,6}\s+(.+)$/);
   const line=raw.replace(/^\s*[-*+]\s+/,'').replace(/\*\*/g,'').trim();
   const match=line.match(/^([^:]+):\s*(.*)$/);
   if(match&&labels[match[1].trim().toLowerCase()]){
    const label=labels[match[1].trim().toLowerCase()];
    meta[label]=match[2].trim();field=label==='instructions'?'instructions':'description';
   }else if(heading){
    const title=heading[1].replace(/^[^\p{L}\p{N}]+/u,'').trim();
    const key=labels[title.toLowerCase()];
    field=key==='instructions'?'instructions':'description';
    if(!key)meta.description+=(meta.description?'\n':'')+title;
   }else{
    meta[field]+=(meta[field]?'\n':'')+line;
   }
  }
  for(const key of Object.keys(meta))meta[key]=meta[key].trim();
  return meta;
 }
 function normalizeRelease(release,cfg){
  if(!release||release.draft||release.prerelease||!Array.isArray(release.assets)||typeof release.name!=='string')return [];
  const metadata=plainMetadata(release.body);
  const assets=release.assets.filter(a=>a&&a.state==='uploaded'&&typeof a.name==='string'&&safeAssetUrl(a.browser_download_url,cfg));
  const cover=assets.find(a=>/^cover\.(png|jpe?g|webp)$/i.test(a.name))||assets.find(a=>/^designer\.(png|jpe?g|webp)$/i.test(a.name));
  return assets.filter(a=>/\.zip$/i.test(a.name)&&!/(keszito|creator|source[-_]?code)/i.test(a.name)&&Number.isFinite(a.size)&&a.size>0).map(a=>({
   id:a.id,title:release.name.trim()||release.tag_name,tag:release.tag_name,
   game_id:metadata.game_id,version:metadata.version||release.tag_name,platform:metadata.platform,author:metadata.author||(metadata.description.includes('Firewatch Northlight')?'Firewatch Northlight':release.author?.login)||'A kiadás készítője – lásd a GitHub leírását',
   description:metadata.description,instructions:metadata.instructions,
   file_name:a.name,file_size:a.size,download_count:Number.isSafeInteger(a.download_count)&&a.download_count>=0?a.download_count:null,file_hash:typeof a.digest==='string'&&/^sha256:[a-f0-9]{64}$/i.test(a.digest)?a.digest.slice(7):'',
   cover_url:cover?safeAssetUrl(cover.browser_download_url,cfg):null,url:safeAssetUrl(a.browser_download_url,cfg),
   published_at:release.published_at
  }));
 }
 return {repoConfig,urls,safeAssetUrl,plainMetadata,normalizeRelease};
});
