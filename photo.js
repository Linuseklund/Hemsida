'use strict';
const viewer=document.querySelector('#viewer');
const full=document.querySelector('#full');
const photos=Array.from(document.querySelectorAll('.photo'));
const clips=document.querySelectorAll('.clips video');
function pauseClips(except){
 for(const clip of clips)if(clip!==except)clip.pause();
}
for(const clip of clips)clip.addEventListener('play',()=>pauseClips(clip));
let current=0,start;
function showPhoto(index){
 current=(index+photos.length)%photos.length;
 const photo=photos[current];
 full.alt=photo.querySelector('img').alt;
 full.src=photo.dataset.large;
 document.querySelector('#counter').textContent=(current+1)+' / '+photos.length;
}
photos.forEach((photo,i)=>photo.onclick=()=>{
 pauseClips();
 showPhoto(i);
 viewer.showModal();
});
document.querySelector('#close').onclick=()=>viewer.close();
document.querySelector('#prev').onclick=()=>showPhoto(current-1);
document.querySelector('#next').onclick=()=>showPhoto(current+1);
viewer.addEventListener('keydown',event=>{
 if(event.key==='ArrowRight')showPhoto(current+1);
 if(event.key==='ArrowLeft')showPhoto(current-1);
});
full.addEventListener('touchstart',event=>{
 start=event.touches.length===1?event.touches[0]:null;
},{passive:true});
full.addEventListener('touchend',event=>{
 if(!start||window.visualViewport?.scale>1)return;
 const end=event.changedTouches[0],distance=end.clientX-start.clientX;
 if(Math.abs(distance)>45&&Math.abs(distance)>Math.abs(end.clientY-start.clientY)){
  showPhoto(current+(distance<0?1:-1));
 }
 start=null;
});
