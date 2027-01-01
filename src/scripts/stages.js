import {BAYER,DARK,INK,LIGHT,PAPER,armPoints,clamp,envelope,paintArm,rgba} from './draw.js';
import {SCENES} from './scenes.js';
import {COVER_SIZE,renderCover} from './covers.js';

/** Lienzo a media resolución: `draw` pinta en grises y el resultado se trama en dos colores. */
function makeDithered(stage,draw){
  const canvas=stage.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false});
  const tmp=document.createElement('canvas'),c=tmp.getContext('2d',{willReadFrequently:true});
  let W,H,out,buf;
  return {
    ready:Promise.resolve(),
    resize(){
      if(!stage.clientWidth)return false;
      W=canvas.width=tmp.width=Math.ceil(stage.clientWidth/2);H=canvas.height=tmp.height=Math.ceil(stage.clientHeight/2);
      out=ctx.createImageData(W,H);buf=new Uint32Array(out.data.buffer);
      return true;
    },
    frame(t,dt,intro){
      c.setTransform(1,0,0,1,0,0);c.fillStyle='#000';c.fillRect(0,0,W,H);
      draw(c,t,dt,W,H);
      const d=c.getImageData(0,0,W,H).data,on=rgba(LIGHT),off=rgba(DARK);
      for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++)buf[i]=d[i*4]/255*intro>BAYER[(y&7)*8+(x&7)]?on:off;
      ctx.putImageData(out,0,0);
    }
  };
}

/** Panel con una escena de SCENES. */
export function makePanel(stage){
  const scene=SCENES[stage.dataset.scene];
  return makeDithered(stage,(c,t,dt,W,H)=>{
    const k=Math.min(W/300,H/200);
    c.setTransform(k,0,0,k,(W-300*k)/2,(H-200*k)/2);
    scene(c,t);
  });
}

/** Portada de un artículo, con el marco de la caja. */
export function makeCover(stage){
  const canvas=stage.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false});
  const tmp=document.createElement('canvas'),c=tmp.getContext('2d',{willReadFrequently:true});
  canvas.width=canvas.height=tmp.width=tmp.height=COVER_SIZE;
  const out=ctx.createImageData(COVER_SIZE,COVER_SIZE),buf=new Uint32Array(out.data.buffer);
  return {
    ready:Promise.resolve(),
    resize:()=>stage.clientWidth>0,
    frame(t){renderCover(stage.dataset.cover,c,buf,t);ctx.putImageData(out,0,0)}
  };
}

/** Logo tramado con una luz que lo recorre. Se llena al pasar el cursor. */
export function makeIcon(stage){
  const canvas=stage.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false});
  const shape=new Path2D(document.querySelector(`#i-${stage.dataset.icon} path`).getAttribute('d'));
  let W,H,mask,out,buf,over=false,full=0;
  stage.addEventListener('pointerenter',()=>over=true);
  stage.addEventListener('pointerleave',()=>over=false);
  return {
    ready:Promise.resolve(),
    resize(){
      if(!stage.clientWidth)return false;
      W=canvas.width=Math.ceil(stage.clientWidth/2);H=canvas.height=Math.ceil(stage.clientHeight/2);
      const t=document.createElement('canvas');t.width=W;t.height=H;
      const c=t.getContext('2d',{willReadFrequently:true}),k=W*.6/24;
      c.setTransform(k,0,0,k,W*.2,(H-W*.6)/2);c.fill(shape);
      const d=c.getImageData(0,0,W,H).data;
      mask=Float32Array.from({length:W*H},(_,i)=>d[i*4+3]/255);
      out=ctx.createImageData(W,H);buf=new Uint32Array(out.data.buffer);
      return true;
    },
    frame(t,dt,intro){
      full=clamp(full+(over?dt:-dt)*3,0,1);
      const ink=rgba(INK),paper=rgba(PAPER);
      for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){
        const glow=.5+.5*Math.sin((x*1.1+y*.8)/W*4.2-t*1.4),d=mask[i]*(.98-.5*glow*(1-full));
        buf[i]=d*intro>BAYER[(y&7)*8+(x&7)]?ink:paper;
      }
      ctx.putImageData(out,0,0);
    }
  };
}

/** Pie: una fila de tentáculos que se inclinan hacia el cursor. */
export function makeFooter(stage){
  const foot=stage.parentElement;
  let mx=0,tx=0,pull=0,tp=0;
  foot.addEventListener('pointermove',e=>{const b=stage.getBoundingClientRect();tx=(e.clientX-b.left)/b.width;tp=1});
  foot.addEventListener('pointerleave',()=>tp=0);
  return makeDithered(stage,(c,t,dt,W,H)=>{
    const e=1-Math.exp(-dt*4);mx+=(tx-mx)*e;pull+=(tp-pull)*e;
    const k=H/250,w=W/k,n=Math.max(4,Math.round(w/125));
    c.setTransform(k,0,0,k,0,H);
    for(const back of [1,0])for(let i=0;i<n;i++){
      if(i%2!==back)continue;
      const x=(i+.5)/n*w+Math.sin(i*4.1)*14,side=Math.sin(i*2.7+1)>0?1:-1,big=.5+.5*Math.sin(i*1.9+.6);
      const lean=clamp((mx*w-x)/w,-.5,.5)*pull*.7-side*.08;
      paintArm(c,armPoints(t,x,26,155+big*115,back?14:17+big*7,lean,side*.0012,side*.1,i*1.7),0,1,side,back?.42:.85);
    }
  });
}

/** Contacto: los tentáculos sostienen un sobre, que sale volando al llamar a `send`. */
export function makeContact(stage,form){
  let sent=-1,busy=0;
  form.addEventListener('input',()=>busy=1);
  const view=makeDithered(stage,(c,t,dt,W,H)=>{
    const arm=(...a)=>armPoints(...a,busy*.006);
    busy=Math.max(0,busy-dt*.8);if(sent>=0)sent+=dt;
    const k=Math.min(W/360,H/400);c.setTransform(k,0,0,k,W/2,H);
    paintArm(c,arm(t,-134,30,235,20,-.03,.001,.09,1),0,1,1,.42);
    paintArm(c,arm(t,138,30,300,22,.02,-.0012,-.085,3),0,1,-1,.5);
    paintArm(c,arm(t,-48,40,165,17,-.12,-.004,-.1,5),0,1,-1,.62);
    const main=arm(t,52,40,455,33,.1,-.0062,-.105,0),grip=main[main.length*.74|0];
    paintArm(c,main,0,.72,-1,.95);
    const f=Math.max(0,sent),fly=f*f*190;
    if(fly<700)envelope(c,grip[0]-26+Math.sin(f*3)*20*Math.min(1,f),grip[1]+18-fly,1.25,-.14+Math.sin(t*.8)*.05+f*.12);
    paintArm(c,main,.72,1,-1,.95);
  });
  return {...view,send(){sent=0}};
}
