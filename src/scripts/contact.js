/** Envía el formulario sin salir de la página y avisa a la ilustración cuando el mensaje salió. */
export function setupContact(form,onSent){
  const status=document.getElementById('estado'),button=form.querySelector('button'),text=form.dataset,label=button.textContent;
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    button.disabled=true;button.textContent=text.sending;status.textContent='';
    try{
      const res=await fetch(form.action,{method:'POST',headers:{Accept:'application/json'},body:new FormData(form)});
      if(!res.ok)throw new Error(res.status);
      form.hidden=true;status.textContent=text.success;onSent();
    }catch{status.textContent=text.error}
    button.disabled=false;button.textContent=label;
  });
}
