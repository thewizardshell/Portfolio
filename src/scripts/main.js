import {smooth} from './draw.js';
import {makeOctopus} from './octopus.js';
import {makeContact,makeCover,makeFooter,makeIcon,makePanel} from './stages.js';
import {setupMenu} from './menu.js';
import {setupNav} from './nav.js';
import {setupContact} from './contact.js';
import {ink} from './ink.js';
import {reveal,setupPassage} from './passage.js';

const FPS=30;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const gif=document.getElementById('froggit-gif'),gifSrc=gif?.src;
const form=document.getElementById('formulario'),clock=document.getElementById('hora');
let playing=!reduce.matches,last=0,running=false;
setupPassage(reduce);

function viewOf(stage){
  if(stage.dataset.icon)return makeIcon(stage);
  if(stage.dataset.scene)return makePanel(stage);
  if(stage.dataset.cover)return makeCover(stage);
  if(stage.id==='carta')return makeContact(stage,form);
  if(stage.id==='fondo')return makeFooter(stage);
  return makeOctopus(stage);
}

const items=[...document.querySelectorAll('.dither')].map(stage=>({stage,view:viewOf(stage),ok:false,stale:true,visible:false,time:2,age:0}));
const byStage=new Map(items.map(i=>[i.stage,i]));
const MARGIN=200;
const near=stage=>{const r=stage.getBoundingClientRect();return r.top<innerHeight+MARGIN&&r.bottom>-MARGIN};

function paint(it,dt){
  it.view.frame(it.time,dt,playing&&it.stage.id!=='pulpo'?smooth(0,1.3,it.age):1);
  it.stage.classList.add('on');
}

/** Ajusta el lienzo a su tamaño actual y lo dibuja. */
function prepare(it){
  it.ok=it.view.resize();
  it.stale=false;
  if(it.ok)paint(it,0);
}

const io=new IntersectionObserver(es=>{
  for(const e of es){
    const it=byStage.get(e.target);
    it.visible=e.isIntersecting;
    if(it.visible&&it.stale)prepare(it);
  }
  if(!items.some(it=>it.stale&&near(it.stage)))reveal();
},{rootMargin:`${MARGIN}px 0px`});
const ro=new ResizeObserver(es=>es.forEach(e=>{
  const it=byStage.get(e.target);
  it.stale=true;
  if(near(it.stage))prepare(it);
}));
items.forEach(it=>it.view.ready.then(()=>{io.observe(it.stage);ro.observe(it.stage)}));

/** Anima solo lo que está en pantalla y sin tinta encima. */
function loop(now){
  if(!playing){running=false;return}
  requestAnimationFrame(loop);
  if(now-last<1000/FPS-3)return;
  const dt=Math.min(.06,(now-last)/1000);last=now;
  if(ink.level)return;
  for(const it of items)if(it.ok&&it.visible&&!it.stale){it.time+=dt;it.age+=dt;paint(it,dt)}
}

function setPlaying(v){
  playing=v;
  if(gif)gif.src=v?gifSrc:gif.dataset.still;
  if(!v)items.forEach(it=>{if(it.ok&&!it.stale)paint(it,0)});
  else if(!running){running=true;last=performance.now();requestAnimationFrame(loop)}
}

reduce.addEventListener('change',e=>setPlaying(!e.matches));
setPlaying(playing);
setupMenu(reduce);
setupNav();
if(form)setupContact(form,()=>items.find(i=>i.stage.id==='carta').view.send());
if(clock){
  const local=new Intl.DateTimeFormat('es-CL',{timeZone:clock.dataset.zone,hour:'2-digit',minute:'2-digit',hour12:false});
  const tick=()=>clock.textContent=local.format(new Date());
  tick();setInterval(tick,10000);
}
