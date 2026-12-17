'use strict';
const modal=document.querySelector('dialog');
const player=document.querySelector('#player');
const external=document.querySelector('#external');
for(const movie of document.querySelectorAll('.movie')){
 movie.addEventListener('click',()=>{
  const {provider,id}=movie.dataset;
  const title=movie.querySelector('span').textContent;
  const vimeo=provider==='vimeo';
  const frame=document.createElement('iframe');
  frame.title=title;
  frame.allow='autoplay; fullscreen; picture-in-picture; encrypted-media';
  frame.allowFullscreen=true;
  frame.src=vimeo
    ? 'https://player.vimeo.com/video/'+id+'?autoplay=1&dnt=1'
    : 'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&playsinline=1';
  document.querySelector('#movie-title').textContent=title;
  external.href=vimeo?'https://vimeo.com/'+id:'https://youtu.be/'+id;
  external.textContent=vimeo?'Öppna på Vimeo':'Öppna på YouTube';
  player.replaceChildren(frame);
  modal.showModal();
 });
}
document.querySelector('#close').onclick=()=>modal.close();
modal.addEventListener('click',event=>{
 if(event.target===modal)modal.close();
});
modal.addEventListener('close',()=>player.replaceChildren());
