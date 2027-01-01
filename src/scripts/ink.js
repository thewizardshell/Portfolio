import emblemUrl from '../assets/emblema.png?inline';
import {BAYER,DARK,LIGHT,armPoints,clamp,paintArm,rgba} from './draw.js';

/** Tamaño de cada punto en pantalla, alto de la franja donde la tinta aparece o se va y segundos que tarda en asomar el emblema. */
const CELL=3,EDGE=.42,RISE=.15;
const root=document.documentElement,canvas=document.querySelector('.ink'),ctx=canvas.getContext('2d');
const tmp=document.createElement('canvas'),c=tmp.getContext('2d',{willReadFrequently:true});
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const emblem=new Image();
let W,H,SIDE,out,buf,shade,mask,step,figure,request=0,last=0;
emblem.onload=()=>{if(W)fit()};
emblem.src=emblemUrl;

/** level: cuánto cubre, de arriba abajo. drain: cuánto se ha escurrido, también de arriba abajo. sink: cuánto le falta al emblema para asomar. fill: cuánto se ha llenado, de abajo arriba. */
export const ink={level:0,drain:0,sink:0,fill:0,time:0};

/** Brillo de los tentáculos del menú, que asoman desde abajo a la derecha. */
function drawArms(){
  const k=H/420,down=30+(1-ink.level)*150;
  c.setTransform(1,0,0,1,0,0);c.fillStyle='#000';c.fillRect(0,0,W,H);c.setTransform(k,0,0,k,W,H);
  paintArm(c,armPoints(ink.time,-26,down,250,22,-.05,-.0015,-.09,0),0,1,-1,.8);
  paintArm(c,armPoints(ink.time,-88,down+4,130,15,-.1,-.002,-.1,2),0,1,-1,.5);
  const d=c.getImageData(0,0,W,H).data;
  for(let i=0;i<shade.length;i++)shade[i]=d[i*4]/255;
}

/** Brillo del emblema del centro: tenue donde falta llenar y, en lo lleno, con una luz que lo recorre. */
function drawEmblem(){
  const {fill,sink,time}=ink,x0=(W-SIDE)>>1,y0=(H-SIDE)>>1;
  for(let y=0,i=0;y<SIDE;y++)for(let x=0;x<SIDE;x++,i++){
    if(!mask[i])continue;
    const wave=Math.sin(x*.13+time*5)*.025,full=clamp((fill*1.25-(1-y/SIDE)+wave)*8,0,1);
    const glow=.5+.5*Math.sin((x+y)*.05-time*5);
    shade[(y0+y)*W+x0+x]=mask[i]*(.2+full*(.8-.3*glow))*(1-sink);
  }
}

function draw(){
  const {level,drain}=ink,light=rgba(LIGHT),dark=rgba(DARK);
  figure();
  for(let y=0,i=0;y<H;y++){
    const cover=drain?1-(drain*(1+EDGE)-y/H)/EDGE:(level*(1+EDGE)-y/H)/EDGE;
    for(let x=0;x<W;x++,i++){const b=BAYER[(y&7)*8+(x&7)];buf[i]=cover>b?(shade[i]>b?light:dark):0}
  }
  ctx.putImageData(out,0,0);
  canvas.classList.add('on');
}

/** Deja el emblema a la medida de la pantalla, listo para tramar. */
function fit(){
  SIDE=Math.round(Math.min(W*.5,H*.5,110));
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.drawImage(emblem,0,0,SIDE,SIDE);
  const d=c.getImageData(0,0,SIDE,SIDE).data;
  mask=Float32Array.from({length:SIDE*SIDE},(_,i)=>d[i*4+3]/255);
}

function size(){
  W=canvas.width=tmp.width=Math.ceil(canvas.clientWidth/CELL);H=canvas.height=tmp.height=Math.ceil(canvas.clientHeight/CELL);
  out=ctx.createImageData(W,H);buf=new Uint32Array(out.data.buffer);shade=new Float32Array(W*H);
  fit();
}

/** Quita la tinta de inmediato. */
export function dry(){
  cancelAnimationFrame(request);request=0;
  Object.assign(ink,{level:0,drain:0,sink:0,fill:0});
  root.classList.remove('inked');
}

function loop(now){
  const dt=clamp((now-last)/1000,.004,.05);last=now;
  ink.time+=reduce.matches?0:dt;
  advance('sink',-dt/RISE);
  step(dt);
  if(ink.level===0||ink.drain===1)return dry();
  draw();
  request=reduce.matches&&ink.level===1?0:requestAnimationFrame(loop);
}

const FIGURES={arms:drawArms,emblem:drawEmblem};
/** Muestra la tinta con una figura de FIGURES y deja que `next` la mueva en cada cuadro; reemplaza a quien la estuviera moviendo. */
export function flow(name,next){
  step=next;figure=FIGURES[name];shade?.fill(0);
  if(ink.drain)Object.assign(ink,{level:1-ink.drain,drain:0});
  if(request)return;
  root.classList.add('inked');
  size();last=performance.now();request=requestAnimationFrame(loop);
}

/** Avanza un valor de `ink` a velocidad constante, entre 0 y 1. */
export const advance=(key,amount)=>ink[key]=clamp(ink[key]+amount,0,1);

addEventListener('resize',()=>{if(ink.level){size();draw()}});
