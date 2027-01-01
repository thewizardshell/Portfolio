export const PAPER=[215,216,208], INK=[38,50,47], DARK=[38,58,50], LIGHT=[200,212,190];
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};

const b2=(x,y)=>2*x+3*y-4*x*y;
/** Matriz de Bayer 8x8: cada celda guarda el umbral que decide si un punto se pinta. */
export const BAYER=Float32Array.from({length:64},(_,i)=>{const x=i%8,y=i>>3;return (16*b2(x%2,y%2)+4*b2((x>>1)%2,(y>>1)%2)+b2(x>>2,y>>2)+.5)/64});
/** Color RGB como entero de 32 bits, para escribir píxeles completos en un Uint32Array. */
export const rgba=c=>new Uint32Array(new Uint8Array([...c,255]).buffer)[0];

export const gray=v=>{v=Math.round(clamp(v,0,1)*255);return `rgb(${v},${v},${v})`};
export const ball=(c,x,y,r,hi,lo)=>{const g=c.createRadialGradient(x-r*.4,y-r*.45,r*.1,x,y,r);g.addColorStop(0,gray(hi));g.addColorStop(1,gray(lo));c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
export const poly=(c,pts,fill)=>{c.fillStyle=fill;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill()};

export function envelope(c,x,y,k,rot){
  c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);
  poly(c,[[-46,-27],[50,-27],[50,35],[-46,35]],gray(0));
  const g=c.createLinearGradient(-50,-30,50,32);g.addColorStop(0,gray(1));g.addColorStop(1,gray(.52));
  poly(c,[[-50,-32],[50,-32],[50,32],[-50,32]],g);
  c.strokeStyle=gray(.04);c.lineWidth=2.6;c.lineJoin='round';
  c.beginPath();c.moveTo(-50,32);c.lineTo(-14,1);c.moveTo(50,32);c.lineTo(14,1);c.stroke();
  poly(c,[[-50,-32],[50,-32],[0,11]],gray(.8));
  c.beginPath();c.moveTo(-50,-32);c.lineTo(0,11);c.lineTo(50,-32);c.stroke();
  c.restore();
}

/** Puntos de un tentáculo, de la base a la punta: posición, grosor y dirección. */
export function armPoints(t,x,y,len,size,lean,curve,curl,phase,extra=0){
  const N=130,pts=[];let a=-Math.PI/2+lean+Math.sin(t*.6+phase)*.05;
  for(let i=0;i<N;i++){
    const q=i/N;pts.push([x,y,size*Math.pow(1-q,.8)+2.2,a]);
    a+=curve+smooth(.5,1,q)*curl+Math.sin(t*1.2-q*6+phase)*(.007+extra)*q;
    x+=Math.cos(a)*len/N;y+=Math.sin(a)*len/N;
  }
  return pts;
}

const SPRITE=96,sprites=new Map();
/** Dibuja una esfera copiando una ya hecha, para no crear un degradado por cada punto. Sin DOM la dibuja directo. */
function stamp(c,x,y,r,hi,lo){
  if(typeof document==='undefined')return ball(c,x,y,r,hi,lo);
  const key=`${hi},${lo}`;
  if(!sprites.has(key)){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=SPRITE;
    ball(canvas.getContext('2d',{willReadFrequently:true}),SPRITE/2,SPRITE/2,SPRITE/2,hi,lo);
    sprites.set(key,canvas);
  }
  c.drawImage(sprites.get(key),x-r,y-r,r*2,r*2);
}

/** Pinta el tramo [from, to] de un tentáculo con sus ventosas hacia el lado `side`. */
export function paintArm(c,pts,from,to,side,hi){
  const a=pts.length*from|0,b=pts.length*to|0;
  for(let i=a;i<b;i+=pts[i][2]>6?2:1)stamp(c,pts[i][0],pts[i][1],pts[i][2],hi,.06);
  for(let i=a+3-a%6;i<b&&i<pts.length*.94;i+=6){
    const [x,y,r,d]=pts[i],vx=x+Math.cos(d+side*Math.PI/2)*r*.6,vy=y+Math.sin(d+side*Math.PI/2)*r*.6;
    c.fillStyle=gray(0);c.beginPath();c.arc(vx,vy,r*.4,0,7);c.fill();stamp(c,vx,vy,r*.32,hi,hi*.8);
    c.fillStyle=gray(0);c.beginPath();c.arc(vx,vy,r*.11,0,7);c.fill();
  }
}
