import {BAYER,INK,PAPER,clamp,rgba,smooth} from './draw.js';

/**
 * Cada tentáculo es una lista de puntos sobre la imagen original (1536x1024), de la base a la punta.
 * amp: píxeles que se mueve la punta. r: grosor de la zona afectada. sp: velocidad.
 */
const ARMS=[
  {amp:30,r:48,sp:1.0,pts:[[1000,310],[900,305],[820,270],[750,230],[735,170],[780,115],[850,115],[895,160],[885,205],[850,210]]},
  {amp:30,r:50,sp:.8,pts:[[930,450],[820,430],[720,410],[620,440],[565,510],[570,590],[610,650],[660,670]]},
  {amp:32,r:50,sp:.9,pts:[[980,520],[860,600],[750,670],[670,760],[620,840],[560,865],[515,850]]},
  {amp:20,r:60,sp:.7,pts:[[1100,560],[1010,650],[940,750],[900,840],[920,900]]},
  {amp:26,r:60,sp:.75,pts:[[1480,590],[1300,650],[1100,690],[1010,800],[1040,920],[1180,970],[1400,970],[1460,890],[1370,805],[1230,820],[1210,870],[1250,885]]},
  {amp:18,r:35,sp:1.2,pts:[[790,530],[690,535],[640,590],[650,650]]},
  {amp:14,r:35,sp:1.1,pts:[[870,650],[815,700],[830,760],[880,780]]}
];
/** Agrega puntos intermedios a cada tentáculo; el tercer valor va de 0 en la base a 1 en la punta. */
ARMS.forEach(a=>{
  const out=[];
  for(let i=0;i<a.pts.length-1;i++)for(let k=0;k<6;k++){const f=k/6,p=a.pts[i],q=a.pts[i+1];out.push([p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f,(i+f)/(a.pts.length-1)])}
  out.push([...a.pts[a.pts.length-1],1]); a.dense=out; a.boost=0; a.phase=Math.random()*6;
});
const EYE={x:1213,y:193,rx:44,ry:36}, HEAD={x:1350,y:185,r:210};
/** El desplazamiento se calcula cada STEP celdas y se interpola. */
const STEP=8;

/** Pulpo de la portada: deforma la imagen alrededor de cada tentáculo y la vuelve a tramar en cada cuadro. */
export function makeOctopus(stage){
  const img=stage.querySelector('img'),canvas=stage.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false});
  let W,H,scale,ox,oy,src,out,buf,gw,gh,near,grid,fade;
  const mouse={x:900,y:500,tx:900,ty:500,on:0,ton:0};
  let hovered=-1,blinkAt=3;

  function resize(){
    if(!stage.clientWidth||!img.naturalWidth)return false;
    W=canvas.width=Math.ceil(stage.clientWidth/2); H=canvas.height=Math.ceil(stage.clientHeight/2);
    scale=Math.max(W/1536,H/1024); ox=1536-W/scale; oy=(1024-H/scale)/2;
    const t=document.createElement('canvas');t.width=W;t.height=H;
    const c=t.getContext('2d',{willReadFrequently:true});
    c.imageSmoothingQuality='high';
    const kx=img.naturalWidth/1536;
    c.drawImage(img,ox*kx,oy*kx,W/scale*kx,H/scale*kx,0,0,W,H);
    const d=c.getImageData(0,0,W,H).data; src=new Float32Array(W*H);
    for(let i=0;i<src.length;i++)src[i]=(.2126*d[i*4]+.7152*d[i*4+1]+.0722*d[i*4+2])/255;
    out=ctx.createImageData(W,H); buf=new Uint32Array(out.data.buffer);
    fade=new Float32Array(W); for(let x=0;x<W;x++)fade[x]=smooth(0,.14,x/W);
    gw=Math.ceil(W/STEP)+2; gh=Math.ceil(H/STEP)+2; grid=new Float32Array(gw*gh*4);
    near=[];
    for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){
      const x=i*STEP/scale+ox,y=j*STEP/scale+oy,list=[];
      ARMS.forEach((a,n)=>{
        let min=1e9,sw=0,ss=0;
        for(const p of a.dense){const d2=(p[0]-x)**2+(p[1]-y)**2;if(d2<min)min=d2}
        const w=1-smooth(a.r,a.r+95,Math.sqrt(min));
        if(w<=.001)return;
        for(const p of a.dense){const g=Math.exp(-((p[0]-x)**2+(p[1]-y)**2)/2400);sw+=g;ss+=g*p[2]}
        if(sw>0)list.push([n,w,ss/sw,w*Math.pow(ss/sw,1.3)*a.amp]);
      });
      near.push(list);
    }
    return true;
  }

  function frame(t,dt,intro){
    const ease=1-Math.exp(-dt*5);
    mouse.x+=(mouse.tx-mouse.x)*ease; mouse.y+=(mouse.ty-mouse.y)*ease; mouse.on+=(mouse.ton-mouse.on)*ease;
    ARMS.forEach((a,n)=>{a.boost+=((n===hovered?1:0)-a.boost)*ease; a.phase+=dt*a.sp*(1+a.boost*1.6)});
    const breath=Math.sin(t*1.1)*.018;
    for(let j=0,g=0;j<gh;j++)for(let i=0;i<gw;i++,g++){
      const x=i*STEP/scale+ox,y=j*STEP/scale+oy;
      let dx=0,dy=0,lit=0,sum=0,reach=0;
      for(const [n,w,s,push] of near[g]){
        const a=ARMS[n],m=push*(1+a.boost*.5),ph=a.phase-s*3.4;
        dx+=m*Math.sin(ph); dy+=m*.8*Math.cos(ph*.83+n); sum+=w; lit=Math.max(lit,a.boost*w); reach=Math.max(reach,w*s);
      }
      if(sum>1){dx/=sum;dy/=sum}
      const mx=mouse.x-x,my=mouse.y-y,md=Math.hypot(mx,my)+1,pull=mouse.on*reach*34*Math.exp(-md*md/70000)*Math.min(1,md/120);
      dx+=mx/md*pull; dy+=my/md*pull;
      const hx=x-HEAD.x,hy=y-HEAD.y,hw=1-smooth(HEAD.r*.75,HEAD.r*1.5,Math.hypot(hx,hy));
      dx+=hx*breath*hw; dy+=hy*breath*hw;
      const X=x-dx,Y=y-dy;
      grid[g*4]=dx*scale; grid[g*4+1]=dy*scale; grid[g*4+2]=lit;
      grid[g*4+3]=Math.sin(X*.011+Y*.007-t*1.3)*Math.sin(Y*.013-X*.004+t*.7)*.13;
    }
    if(t>blinkAt+.32)blinkAt=t+3+Math.random()*4;
    const lid=t>blinkAt?Math.sin((t-blinkAt)/.32*Math.PI):0;
    const ex=(EYE.x-ox)*scale,ey=(EYE.y-oy)*scale,rx=EYE.rx*scale,ry=EYE.ry*scale;
    const la=Math.atan2(mouse.y-EYE.y,mouse.x-EYE.x),lx=Math.cos(la)*8*scale*mouse.on,ly=Math.sin(la)*5*scale*mouse.on;
    const ink=rgba(INK),paper=rgba(PAPER);
    const maxX=W-1.01,maxY=H-1.01;
    for(let y=0,k=0;y<H;y++){
      const row=(y/STEP|0)*gw,fy=y%STEP/STEP,yb=(y&7)*8,level=(1-smooth(.95,1,(y+.5)/H))*intro;
      for(let i=0,x=0;x<W;i++){
        const a=(row+i)*4,c=a+gw*4;
        let dx=grid[a]+(grid[c]-grid[a])*fy,dy=grid[a+1]+(grid[c+1]-grid[a+1])*fy;
        let lit=grid[a+2]+(grid[c+2]-grid[a+2])*fy,wave=grid[a+3]+(grid[c+3]-grid[a+3])*fy;
        const ax=(grid[a+4]+(grid[c+4]-grid[a+4])*fy-dx)/STEP,ay=(grid[a+5]+(grid[c+5]-grid[a+5])*fy-dy)/STEP;
        const al=(grid[a+6]+(grid[c+6]-grid[a+6])*fy-lit)/STEP,aw=(grid[a+7]+(grid[c+7]-grid[a+7])*fy-wave)/STEP;
        for(const end=Math.min(W,x+STEP);x<end;x++,k++,dx+=ax,dy+=ay,lit+=al,wave+=aw){
          let sx=x-dx,sy=y-dy,shut=0,eye=0;
          const qx=(sx-ex)/rx,qy=(sy-ey)/ry,q=qx*qx+qy*qy;
          if(q<1){eye=smooth(0,.4,1-q);const e=(1-q)*(1-q);sx-=lx*e*1.6;sy-=ly*e*1.6;shut=lid*smooth(0,.35,1-q)}
          sx=sx<0?0:sx>maxX?maxX:sx; sy=sy<0?0:sy>maxY?maxY:sy;
          const ix=sx|0,iy=sy|0,u=sx-ix,p=iy*W+ix,top=src[p]+(src[p+1]-src[p])*u,low=src[p+W]+(src[p+W+1]-src[p+W])*u;
          const lum=top+(low-top)*(sy-iy);
          let d=(.75-lum)*1.75;
          if(eye)d+=((.5-lum)*2.6-d)*eye;
          if(d<=0&&!shut){buf[k]=paper;continue}
          const body=(d>.12?1:d>0?d/.12:0)*(1-eye);
          d+=body*wave;
          if(lit>.004)d+=body*lit*(.16+.2*Math.sin((sx+sy)/scale*.03-t*6));
          if(shut)d+=(.62+.25*Math.sin(qy*7)-d)*shut;
          buf[k]=d*fade[x]*level>BAYER[yb+(x&7)]?ink:paper;
        }
      }
    }
    ctx.putImageData(out,0,0);
  }

  const hero=stage.parentElement;
  hero.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();mouse.tx=(e.clientX-r.left)/2/scale+ox;mouse.ty=(e.clientY-r.top)/2/scale+oy;mouse.ton=1});
  hero.addEventListener('pointerleave',()=>mouse.ton=0);
  document.querySelectorAll('[data-arm]').forEach(a=>{
    const n=+a.dataset.arm,on=()=>hovered=n,off=()=>{if(hovered===n)hovered=-1};
    a.addEventListener('pointerenter',on);a.addEventListener('pointerleave',off);a.addEventListener('focus',on);a.addEventListener('blur',off);
  });
  return {resize,frame,ready:img.decode?img.decode().catch(()=>{}):Promise.resolve()};
}

