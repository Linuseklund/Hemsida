'use strict';
const modal=document.querySelector('dialog');
const player=document.querySelector('#player');
const closeButton=document.querySelector('#close');
let activeFrame;

function startVimeo(frame){
 const origin='https://player.vimeo.com';
 const send=(method,value)=>frame.contentWindow.postMessage({method,value},origin);
 function onMessage(event){
  if(event.origin!==origin||event.source!==frame.contentWindow)return;
  let data=event.data;
  if(typeof data==='string'){
   try{data=JSON.parse(data)}catch{return}
  }
  if(data?.event==='ready'){
   send('addEventListener','playing');
   send('play');
  }
  if(data?.event==='playing'||data?.event==='error'&&data.data?.method==='play'){
   window.removeEventListener('message',onMessage);
   if(data.event==='error'&&data.data.name==='NotAllowedError'){
    send('setMuted',true);
    send('play');
   }
  }
 }
 window.addEventListener('message',onMessage);
 modal.addEventListener('close',()=>window.removeEventListener('message',onMessage),{once:true});
}

function startYouTube(frame){
 function connect(){
  if(activeFrame!==frame)return;
  let retried=false;
  const api=new YT.Player(frame,{events:{
   onReady:({target})=>{if(activeFrame===frame)target.playVideo()},
   onAutoplayBlocked:({target})=>{
    if(activeFrame!==frame||retried||target.isMuted())return;
    retried=true;
    target.mute();
    target.playVideo();
   }
  }});
  modal.addEventListener('close',()=>api.destroy(),{once:true});
 }
 if(window.YT?.Player)return connect();
 window.onYouTubeIframeAPIReady=connect;
 if(!document.querySelector('#yt-api')){
  const script=document.createElement('script');
  script.id='yt-api';
  script.src='https://www.youtube.com/iframe_api';
  document.head.append(script);
 }
}

for(const movie of document.querySelectorAll('.movie')){
 movie.addEventListener('click',()=>{
  const {provider,id}=movie.dataset;
  const title=movie.querySelector('span').textContent;
  const vimeo=provider==='vimeo';
  const frame=document.createElement('iframe');
  frame.title=title;
  frame.id='film-frame';
  frame.allow='autoplay; fullscreen; picture-in-picture; encrypted-media';
  frame.allowFullscreen=true;
  frame.src=vimeo
    ? 'https://player.vimeo.com/video/'+id+'?autoplay=1&playsinline=1&dnt=1'
    : 'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&playsinline=1&enablejsapi=1&origin='+encodeURIComponent(location.origin);
  document.querySelector('#movie-title').textContent=title;
  activeFrame=frame;
  modal.showModal();
  if(vimeo)startVimeo(frame);
  player.replaceChildren(frame);
  if(!vimeo)startYouTube(frame);
 });
}
closeButton.onclick=()=>modal.close();
modal.addEventListener('click',event=>{
 if(event.target===modal)modal.close();
});
modal.addEventListener('close',()=>{
 activeFrame=null;
 player.replaceChildren();
});
