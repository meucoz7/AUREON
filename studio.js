(()=>{
const canvas=document.querySelector('#ribbon'),ctx=canvas.getContext('2d'),toggle=document.querySelector('#motion'),{sin,cos,exp,PI}=Math;
let time=1,last=0,px=0,py=0,x=0,y=0,w,h;
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
function resize(){
 w=canvas.clientWidth;h=canvas.clientHeight;
 let d=Math.min(2,devicePixelRatio);canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);draw();
}
function draw(){
 let t=time,mid=h*.54;
 ctx.clearRect(0,0,w,h);
 ctx.globalCompositeOperation="lighter";
 let grad=ctx.createLinearGradient(0,0,w,0);
 ['#4ef1eb','#67f6d5','#4eb3ff','#98a9ff','#cd9bff'].forEach((col,i)=>grad.addColorStop(i/4,col));
 ctx.strokeStyle=grad;
 for(let j=0;j<175;j++){
  const u=(j*.618033)%1,v=(j*.3713)%1;
  ctx.globalAlpha=.12+.12*sin(j+.65*t);ctx.fillStyle=j%3?'#a0dfff':'#fff';ctx.fillRect(u*w+x*7,v*h+8*sin(j+t*.4),1.6,1.6)
 }
 for(let layer=0;layer<2;layer++){
  let N=layer?38:68;
  for(let j=0;j<N;j++){
   let f=j/(N-1),a=f*2-1;
   ctx.beginPath();
   for(let k=0;k<=240;k++){
    let u=k/240,z=(u-.5)*2;
    let s=sin(5.8*z+t*.49+layer*.8+x*.38),c=cos(9.2*z+.9*a-t*.41+layer*2.7);
    let edge=1-exp(-z*z*4.5);
    let yy=mid+h*(.32*(1-edge)+edge*(.16*s+.096*c+.05*sin(14*z+t+a*2)+y*.09)+a*(.025+edge*.105)*cos(6*z-t*.52+layer));
    yy+=layer*h*.066*cos(z*6+t*.36);
    if(k)ctx.lineTo(u*w,yy);else ctx.moveTo(0,yy)
   }
   ctx.lineWidth=j%11===0?1.18:.68;
   ctx.globalAlpha=(layer?.09:.18)*(.9+.42*cos(a*3+t));
   ctx.stroke()
  }
 }
 ctx.globalAlpha=1;
}
function frame(now){if(!paused&&scrollY<h+100&&now-last>32){time+=Math.min(.07,(now-last)/1000);last=now;x+=(px-x)*.04;y+=(py-y)*.04;draw()}requestAnimationFrame(frame)}
document.addEventListener('pointermove',e=>{px=e.clientX/w*2-1;py=e.clientY/h*2-1});
function state(){toggle.textContent=paused?'▷  Включить анимацию':'Ⅱ  Пауза анимации';toggle.setAttribute('aria-pressed',String(paused))}
toggle.onclick=()=>{paused=!paused;state()};state();resize();window.addEventListener('resize',resize);requestAnimationFrame(frame);
})();
