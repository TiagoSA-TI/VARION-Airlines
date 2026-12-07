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
    button.className='fieldbox stay-field';
    button.dataset.control=control.name;
    button.setAttribute('aria-haspopup','dialog');
    const title=label.querySelector('span');
    const value=document.createElement('b');
    const caption=document.createElement('small');
    caption.textContent=title.textContent;
    title.replaceChildren(caption,value);
    button.append(label.querySelector('svg'),title);
    fields.push({control,value});
    label.replaceWith(button,control);
    control.hidden=true;
    if(control.tagName==='SELECT'){
      button.onclick=()=>['place','from','to'].includes(control.name)?openStayCity(control,caption.textContent):openStayCount(control,button,caption.textContent);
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

function openStayCity(select,title){
  const dialog=document.getElementById('airport-dialog').cloneNode(true);
  dialog.removeAttribute('id');
  dialog.removeAttribute('aria-labelledby');
  dialog.className='stay-city-dialog';
  dialog.setAttribute('aria-label',title);
  const heading=dialog.querySelector('h2');
  heading.removeAttribute('id');
  heading.textContent=select.name==='from'?'De onde você vai sair?':'Para onde você quer ir?';
  const query=dialog.querySelector('input');
  const list=dialog.querySelector('.airport-results');
  const choices=Array.from(select.options,option=>{
    const code=select.name==='place'?Object.keys(aeroportos).find(code=>city(code)===hoteis.cityName(option.value)):option.value;
    return {option,airport:aeroportos[code]};
  });
  function paint(){
    const terms=normalize(query.value).split(/\s+/);
    list.replaceChildren();
    for(const {option,airport} of choices){
      if(!airport)continue;
      const words=normalize([airport.cidade,airport.aeroporto,airport.pais,airport.code,regional.text(airport.cidade)].join(' '));
      if(!terms.every(term=>words.includes(term)))continue;
      const btn=document.createElement('button');
      btn.type='button';
      btn.setAttribute('aria-pressed',String(option.selected));
      btn.innerHTML=`<span><strong>${esc(airport.cidade)}</strong><small>${esc(airport.aeroporto)} · ${esc(airport.pais)}</small></span><b>${esc(airport.code)}</b>`;
      btn.onclick=()=>{select.value=option.value;select.dispatchEvent(new Event('change',{bubbles:true}));dialog.close()};
      list.append(btn);
    }
    if(!list.children.length)list.textContent='Nenhum aeroporto encontrado. Tente outra cidade, país, aeroporto ou código.';
    list.scrollTop=0;
  }
  query.oninput=paint;
  dialog.onkeydown=e=>{
    const buttons=Array.from(list.querySelectorAll('button'));
    if(e.target===query && e.key==='Enter'){e.preventDefault();buttons[0]?.click();return}
    if(!['ArrowDown','ArrowUp'].includes(e.key))return;
    e.preventDefault();
    const index=buttons.indexOf(document.activeElement);
    buttons[Math.max(0,Math.min(buttons.length-1,index+(e.key==='ArrowDown'?1:-1)))]?.focus();
  };
  dialog.querySelector('.region-close').onclick=()=>dialog.close();
  dialog.onclose=()=>dialog.remove();
  query.value='';paint();document.body.append(dialog);dialog.showModal();query.focus();
}

function openStayCount(select,trigger,title){
  const panel=document.createElement('div');
  panel.className='stay-count party-panel';panel.popover='auto';
  panel.setAttribute('role','dialog');panel.setAttribute('aria-label',title);
  panel.innerHTML=`<div class="party-row"><strong></strong><div class="party-stepper"><button type="button" aria-label="Diminuir">−</button><b aria-live="polite"></b><button type="button" aria-label="Aumentar">+</button></div></div><div class="party-total"><button type="button" class="primary">Confirmar</button></div>`;
  panel.querySelector('strong').textContent=title;
  const [minus,plus,apply]=panel.querySelectorAll('button');
  let index=select.selectedIndex;
  function paint(){
    panel.querySelector('b').textContent=select.options[index].text;
    minus.disabled=index===0;plus.disabled=index===select.length-1;
  }
  minus.onclick=()=>{index--;paint()};plus.onclick=()=>{index++;paint()};
  apply.onclick=()=>{select.selectedIndex=index;select.dispatchEvent(new Event('change',{bubbles:true}));panel.hidePopover();trigger.focus()};
  trigger.after(panel);paint();trigger.setAttribute('aria-expanded','true');panel.showPopover();
  function position(){
    const r=trigger.getBoundingClientRect();
    panel.style.left=Math.max(8,Math.min(r.left,document.documentElement.clientWidth-panel.offsetWidth-8))+'px';
    panel.style.top=Math.max(8,r.bottom+panel.offsetHeight+8>innerHeight?r.top-panel.offsetHeight-6:r.bottom+6)+'px';
  }
  position();window.addEventListener('resize',position);window.addEventListener('scroll',position,true);
  panel.ontoggle=e=>{if(e.newState==='closed'){window.removeEventListener('resize',position);window.removeEventListener('scroll',position,true);trigger.setAttribute('aria-expanded','false');panel.remove()}};
  apply.focus({preventScroll:true});
}
