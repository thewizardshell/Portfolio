import {ball,clamp,gray,poly,smooth} from './draw.js';

/** Escenas en grises sobre un lienzo de 300x200. Reciben el contexto 2D y el tiempo en segundos. */
export const SCENES={
  /** Herramienta: un tentáculo que se enrolla como un gancho. */
  hook(c,t){
    let x=205,y=-24,a=Math.PI/2+Math.sin(t*.7)*.07; const N=150,cups=[];
    for(let i=0;i<N;i++){
      const s=i/N,r=27*(1-s)**.8+2.5;
      ball(c,x,y,r,1,.12);
      if(i%6===3&&i>8&&s<.93){const nx=Math.cos(a+Math.PI/2)*r*.6,ny=Math.sin(a+Math.PI/2)*r*.6;cups.push([x+nx,y+ny,r])}
      a+=smooth(.2,.42,s)*.041+smooth(.6,1,s)*.12+Math.sin(t*1.1-s*5)*.01*s;
      x+=Math.cos(a)*3.5; y+=Math.sin(a)*3.5;
    }
    for(const [vx,vy,r] of cups){c.fillStyle=gray(0);c.beginPath();c.arc(vx,vy,r*.42,0,7);c.fill();ball(c,vx,vy,r*.33,1,.9);c.fillStyle=gray(0);c.beginPath();c.arc(vx,vy,r*.12,0,7);c.fill()}
  },
  /** Responsabilidades: cinco capas que se separan entre sí. */
  layers(c,t){
    const open=17+Math.sin(t*.8)*7;
    for(let i=0;i<5;i++){
      const lift=Math.max(0,Math.sin(t*1.2-i*1.25))**6*9,cx=150,cy=104+(2-i)*open-lift,w=92,h=38,e=6;
      poly(c,[[cx-w,cy],[cx,cy+h],[cx,cy+h+e],[cx-w,cy+e]],gray(.42));
      poly(c,[[cx+w,cy],[cx,cy+h],[cx,cy+h+e],[cx+w,cy+e]],gray(.16));
      const g=c.createLinearGradient(cx-w,cy,cx+w,cy);g.addColorStop(0,gray(.95));g.addColorStop(1,gray(.4+lift*.05));
      poly(c,[[cx-w,cy],[cx,cy-h],[cx+w,cy],[cx,cy+h]],g);
      c.strokeStyle=gray(.05);c.lineWidth=1.6;c.beginPath();c.moveTo(cx-w,cy);c.lineTo(cx,cy+h);c.lineTo(cx+w,cy);c.stroke();
    }
  },
  /** Entender: la señal avanza por el sistema, algo sale mal y se recorre hacia atrás hasta el origen. */
  trace(c,t){
    const n=[[36,100],[92,52],[92,148],[150,34],[150,100],[150,166],[208,62],[208,138],[266,100]],
      links=[[0,1],[0,2],[1,3],[1,4],[2,4],[2,5],[3,6],[4,6],[4,7],[5,7],[6,8],[7,8]],path=[8,7,4,1],T=t%7,
      go=T*2.1,back=(T-2.7)*1.7;
    const at=i=>[n[i][0],n[i][1]+Math.sin(t*.9+i*1.7)*3],col=i=>(n[i][0]-36)/58;
    const line=(p,q,v,w)=>{c.strokeStyle=gray(v);c.lineWidth=w;c.beginPath();c.moveTo(...p);c.lineTo(...q);c.stroke()};
    c.lineCap='round';
    links.forEach(([a,b])=>line(at(a),at(b),.34,2));
    links.forEach(([a,b])=>{const f=clamp(go-col(a),0,1);if(f>0&&f<1){const p=at(a),q=at(b);ball(c,p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f,4.5,1,.8)}});
    for(let i=0;i<3;i++){const f=clamp(back-i,0,1);if(f>0){const p=at(path[i]),q=at(path[i+1]);line(p,[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f],1,5)}}
    n.forEach((_,i)=>{
      const [x,y]=at(i),k=path.indexOf(i),lit=k>=0?smooth(k-.15,k+.1,back):0,found=i===1?smooth(3,3.4,back):0;
      ball(c,x,y,13+found*7,.62+.38*lit,.08+.3*lit);
      if(found){c.strokeStyle=gray(1);c.lineWidth=2.5;c.beginPath();c.arc(x,y,27+Math.sin(t*5)*2,0,Math.PI*2*found);c.stroke()}
    });
  },
  /** Repartir: una forma que cambia (IA) entrega piezas a una grilla ordenada (código). */
  split(c,t){
    for(let i=0;i<9;i++){const a=i*2.4+t*.35,d=26+Math.sin(t*.8+i*1.9)*13;ball(c,84+Math.cos(a)*d,100+Math.sin(a*1.1)*d*1.05,25+Math.sin(t+i)*7,.95,.12)}
    const cube=(x,y,z,v)=>{poly(c,[[x-z,y],[x,y+z*.5],[x,y+z*1.55],[x-z,y+z*1.05]],gray(v*.62));poly(c,[[x+z,y],[x,y+z*.5],[x,y+z*1.55],[x+z,y+z*1.05]],gray(v*.24));poly(c,[[x-z,y],[x,y-z*.5],[x+z,y],[x,y+z*.5]],gray(v))};
    const turn=(t*.9)%9;
    for(let k=0;k<9;k++){const x=196+(k%3)*34,y=48+(k/3|0)*42,on=Math.max(0,1-Math.abs(((turn-k+13.5)%9)-4.5)*1.3);cube(x,y,13+on*2.5,.72+on*.28)}
    for(let k=0;k<3;k++){const f=(t*.45+k/3)%1,row=(k+(t*.45+k/3|0))%3,z=6*smooth(0,.2,f)*(1-smooth(.85,1,f));if(z>.5)cube(118+f*62,100+(row-1)*42*smooth(.1,.9,f)-3,z,1)}
  },
  /** Web: tres ventanas en perspectiva; el contenido de la de adelante se va armando. */
  web(c,t){
    const P=(ox,oy,u,v)=>[ox+u*1.0,oy+v-u*.24];
    const quad=(ox,oy,u,v,w,h,f)=>poly(c,[P(ox,oy,u,v),P(ox,oy,u+w,v),P(ox,oy,u+w,v+h),P(ox,oy,u,v+h)],f);
    for(let k=2;k>=0;k--){
      const ox=44+k*30,oy=94-k*17+Math.sin(t*.9-k*.8)*4,w=152,h=98,dim=1-k*.27;
      poly(c,[P(ox,oy,w,0),[P(ox,oy,w,0)[0]+6,P(ox,oy,w,0)[1]+4],[P(ox,oy,w,h)[0]+6,P(ox,oy,w,h)[1]+4],[P(ox,oy,0,h)[0]+6,P(ox,oy,0,h)[1]+4],P(ox,oy,0,h)],gray(0));
      const a=P(ox,oy,0,0),b=P(ox,oy,w,h),g=c.createLinearGradient(a[0],a[1],b[0],b[1]);g.addColorStop(0,gray(.62*dim));g.addColorStop(1,gray(.3*dim));
      quad(ox,oy,0,0,w,h,g);quad(ox,oy,0,0,w,13,gray(.95*dim));
      for(let i=0;i<3;i++){const p=P(ox,oy,8+i*9,6.5);c.fillStyle=gray(.05);c.beginPath();c.arc(p[0],p[1],2.4,0,7);c.fill()}
      if(k)continue;
      const T=t%6,on=n=>smooth(n*.4,n*.4+.6,T)*(1-smooth(5.4,5.9,T));
      quad(ox,oy,10,22,60*on(0),9,gray(1));quad(ox,oy,10,36,50*on(1),4,gray(.95));quad(ox,oy,10,44,38*on(2),4,gray(.95));
      quad(ox,oy,86,22,56*on(1),30,gray(.04));
      if(on(1)>.95){const q=P(ox,oy,114,37);ball(c,q[0],q[1],10+Math.sin(t*3),1,.45)}
      for(let i=0;i<3;i++){const f=on(3+i);quad(ox,oy,10+i*46,62+(1-f)*8,40*(f>0?1:0),26*f,gray(.04));quad(ox,oy,14+i*46,68,24*f,4,gray(.9*f))}
    }
  },
  /** Consultoría: una lupa que recorre las capas de un sistema. */
  lens(c,t){
    const x=150+Math.sin(t*.55)*62,y=98+Math.sin(t*.8+1)*40,R=43;
    c.save();c.globalAlpha=.5;SCENES.layers(c,t);c.restore();
    const hx=x+R*.72,hy=y+R*.72;
    c.lineCap='round';c.strokeStyle=gray(.02);c.lineWidth=19;c.beginPath();c.moveTo(hx,hy);c.lineTo(hx+34,hy+34);c.stroke();
    c.strokeStyle=gray(.9);c.lineWidth=11;c.beginPath();c.moveTo(hx+3,hy+3);c.lineTo(hx+34,hy+34);c.stroke();
    c.save();c.beginPath();c.arc(x,y,R,0,7);c.clip();c.fillStyle='#000';c.fillRect(0,0,300,200);
    c.translate(x,y);c.scale(1.55,1.55);c.translate(-x,-y);SCENES.layers(c,t);c.restore();
    c.strokeStyle=gray(.02);c.lineWidth=12;c.beginPath();c.arc(x,y,R+2,0,7);c.stroke();
    c.strokeStyle=gray(1);c.lineWidth=5.5;c.beginPath();c.arc(x,y,R+1,0,7);c.stroke();
  },
  /** Dotfiles: tres paneles de terminal y un cursor escribiendo. */
  panes(c,t){
    const split=168+Math.sin(t*.5)*16,mid=112+Math.sin(t*.4+1)*14;
    const box=(x,y,w,h,v)=>{const g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,gray(v+.12));g.addColorStop(1,gray(v-.08));c.fillStyle=g;c.fillRect(x,y,w,h)};
    box(20,20,split-24,160,.16);box(split+4,20,276-split,mid-24,.3);box(split+4,mid+4,276-split,176-mid,.09);
    const wd=[52,84,70,96,40,0,64,100,78,46,88,30],ind=[0,10,10,20,10,0,0,10,20,20,10,0],lh=12;
    const total=wd.reduce((s,v)=>s+v,0),typed=(t*46)%(total+160); let used=0,cur=null;
    c.save();c.beginPath();c.rect(20,20,split-24,160);c.clip();
    wd.forEach((w,i)=>{const n=clamp(typed-used,0,w),y=30+i*lh,x=30+ind[i];if(n>0){c.fillStyle=gray(i%4===0?1:.72);c.fillRect(x,y,n,5)}if(typed>=used)cur=[x+n+3,y-2];used+=w});
    if(cur&&t%1<.6){c.fillStyle=gray(1);c.fillRect(cur[0],cur[1],6,10)}
    c.restore();
    c.save();c.beginPath();c.rect(split+4,20,276-split,mid-24);c.clip();
    const nodes=[[24,22],[58,16],[84,42],[44,52],[76,70]].map(([x,y],i)=>[split+4+x+Math.sin(t+i*2)*3,20+y+Math.cos(t*.8+i)*3]);
    c.strokeStyle=gray(.85);c.lineWidth=1.5;for(const [p,q] of [[0,1],[1,2],[0,3],[3,2],[3,4]]){c.beginPath();c.moveTo(...nodes[p]);c.lineTo(...nodes[q]);c.stroke()}
    nodes.forEach((n,i)=>ball(c,n[0],n[1],i===3?9:6,1,.6));
    c.restore();
    for(let i=0;i<9;i++){const x=split+14+i*11;if(x>270)break;const h=(.5+.5*Math.sin(t*1.6+i*.9))*(150-mid)*.8+5;c.fillStyle=gray(.85);c.fillRect(x,172-h,7,h)}
  }
};
