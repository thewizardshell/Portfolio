/** Marca en la cabecera y en el menú la sección o página que se está viendo. */
export function setupNav(){
  const marker=document.querySelector('.marker'),links=[...document.querySelectorAll('.nav-links a,.menu nav a')];
  const page=location.pathname.replace(/\/$/,'')||'/';
  const spots=page==='/'?[...new Set(links.map(a=>a.hash.slice(1)).filter(Boolean))].map(id=>document.getElementById(id)).filter(Boolean):[];
  const grouped={educacion:'experiencia',tecnologias:'experiencia'};
  let waiting=false;
  function mark(){
    waiting=false;
    let id='';
    for(const s of spots)if(s.getBoundingClientRect().top<innerHeight*.4)id=s.id;
    for(const a of links){
      const own=a.hash.slice(1);
      const on=own?own===id||(!a.closest('.menu')&&own===grouped[id]):page===a.pathname||page.startsWith(a.pathname+'/');
      if(on)a.setAttribute('aria-current',own?'true':'page');else a.removeAttribute('aria-current');
    }
    const a=document.querySelector('.nav-links a[aria-current]:not(.nav-contact)');
    marker.style.transform=a?`translateX(${a.offsetLeft}px) scaleX(${a.offsetWidth/100})`:marker.style.transform.replace(/scaleX.*/,'scaleX(0)');
  }
  const later=()=>{if(!waiting){waiting=true;requestAnimationFrame(mark)}};
  addEventListener('scroll',later,{passive:true});
  addEventListener('resize',later);
  mark();
}
