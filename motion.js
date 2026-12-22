(()=>{
const el=document.querySelector('#sphere'),g=el.getContext('2d'),toggle=document.querySelector('#motion'),tau=2*Math.PI,{sin,cos}=Math;
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,px=0,py=0,dx=0,dy=0,w,h,t=0,last=0;
function size(){
 const d=Math.min(devicePixelRatio,1.8);w=el.clientWidth;h=el.clientHeight;
 el.width=w*d;el.height=h*d;g.setTransform(d,0,0,d,0,0);draw();
}
function draw(){
 const r=Math.min(w*.342,h*.348),cx=w*.515,cy=h*.493;
 g.clearRect(0,0,w,h);g.save();g.translate(cx,cy);g.globalCompositeOperation='lighter';
 const haze=(x,y,r,c)=>{const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,'transparent');g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r)};
 haze(-r*.53,-r*.1,r*.97,'#19d8b618');haze(r*.58,r*.17,r*1.12,'#7457ef22');
 for(let i=1;i<240;i++){let a=i*2.39996+.018*t,b=(.49+(i*137%317)/280)*r;g.fillStyle='rgba(182,222,255,'+(.18+.16*sin(i+t))+')';g.fillRect(b*cos(a),b*sin(a),i%4?1:1.9,i%4?1:1.9)}
 g.rotate(-.27+dx*.13);
 const color=g.createLinearGradient(-r,-r*.35,r,r*.44);
 color.addColorStop(0,'#68ffce');color.addColorStop(.33,'#58e2fc');color.addColorStop(.68,'#729fff');color.addColorStop(1,'#c79aff');
 g.strokeStyle=color;
 function vertex(u,v){
  let a=u*3+t*.46,b=2*u-t*.36;
  let R=.785+.082*sin(a)+.045*sin(5*u+t*.62);
  let breadth=.2+.09*cos(b)+.03*sin(a);
  let twist=u*2+t*.31;
  let rho=R+breadth*cos(v)*cos(twist)-.098*sin(v)*sin(twist);
  let x=rho*cos(u),y=rho*sin(u),z=breadth*cos(v)*sin(twist)+.098*sin(v)*cos(twist)+.26*sin(b);
  let rot=.31+dy*.31+.12*sin(t*.4);
  let Y=y*cos(rot)-z*sin(rot),Z=y*sin(rot)+z*cos(rot),s=r*1.09/(1-.28*Z);
  return [s*(x+.26*dx*Z),s*Y,Z]
 }
 for(let i=0;i<88;i++){
  const v=tau*i/88;g.beginPath();for(let j=0;j<=190;j++){let [x,y]=vertex(tau*j/190,v);if(j)g.lineTo(x,y);else g.moveTo(x,y)}
  g.globalAlpha=.12+.08*cos(v);g.lineWidth=.85;g.stroke()
 }
 for(let i=0;i<12;i++){
  let a=t*.22+i*2.39996;let [x,y,z]=vertex(a,0);
  g.globalAlpha=.7+z*.35;
  let c=x<0?'#84ffde':'#c6adff';haze(x,y,i%4?7:22,c+'65');g.fillStyle=c;g.beginPath();g.arc(x,y,i%4?1.6:4,0,tau);g.fill();
 }
 g.globalAlpha=.28;g.lineWidth=.7;
 for(let j=0;j<180;j++){let a=j*tau/180,rad=r*1.29;g.beginPath();g.moveTo(rad*cos(a),rad*sin(a));rad+=j%15===0?10:3;g.lineTo(rad*cos(a),rad*sin(a));g.stroke()}
 g.restore()
}
function run(now){if(!paused&&scrollY<innerHeight*1.3&&now-last>32){t+=Math.min(.06,(now-last)/1000);last=now;dx+=(px-dx)*.055;dy+=(py-dy)*.055;draw()}requestAnimationFrame(run)}
document.addEventListener('pointermove',e=>{px=e.clientX/innerWidth*2-1;py=e.clientY/innerHeight*2-1});
function state(){toggle.textContent=paused?'Включить анимацию':'Пауза анимации'}
toggle.onclick=()=>{paused=!paused;state()};state();window.addEventListener('resize',size);size();requestAnimationFrame(run)
})();
