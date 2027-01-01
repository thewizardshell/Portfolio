import {BAYER,DARK,INK,LIGHT,PAPER,armPoints,ball,clamp,gray,paintArm,poly,rgba,smooth} from './draw.js';
import {SCENES} from './scenes.js';

/** Lado del lienzo de una portada, en píxeles. */
export const COVER_SIZE=220;

const oval=(c,x,y,rx,ry,hi,lo)=>{c.save();c.translate(x,y);c.scale(1,ry/rx);ball(c,0,0,rx,hi,lo);c.restore()};
const disc=(c,x,y,r,v)=>{c.fillStyle=gray(v);c.beginPath();c.arc(x,y,r,0,7);c.fill()};
const stroke=(c,pts,v,w)=>{c.strokeStyle=gray(v);c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke()};
const blink=(t,every)=>1-smooth(every-.3,every-.15,t%every)*(1-smooth(every-.15,every,t%every));

/** Encaja una escena de 300x200 en el cuadro de la portada. */
const fromScene=name=>(c,t)=>{c.translate(110,110);c.scale(.76,.76);c.translate(-150,-100);SCENES[name](c,t)};

/** Portadas de los artículos, en grises sobre 220x220. El nombre es el valor de `cover` en cada artículo. */
export const COVERS={
  /** Tres tentáculos dentro de la caja. */
  tentaculos(c,t){
    paintArm(c,armPoints(t,52,206,150,11,-.02,.001,.1,1),0,1,1,.45);
    paintArm(c,armPoints(t,172,206,165,12,.03,-.001,-.1,3),0,1,-1,.55);
    paintArm(c,armPoints(t,108,212,235,19,.14,-.0075,-.085,0),0,1,-1,1);
  },
  /** Una rana que lanza la lengua para atrapar un commit. */
  rana(c,t){
    const T=t%5,shot=smooth(2.6,2.8,T)*(1-smooth(2.95,3.25,T)),caught=T>2.85&&T<4.2,open=blink(t+1.4,3.7),air=Math.sin(t*3.2);
    const bug=[168+Math.sin(t*1.7)*5,58+Math.cos(t*2.1)*5],mouth=[116,126],tip=[mouth[0]+(bug[0]-mouth[0])*shot,mouth[1]+(bug[1]-mouth[1])*shot];
    stroke(c,[[28,bug[1]],[198,bug[1]]],.2,3);
    if(!caught)ball(c,...bug,10,1,.55);
    oval(c,58,172,34,24,.62,.06);oval(c,162,172,34,24,.5,.04);
    oval(c,110,160,52,42,.8,.08);
    oval(c,110,162,33+air*2,27+air*2,1,.5);
    oval(c,110,116,58,36,.95,.16);
    for(const x of [74,146]){
      ball(c,x,86,22,.95,.2);disc(c,x,85,14.5,0);
      c.save();c.translate(x,85);c.scale(1,Math.max(.06,open));disc(c,0,0,12.5,1);c.fillStyle=gray(0);c.beginPath();c.ellipse((bug[0]-110)/16,0,7.5,4.6,0,0,7);c.fill();c.restore();
    }
    c.strokeStyle=gray(0);c.lineWidth=3.4;c.lineCap='round';c.beginPath();c.moveTo(66,120);c.quadraticCurveTo(110,142,154,120);c.stroke();
    for(const x of [72,148]){oval(c,x,194,19,8,.9,.25)}
    if(shot>.02){stroke(c,[mouth,tip],0,12);stroke(c,[mouth,tip],1,7);ball(c,...tip,9,1,.7)}
  },
  /** Un archivo cambia y el aviso llega a todos los que dependen de él. */
  grafo(c,t){
    const nodes=[[48,110,0],[106,66,1],[106,140,1],[170,46,2],[170,96,2],[170,146,2],[106,186,-1],[170,188,-1]],
      links=[[0,1],[0,2],[1,3],[1,4],[2,4],[2,5],[6,7]],wave=t%5*1.15;
    const at=i=>[nodes[i][0],nodes[i][1]+Math.sin(t*.9+i*1.7)*2.5],lit=i=>nodes[i][2]<0?0:smooth(nodes[i][2],nodes[i][2]+.25,wave)*(1-smooth(5,5.7,wave));
    for(const [a,b] of links){
      const p=at(a),q=at(b),f=nodes[a][2]<0?0:clamp(wave-nodes[a][2]-.15,0,.85)/.85;
      stroke(c,[p,q],.34,2);
      if(f>0&&wave<5.3)stroke(c,[p,[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f]],1,4.5);
    }
    nodes.forEach((n,i)=>{const [x,y]=at(i),k=lit(i);disc(c,x,y,(i?13:18)+k*4+3,0);ball(c,x,y,(i?13:18)+k*4,.5+.5*k,.06+.42*k)});
    c.strokeStyle=gray(1);c.lineWidth=2.5;c.beginPath();c.arc(...at(0),25+(t%1.2)*9,0,7);c.globalAlpha=1-t%1.2/1.2;c.stroke();c.globalAlpha=1;
  },
  /** Un piloto con antiparras dicta el mensaje del commit. */
  copiloto(c,t){
    const y=86+Math.sin(t*1.2)*3,look=Math.sin(t*.8)*5,open=blink(t,4.1),typed=(t*30)%190;
    ball(c,110,y,56,.72,.05);
    oval(c,110,y+24,40,28,1,.5);
    poly(c,[[50,y-20],[170,y-20],[170,y-8],[50,y-8]],gray(.05));
    for(const x of [84,136]){
      disc(c,x,y-8,27,0);ball(c,x,y-8,24,1,.45);disc(c,x,y-8,17,.03);
      c.save();c.translate(x+look,y-8);c.scale(1,Math.max(.08,open));ball(c,0,0,7.5,1,.85);c.restore();
      stroke(c,[[x-11,y-13],[x-5,y-19]],.8,2.5);
    }
    stroke(c,[[98,y+34],[110,y+37+Math.sin(t*9)*2],[122,y+34]],0,3.5);
    poly(c,[[34,150],[186,150],[186,192],[34,192]],gray(.95));
    poly(c,[[37,153],[183,153],[183,189],[37,189]],gray(.04));
    let used=0,cur=[46,160];
    [96,62].forEach((w,i)=>{const n=clamp(typed-used,0,w);if(n>0){c.fillStyle=gray(i?.7:1);c.fillRect(46,161+i*12,n,5)}if(typed>=used)cur=[46+n+3,158+i*12];used+=w});
    if(t%1<.6){c.fillStyle=gray(1);c.fillRect(...cur,6,11)}
  },
  gancho:fromScene('hook'),
  capas:fromScene('layers'),
  rastro:fromScene('trace'),
  reparto:fromScene('split'),
  ventanas:fromScene('web'),
  lupa:fromScene('lens'),
  terminal:fromScene('panes')
};

/** Dibuja la portada `name` en el contexto `c`, trama el resultado y escribe los píxeles con su marco en `buf`. */
export function renderCover(name,c,buf,t){
  const S=COVER_SIZE,light=rgba(LIGHT),dark=rgba(DARK),ink=rgba(INK),paper=rgba(PAPER);
  c.setTransform(1,0,0,1,0,0);c.fillStyle='#000';c.fillRect(0,0,S,S);
  c.save();c.beginPath();c.rect(22,22,S-44,S-44);c.clip();COVERS[name](c,t);c.restore();
  const d=c.getImageData(0,0,S,S).data;
  for(let y=0,i=0;y<S;y++)for(let x=0;x<S;x++,i++){
    const m=Math.min(x,y,S-1-x,S-1-y);
    buf[i]=m<8?paper:m<11?ink:m<19?((x+y)%4<1?ink:paper):m<22?ink:d[i*4]/255>BAYER[(y&7)*8+(x&7)]?light:dark;
  }
}
