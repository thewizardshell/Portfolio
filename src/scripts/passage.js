import {advance,dry,flow,ink} from './ink.js';

/** Duraciones en segundos. WAIT es lo máximo que una página sigue tapada desde que empieza a llegar; STUCK, lo que se espera a la página siguiente. */
const COVER=.22,DRAIN=.3,WAIT=1.8,STUCK=8;
const root=document.documentElement,menu=document.getElementById('menu');
let ready=false;

/** Avisa que lo visible de la página ya está dibujado. */
export const reveal=()=>{ready=true};

function drain(dt){
  root.classList.remove('veiled');
  advance('fill',dt/.1);
  advance('drain',dt/DRAIN);
}

/** El emblema se llena rápido al principio y cada vez más lento, sin completarse hasta que la página está lista. */
const wait=dt=>advance('fill',(.85-ink.fill)*dt*4);

/** Deja la página destapada, sin animar. */
function clear(){
  dry();
  root.classList.remove('veiled');
  menu.hidden=true;
}

/** La página parte tapada: el emblema se llena hasta que está lista y la tinta se escurre. */
function arrive(){
  const start=performance.getEntriesByType('navigation')[0].responseStart;
  const [time=2,fill=0]=root.dataset.ink?.split(' ').map(Number)??[];
  Object.assign(ink,{level:1,sink:root.dataset.ink?0:1,time,fill});
  flow('emblem',dt=>{
    if(ready||performance.now()-start>WAIT*1000)drain(dt);else wait(dt);
  });
}

/** Cubre la pantalla y recién ahí abre `url`, que se empieza a descargar desde el clic. */
function leave(url){
  const start=performance.now();
  let gone=false;
  document.head.append(Object.assign(document.createElement('link'),{rel:'prefetch',href:url}));
  root.classList.add('veiled');
  menu.classList.remove('ready');
  addEventListener('pagehide',()=>{
    if(gone)sessionStorage.ink=`${ink.time} ${ink.fill} ${document.querySelector('.ink').toDataURL()}`;
    clear();
  },{once:true});
  Object.assign(ink,{sink:1,fill:0});
  flow('emblem',dt=>{
    if(ink.level===1&&!gone){gone=true;location.href=url}
    advance('level',dt/COVER);wait(dt);
    if(performance.now()-start>STUCK*1000)drain(dt);
  });
}

/** Enlace del clic si abre otra página del sitio en esta misma pestaña. */
function target(e){
  const a=e.target.closest('a[href]');
  if(!a||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  if(a.origin!==location.origin||(a.target&&a.target!=='_self')||a.hasAttribute('download'))return;
  if(a.hash&&a.pathname===location.pathname&&a.search===location.search)return;
  return a.href;
}

export function setupPassage(reduce){
  if(root.classList.contains('inked'))arrive();
  addEventListener('click',e=>{
    const url=!reduce.matches&&target(e);
    if(url){e.preventDefault();leave(url)}
  });
  addEventListener('pageshow',e=>{if(e.persisted)clear()});
}
