'use strict';
const vimeoOrigin='https://player.vimeo.com';
const clips=[];
function pauseClips(except){
 for(const clip of clips)if(clip!==except)clip.pause();
}

for(const tile of document.querySelectorAll('.clip')){
 const video=tile.querySelector('video');
 const title=video?.getAttribute('aria-label')||tile.querySelector('img').alt;
 const toggle=document.createElement('button');
 toggle.className='clip-play';
 if(!video){
  const label=document.createElement('span');
  label.textContent=title;
  toggle.append(label);
 }
 tile.append(toggle);
 let frame,ready=false,playing=false;
 function update(active){
  playing=active;
  toggle.setAttribute('aria-pressed',String(active));
  toggle.setAttribute('aria-label',(active?'Pausa ':'Spela ')+title);
 }
 update(false);
 function send(method,value){
  frame.contentWindow.postMessage({method,value},vimeoOrigin);
 }
 function loadVimeo(){
  frame=document.createElement('iframe');
  frame.title=title;
  frame.tabIndex=-1;
  frame.allow='autoplay; fullscreen';
  frame.src=vimeoOrigin+'/video/'+tile.dataset.vimeo+'?autoplay=1&controls=0&playsinline=1&dnt=1&title=0&byline=0&portrait=0';
  tile.insertBefore(frame,toggle);
 }
 if(video){
  video.addEventListener('play',()=>update(true));
  for(const name of ['pause','ended','error'])video.addEventListener(name,()=>update(false));
 }else{
  window.addEventListener('message',event=>{
   if(!frame||event.origin!==vimeoOrigin||event.source!==frame.contentWindow)return;
   let msg=event.data;
   if(typeof msg==='string'){
    try{msg=JSON.parse(msg)}catch{return}
   }
   if(msg?.event==='ready'){
    ready=true;
    for(const name of ['play','pause','ended','error'])send('addEventListener',name);
    send(playing?'play':'pause');
   }else if(msg?.event==='play'){
    if(!playing)send('pause');
   }else if(['pause','ended','error'].includes(msg?.event))update(false);
  });
 }
 function pause(){
  if(!playing)return;
  update(false);
  if(video)video.pause();
  else if(ready)send('pause');
 }
 const clip={pause};
 clips.push(clip);
 toggle.onclick=()=>{
  if(playing)return pause();
  pauseClips(clip);
  update(true);
  if(video)video.play().catch(()=>update(false));
  else if(!frame)loadVimeo();
  else if(ready)send('play');
 };
}
document.querySelector('.photos').addEventListener('click',()=>pauseClips());
