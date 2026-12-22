(()=>{
 const $=id=>document.getElementById(id);
 const play=$('play'),loop=$('loop'),seek=$('seek'),wave=$('wave'),ab=$('ab'),status=$('audioStatus');
 const buttons=Array.from(document.querySelectorAll('.switch button'));
 const paths=['original','one','two','three','four','two-third','four-third'].map(n=>'assets/'+n+'.wav');
 const duration=6.6;
 const output=document.querySelector('output');
 function draw(){
   const w=wave.clientWidth,h=wave.clientHeight,d=Math.min(devicePixelRatio,2);
   if(wave.width!==Math.round(w*d)||wave.height!==Math.round(h*d)){
     wave.width=Math.round(w*d);wave.height=Math.round(h*d);
   }
   const g=wave.getContext('2d'),x=w*position/duration,bins=Math.floor(w/4),amps=window.peaks[mode];
   g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
   for(let i=0;i<bins;i++){
     let v=amps[Math.floor(i*amps.length/bins)]/100,y=Math.max(1.5,h*v*.44);
     g.fillStyle=i*4<x?'#92ffdc':mode>4?'#b8a5fc':mode?'#85bbde':'#879baa';
     g.fillRect(i*4,h/2-y,2.4,2*y);
   }
   g.fillStyle='#ddfff6';g.fillRect(Math.min(w-2,x),0,2,h);
   seek.value=position*1000;
   seek.setAttribute('aria-valuetext',position.toFixed(1)+' сек.');
   output.textContent='0:0'+position.toFixed(1)+' / 0:06.6';
 }

 const fade=0.1;
 let ctx, loading, sources=[], origin=0, frame, revision=0;
 let mode=0,last=4,position=0,running=false,repeat=false;
 // Browsers restrict fetch on file://. The downloadable site carries a local audio pack.
 async function loadBuffers(){
   if(location.protocol==='file:'&&!window.aureonWavs){
     await new Promise((resolve,reject)=>{
       const pack=document.createElement('script');
       pack.src='assets/offline.js';pack.onload=resolve;pack.onerror=reject;
       document.head.append(pack);
     });
   }
   return Promise.all(paths.map(async path=>{
     let data;
     if(window.aureonWavs){
       data=Uint8Array.from(atob(window.aureonWavs[path]),c=>c.charCodeAt(0)).buffer;
     }else{
       const response=await fetch(path);
       if(!response.ok)throw Error('load');
       data=await response.arrayBuffer();
     }
     return ctx.decodeAudioData(data);
   }));
 }
 function time(){
   if(!sources.length)return position;
   const elapsed=Math.max(0,ctx.currentTime-origin);
   return repeat?elapsed%duration:Math.min(duration,elapsed);
 }
 function tick(){
   if(!running)return;
   position=time();
   if(!repeat&&position>=duration){stop(true);return}
   draw();frame=requestAnimationFrame(tick);
 }
 function state(value){
   running=value;
   play.classList.toggle('playing',value);
   play.setAttribute('aria-label',value?'Пауза':'Воспроизвести');
   cancelAnimationFrame(frame);
   if(value)frame=requestAnimationFrame(tick);
 }
 function release(){
   if(!sources.length)return;
   const now=ctx.currentTime;
   for(const {node,gain} of sources){
     ramp(gain.gain,0,now,.008);
     node.onended=()=>{node.disconnect();gain.disconnect()};
     node.stop(now+.009);
   }
   sources=[];
 }
 function stop(reset=false){
   revision++;
   position=reset?0:time();
   release();status.textContent='';state(false);draw();
 }
 function seekTo(t){
   position=t;
   if(sources.length){release();start()}
   draw();
 }
 // Keep the instantaneous level when a second click interrupts a fade.
 function ramp(param,target,now,seconds){
   const level=param.value;
   param.cancelScheduledValues(now);
   param.setValueAtTime(level,now);
   param.linearRampToValueAtTime(target,now+seconds);
 }
 async function start(){
   const id=++revision;
   if(position>=duration-.005)position=0;
   state(true);
   try{
     if(!ctx)ctx=new AudioContext();
     if(!loading)status.textContent='Загрузка записи…';
     const resumed=ctx.resume();
     if(!loading)loading=loadBuffers().catch(e=>{loading=null;throw e});
     const [buffers]=await Promise.all([loading,resumed]);
     if(id!==revision)return;
     status.textContent='';
     const when=ctx.currentTime+.012;
     origin=when-position;
     // All seven takes share one sample clock. Only gain changes on A/B.
     sources=buffers.map((buffer,i)=>{
       const node=ctx.createBufferSource(),gain=ctx.createGain();
       node.buffer=buffer;node.loop=repeat;node.loopEnd=duration;
       gain.gain.value=0;
       gain.gain.setValueAtTime(0,when);
       gain.gain.linearRampToValueAtTime(i===mode?1:0,when+.008);
       node.connect(gain).connect(ctx.destination);
       node.start(when,position);
       return {node,gain};
     });
     sources[0].node.onended=()=>{if(!repeat)stop(true)};
   }catch(e){
     if(id===revision){stop();status.textContent='Не удалось загрузить запись. Нажми ещё раз, чтобы повторить.'}
   }
 }
 function select(i){
   mode=i;
   if(i)last=i;
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
   ab.textContent=i?'К оригиналу':'К обработке · '+buttons[last].textContent;
   if(sources.length){
     const now=ctx.currentTime;
     sources.forEach(({gain},j)=>ramp(gain.gain,j===i?1:0,now,fade));
   }
   draw();
 }
 buttons.forEach((b,i)=>b.onclick=()=>select(i));
 select(0);
 ab.onclick=()=>select(mode?0:last);
 play.onclick=()=>running?stop():start();
 $('restart').onclick=()=>seekTo(0);
 loop.onclick=()=>{
   position=time();
   repeat=!repeat;
   if(sources.length){
     origin=ctx.currentTime-position;
     sources.forEach(({node})=>node.loop=repeat);
   }
   loop.setAttribute('aria-pressed',repeat);
 };
 seek.oninput=()=>seekTo(Number(seek.value)/1000);
 window.addEventListener('pagehide',()=>stop());
 new ResizeObserver(draw).observe(wave);
 draw();
})();
