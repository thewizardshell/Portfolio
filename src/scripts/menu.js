import {advance,flow,ink} from './ink.js';

/** Menú del celular: los puntos bajan hasta cubrir la pantalla y recién ahí entran los enlaces. Al cerrar, suben. */
export function setupMenu(reduce){
  const menu=document.getElementById('menu'),burger=document.getElementById('burger'),root=document.documentElement;
  let open=false;
  menu.querySelectorAll('a').forEach((a,i)=>a.style.setProperty('--n',i));

  function step(dt){
    advance('level',reduce.matches?(open?1:-1):open?dt/.55:-dt/.38);
    menu.classList.toggle('ready',open&&ink.level>.55);
    if(!open&&ink.level===0)menu.hidden=true;
  }
  function setOpen(v){
    if(v===open)return;
    open=v;burger.setAttribute('aria-expanded',v);burger.setAttribute('aria-label',v?'Cerrar menú':'Abrir menú');
    root.classList.toggle('menu-open',v);root.classList.remove('veiled');
    document.querySelectorAll('main,footer').forEach(e=>e.inert=v);
    if(v)menu.hidden=false;else menu.classList.remove('ready');
    flow('arms',step);
  }
  burger.addEventListener('click',()=>setOpen(!open));
  menu.addEventListener('click',e=>{if(e.target.closest('a'))setOpen(false)});
  document.querySelector('.logo').addEventListener('click',()=>setOpen(false));
  addEventListener('keydown',e=>{if(e.key==='Escape'&&open){setOpen(false);burger.focus()}});
  addEventListener('resize',()=>{if(innerWidth>800)setOpen(false)});
}
