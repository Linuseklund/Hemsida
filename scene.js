'use strict';
const $=q=>document.querySelector(q);
const route=location.pathname.split('/').filter(Boolean);
const page=(route.at(-1)||'').toUpperCase();
const variant=['palmer','miami','original'].includes(route[0])?route[0]:'stockholm';
const stockholm=variant==='stockholm';
const beach=variant==='palmer', miami=variant==='miami', tropical=beach||miami;
const prefix=route[0]===variant?'/'+variant:'';
document.body.className=variant;
for(const link of document.querySelectorAll('nav a')){
 const path=link.getAttribute('href');
 link.href=path==='/'?(prefix||'/'):prefix+path;
}
function screenTint(){
 $('#world').style.filter={AI:'hue-rotate(165deg)',PHOTO:'sepia(.7) saturate(1.5)',FILM:'grayscale(1) contrast(1.12)'}[page];
}
const gallery=!!$('dialog');
const inner=['FILM','PHOTO','AI','CONTACT'].includes(page);
if(inner && !gallery){
  if(page==='CONTACT'){
    $('address').hidden=false;
    $('.corner').remove();
  }
  else screenTint();
  document.title=page+' — Linus Eklund';
  $('h1').textContent=page;
  $('p').textContent='LINUS EKLUND';
  $('nav').innerHTML='<a href="'+(prefix||'/')+'">HEM</a>';
}

// Bitmap glyphs, one bit per pixel.
const letters={
 C:[62,127,99,96,96,96,99,127,62],
 L:[96,96,96,96,96,96,96,127,127],
 I:[63,63,12,12,12,12,12,63,63],
 N:[99,99,115,123,127,111,103,99,99],
 U:[99,99,99,99,99,99,99,127,62],
 S:[62,127,96,112,62,7,3,127,62],
 E:[127,127,96,96,126,96,96,127,127],
 K:[99,99,102,108,120,108,102,99,99],
 D:[124,126,103,99,99,99,103,126,124],
 F:[127,127,96,96,126,96,96,96,96],
 M:[99,119,127,127,107,99,99,99,99],
 P:[126,127,99,99,127,126,96,96,96],
 H:[99,99,99,127,127,99,99,99,99],
 O:[62,127,99,99,99,99,99,127,62],
 T:[255,255,24,24,24,24,24,24,24],
 A:[28,62,119,99,99,127,127,99,99]
};
const tiny={
 A:'0e1111111f1111',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',
 G:'0f10101711110f',H:'1111111f111111',I:'1f04040404041f',K:'11121418141211',L:'1010101010101f',
 M:'111b1515111111',N:'11191915131311',O:'0e11111111110e',P:'1e11111e101010',R:'1e11111e141211',
 S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',
 0:'0e11131519110e',1:'040c040404040e',2:'0e11010204081f',3:'1e01010e01011e',4:'02060a121f0202',
 5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01010e',':':'00010100010100'
};
function type(canvas,str,gap,big=false){
 let x=0, pixels=[];
 for(const ch of str.toUpperCase()){
   if(ch===':')x++;
   if(ch===' '){x+=big?4:5;continue}
   const rows=big?letters[ch]:tiny[ch].match(/../g).map(h=>parseInt(h,16));
   const width=big?Math.ceil(Math.log2(Math.max(...rows)+1)):ch===':'?1:5;
   rows.forEach((bits,y)=>{
     for(let i=0;i<width;i++)if(bits&(1<<i))pixels.push([x+width-1-i,y]);
   });
   x+=width+gap+(ch===':'?1:0);
 }
 if(big && !inner && (miami||stockholm))return raisedTitle(canvas,pixels,x-gap);
 canvas.width=x-gap;canvas.height=big?9:7;
 const pen=canvas.getContext('2d');
 for(let [i,j] of pixels){
   pen.fillStyle=big&&j===8?'#ffd19d':'#fff6dc';
   pen.fillRect(i,j,1,1);
 }
}
// Subdivide each pixel so the stepped sides and bevel follow the glyph contours.
function raisedTitle(canvas,pixels,width){
 const unit=4;
 canvas.width=width*unit+3;
 canvas.height=9*unit+5;
 const pen=canvas.getContext('2d');
 const mask=new Set(pixels.map(([x,y])=>y*width+x));
 const solid=(x,y)=>x>=0&&x<width&&mask.has(y*width+x);
 const tile=(x,y,w,h,color)=>{
   pen.fillStyle=color;
   pen.fillRect(x,y,w,h);
 };
 for(let d=5;d>0;d--){
   for(const [i,j] of pixels){
     const x=i*unit+Math.round(d*.6),y=j*unit+d;
     tile(x,y,unit,unit,d===5?'#381432':'#a73154');
     if(!solid(i+1,j))tile(x+3,y,1,unit,d===5?'#381432':'#ec6355');
   }
 }
 const face=['#fffef2','#fffcea','#fff9df','#fff6d6','#fff2cc','#ffedbe','#ffe4aa','#ffdb9c','#ffcb87'];
 for(const [i,j] of pixels){
   const x=i*unit,y=j*unit;
   tile(x,y,unit,unit,face[j]);
   if(!solid(i-1,j))tile(x,y,1,unit,'#fff8df');
   if(!solid(i+1,j))tile(x+3,y,1,unit,'#ffb179');
   if(!solid(i,j-1))tile(x,y,unit,1,'#ffffff');
   if(!solid(i,j+1))tile(x,y+3,unit,1,'#ff996a');
 }
}
for(const el of document.querySelectorAll('h1,p,nav a,.record,h2')){
 const label=el.textContent, c=document.createElement('canvas');
 c.setAttribute('aria-hidden','true');
 type(c,label,el.matches('p')?4:el.matches('a')?2:1,el.matches('h1'));
 if(inner && el.matches('h1,p'))c.style.width='calc(var(--size) * '+(el.matches('p')?.35:c.width/90)+')';
 el.setAttribute('aria-label',label);el.append(c);
}

const world=$('#world');
const {round:R,floor:F,sin,cos,abs,min,max,sqrt}=Math;
let W,H,middle,water,radius,seed,ctx,layers,stars,waves;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function rect(x,y,w,h,color){
 ctx.fillStyle=color;
 ctx.fillRect(R(x),R(y),R(w),R(h));
}
function line(x,y,u,v,col,size=1){
 const n=max(abs(u-x),abs(v-y),1);
 for(let i=0;i<=n;i++)rect(x+(u-x)*i/n,y+(v-y)*i/n,size,size,col);
}
function gradient(y,h,colors){
 const g=ctx.createLinearGradient(0,y,0,y+h);
 colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
 return g;
}
function layer(depth,draw,vertical=depth*.55,drift=false){
 const buffer=document.createElement('canvas');
 buffer.width=W+40;buffer.height=H+32;
 ctx=buffer.getContext('2d');ctx.translate(20,16);
 draw();
 // Scale the artwork once. Move whole layers in display coordinates.
 const sx=innerWidth/W,sy=innerHeight/H;
 Object.assign(buffer.style,{
   left:-20*sx+'px',top:-16*sy+'px',
   width:buffer.width*sx+'px',height:buffer.height*sy+'px'
 });
 world.append(buffer);
 layers.push({buffer,xRange:depth*min(1,W/390)*sx,yRange:vertical*sy,drift});
 return ctx;
}
let starPen,wavePen,birdPen,moveTrain,moveBoat;
function overlay(depth,vertical){
 return layer(depth,()=>{},vertical);

}
function disk(x,y,r,col){
 for(let dy=-r;dy<=r;dy++){
   let d=R(sqrt(r*r-dy*dy));
   rect(x-d,y+dy,2*d+1,1,col);
 }
}
function cloud(x,y,w,h,top,base,light){
 // Assemble flat-bottomed clouds from overlapping lobes.
 let puffs=[];
 for(let i=0;i<28;i++){
   let a=rand(),r=(.22+rand()*.78)*h*sin(a*Math.PI);
   puffs.push([x+a*w,r,r*(1+rand()*1.45)]);
 }
 for(let [cx,r,rx] of puffs){
   for(let j=0;j<r;j++){
     let d=rx*sqrt(1-j*j/r/r);
     rect(cx-d,y-j,2*d,1,j<2?light:j<r*.46?base:top);
   }
 }
 for(let i=0;i<24;i++)rect(x+w*rand(),y+F(rand()*h*.45)-1,rand()*w*.18+1,1,rand()<.5?base:light);
}
function pine(x,y,h,c){
 const w=h*.19;
 rect(x-max(0,F(h/65)),y-h+1,max(1,F(h/44)),h,c);
 for(let side of [-1,1]){
   for(let j=2;j<h*.92;j+=.8+rand()*h*.024){
     const reach=(.46+rand()*.73)*w*j/h;
     for(let k=0;k<=reach;k++){
       const dy=j+k*(.56+rand()*.27);
       rect(x+side*k,y-h+dy,1,max(1,reach*(.27+rand()*.36)),c);
       if(rand()<.38)rect(x+side*k,y-h+dy-1,1,2,c);
     }
   }
 }
}
function ridge(index,color,forest){
 const edge=water+index*H*.016;
 let bumps=Array.from({length:6},(_,i)=>Array.from({length:2**(i+3)+8},()=>rand()-.5));
 for(let x=-20;x<W+20;x++){
   let t=x/W,dist=abs(t-.5)*2;
   let y=edge+H*(.007+index*.024-dist*(.21+index*.006));
   bumps.forEach((values,i)=>{
     let pos=(t+.25)*2**(i+2),k=F(pos),f=pos-k;
     y+=H*.12*(values[k]*(1-f)+values[k+1]*f)*.52**i;
   });
   let tip=.038+index*.076;
   let taper=min(1,max(0,(dist-tip)/.32));
   y=R(edge-(edge-y+H*.026)*taper);
   if(y>=R(edge))continue;
   rect(x,y,1,R(edge)-y,color);
   if(forest&&rand()<.71)pine(x,y+1,(rand()**2*forest+2)*min(1,taper*4),color);
   rect(x,edge,1,rand()*max(0,edge-y)*.25,color+'63');
 }
}
function landscape(){
 seed=51;layers=[];stars=[];waves=[];
 world.replaceChildren();
 H=R(min(490,max(276,540*innerHeight/innerWidth)));
 W=R(H*innerWidth/innerHeight);
 middle=R(W/2);water=R(H*.721);radius=R(stockholm?min(H*.095,W*.145):tropical?min(H*(miami?.115:.096),W*.16):min(H*.078,W*.1));
 const sunY=water-radius+R(radius*.21);
 layer(0,()=>{
   rect(-20,-16,W+40,H+32,gradient(0,water,stockholm?['#211344','#602767','#b84178','#f56370','#ff9957','#ffdb83']:beach?['#441942','#9e3855','#ea4c42','#ff752d','#ffac38','#ffe485']:miami?['#2a114e','#85216a','#e23d78','#ff5959','#ff8942','#ffcf59']:['#151738','#373073','#774997','#d069a0','#ff917b','#ffcf80']));
   let glow=ctx.createRadialGradient(middle,sunY,0,middle,sunY,H*.49);
   glow.addColorStop(0,'#ffec8b');glow.addColorStop(.45,'#ff944950');glow.addColorStop(1,'#ff837000');
   rect(0,0,W,H,glow);
   for(let i=0;i<W*.44;i++)stars.push([rand()*W,rand()**1.4*H*.49,rand()]);
   
 });
 starPen=overlay(0);
 layer(1,()=>{
   disk(middle,sunY,radius+4,'#ffde7844');disk(middle,sunY,radius+2,'#ffdf893d');
   disk(middle,sunY,radius,gradient(sunY-radius,2*radius,['#fffde5','#fff5ac','#ffcf71']));
   if(page==='PHOTO')disk(middle+radius*.42,sunY-radius*.22,radius-2,'#eb8082');
   if(miami)for(let j=-radius*.28;j<radius;j+=4){
     const d=R(sqrt(radius**2-j*j));
     rect(middle-d,sunY+j,2*d+1,j>0?2:1,'#ff8650');
   }
   if(page==='AI')for(let j=0;j<radius;j+=4)rect(middle-radius,sunY+j,radius*2,2,'#fd769f');
 });
 layer(3,()=>{
   for(let [a,b,w,h] of [[-.08,.36,.25,.055],[.86,.31,.26,.049],[.06,.22,.13,.017],[.76,.17,.22,.023],[-.12,.51,.39,.083],[.73,.47,.39,.075],[.14,.55,.18,.018],[.62,.55,.22,.022],[-.05,.59,.43,.042],[.75,.6,.35,.049],[.31,.622,.17,.009],[.53,.653,.23,.012]]){
     cloud(a*W,b*H,w*W,h*H,...(tropical?(b<.4?['#ae3457','#cb3854','#f26560']:['#de4548','#fd6342','#ffae52']):b<.4?['#684187','#884c94','#ad599b']:b<.54?['#aa5188','#d45f8b','#ff9b94']:['#f37c80','#ff9285','#ffbd88']));
   }
 },3*.55,true);
 layer(1,()=>{
   rect(-20,water,W+40,H,gradient(water,H-water,stockholm?['#ffac67','#dc6774','#8d4778','#412959','#1a173e']:beach?['#ffb039','#fc6328','#ce383b','#642044','#31132d']:miami?['#ff8250','#f5416d','#93326e','#422062','#210e31']:['#ffa678','#d76a90','#7a4981','#312957','#171733']));
   for(let j=0;j<H-water;j++){
     let width=(radius*.8+rand()*radius*.7)*(1+j/H*2);
     rect(middle-width,water+j,2*width,1,j<6?'#ffde89':'#ffb56e52');
   }
   for(let i=0;i<W*1.9;i++){
     let x=rand()*W,y=water+rand()**1.45*(H-water);
     rect(x,y,1+rand()**2*W*.044,1,rand()<.46?'#ffbf962e':'#42225b36');
   }
   for(let i=0;i<H*.54;i++){
     let j=rand()**1.6*(H-water);
     waves.push([(rand()-.5)*(radius*1.6+j*.56),j,1+rand()*radius*.78,rand()*7]);
   }
 });
 wavePen=overlay(1);
 if(stockholm){
   layer(2.5,distantRoofs,0);
   moveTrain=metro(layers.at(-1));
   layer(5,stockholmWaterfront,0);
   moveBoat=steamer();
   layer(12,quay);
   layer(19,lamppost);
   return;
 }
 if(tropical){
   layer(5,coast,0);
   layer(12,beachFront);
   layer(19,nearPalms);
   return;
 }
 ['#db627b','#a94c7c','#6b3b73','#39295d','#251e47'].forEach((col,i)=>layer(1.7+i*1.25,()=>ridge(i,col,[0,0,3,8,15][i])));
 layer(9,foreground);
}
const ink='#100f27';
function photographer(x,y){
 ctx.save();ctx.translate(R(x),R(y));
 const rim='#cb6380',blue='#362653';
 // Tripod and fluid head
 for(let k of [-12,0,12]){
   line(0,-38,k,0,ink,1);
   line(0,-38,k*.65,-14,ink,2);
   rect(k-1,-1,3,2,ink);
 }
 rect(-3,-42,7,6,ink);rect(-5,-44,11,3,ink);
 rect(-6,-51,12,8,ink);rect(-4,-54,7,2,ink);
 rect(-4,-53,1,3,ink);rect(2,-53,1,3,ink);
 rect(-11,-49,7,5,ink);rect(-14,-51,4,9,ink);
 rect(-12,-51,3,2,ink);rect(-12,-44,3,2,ink);
 rect(5,-50,5,3,ink);rect(9,-51,2,5,ink);
 rect(-5,-50,6,1,blue);rect(-4,-47,2,1,'#fb5149');
 // Cap and face
 rect(12,-56,9,10,ink);rect(14,-57,6,2,ink);
 rect(9,-53,13,2,ink);rect(11,-51,5,4,ink);rect(13,-46,6,3,ink);
 rect(16,-46,5,4,ink);rect(11,-53,5,1,rim);
 // Jacket, arms, trousers
 rect(16,-44,9,5,ink);rect(17,-43,10,6,ink);
 rect(15,-40,11,19,ink);rect(14,-33,2,9,ink);
 line(18,-40,13,-34,ink,5);line(13,-34,5,-43,ink,4);
 line(5,-43,11,-36,rim);line(19,-40,15,-35,blue,2);
 line(18,-22,14,-4,ink,5);line(22,-23,27,-4,ink,5);
 rect(14,-21,6,10,ink);rect(25,-15,5,6,ink);
 rect(11,-3,8,4,ink);rect(25,-3,7,4,ink);
 line(16,-21,14,-9,blue);rect(15,-31,1,7,blue);
 rect(17,-42,5,1,blue);
 ctx.restore();
}
function foreground(){
 const camX=R(W*(W<H?.696:.70)),floor=R(H*.823);
 for(let x=-20;x<W+20;x++){
   let left=x<middle;
   let y=left?H*(.78+x/W*.74)-max(0,H-W)*.075:floor+max(0,camX-x-22)*1.13-max(0,x-camX-43)*min(.49,H/W*.58);
   y+=R(sin(x*.19)*1.6+sin(x*.48)+rand()*2);
   if(x>camX-21&&x<camX+42)y=floor+rand();
   rect(x,y,1,H,ink);
   if(x<camX-21||x>camX+42){
     if(rand()<.38)line(x,y,x+rand()*5-3,y-rand()*6,ink);
     if(rand()<.22)rect(x,y+rand()*9,rand()*8,1,'#31204b');
   }
 }
 for(let [t,h] of [[.157,.13],[.12,.24],[.085,.35],[.045,.29],[.012,.47],[.2,.11],[.235,.06],[.945,.29],[.99,.39],[.90,.17]]){
   let y=t<.5?H*(.81+t*.74)-max(0,H-W)*.075:floor-max(0,t*W-camX-43)*min(.49,H/W*.58)+6;
   pine(t*W,y,h*H*(W<H?.76:1),ink);
 }
 const scale=W<H?1.26:H>=309?1.18:1.04;
 ctx.save();ctx.translate(camX,floor);ctx.scale(scale,scale);
 photographer(0,0);ctx.restore();
}
let dx=0,dy=0,tx=0,ty=0,vx=0,vy=0;
let dragging=false;
let driftTime=0,automatic=1,lastInput=-Infinity;
function steer(x,y){
 tx=x;ty=y;
 lastInput=performance.now();
}
function move(e){
 if(gallery&&e.pointerType==='touch')return;
 if(e.type==='pointerdown'&&e.target.closest?.('button,a'))return;
 dragging=e.pointerType==='touch';
 steer(1-2*e.clientX/innerWidth,1-2*e.clientY/innerHeight);
}
addEventListener('pointermove',move);
addEventListener('pointerdown',move);
function centerView(){dragging=false;tx=ty=0}
document.addEventListener('pointerleave',centerView);
addEventListener('blur',centerView);
addEventListener('pointercancel',centerView);
addEventListener('pointerup',e=>{if(e.pointerType==='touch')centerView()});
const heading=$('h1');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
// Use the first screen pose as the reference, including when held upright.
const rad=Math.PI/180;
const screenAngle=()=> (window.screen.orientation?.angle??window.orientation??0)*rad;
let neutral=null,lastOrientation=-Infinity;
function recalibrate(){
 neutral=null;
 lastOrientation=-Infinity;
 centerView();
}
function tiltAmount(degrees){
 const delta=(degrees+540)%360-180;
 return Math.sign(delta)*min(1,max(0,abs(delta)-.45)/11);
}
function steerTilt(roll,pitch){
 const x=-tiltAmount(roll),y=-tiltAmount(pitch);
 // Ignore tiny sensor fluctuations when resting.
 if(Math.hypot(x,y)>.06)steer(x,y);
 else tx=ty=0;
}
function tilt({alpha,beta,gamma}){
 if(dragging||document.hidden||reduce.matches||!Number.isFinite(beta)||!Number.isFinite(gamma))return;
 lastOrientation=performance.now();
 const angle=screenAngle();
 const a=(alpha??0)*rad,b=beta*rad,g=gamma*rad;
 const ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),cg=cos(g),sg=sin(g);
 // DeviceOrientation uses intrinsic Z-X-Y rotations. Track the screen normal,
 // since gravity alone cannot measure a turn about a vertical axis.
 const nx=ca*sg+sa*sb*cg,ny=sa*sg-ca*sb*cg,nz=cb*cg;
 const lean=sg*cb*cos(angle)+sb*sin(angle);
 if(!neutral||neutral.angle!==angle||!neutral.right){
  neutral={
   angle,lean,
   right:[ca*cg-sa*sb*sg,sa*cg+ca*sb*sg,-cb*sg],
   up:[-sa*cb,ca*cb,sb],
   normal:[nx,ny,nz]
  };
 }
 const dot=([x,y,z])=>x*nx+y*ny+z*nz;
 const x=dot(neutral.right),y=-dot(neutral.up),z=dot(neutral.normal);
 const horizontal=x*cos(angle)+y*sin(angle);
 const vertical=y*cos(angle)-x*sin(angle);
 // Also respond to rolling the phone like a steering wheel.
 const roll=(lean-neutral.lean)*Math.hypot(neutral.right[2],neutral.up[2]);
 steerTilt(Math.atan2(horizontal+roll,z)/rad,Math.atan2(vertical,z)/rad);
}

// Some browsers supply gravity readings without orientation angles.
function motion({accelerationIncludingGravity:gravity}){
 if(performance.now()-lastOrientation<750||!gravity||dragging||document.hidden||reduce.matches)return;
 const {x,y,z}=gravity;
 if(![x,y,z].every(Number.isFinite)||Math.hypot(x,y,z)<1)return;
 const angle=screenAngle();
 const horizontal=-x*cos(angle)+y*sin(angle);
 const vertical=y*cos(angle)+x*sin(angle);
 const roll=Math.atan2(horizontal,Math.hypot(vertical,z))/rad;
 const pitch=Math.atan2(vertical,z)/rad;
 if(!neutral||neutral.angle!==angle||neutral.right)neutral={angle,roll,pitch};
 steerTilt(roll-neutral.roll,pitch-neutral.pitch);
}
function setupTilt(){
 recalibrate();
 window.removeEventListener('deviceorientation',tilt);
 window.removeEventListener('devicemotion',motion);
 // Listen only for readings the browser already permits, without a prompt.
 if(window.isSecureContext&&!reduce.matches){
  window.addEventListener('deviceorientation',tilt);
  window.addEventListener('devicemotion',motion);
 }
}
window.screen.orientation?.addEventListener?.('change',recalibrate);
window.addEventListener('orientationchange',recalibrate);
document.addEventListener('visibilitychange',recalibrate);
let reduced=reduce.matches;
setupTilt();

// Exact critically damped response: the same easing on 60 and 120 Hz screens.
function moveLayers(time,dt){
 if(reduced){
   dx=dy=vx=vy=0;
 }else{
   let targetX=tx,targetY=ty;
   if(!inner){
    // Let the foreground drift slowly while the visitor is idle. Blend
    // back to the same continuous path after touch, tilt or mouse input.
    driftTime+=dt;
    const manual=dragging||time-lastInput<1600;
    automatic+=((manual?0:1)-automatic)*(1-Math.exp(-dt/(manual ? .045 : 1.2)));
    targetX=tx*(1-automatic)+automatic*.6*sin(driftTime*2*Math.PI/18);
    targetY=ty*(1-automatic)+automatic*.24*sin(driftTime*2*Math.PI/27);
   }
   const rate=16,decay=Math.exp(-rate*dt);
   const ax=vx+rate*(dx-targetX),ay=vy+rate*(dy-targetY);
   dx=targetX+(dx-targetX+ax*dt)*decay;
   dy=targetY+(dy-targetY+ay*dt)*decay;
   vx=(vx-rate*ax*dt)*decay;
   vy=(vy-rate*ay*dt)*decay;
 }
 const shift=(el,x,y)=>{el.style.transform='translate3d('+x.toFixed(3)+'px,'+y.toFixed(3)+'px,0)'};
 shift(heading,-dx*min(innerWidth*.01,14),-dy*min(innerHeight*.007,7));
 for(const {buffer,xRange,yRange,drift} of layers){
   const wind=drift?4*sin(time*.00011)*innerWidth/W:0;
   shift(buffer,dx*xRange+wind,dy*yRange);
 }
 if(stockholm){
   moveTrain(time);
   moveBoat(time);
 }
}

// Keep the ambient animation at its original pixel-art cadence.
function render(time){
 const s=time/1000;
 ctx=starPen;
 ctx.clearRect(0,0,W,H);
 for(let [a,b,f] of stars){
     ctx.globalAlpha=(.57+.32*sin(f*454+s*1.6))*(1-b/H*1.8);
     rect(a,b,1,1,'#fff4d9');
     if(f>.94){rect(a-1,b,3,1,'#fff6dc');rect(a,b-1,1,3,'#fff6dc')}
     ctx.globalAlpha=1;
   }
 ctx=wavePen;
 ctx.clearRect(0,0,W,H);
 for(let [a,b,w,phase] of waves){
     ctx.globalAlpha=max(0,(1-b/(H-water))*(.8+.35*sin(s*3+phase)));
     rect(middle+a-w/2+sin(s+phase)*3,water+b,w,1,b<H*.07?'#fff9b3':'#ffb579');
     ctx.globalAlpha=1;
   }
 ctx=birdPen;
 ctx.clearRect(-20,-16,W+40,H+32);
 // A flock in the distance
 for(let [x,y,z] of [[.26,.535,4],[.29,.518,3],[.315,.55,2],[.21,.555,3],[.33,.51,2]]){
   const a=R((x+(stockholm?.085:0))*W+5*sin(s*.23)),b=R(y*H+2*sin(s*.6+x*54));
   for(let dir of [-1,1]){
     let k=R(z*(.49+.26*cos(s*2.7+x*120)));
     line(a,b,a+dir*(z-1),b-k,'#412044');
     rect(a+dir*z,b-k,1,1,'#412044');
   }
 }
 const frames=F(s*24);
 if(!gallery)type($('#tc'),[F(frames/86400)%100,F(frames/1440)%60,F(frames/24)%60,frames%24].map(n=>('0'+n).slice(-2)).join(':'),1);
}
let last=-1,lastPaint=-1;
function loop(t){
 if(reduced!==reduce.matches){
   reduced=reduce.matches;
   setupTilt();
   last=-1;
 }
 if((!reduced||last<0)&&(!gallery||!document.querySelector('dialog[open]'))){
   const time=reduced?0:t;
   moveLayers(time,last<0?0:min(.05,(t-last)/1000));
   if(last<0||t-lastPaint>=32){render(time);lastPaint=t}
   last=t;
 }
 requestAnimationFrame(loop);
}
function resize(){
 landscape();
 birdPen=overlay(3,2);
 last=-1;
}
addEventListener('resize',resize);
resize();loop(0);

// Quiet, user-triggered synth arpeggio
let audio;
if($('#sound'))$('#sound').onclick=async()=>{
 const button=$('#sound');
 if(!audio){
   audio=new AudioContext();
   let step=0;
   function note(){
     if(audio.state!=='running')return;
     const t=audio.currentTime;
     const osc=audio.createOscillator(),gain=audio.createGain();
     osc.frequency.value=[146.83,220,329.63,369.99,440,329.63,220,277.18,123.47,185,277.18,329.63,440,369.99,329.63,185][step++%16];
     osc.type='triangle';osc.connect(gain);gain.connect(audio.destination);
     gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.065,t+.07);
     gain.gain.exponentialRampToValueAtTime(.0001,t+3.1);
     osc.start();osc.stop(t+3.2);
   }
   note();setInterval(note,460);
 }else if(audio.state==='running')await audio.suspend();
 else await audio.resume();
 const on=audio.state==='running';
 button.setAttribute('aria-pressed',on);button.setAttribute('aria-label',on?'Pausa musik':'Spela musik');
};
function palm(root,base,height,tilt){
 const x=root+tilt,y=base-height;
 const bark=beach?'#281428':'#190e30',shadow=beach?'#542134':'#391337';
 const size=height/150;
 for(let j=0;j<=height;j++){
   let t=j/height,w=max(2,R((3+t*4)*size));
   let a=x-tilt*(1-(1-t)**1.65);
   rect(a-w,y+j,w*2+1,1,bark);
   if(j%6<3)rect(a+Math.sign(tilt)*(w-1),y+j,2,1,shadow);
 }
 // Fronds follow bowed stems. Each side has its own droop and gaps.
 for(let side of [-1,1]){
   for(let [reach,rise,drop] of [[.14,.42,.19],[.32,.39,.31],[.46,.24,.31],[.41,.03,.21],[.24,-.01,.31],[.12,-.14,.22]]){
     let length=height*reach*(.87+rand()*.28),u=height*rise*(.83+rand()*.32),v=height*drop;
     let prevX=x,prevY=y;
     for(let j=1;j<=length;j++){
       let t=j/length;
       let a=x+side*j,b=y-u*t+v*t*t;
       line(prevX,prevY,a,b,bark,max(1,R(2*size*(1-t))));
       prevX=a;prevY=b;
       if(rand()>.26){
         let blade=height*(.035+.065*rand())*sin(t*3.1)**.55;
         let tip=a+side*blade*(.18+t*.65);
         line(a,b,tip,b+blade,bark,max(1,R(1.28*size)));
         if(rand()<.56)line(a,b,a+side*blade*.8,b-blade*.24,bark);
       }
     }
   }
 }
 disk(R(x),R(y),R(size*5),bark);
}
function coast(){
 const island=beach?'#aa4144':'#853362';
 for(let side of [-1,1]){
   const shore=t=>side===1?t:W-t;
   if(beach){
     for(let i=-6;i<W*.35;i++){
       let h=(1-i/(W*.35))*H*(.064+.026*sin(i*.055)+.011*sin(i*.13))+rand()*1.5;
       rect(shore(i),water+1,1,-h,island);
       rect(shore(i),water+1,1,rand()*h*.33,island+'66');
     }
   }else{
     for(let i=-6;i<W*.36;){
       const w=4+F(rand()*9),h=F((.014+rand()**1.7*.125)*H*(1-i/(W*.45)));
       let a=shore(i)-(side<0?w:0);
       rect(a,water-h,w,h,island);
       if(rand()<.55)rect(a+2,water-h-2,w-4,2,island);
       if(h>H*.072)rect(a+3,water-h-7,1,8,island);
       for(let j=2;j<h;j+=3)for(let k=1;k<w-1;k+=3)if(rand()<.4)rect(a+k,water-j,1,1,'#ffb25f');
       rect(a,water,w,h*rand()*.6,island+'66');
       i+=w+F(rand()*3);
     }
   }
 }
}
function beachFront(){
 const short=W<H;
 const h=min(H,W*.88);
 const y=R(H*.848),x=R(W*.687);
 const dark=beach?'#251127':'#180e2a';
 for(let i=-20;i<W+20;i++){
   let a=i/W;
   let b=R(H*(.941-.175*Math.exp(-((a-.035)**2)/.022)-.176*Math.exp(-((a-1)**2)/.11))+sin(i*.093)+rand());
   b=min(b,y+R(max(0,x-i-16,i-x-35)*.68+rand()*1.5));
   rect(i,b,1,H,dark);
   if((a<.2||a>.9)&&rand()<.52)line(i,b,i+rand()*12-6,b-rand()*11,dark);
 }
 palm(.053*W,.85*H,.25*h,.131*W);
 if(!short)palm(.997*W,.87*H,h*.28,-.135*W);
 ctx.save();ctx.translate(x,y);ctx.scale(1.12,1.12);photographer(0,0);ctx.restore();
}

function nearPalms(){
 const h=min(H,W*.88);
 palm(-.025*W,.85*H,.48*h,.102*W);
 palm(W*1.03,.86*H,h*.47,-.116*W);
}

// Stockholm at dusk. Keep the centre of Riddarfjärden open for the sun.
function distantRoofs(){
 for(const [span,base,shade] of [[.06,5,'#dc6871'],[.11,7,'#aa4a69']]){
   for(let x=-20;x<W+20;){
     const w=5+F(rand()*13),d=abs(x-middle)/W;
     const h=R((base+rand()*9)*min(1,(d-span)*9));
     if(h>0){
       rect(x,water-h,w,h,shade);
       rect(x+2,water-h-2,w-4,2,shade);
       if(rand()>.66)rect(x+3,water-h-4,1,5,shade);
     }
     x+=w;
   }
 }
 // Extend the bridge behind both banks even on ultrawide screens.
 const span=R(min(34,W*.078)),col='#9d465f';
 const reach=Math.ceil(W*.35/span)*span;
 for(let x=middle-reach;x<middle+reach;x+=span){
   rect(x,water-5,span,2,col);
   for(let k=0;k<span;k++){
     const a=abs(k-span/2)/(span/2);
     rect(x+k,water-3,1,3*a**5,col);
   }
   rect(x,water-7,1,2,col);
   rect(x,water-7,1,1,'#ffe49e');
 }
}

// Keep moving sprites on the same pixel grid as the landscape.
function placeSprite(sprite,y){
 const sx=innerWidth/W,sy=innerHeight/H;
 Object.assign(sprite.style,{
   left:'0',top:y*sy+'px',
   width:sprite.width*sx+'px',height:sprite.height*sy+'px'
 });
 world.append(sprite);
 return (x,bob,east)=>{
   sprite.style.transform='translate3d('+x+'px,'+bob*sy+'px,0) scaleX('+(east?1:-1)+')';
 };
}

// Backlit metro, with just a little sunset light in the windows.
function metro(bridge){
 const train=document.createElement('canvas');
 // Shorter cars keep all five visible together on narrow screens.
 const car=W<220?14:W<270?17:W<350?20:26;
 train.width=car*5;
 train.height=7;
 const target=ctx;
 ctx=train.getContext('2d');
 const navy='#271c39',blue='#352647';
 rect(1,3,train.width-2,3,navy);
 for(let x=0;x<train.width;x+=car){
   rect(x+1,0,car-3,1,'#4e2d48');
   rect(x,1,car-1,5,navy);
   rect(x+1,1,car-3,1,'#39243e');
   rect(x,4,car-1,2,blue);
   for(let j=2;j<car-3;j+=3){
     rect(x+j,2,2,2,j%2?'#935057':'#c0775b');
   }
   for(const j of [4,car-7]){
     rect(x+j,2,1,4,navy);
     rect(x+j-1,6,3,1,navy);
   }
 }
 rect(0,4,1,1,'#db5753');
 rect(train.width-2,4,2,1,'#ffcf84');
 ctx=target;
 const place=placeSprite(train,water-5-train.height);

 // Reverse out of sight behind City Hall and Riddarholmen.
 const crossing=18000,interval=crossing+2000;
 const left=W*.205-train.width,right=W*.795;
 return time=>{
   const elapsed=time%interval;
   const waiting=reduced||elapsed>=crossing;
   train.style.visibility=waiting?'hidden':'visible';
   if(waiting)return;
   const east=F(time/interval)%2===0;
   const progress=elapsed/crossing;
   const x=left+(right-left)*(east?progress:1-progress);
   place(x*innerWidth/W+dx*bridge.xRange,0,east);
 };
}

// Build the landmarks in integer pixels, then resize them without smoothing.
function landmark(x,scale,width,height,draw){
 const target=ctx, sprite=document.createElement('canvas');
 sprite.width=width;sprite.height=height;
 ctx=sprite.getContext('2d');
 ctx.translate(width/2,height);
 draw();
 ctx=target;
 ctx.imageSmoothingEnabled=false;
 const w=R(width*scale),h=R(height*scale);
 ctx.drawImage(sprite,R(x-w/2),water-h,w,h);
}

function cityHall(){
 const dark='#3c2048',brick='#792e4a',lit='#c4534d',roof='#312646',copper='#494062';
 // Lake façade and the colonnade below the Golden Hall.
 rect(-91,-21,89,21,brick);
 rect(-91,-28,89,8,roof);
 rect(-91,-28,89,1,copper);
 rect(-91,-21,89,1,lit);
 for(let x=-88;x<-9;x+=6){
   rect(x,-26,2,2,dark);
   rect(x,-18,3,6,dark);
   rect(x,-18,2,5,rand()<.52?'#ffab60':'#af494a');
   rect(x,-8,4,8,dark);rect(x+1,-9,2,2,dark);
   rect(x,-7,1,6,lit);
 }
 rect(-91,-11,86,1,lit);
 // Brick tower with a sunlit eastern edge and open copper lantern.
 rect(-10,-60,21,60,dark);
 rect(-9,-58,14,57,brick);rect(5,-58,5,58,lit);
 rect(10,-58,1,57,'#ff9d59');
 for(let i=0;i<53;i++)rect(-9+rand()*11,-57+rand()*54,2,1,'#57203e66');
 for(let j=0;j<3;j++){
   rect(-7+j*4,-54,2,6,dark);
   rect(-7+j*4,-54,1,5,'#ee804c');
   rect(-7+j*4,-18,2,5,dark);
   rect(-7+j*4,-8,2,5,'#ffad5c');
 }
 for(let y=-52;y<-5;y+=9)rect(7,y,2,3,brick);
 rect(-3,-40,1,3,dark);rect(-3,-27,1,3,dark);
 rect(-11,-60,23,2,roof);rect(-11,-58,22,1,'#f5874f');
 for(let i=0;i<6;i++){
   rect(-10+i,-61-i,21-i*2,1,roof);
   rect(5,-61-i,6-i,1,copper);
 }
 for(let x of [-5,-2,1,4])rect(x,-74,2,8,roof);
 rect(-6,-75,13,2,roof);
 for(let i=0;i<6;i++)rect(-5+i,-76-i,11-2*i,1,roof);
 rect(0,-90,1,11,roof);
 // Tre Kronor
 for(const [x,y] of [[-4,-89],[4,-89],[0,-84]]){
   rect(x-2,y-1,5,2,'#ffb435');
   for(let i=-2;i<=2;i+=2)rect(x+i,y-2,1,2,'#fff6a1');
   rect(x-1,y+1,3,1,'#9b4b3b');
 }
}

function riddarholmen(){
 const spire='#302044',wall='#672745',lit='#e96f50';
 rect(-12,-44,24,44,wall);
 rect(-10,-45,4,44,lit);
 rect(-14,-46,28,3,spire);
 for(let x of [-12,11]){
   rect(x,-56,2,13,spire);
   rect(x-1,-50,4,6,spire);
   rect(x,-58,1,2,lit);
 }
 // The openwork iron spire, with tapered tiers and corner pinnacles.
 for(let i=0;i<43;i++){
   let d=R(9*(1-i/43)**1.5);
   rect(-d,-47-i,d*2+1,1,spire);
   if(d>2 && i%5>0){
     let gap=R((d-2)*sin(i%5*Math.PI/5));
     rect(-gap,-47-i,gap*2+1,1,'#ff9569');
     rect(0,-47-i,1,1,spire);
   }
 }
 rect(0,-96,1,8,spire);rect(-2,-94,5,1,spire);
 disk(0,-89,1,'#ffbd59');
 for(let x of [-4,1,6]){
   rect(x,-40,3,11,spire);rect(x+1,-41,1,1,spire);
   rect(x,-39,1,9,lit);
 }
 rect(9,-22,35,22,wall);
 for(let i=0;i<15;i++)rect(10,-23-i,37-i,1,spire);
 for(let x=13;x<43;x+=6){
   rect(x,-18,3,11,spire);rect(x+1,-19,1,11,'#ff9857');
 }
}

function storkyrkan(){
 const shade='#643056',copper='#49284e',gold='#ffd77b';
 rect(-8,-33,17,33,shade);
 rect(-9,-34,19,3,copper);
 disk(0,-29,2,gold);rect(0,-30,1,2,shade);
 rect(-7,-41,15,7,shade);
 for(let x=-5;x<6;x+=4)rect(x,-40,2,5,copper);
 disk(0,-41,7,copper);rect(-9,-42,19,2,copper);
 rect(-2,-51,5,6,copper);rect(0,-50,1,3,'#ffb35f');
 disk(0,-52,3,copper);rect(0,-61,1,8,copper);
 disk(0,-61,1,gold);
}

function gamlaStan(x,end){
 const roof='#36234b', walls=['#ae444e','#d6644c','#953956','#ff9255','#bc574d','#74304e'];
 while(x<end){
   const w=11+F(rand()*11),h=12+F(rand()*14),y=water-h;
   const tone=walls[F(rand()*walls.length)],pitch=rand()>.66;
   rect(x,y,w,h,tone);rect(x+w-4,y,4,h,'#55224c88');
   const rise=pitch?F(w/2):5;
   for(let i=0;i<rise;i++){
     let inset=pitch?i:F(i*.5);
     rect(x+inset,y-1-i,w-2*inset,1,roof);
     if(pitch && w-2*inset>4)rect(x+inset+2,y-1-i,w-2*inset-4,1,tone);
   }
   rect(x+3,y-rise-2,2,rise,roof);
   if(!pitch)rect(x+w-6,y-3,2,2,'#f39264');
   rect(x,y,w,1,'#ffc07588');
   for(let k=x+2;k<x+w-2;k+=4)for(let j=y+2;j<water-3;j+=5){
     rect(k,j,2,3,roof);
     if(rand()>.47)rect(k,j,2,2,rand()>.5?'#ffdf86':'#ffa655');
   }
   x+=w;
 }
}

function stockholmWaterfront(){
 const scale=W/H<1.38?min(H/406,W/200):max(1,H/336);
 const tower=W*.205,church=W*.846,townStart=R(W*(W<H?.652:.728));
 gamlaStan(-20,tower-15*scale);
 landmark(tower,scale,184,94,cityHall);
 if(W/H>1.3)landmark(W*.94,scale,32,63,storkyrkan);
 gamlaStan(townStart,church-12*scale);
 landmark(church,scale,96,98,riddarholmen);
 gamlaStan(R(church+33*scale),W+20);
 for(const [start,end] of [[-20,R(tower+17*scale)],[townStart-4,W+20]]){
   rect(start,water-3,end-start,3,'#271b3d');
   for(let x=start;x<end;x+=8)rect(x,water-3,2,1,'#ffd880');
 }
 // Broken mirror image in the ripples beneath each building.
 ctx.save();
 const depth=R(H*.145);
 for(let j=0;j<depth;j++){
   const shift=R((rand()-.5)*(3+j*.31)+2*sin(j*.8));
   ctx.globalAlpha=(1-j/depth)*(.5+rand()*.45);
   ctx.drawImage(ctx.canvas,0,16+water-1-R(j*1.35),W+40,1,-20+shift,water+j,W+40,1);
 }
 ctx.restore();
}

function steamer(){
 // Mirror the wake and reflection with the hull on each return trip.
 const boat=document.createElement('canvas'),target=ctx;
 boat.width=80;boat.height=28;
 ctx=boat.getContext('2d');
 ctx.translate(boat.width/2,20);
 const hull='#352042',cream='#ffda91';
 for(let i=0;i<14;i++)rect(-17-rand()*23,rand()*3,rand()*19,1,'#ffb289');
 for(let i=0;i<7;i++)rect(-17+rand()*6,i+1,32-rand()*8,1,'#60295377');
 for(let i=0;i<4;i++)rect(-16-i,-1-i,30+2*i,1,hull);
 rect(-17,-9,30,5,cream);rect(-18,-10,33,1,hull);
 for(let i=-16;i<13;i+=3)rect(i,-8,2,2,hull);
 rect(3,-14,8,4,cream);rect(5,-13,5,2,hull);
 rect(2,-15,10,1,hull);rect(7,-20,1,6,hull);
 rect(-6,-17,4,7,hull);rect(-6,-15,4,3,'#da5543');
 ctx=target;

 const place=placeSprite(boat,R(water+H*.064)-20);
 // Match the water's parallax so the idle drift doesn't overpower the boat.
 const depth=min(1,W/390),margin=boat.width/2+depth;
 const distance=W+2*margin,start=(W*.343+margin)/distance;
 const crossing=760000;
 return time=>{
   // Allow the whole wake to leave the frame before changing direction.
   const phase=(start+time/crossing)%2;
   const progress=phase<1?phase:2-phase;
   const x=progress*distance-margin-boat.width/2+dx*depth;
   place(x*innerWidth/W,.15*sin(time*2*Math.PI/10000),phase<1);
 };
}

function quay(){
 const floor=R(H*.86),x=R(W*(W<H?.675:.631));
 rect(-20,floor,W+40,H-floor+16,'#15102b');
 rect(-20,floor,W+40,2,'#733056');
 for(let i=0;i<W*.55;i++){
   const j=rand()**2*(H-floor);
   rect(rand()*W,floor+j,rand()*16,1,j<3?'#eda073':'#342048');
 }
 // Wrought-iron rail, behind the camera.
 for(let k=-22;k<W+22;k+=9){
   rect(k,floor-16,2,16,ink);
   if((k+22)%36===0){
     rect(k-1,floor-18,4,18,ink);
     disk(k,floor-19,2,ink);
     rect(k-1,floor-21,2,1,'#fc9261');
   }
 }
 rect(-20,floor-17,W+40,2,ink);
 rect(-20,floor-4,W+40,1,ink);
 ctx.save();ctx.translate(x,floor);ctx.scale(1.12,1.12);photographer(0,0);ctx.restore();
}

function lamppost(){
 const x=R(W*(W<H?.074:.063)),y=R(H*(W<H?.54:.49)),floor=R(H*.888);
 ctx.save();ctx.translate(x,y);
 const height=floor-y;
 rect(-2,8,5,height-8,ink);
 rect(2,10,1,height-12,'#632947');
 rect(-4,height-22,9,23,ink);
 rect(-6,height-6,13,8,ink);
 rect(-5,height-23,11,3,ink);
 rect(-4,14,9,3,ink);
 const light=ctx.createRadialGradient(0,0,1,0,0,27);
 light.addColorStop(0,'#ffde70bb');light.addColorStop(1,'#ff995500');
 rect(-27,-27,54,54,light);
 rect(0,-20,1,7,ink);disk(0,-18,1,ink);
 for(let i=0;i<7;i++)rect(-1-i,-15+i,3+2*i,1,ink);
 rect(-10,-9,21,2,ink);
 for(let j=0;j<16;j++){
   const w=8-F(j/5);
   rect(-w,j-7,2*w+1,1,ink);
   rect(-w+2,j-7,2*w-3,1,j<3||j>12?'#ffc062':'#fff3ad');
 }
 rect(-2,-7,1,16,'#a95943');
 rect(-6,9,13,2,ink);rect(-4,10,9,3,ink);
 ctx.restore();
}
