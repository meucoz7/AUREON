(()=>{
 const $=id=>document.getElementById(id);
 const play=$('play'),loop=$('loop'),seek=$('seek'),wave=$('wave'),ab=$('ab'),status=$('audioStatus');
 const buttons=Array.from(document.querySelectorAll('.switch button'));
 const paths=['original','one','two','three','four','two-third','four-third'].map(n=>'assets/'+n+'.wav');
 // Buffer each WAV locally so seeking also works on hosts without byte ranges.
 function prepare(a){
   if(a.src)return Promise.resolve();
   if(!a.pending)a.pending=fetch(a.dataset.file).then(response=>{
     if(!response.ok)throw Error(response.status);
     return response.blob();
   }).then(blob=>{a.src=URL.createObjectURL(blob);return true})
     .catch(()=>false).finally(()=>{a.pending=null});
   return a.pending;
 }
 const audio=paths.map(path=>{
   const a=new Audio();
   a.preload='auto';
   a.dataset.file=path;
   if(location.protocol==='file:')a.src=path;
   else prepare(a);
   return a;
 });
 let mode=0,last=4,position=0,running=false,frame,revision=0;
 const current=()=>audio[mode];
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
   seek.setAttribute('aria-valuetext',position.toFixed(1)+' СЃРµРє.');
   output.textContent='0:0'+position.toFixed(1)+' / 0:06.6';
 }
 function tick(){
   if(!running)return;
   if(current().readyState&&!current().paused&&!current().seeking)position=Math.min(duration,current().currentTime);
   draw();frame=requestAnimationFrame(tick);
 }
 function state(value){
   running=value;
   play.classList.toggle('playing',value);
   play.setAttribute('aria-label',value?'РџР°СѓР·Р°':'Р’РѕСЃРїСЂРѕРёР·РІРµСЃС‚Рё');
   cancelAnimationFrame(frame);
   if(value)frame=requestAnimationFrame(tick);
 }
 function stop(){
   revision++;
   const a=current();
   if(running&&a.readyState&&!a.paused&&!a.seeking)position=a.currentTime;
   a.pause();status.textContent="";state(false);draw();
 }
 function seekTo(time){
   position=time;
   if(current().readyState)current().currentTime=time;draw();
 }
 async function start(){
   const a=current(),id=++revision;
   status.textContent='';
   if(a.error)a.load();
   if(position>=duration-.005)position=0;
   try{
     state(true);
     if(!a.src){
       status.textContent='Загрузка записи…';
       const ok=await prepare(a);
       if(id!==revision)return;
       if(!ok)throw Error('load');
       status.textContent='';
     }
     seekTo(position);
     if(!a.readyState)a.currentTime=position;
     await a.play();
   }catch(e){
     if(id===revision){state(false);status.textContent='РќРµ СѓРґР°Р»РѕСЃСЊ РІРѕСЃРїСЂРѕРёР·РІРµСЃС‚Рё Р·Р°РїРёСЃСЊ. РќР°Р¶РјРё РµС‰С‘ СЂР°Р·, С‡С‚РѕР±С‹ РїРѕРІС‚РѕСЂРёС‚СЊ.'}
   }
 }
 function select(i){
   if(i===mode)return;
   const resume=running;
   stop();mode=i;
   if(i)last=i;
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
   ab.textContent=i?'Рљ РѕСЂРёРіРёРЅР°Р»Сѓ':'Рљ РѕР±СЂР°Р±РѕС‚РєРµ В· '+buttons[last].textContent;
   status.textContent='';
   if(resume)start();else seekTo(position);
 }
 buttons.forEach((b,i)=>b.onclick=()=>select(i));
 ab.textContent='Рљ РѕР±СЂР°Р±РѕС‚РєРµ В· 4 РґР°Р±Р»Р°';
 ab.onclick=()=>select(mode?0:last);
 play.onclick=()=>running?stop():start();
 $('restart').onclick=()=>seekTo(0);
 loop.onclick=()=>{
   const value=!current().loop;
   audio.forEach(a=>a.loop=value);
   loop.setAttribute('aria-pressed',value);
 };
 seek.oninput=()=>seekTo(Number(seek.value)/1000);
 audio.forEach(a=>a.onended=()=>{if(current()===a&&a.ended){stop();seekTo(0)}});
 window.addEventListener('pagehide',stop);
 new ResizeObserver(draw).observe(wave);
 draw();
})();
