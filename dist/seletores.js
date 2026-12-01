'use strict';

const passengerTypes = [
  {key:'adults', label:'Adultos', age:'A partir de 12 anos'},
  {key:'children', label:'Crianças', age:'De 2 a 11 anos'},
  {key:'infants', label:'Bebês', age:'Menores de 2 anos · no colo, sem tarifa'}
];
const seated = party => party.adults + party.children;
const headcount = party => seated(party) + party.infants;

function validParty(p) {
  return p && passengerTypes.every(({key})=>Number.isInteger(p[key]) && p[key]>=0)
    && p.adults>=1 && seated(p)<=9 && p.infants<=p.adults;
}
function partyFor(query) {
  if (validParty(query.party)) return {...query.party};
  const adults=Number.isInteger(query.count) && query.count>=1 && query.count<=9 ? query.count : 1;
  return {adults,children:0,infants:0};
}
function seatCount(query) {return query.party ? seated(query.party) : query.count}
function passengerLabel(p) {
  return headcount(p)===1 ? '1 adulto' : headcount(p)+' pessoas';
}
function passengerDescription(p) {
  const labels=[['adulto','adultos'],['criança','crianças'],['bebê','bebês']];
  return passengerTypes.flatMap(({key},i)=>p[key] ? [p[key]+' '+labels[i][Number(p[key]>1)]] : []).join(', ');
}
function passengersField() {
  return `<div class="party-field fieldbox">
    <button class="party-trigger" type="button" aria-expanded="false" aria-haspopup="dialog" aria-controls="party-panel">
      ${icon('people')}<span><small>Passageiros</small><b>${passengerLabel(plan.party)}</b></span>
    </button>
    <div class="selector-panel party-panel" id="party-panel" role="dialog" aria-labelledby="party-heading" inert>
      <h3 id="party-heading">Quem vai viajar?</h3>
      ${passengerTypes.map(({key,label,age})=>`<div class="party-row" role="group" aria-label="${label}">
        <div><strong>${label}</strong><small>${age}</small></div>
        <div class="party-stepper"><button type="button" data-step="-1" data-kind="${key}" aria-label="Diminuir quantidade de ${label.toLowerCase()}">−</button>
        <b data-amount="${key}"></b><button type="button" data-step="1" data-kind="${key}" aria-label="Aumentar quantidade de ${label.toLowerCase()}">+</button></div>
      </div>`).join('')}
      <div class="party-total"><div><small>Total de passageiros</small><strong data-party-total aria-live="polite"></strong></div>
      <button type="button" class="primary" data-party-apply>Confirmar</button></div>
    </div></div>`;
}

function placeSelector(panel) {
  const anchor=panel.parentElement.getBoundingClientRect(),view=window.visualViewport;
  const top=view?.offsetTop??0,left=view?.offsetLeft??0;
  const right=left+(view?.width??document.documentElement.clientWidth);
  const bottom=top+(view?.height??window.innerHeight);
  const width=Math.min(panel.classList.contains('party-panel')?340:330,right-left-16);
  const x=Math.max(left+8,Math.min(anchor.left,right-width-8));
  const below=bottom-anchor.bottom-12, above=anchor.top-top-12;
  const up=below<Math.min(300,panel.scrollHeight) && above>below;
  panel.style.width=width+'px';
  panel.style.left=(x-anchor.left-panel.parentElement.clientLeft)+'px';
  panel.style.maxHeight=Math.max(80,Math.min(370,up?above:below))+'px';
  panel.classList.toggle('above',up);
}

function bindSearch(root) {
  let openPanel=null, trigger=null, edit=null;
  function close() {
    if(!openPanel)return;
    openPanel.inert=true;openPanel.classList.remove('is-open');
    trigger.setAttribute('aria-expanded','false');
    openPanel=null;trigger=null;edit=null;
  }
  function open(panel,control) {
    close();trigger=control;openPanel=panel;
    placeSelector(panel);panel.inert=false;panel.classList.add('is-open');
    control.setAttribute('aria-expanded','true');
  }
  const dialog=document.getElementById('airport-dialog');
  const query=dialog.querySelector('input');
  const results=dialog.querySelector('.airport-results');
  let end;
  function paintResults(){
    const codes=end==='to' && plan.from?rede.destinos(plan.from):
      end==='from' && !plan.from && plan.to?rede.destinos(plan.to):
      Object.keys(aeroportos).filter(code=>end!=='from'||code!==plan.to);
    const terms=normalize(query.value).split(/\s+/).filter(Boolean);
    const collator=new Intl.Collator(regional.locale(),{sensitivity:'base'});
    const found=codes.filter(code=>{
      const {cidade,pais,aeroporto}=aeroportos[code];
      const text=normalize([cidade,pais,aeroporto,code,spanishText(cidade),spanishText(pais)].join(' '));
      return terms.every(word=>text.includes(word));
    }).sort((a,b)=>collator.compare(regional.text(city(a)),regional.text(city(b)))||a.localeCompare(b));
    results.innerHTML=found.map(code=>`<button type="button" data-airport="${code}" aria-pressed="${plan[end]===code}">
      <span><strong>${city(code)}</strong><small>${aeroportos[code].aeroporto} · ${aeroportos[code].pais}</small></span><b>${code}</b></button>`).join('') ||
      '<p role="status">Nenhum aeroporto encontrado. Tente outra cidade, país, aeroporto ou código.</p>';
    results.scrollTop=0;
  }
  function syncRoute(){
    for(const btn of root.querySelectorAll('[data-route-end]')){
      const code=plan[btn.dataset.routeEnd];
      btn.querySelector('b').textContent=code?airportLabel(code):'Cidade ou IATA';
    }
    root.querySelector('.route-swap').disabled=!plan.from&&!plan.to;
    savePlan();
  }
  function choose(code){
    plan[end]=code;
    if(end==='from' && plan.to && !rede.destinos(code).includes(plan.to))plan.to='';
    syncRoute();dialog.close();
  }
  query.oninput=paintResults;
  dialog.querySelector('.region-close').onclick=()=>dialog.close();
  results.onclick=event=>{
    const button=event.target.closest('[data-airport]');
    if(button)choose(button.dataset.airport);
  };
  dialog.onkeydown=event=>{
    const buttons=[...results.querySelectorAll('button')];
    if(!buttons.length)return;
    if(event.target===query && event.key==='Enter'){
      event.preventDefault();choose(buttons[0].dataset.airport);return;
    }
    if(!['ArrowDown','ArrowUp'].includes(event.key))return;
    event.preventDefault();
    const index=buttons.indexOf(event.target);
    buttons[event.key==='ArrowDown'?Math.min(index+1,buttons.length-1):index<0?buttons.length-1:Math.max(0,index-1)].focus();
  };
  function paintParty(changed) {
    for(const {key} of passengerTypes) {
      const amount=openPanel.querySelector('[data-amount="'+key+'"]');
      amount.textContent=edit[key];
      if(key===changed && !matchMedia('(prefers-reduced-motion: reduce)').matches)
        amount.animate?.([{opacity:.5,transform:'translateY(2px)'},{opacity:1,transform:'none'}],{duration:145});
    }
    for(const btn of openPanel.querySelectorAll('[data-step]')){
      const key=btn.dataset.kind;
      btn.disabled=!validParty({...edit,[key]:edit[key]+Number(btn.dataset.step)});
    }
    openPanel.querySelector('[data-party-total]').textContent=headcount(edit)+(headcount(edit)===1?' pessoa':' pessoas');
  }
  root.addEventListener('focusout',e=>{
    if(openPanel && e.relatedTarget && !openPanel.parentElement.contains(e.relatedTarget))close();
  });
  root.addEventListener('change',event=>{
    if(event.target.name==='useMiles'){
      const panel=event.target.form.querySelector('#miles-panel');
      panel.hidden=panel.disabled=!event.target.checked;
      return;
    }
    if(event.target.name!=='tripType')return;
    const form=event.target.form;
    plan.round=event.target.value==='round';
    if(!plan.round){
      plan.back='';
      const label=form.querySelector('[data-date-field=back] b');
      label.textContent='Adicionar volta';label.classList.add('placeholder');
    }
    form.dataset.round=String(plan.round);savePlan();
  });
  root.addEventListener('click',e=>{
    const field=e.target.closest('[data-route-end]');
    if(field){
      close();end=field.dataset.routeEnd;
      dialog.querySelector('h2').textContent=end==='from'?'De onde você vai sair?':'Para onde você quer ir?';
      query.value='';paintResults();dialog.showModal();query.focus();return;
    }
    const swap=e.target.closest('.route-swap');
    if(swap){
      [plan.from,plan.to]=[plan.to,plan.from];syncRoute();
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        swap.firstElementChild.animate([{transform:'rotate(0)'},{transform:'rotate(180deg)'}],{duration:240,easing:'ease-out'});
        for(const label of root.querySelectorAll('[data-route-end] b'))
          label.animate([{opacity:.25},{opacity:1}],{duration:220});
      }
      return;
    }
    const control=e.target.closest('.party-trigger');
    if(control){
      if(trigger===control){close();return}
      open(control.parentElement.querySelector('.party-panel'),control);
      edit={...plan.party};paintParty();return;
    }
    const step=e.target.closest('[data-step]');
    if(step && edit){
      const key=step.dataset.kind,next={...edit,[key]:edit[key]+Number(step.dataset.step)};
      if(validParty(next)){edit=next;paintParty(key)}
      if(step.disabled)step.parentElement.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
      return;
    }
    if(e.target.closest('[data-party-apply]') && edit){
      plan.party={...edit};plan.count=headcount(edit);plan.students=beneficios.estudantes(plan);savePlan();
      trigger.querySelector('b').textContent=passengerLabel(edit);
      const control=trigger;close();control.focus({preventScroll:true});
    }
  });
  document.addEventListener('pointerdown',e=>{if(openPanel && !openPanel.parentElement.contains(e.target))close()});
  root.addEventListener('keydown',e=>{
    if(e.key==='Escape' && openPanel){
      e.preventDefault();const control=trigger;close();control.focus({preventScroll:true});return;
    }
  });
  function reposition(){if(openPanel){if(openPanel.isConnected)placeSelector(openPanel);else close()}}
  window.addEventListener('resize',reposition);
  window.visualViewport?.addEventListener('resize',reposition);
  window.addEventListener('scroll',reposition,{passive:true});
  window.addEventListener('hashchange',()=>{close();if(dialog.open)dialog.close()});
}


// Progressive disclosure: retain native controls and the existing booking state.
function updateSearchProgress(){
  const form=document.getElementById('searchform');
  if(!form)return;
  const route=!!plan.from && rede.destinos(plan.from).includes(plan.to);
  const dates=route && !!plan.date && (!plan.round || !!plan.back);
  const stage=!plan.from?'origin':!route?'destination':!dates?'dates':'ready';
  if(form.dataset.stage!==stage)form.dataset.stage=stage;
  const hint=form.querySelector('.search-step');
  const message={origin:'De onde você vai sair?',destination:'Qual é o seu destino?',dates:'Quando você quer viajar?',ready:'Tudo pronto para buscar seu voo.'}[stage];
  if(hint && hint.textContent!==regional.text(message))hint.textContent=regional.text(message);
  const visibility=(selector,visible)=>{
    const el=form.querySelector(selector);
    if(el && el.inert===visible)el.inert=!visible;
  };
  visibility('[data-route-end="to"]',!!plan.from || !!plan.to);
  visibility('[data-date-field="date"]',route);
  visibility('[data-date-field="back"]',route && plan.round);
  visibility('.party-field',dates);
  visibility('.search-actions',dates);
  if(!plan.from && plan.to){
    form.dataset.prefilled='true';
  }else if(form.hasAttribute('data-prefilled'))delete form.dataset.prefilled;
}
document.addEventListener('DOMContentLoaded',()=>{
  const root=document.getElementById('route-content');
  if(!root)return;
  const observer=new MutationObserver(updateSearchProgress);
  observer.observe(root,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['data-round']});
  updateSearchProgress();
  root.addEventListener('invalid',event=>{
    const details=event.target.closest('.payment-options');
    if(details)details.open=true;
  },true);
});
