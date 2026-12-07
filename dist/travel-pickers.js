'use strict';

function mountTravelPickers(form){
  if(!form)return;
  const hotel=form.id==='hotel-form';
  const dates=hotel?[form.elements.arrival,form.elements.departure]:[form.elements.start,form.elements.end];
  const fields=[];
  const sync=()=>fields.forEach(({control,value})=>{
    value.textContent=control.tagName==='SELECT'?control.selectedOptions[0]?.textContent:dateText(control.value);
  });
  for(const label of form.querySelectorAll('.trip-field')){
    const control=label.querySelector('select,input');
    const button=document.createElement('button');
    button.type='button';
    button.className='travel-picker';
    button.setAttribute('aria-haspopup','dialog');
    const title=label.querySelector('span');
    const value=document.createElement('strong');
    button.append(label.querySelector('svg'),title,value);
    fields.push({control,value});
    label.replaceWith(button,control);
    control.hidden=true;
    if(control.tagName==='SELECT'){
      button.classList.add('has-options');
      button.onclick=()=>openChoices(control,button,title.textContent);
    }else{
      button.dataset.stayDate=control===dates[0]?'date':'back';
      button.onclick=()=>calendario.abrir(button,{
        hotel,round:true,date:dates[0].value,back:dates[1].value,
        apply(edit){
          dates[0].value=edit.date;
          dates[1].value=edit.back;
          dates[0].dispatchEvent(new Event('change',{bubbles:true}));
        }
      });
    }
  }
  form.addEventListener('change',sync);
  sync();
}

function openChoices(select,trigger,title){
  const dialog=document.createElement('dialog');
  dialog.className='travel-options';
  dialog.setAttribute('aria-label',title);
  const searchable=select.options.length>6 && ['place','from','to'].includes(select.name);
  dialog.innerHTML=`<div class="options-head"><h2></h2><button type="button" aria-label="Fechar">×</button></div>
    ${searchable?'<input type="search" placeholder="Buscar cidade" aria-label="Buscar cidade">':''}
    <div class="options-list"></div>`;
  dialog.querySelector('h2').textContent=title;
  const list=dialog.querySelector('.options-list');
  const clean=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  function paint(query=''){
    list.replaceChildren();
    for(const option of select.options){
      if(!clean(option.text).includes(clean(query)))continue;
      const item=document.createElement('button');
      item.type='button';
      item.textContent=option.text;
      item.setAttribute('aria-pressed',String(option.selected));
      item.onclick=()=>{
        select.value=option.value;
        select.dispatchEvent(new Event('change',{bubbles:true}));
        dialog.close();
      };
      list.append(item);
    }
    if(!list.childElementCount)list.textContent='Nenhuma opção encontrada.';
  }
  paint();
  const search=dialog.querySelector('input');
  if(search)search.oninput=()=>paint(search.value);
  dialog.querySelector('.options-head button').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{dialog.remove();trigger.focus({preventScroll:true})},{once:true});
  dialog.addEventListener('keydown',e=>{
    if(!['ArrowDown','ArrowUp'].includes(e.key))return;
    const opts=Array.from(list.children);
    const index=opts.indexOf(document.activeElement);
    e.preventDefault();
    opts[Math.max(0,Math.min(opts.length-1,index+(e.key==='ArrowDown'?1:-1)))]?.focus();
  });
  document.body.append(dialog);
  dialog.showModal();
  (search||list.querySelector('[aria-pressed=true]')||list.firstElementChild)?.focus();
}
