'use strict';
const main = document.getElementById('route-content');
const paths = {
 arrowRight:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
 chevronLeft:'<path d="m14 6-6 6 6 6"/>',
 chevronRight:'<path d="m10 6 6 6-6 6"/>',
 pause:'<path d="M9 5v14m6-14v14"/>',
 play:'<path d="m8 5 11 7-11 7Z"/>',
 plane:'<path d="m22 2-7 20-4-9-9-4 20-7Z"/><path d="m11 13 7-7"/>',
 fly:'<path d="m22 2-1.5 5-4.8 4.8 2.2 7.3-2 2-4.2-6.1-4 3.2-.4 3.1-1.5 1-1.6-4.4-4.1-1.5 1-1.5 3.1-.3 3.2-4.1-6-4.1 1.9-2 7.2 2.1L17 4c1.2-1.2 3.1-2 5-2Z"/>',
 ticket:'<path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4Z"/><path d="M15 7.5v1m0 3v1m0 3v1"/>',
 hotel:'<path d="M3 19V7m0 8h18v4M6 11h3v4H6zm5 0h7a3 3 0 0 1 3 3v1H11z"/>',
 bag:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3M7 9v9m10-9v9"/>',
 bus:'<rect x="4" y="3" width="16" height="16" rx="4"/><path d="M4 11h16M7 19v2m10-2v2M8 15h1m6 0h1M12 3v8"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.4"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
 people:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m1 3a5 5 0 0 1 4 5"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
 takeoff:'<path d="m3 11 3 2 5-1-4-6 2-1 6 6 4-1c3-.7 4 2 1 3l-13 4-5-4ZM3 21h18"/>',
 land:'<path d="m4 6 2 4 5 1-1-7 2 .4 3 7.5 4 1c3 .7 2.7 3.4-.3 3.2L5 13.7l-2.6-7ZM3 21h18"/>'
};
const icon = (name) => '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24">'+paths[name]+'</svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.replaceWith(document.createRange().createContextualFragment(icon(el.dataset.icon))));
const esc = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = value=>value.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:2});
let activeCode='';
const storagePrefix='varion.reserva.v1.';
const nav=document.querySelector('nav');
const toggle=document.querySelector('.menu-toggle');
function setMenu(open) {
 nav.classList.toggle('open',open);
 if (!open) nav.querySelectorAll('details[open]').forEach(group => { group.open = false; });
 document.body.classList.toggle('navigation-open',open);
 toggle.setAttribute('aria-expanded',String(open));
 toggle.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');
}
toggle.onclick=()=>setMenu(!nav.classList.contains('open'));
nav.addEventListener('click',event=>{if(!event.defaultPrevented && event.target.closest('a'))setMenu(false)});
document.addEventListener('keydown',event=>{
 if(event.key==='Escape' && nav.classList.contains('open')){setMenu(false);toggle.focus()}
});
// Presentation shortcut: reset this origin's browser data, never other websites.
document.addEventListener('keydown',event=>{
 if(event.repeat||event.isComposing||!event.ctrlKey||!event.altKey||event.shiftKey||event.metaKey||event.code!=='KeyR')return;
 event.preventDefault();
 event.stopImmediatePropagation();
 const spanish=document.documentElement.lang.startsWith('es');
 const message=spanish?'¿Reiniciar VARION? Se eliminarán las cuentas, reservas, tarjetas de embarque, evaluaciones y preferencias guardadas en este navegador. Esta acción no se puede deshacer.':'Reiniciar a VARION? Todas as contas, reservas, cartões de embarque, avaliações e preferências salvas neste navegador serão apagadas. Esta ação não pode ser desfeita.';
 if(!window.confirm(message))return;
 try{
  localStorage.clear();
  sessionStorage.clear();
  // Replace the hash without dispatching a route change in the old session.
  history.replaceState(null,'',location.pathname+'#inicio');
  location.reload();
 }catch(err){
  window.alert(spanish?'No se pudo reiniciar todo el almacenamiento. Revisa los permisos del navegador.':'Não foi possível reiniciar todo o armazenamento. Verifique as permissões do navegador.');
 }
},true);
const brand='<span class="brand"><img src="assets/marca.png" alt=""><img src="assets/nome.png" alt="Varion"></span>';
const homeLink='<a class="crumb" href="#inicio">Início</a>';
const section=(title,lead,body,narrow=false)=>'<div class="wrap sub'+(narrow?' narrow':'')+'">'+homeLink+'<h1>'+title+'</h1>'+(lead?'<p class="lead">'+lead+'</p>':'')+body+'</div>';
const field=(label,name,type,val='',props='')=>'<label class="formfield">'+label+'<input required name="'+name+'" type="'+type+'" value="'+esc(val)+'" '+props+'></label>';
const lookupForm=()=>'<form id="lookupform" class="lookupform"><label class="formfield">Código da reserva<input name="code" placeholder="Ex.: VR7K3P" maxlength="12" required autocapitalize="characters" spellcheck="false" autocomplete="off"></label><label class="formfield">Último sobrenome<input name="last" placeholder="Dispensado para traslado avulso" maxlength="90" autocomplete="off"></label><button class="primary">'+icon('search')+' Consultar reserva</button></form><p id="lookup-status" class="error" role="status"></p>';
const rows = items=>'<dl class="facts">'+items.map(([title,value,cls])=>'<div class="'+(cls||'')+'"><dt>'+title+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>';
function summary(q,f,names=[],savedExtra,savedBenefit,savedTransport,savedWelcome,savedBaggage,compact=false) {
 const ground=savedTransport===undefined?transporte.selected(q,f):savedTransport;
 const groundPrice=transporteCore.quote(ground);
 const baggage=savedBaggage??bagagem.selected(q,f);
 const baggagePrice=bagagem.total(baggage);
 const legs=bookingLegs(f),{beneficio,passagens,adicionais,total}=precificacao.resumo(q,f,savedExtra,savedBenefit);
 const welcome=savedWelcome===undefined?contas.discount(contas.current(),{beneficio,passagens},f):savedWelcome;
 const details=legs.map((leg,i)=>{
   const items=[[legDirection(f,i),leg.from?routeName(leg):routeName(q)],['Data',dateText(leg.date||q.date)],['Voo',esc(leg.number)]];
   if(frota[leg.aircraft])items.push(['Aeronave',frota[leg.aircraft].name+(leg.capacity?' · '+leg.capacity+' assentos':'')]);
   items.push(['Horário local',esc(leg.departure)+' – '+esc(arrivalLabel(leg))],['Tarifa',esc(leg.fare||'Econômica')],[beneficio.plano?'Por pessoa, antes do desconto':'Por passageiro com assento',money(leg.price)]);
   if(frota[leg.aircraft])items.push(['Assentos',Array.from({length:seatCount(q)},(_,j)=>esc(names[j]||travelerTitle(q,j))+' · '+(esc(leg.seats?.[j])||'A definir')).join('<br>')]);
   if(i && legDirection(f,i)===legDirection(f,i-1))
     items.unshift(['Tempo de conexão',city(leg.from)+' · '+duration((leg.start-legs[i-1].end)/60000)]);
   return rows(items);
 }).join('');
 const prices=[['Passageiros',passengerDescription(partyFor(q))]];
 if(frota[legs[0].aircraft])prices.push([beneficio.plano?'Passagens com desconto':'Passagens',money(passagens)],['Adicional de assentos',money(adicionais)]);
 if(welcome)prices.push(['Boas-vindas VARION · 5% nas passagens','− '+money(welcome/100)]);
 if(baggage.length)prices.push(['Bagagem despachada extra',money(baggagePrice/100)]);
 if(ground.length)prices.push(...transporte.priceRows(ground));
 prices.push(['Total da viagem',money((Math.round(total*100)-welcome+groundPrice.total+baggagePrice)/100),'total']);
 const extras=bagagem.details(baggage,names,q)+transporte.details(ground,names);
 if(compact==='financial'){
   const financial=[['Passagens',money(beneficio.original)]];
   const planCents=Math.round(beneficio.economia*100)-(beneficio.couponCents||0)-(beneficio.miles||0);
   if(beneficio.plano&&planCents>0)financial.push(['Varion '+beneficio.plano+' · '+beneficio.percentual+'%','− '+money(planCents/100)]);
   if(beneficio.couponCents)financial.push(['Cupom VARION10','− '+money(beneficio.couponCents/100)]);
   if(beneficio.miles)financial.push(['Milhas utilizadas','− '+money(beneficio.miles/100)]);
   if(adicionais)financial.push(['Adicional de assentos',money(adicionais)]);
   if(welcome)financial.push(['Boas-vindas VARION · 5% nas passagens','− '+money(welcome/100)]);
   if(baggage.length)financial.push(['Bagagem despachada extra',money(baggagePrice/100)]);
   if(ground.length){financial.push(['Transporte terrestre',money(groundPrice.subtotal/100)]);if(groundPrice.discount)financial.push(['Desconto ida e volta (transporte)','− '+money(groundPrice.discount/100)])}
   financial.push(prices[prices.length-1]);
   return '<div class="review-financial-lines">'+rows(financial)+'</div>';
 }
 if(compact){
   const trips=legs.map((l,i)=>'<div class="passenger-trip"><span>'+legDirection(f,i)+' · '+esc(dateText(l.date||q.date))+'</span><strong>'+esc(l.from)+' '+icon('arrowRight')+' '+esc(l.to)+'</strong><small>'+esc(l.departure)+' – '+esc(arrivalLabel(l))+' · '+esc(l.fare||'Econômica')+'</small></div>').join('');
   return '<div class="passenger-trips">'+trips+'</div>'+beneficios.detalhe(beneficio)+rows(prices)+'<details class="passenger-summary-details"><summary>Detalhes dos voos e serviços</summary>'+details+extras+'</details>';
 }
 return details+beneficios.detalhe(beneficio)+extras+rows(prices);
}
function passengerSummary(names){return summary(search,flight,names,undefined,undefined,undefined,undefined,undefined,true)}
function reviewFinancial(names){return summary(search,flight,names,undefined,undefined,undefined,undefined,undefined,'financial')}
function refreshPassengerSummary(){
 const el=main.querySelector('.passenger-page [data-benefit-summary]'),form=main.querySelector('#passengerform');
 if(!el||!form)return;
 const open=el.querySelector('details.passenger-summary-details')?.open;
 el.innerHTML=passengerSummary(Array.from({length:search.count},(_,i)=>form.elements['name'+i].value));
 if(open)el.querySelector('details.passenger-summary-details').open=true;
}
function passengerCategory(q,i){
 const p=partyFor(q);return i<p.adults?'adult':i<p.adults+p.children?'child':'infant';
}
function passengerAge(birth,date){
 if(!rede.dataValida(birth)||birth>date||birth<'1900-01-01')return -1;
 return Number(date.slice(0,4))-Number(birth.slice(0,4))-(date.slice(5)<birth.slice(5)?1:0);
}
function passengerBirthValid(q,i,birth){
 const age=passengerAge(birth,q.date),kind=passengerCategory(q,i);
 return kind==='adult'?age>=12&&age<=120:kind==='child'?age>=2&&age<=11:age>=0&&age<2;
}
function passengerNameValid(name){
 return typeof name==='string'&&name.length<=90&&/^\p{L}[\p{L}\p{M}'’ -]*\s+\p{L}[\p{L}\p{M}'’ -]*$/u.test(name.trim());
}
function passengerCpfMask(value){
 const d=String(value||'').replace(/\D/g,'').slice(0,11);
 return d.replace(/^(\d{3})(\d)/,'$1.$2').replace(/^(\d{3}\.\d{3})(\d)/,'$1.$2').replace(/(\.\d{3})(\d)/,'$1-$2');
}
function passengerDocumentValid(doc){return typeof doc==='string'&&/^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(doc)}
function validPassengerDraft(q,d){
 return !!d&&Array.isArray(d.names)&&d.names.length===q.count&&Array.isArray(d.details)&&d.details.length===q.count&&typeof d.email==='string'&&/^[^@\s]+@example\.com$/i.test(d.email)&&d.names.every((n,i)=>passengerNameValid(n)&&passengerBirthValid(q,i,d.details[i]?.birth)&&passengerDocumentValid(d.details[i]?.document));
}
function readPassengerDraft(form){
 return {names:Array.from({length:search.count},(_,i)=>form.elements['name'+i].value.trim()),details:Array.from({length:search.count},(_,i)=>({birth:form.elements['birth'+i].value,document:passengerCpfMask(form.elements['doc'+i].value)})),email:form.elements.email.value.trim()};
}
function simulatePassengerData(form){
 if(!form||contas.current()?.demo!=='apresentacao')return;
 const samples=['Alex Monteiro','Marina Costa','Lucas Duarte','Clara Ribeiro','Rafael Lima','Sofia Nunes','Gabriel Rocha','Isabela Melo','Pedro Vale'];
 const namesUsed=new Set(Array.from({length:search.count},(_,i)=>form.elements['name'+i].value.trim()).filter(Boolean));
 const setEmpty=(input,value)=>{if(!input.value.trim()){input.value=value;input.setCustomValidity('')}};
 for(let i=0;i<search.count;i++){
  const name=form.elements['name'+i],birth=form.elements['birth'+i],doc=form.elements['doc'+i];
  if(!name.value.trim()){
   const sample=samples.find(n=>!namesUsed.has(n))||('Passageiro '+String.fromCharCode(65+i)+' Monteiro');
   setEmpty(name,sample);namesUsed.add(sample);
  }
  const kind=passengerCategory(search,i),year=Number(search.date.slice(0,4))-(kind==='adult'?30:kind==='child'?8:1);
  const day=search.date.slice(5),date=year+'-'+(day==='02-29'?'03-01':day);
  setEmpty(birth,date);
  setEmpty(doc,passengerCpfMask(String(i+1).padStart(11,'0')));
 }
 setEmpty(form.elements.email,'alex.monteiro@example.com');
 draft=readPassengerDraft(form);saveSelection();refreshPassengerSummary();
}
function passengerForm(){
 const profile=contas.current();
 const selectedNames=Array.from({length:search.count},(_,i)=>draft?.names?.[i] ?? '');
 const names=selectedNames.map((selected,i)=>{
   const detail=draft?.details?.[i]||{},birth=detail.birth || '',doc=passengerDocumentValid(detail.document)?detail.document:'';
   const seatsInfo=i<seatCount(search)?bookingLegs(flight).map((l,j)=>`<span class="passenger-seat-chip">${esc(l.from)}–${esc(l.to)} <b>${esc(l.seats?.[i])||'A definir'}</b></span>`).join(''):'<span class="passenger-seat-chip">Sem assento próprio</span>';
   return `<div class="passenger-person passenger-data-person"><div class="passenger-person-heading"><span class="passenger-person-icon">${icon('people')}</span><div><strong>${esc(travelerTitle(search,i))}</strong><small>Passageiro ${i+1} de ${search.count}</small></div></div><div class="passenger-data-fields"><div class="passenger-name-field">${field('Nome completo','name'+i,'text',selected,'maxlength="90" autocomplete="off" placeholder="Ex.: Alex Monteiro"')}</div>${field('Data de nascimento','birth'+i,'date',birth,'min="1900-01-01" max="'+esc(search.date)+'" autocomplete="off"')}${field('CPF','doc'+i,'text',doc,'maxlength="14" inputmode="numeric" pattern="[0-9]{3}[.][0-9]{3}[.][0-9]{3}[-][0-9]{2}" placeholder="000.000.000-00" autocomplete="off"')}</div><div class="passenger-seat-line"><small>Assentos</small><div>${seatsInfo}</div></div></div>`;
 }).join('');
 const email=draft?.email ?? '';
 return `<div class="wrap sub passenger-page"><a class="crumb passenger-back" href="#adicionais">${icon('chevronLeft')} Voltar aos serviços</a>
 <div class="passenger-heading"><div><h1>Dados dos passageiros</h1><p>Confira quem vai viajar e informe o contato da reserva.</p></div>${bookingSteps('passageiros')}</div>
 ${cliente.checkout('passageiros')}
 <div class="passenger-layout"><form id="passengerform" class="passenger-form">
 <section class="passenger-card"><div class="passenger-card-title passenger-data-heading"><div><h2>Quem vai viajar?</h2><p>Preencha os dados de cada passageiro.</p></div>${profile?.demo==='apresentacao'?'<button type="button" class="passenger-simulate" data-simulate-passengers>Simular dados</button>':''}</div><div class="passenger-person-list">${names}</div><small class="passenger-hint">Ambiente de demonstração: não utilize dados pessoais reais.</small><a class="passenger-edit" href="#assentos">Alterar assentos ${icon('arrowRight')}</a></section>
 <section class="passenger-card passenger-contact"><div class="passenger-card-title"><h2>Dados de contato</h2><p>O contato será associado à sua reserva.</p></div>${field('E-mail de contato','email','email',email,'pattern="[^@ ]+@example[.]com" title="Use um endereço de exemplo terminado em @example.com" maxlength="120" autocomplete="off"')}<small class="passenger-hint">Utilize um endereço terminado em @example.com.</small></section>
 <section class="passenger-card passenger-benefit"><h2>Benefícios da viagem</h2>${beneficios.declaracao(search)}</section>
 <div class="passenger-form-actions"><a class="passenger-edit" href="#adicionais">${icon('chevronLeft')} Voltar</a></div></form>
 <aside class="passenger-card passenger-summary"><div class="passenger-card-title"><h2>Resumo da viagem</h2><p>Confira seus voos e valores.</p></div><div data-benefit-summary aria-live="polite">${passengerSummary(selectedNames)}</div>${profile?'<button class="primary passenger-review-button" type="submit" form="passengerform">Revisar viagem '+icon('arrowRight')+'</button>':'<a class="primary passenger-review-button" href="#conta/acessar/passageiros">Fazer login para continuar '+icon('arrowRight')+'</a>'}</aside></div></div>`;
}
function bookingSteps(current){
 const steps=[['assentos','Assentos'],['adicionais','Serviços'],['passageiros','Passageiros'],['revisao','Revisão'],['pagamento','Pagamento']],index=steps.findIndex(([id])=>id===current);
 return '<nav class="passenger-steps" aria-label="Etapas da compra">'+steps.map(([id,label],i)=>i<index?`<a href="#${id}"><i>✓</i> ${label}</a>`:`<span${i===index?' aria-current="step"':''}><i>${i+1}</i> ${label}</span>`).join('')+'</nav>';
}
function extrasPage(){
 const names=draft?.names||[];
 const transport=transporte.integrated(search,flight,names);
 return `<div class="wrap sub passenger-page extras-page"><a class="crumb passenger-back" href="#assentos">${icon('chevronLeft')} Voltar aos assentos</a>
 <div class="passenger-heading"><div><h1>Personalize sua viagem</h1><p>Adicione bagagens e transporte de acordo com suas necessidades.</p></div>${bookingSteps('adicionais')}</div>
 <div class="passenger-layout"><div class="passenger-form"><header class="extras-intro"><div><h2>Serviços adicionais</h2><p>Todos os serviços desta etapa são opcionais.</p></div></header>
 ${bagagem.integrated(search,flight,names)}${transport||'<section class="passenger-card"><h2>Transporte ao aeroporto</h2><p class="passenger-hint">Não há traslados disponíveis para os trechos selecionados.</p></section>'}
 </div>
 <aside class="passenger-card passenger-summary"><div class="passenger-card-title"><h2>Resumo da viagem</h2><p>Os valores são atualizados a cada escolha.</p></div><div data-extra-summary aria-live="polite">${passengerSummary(names)}</div><a class="primary passenger-review-button" href="#passageiros">Continuar ${icon('arrowRight')}</a><p class="passenger-hint">Você pode continuar sem adicionar serviços.</p></aside></div></div>`;
}
function review(){
 const {names,email,details}=draft;
 return `<div class="wrap sub passenger-page final-review-page"><a class="crumb passenger-back" href="#passageiros">${icon('chevronLeft')} Voltar aos passageiros</a>
 <div class="passenger-heading"><div><h1>Confira sua viagem</h1><p>Revise as informações antes de continuar para o pagamento.</p></div>${bookingSteps('revisao')}</div>
 <div class="passenger-layout"><div class="passenger-form">
 <section class="passenger-card"><div class="review-card-heading"><h2>Passageiros e contato</h2><a class="passenger-edit" href="#passageiros">Editar</a></div><div class="passenger-person-list review-travelers">${names.map((name,i)=>`<div class="passenger-person"><div class="passenger-person-heading"><span class="passenger-person-icon">${icon('people')}</span><div><strong>${esc(name)}</strong><small>${esc(travelerTitle(search,i))}</small></div></div>${details?.[i]?`<div class="review-passenger-meta"><span>Nascimento: ${esc(dateText(details[i].birth))}</span><span>CPF: ${esc(details[i].document)}</span></div>`:''}</div>`).join('')}</div><div class="review-contact"><small>E-mail de contato</small><strong>${esc(email)}</strong></div></section>
 <section class="passenger-card"><div class="review-card-heading"><h2>Voos e assentos</h2><a class="passenger-edit" href="#assentos">Alterar assentos</a></div>${bookingLegs(flight).map((l,i)=>`<div class="passenger-trip"><span>${legDirection(flight,i)} · ${esc(dateText(l.date||search.date))}</span><strong>${esc(l.from)} ${icon('arrowRight')} ${esc(l.to)}</strong><small>${esc(l.number)} · ${esc(l.departure)} – ${esc(arrivalLabel(l))} · ${esc(l.fare)}</small>${frota[l.aircraft]?`<small>${esc(frota[l.aircraft].name)}</small>`:''}${i&&legDirection(flight,i)===legDirection(flight,i-1)?`<small class="review-connection">Tempo de conexão · ${esc(city(l.from))} · ${duration((l.start-bookingLegs(flight)[i-1].end)/60000)}</small>`:''}<div class="passenger-seat-line"><div>${Array.from({length:seatCount(search)},(_,j)=>`<span class="passenger-seat-chip">${esc(names[j]||travelerTitle(search,j))} <b>${esc(l.seats?.[j])||'A definir'}</b></span>`).join('')}</div></div></div>`).join('')}</section>
 <section class="passenger-card"><div class="review-card-heading"><h2>Serviços adicionais</h2><a class="passenger-edit" href="#adicionais">Editar</a></div>${bagagem.details(bagagem.selected(search,flight),names,search)||'<p class="passenger-hint">Sem bagagem extra adicionada.</p>'}${transporte.details(transporte.selected(search,flight),names)||'<p class="passenger-hint">Sem transporte adicional contratado.</p>'}</section>
 </div>
 <aside class="passenger-card passenger-summary"><div class="passenger-card-title"><h2>Resumo de valores</h2><p>Valores para todos os passageiros.</p></div><div data-review-summary aria-live="polite">${reviewFinancial(names)}</div><a class="primary passenger-review-button" href="#pagamento">Continuar para pagamento ${icon('arrowRight')}</a></aside></div></div>`;
}
function ticket(r){const {query:q,flight:f}=r;return '<article class="ticket"><div class="tickethead">'+brand+'<span>Reserva confirmada</span></div><div class="ticketbody"><div class="airline"><b>'+q.from+'</b><span></span>'+icon('fly')+'<span></span><b>'+q.to+'</b></div>'+summary(q,f,r.names,r.seatTotal??bookingLegs(f).reduce((v,l)=>v+seatFees(l,true),0),r.beneficio??null,r.transport??[],r.welcomeCents||0,r.baggage??[])+rows([['Passageiro'+(r.names.length>1?'s':''),r.names.map(esc).join('<br>')]])+'</div><div class="codearea"><small>Código da reserva</small><strong>'+esc(r.code)+'</strong></div></article>'}
function getRecord(code){const raw=localStorage.getItem(storagePrefix+code);return raw?JSON.parse(raw):null}
function recordPage(confirmed,code){
 let r;try{r=getRecord(code)}catch{}if(!r || !contas.canView(r))return reservationPage();
 if(r.groundOnly)return transporte.receipt(r,confirmed);
 const feedback='<section class="vari-feedback-invite" data-vari-feedback-code="'+esc(r.code)+'"><div class="vari-feedback-avatar" aria-hidden="true"></div><div class="vari-feedback-copy"><h2>Como foi sua experiência?</h2><p>Conte à Vari como foi comprar sua passagem. Sua opinião ajuda a melhorar nossas viagens.</p></div><button type="button" class="secondary" data-vari-feedback>Avaliar com a Vari '+icon('arrowRight')+'</button></section>';
 let body=pagamento.receipt(r)+(confirmed?feedback:'')+ticket(r)+(confirmed?'':checkin.link(r));
 if(!r.owner)body+='<p class="note">Guarde o código e o último sobrenome fictício ('+esc(r.names[0].trim().split(/\s+/).at(-1))+'). Para vincular esta viagem, abra sua conta e escolha Vincular uma reserva de visitante.</p><a class="secondary" href="#conta">Acessar minha conta</a>';
 if(confirmed)body+='<div class="actions"><a class="primary" href="#reservas">Ir para Minhas reservas</a><a class="secondary" href="#inicio" data-vari-checkin-return="'+esc(r.code)+'">Voltar ao início</a></div>';
 else body+='<form id="contactform" class="panel"><h2>Contato da reserva</h2>'+field('E-mail de contato','email','email',r.email,'maxlength="120" pattern="[^@ ]+@example[.]com" title="Use um contato fictício @example.com"')+'<button class="primary">Salvar alteração</button><p id="contact-status" role="status"></p></form><div class="actions"><a class="link" href="#reservas">Consultar outra reserva</a></div>';
 return section(confirmed?'Reserva confirmada':'Sua reserva',confirmed?'Guarde o código abaixo para consultar sua viagem neste navegador.':'Veja os detalhes da viagem ou atualize seu e-mail de contato.',body,true)
}
function reservationCard(r){
 const q=r.query,legs=bookingLegs(r.flight),last=legs[legs.length-1],now=Date.now();
 const past=r.scene==='Concluída'||(!r.scene&&last.end<=now);
 const underway=r.scene==='Em andamento'||(!r.scene&&!past&&legs[0].start<=now);
 const checked=legs.every((_,i)=>r.names.every((_,p)=>!!r.checkin?.legs?.[i]?.[p]?.at));
 const hasPass=Object.values(r.checkin?.legs||{}).some(v=>Object.values(v||{}).some(p=>p?.at));
 const canCheck=!past&&!['Em andamento','Concluída'].includes(r.scene)&&legs.some(l=>checkin.eligible(l));
 const status=past?'Concluída':underway?'Em andamento':checked?'Check-in concluído':'Confirmada';
 const code=esc(r.code);
 return `<article class="mytrip-card" data-trip-group="${past?'past':'upcoming'}">
   <div class="mytrip-top"><span class="mytrip-status ${past?'is-past':underway?'is-underway':'is-confirmed'}">${status}</span><span class="mytrip-code"><small>Localizador</small><strong>${code}</strong></span></div>
   <div class="mytrip-route"><div><strong>${esc(city(q.from))}</strong><span>${esc(q.from)}</span></div><span class="mytrip-route-icon">${icon(q.round?'arrowRight':'fly')}</span><div><strong>${esc(city(q.to))}</strong><span>${esc(q.to)}</span></div></div>
   <div class="mytrip-meta"><div><small>${q.round?'Ida e volta':'Somente ida'}</small><strong>${esc(dateText(q.date))}${q.round&&q.back?' – '+esc(dateText(q.back)):''}</strong></div><div><small>Passageiros</small><strong>${esc(passengerDescription(partyFor(q)))}</strong></div><div><small>Tarifa</small><strong>${esc([...new Set(legs.map(l=>l.fare||'Econômica'))].join(' · '))}</strong></div></div>
   <div class="mytrip-actions"><a class="secondary" href="#reserva/${code}">Ver reserva ${icon('arrowRight')}</a>${hasPass||canCheck?`<a class="primary" href="#check-in/${code}">${checked?'Ver cartões':canCheck?'Fazer check-in':'Ver cartões'} ${icon('arrowRight')}</a>`:''}</div>
 </article>`;
}
function reservationPage(){
 const p=contas.current();
 const lookup='<div class="mytrips-lookup-body"><p>Informe o código da reserva e o último sobrenome do passageiro. Para transporte avulso, basta o código.</p>'+lookupForm()+'</div>';
 if(!p)return section('Minhas reservas','Encontre sua próxima viagem ou acesse as reservas da sua conta.',
  '<div class="mytrips-guest-layout"><section class="panel mytrips-guest-login"><span class="mytrips-account-icon">'+icon('people')+'</span><h2>Suas viagens em um só lugar</h2><p>Entre na sua conta para consultar as reservas vinculadas e acessar o check-in.</p><a class="primary" href="#conta/acessar/reservas">Fazer login '+icon('arrowRight')+'</a></section><section class="panel mytrips-lookup"><h2>Consultar pelo localizador</h2>'+lookup+'</section></div>');
 const now=Date.now();
 const trips=contas.trips(p.id).filter(r=>r?.query&&r.flight&&Array.isArray(r.names)&&r.names.length&&!r.groundOnly&&/^[A-Z0-9]{6}$/.test(r.code));
 const past=r=>r.scene==='Concluída'||(!r.scene&&bookingLegs(r.flight).at(-1).end<=now);
 const upcoming=trips.filter(r=>!past(r)).sort((a,b)=>a.flight.start-b.flight.start),history=trips.filter(past).sort((a,b)=>b.flight.start-a.flight.start);
 const empty=(text)=>'<div class="mytrips-empty"><span class="mytrips-account-icon">'+icon('ticket')+'</span><h3>'+text+'</h3><p>Encontre seu próximo destino com a VARION.</p><a class="primary" href="#buscar">Buscar voos '+icon('arrowRight')+'</a></div>';
 return section('Minhas reservas','Acompanhe suas viagens e gerencie suas reservas.',
 `<div class="mytrips-page"><div class="mytrips-account"><span class="mytrips-account-icon">${icon('people')}</span><div><strong>Olá, ${esc(p.name.split(' ')[0])}</strong><small>Reservas vinculadas à sua conta</small></div><a href="#conta" class="mytrips-profile">Minha conta ${icon('arrowRight')}</a></div>
 <div class="mytrips-layout"><section class="mytrips-list" aria-label="Suas viagens"><div class="mytrips-tabs" role="group" aria-label="Filtrar reservas"><button type="button" data-trip-filter="upcoming" aria-pressed="true">Próximas viagens <span>${upcoming.length}</span></button><button type="button" data-trip-filter="past" aria-pressed="false">Histórico <span>${history.length}</span></button></div>
 <div data-trip-list="upcoming">${upcoming.length?upcoming.map(reservationCard).join(''):empty('Nenhuma próxima viagem')}</div><div data-trip-list="past" hidden>${history.length?history.map(reservationCard).join(''):empty('Nenhuma viagem no histórico')}</div></section>
 <aside class="mytrips-side"><details class="panel mytrips-lookup"><summary>Consultar outra reserva</summary>${lookup}</details><section class="panel mytrips-help"><h2>Precisa de ajuda?</h2><p>Encontre orientações sobre suas reservas e serviços.</p><a href="#atendimento">Central de atendimento ${icon('arrowRight')}</a></section></aside></div></div>`);
}
function company() {
 return `<div class="wrap sub company-view">${homeLink}
 <article class="company-story"><div><h1>A companhia</h1>
 <p class="company-intro">De Minas para a América do Sul.</p>
 <p>Nossa sede e nosso principal aeroporto de conexão ficam em Confins, na região de Belo Horizonte. Daqui, a VARION liga Minas Gerais a treze destinos no Brasil e seis no exterior.</p>
 <p>Por trás de cada viagem, as equipes de tecnologia, logística, vendas e atendimento trabalham juntas, da escolha do voo ao portão de embarque.</p>
 <small>Tecnologia e Inovação</small></div>
 <img src="assets/brasilia.webp" alt="Catedral de Brasília, um dos destinos da VARION"></article></div>`;
}
function services() {
 const rows=[
  ['search','Buscar voos','Compare horários e tarifas para o seu destino.','#buscar'],
  ['ticket','Check-in digital','Confirme sua presença e consulte seu cartão de embarque.','#check-in'],
  ['fly','Classe executiva','Conheça a cabine e os serviços do Boeing 737 MAX 8.','#servicos/executiva'],
  ['people','Planos de benefícios','Descontos nas passagens para duplas, grupos e estudantes.','#beneficios'],
  ['bus','Transporte ao aeroporto','Reserve seu traslado entre rodoviária e aeroporto.','#servicos/transporte'],
  ['land','Painel de voos','Consulte partidas e chegadas em Confins.','#painel'],
  ['ticket','Consultar reserva','Veja os passageiros, o horário e o código do seu voo.','#reservas'],
  ['people','Atualizar e-mail de contato','Abra sua reserva para editar o endereço de e-mail.','#reservas']
 ];
 return section('Serviços','Escolha o que deseja fazer com sua viagem.',
  '<div class="service-list">'+rows.map(([name,title,copy,url])=>
   `<a href="${url}">${icon(name)}<span><strong>${title}</strong><small>${copy}</small></span><b aria-hidden="true">→</b></a>`
  ).join('')+'</div>',true);
}
function support(){
 const faqs=[['Onde encontro o código da reserva?','Você encontra o código de seis caracteres no resumo da viagem, logo após confirmar a reserva.'],['Como posso corrigir meu contato?','Abra Minhas reservas, informe o código e o último sobrenome fictício, altere o e-mail e selecione Salvar alteração.'],['Como funciona o pagamento?','Após revisar a viagem, escolha Pix, cartão de crédito ou débito, boleto bancário ou carteira digital. Use os meios de pagamento de exemplo.'],['Posso consultar em outro aparelho?','As reservas ficam no navegador em que você confirmou a reserva. Volte ao mesmo navegador e aparelho para consultá-las.']];
 return section('Atendimento','Tire suas dúvidas sobre a viagem e a reserva.','<div class="split"><section class="panel"><h2>Dúvidas frequentes</h2>'+faqs.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')+'</section><form class="panel" id="helpform"><h2>Como podemos ajudar?</h2><p class="helper">Use dados de exemplo para revisar uma mensagem. O envio está indisponível.</p>'+field('Nome','name','text','','maxlength="90"')+field('E-mail','email','email','','maxlength="120"')+'<label class="formfield">Mensagem<textarea name="message" rows="3" required maxlength="1000"></textarea></label><button class="primary">Revisar mensagem</button><p id="help-status" role="status"></p></form></div>')
}
function render(){
 const [page,code,groundRoute,groundDirection]=location.hash.slice(1).split('/');
 if(page==='buscar' && code==='transfer'){
  location.replace('#servicos/transporte');return;
 }
 if(page==='companhia' && code==='apresentacao-final'){
  location.replace('#companhia');return;
 }
 if(page==='conta' && code==='acessar' && groundRoute==='apresentacao'){
  location.replace('#conta/acessar');return;
 }
 cliente.header(page);
 calendario.fecharImediato();
 setMenu(false);
 document.querySelectorAll('header a').forEach(a=>{if(a.getAttribute('href')==='#'+page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(['voos','assentos','adicionais','passageiros','revisao'].includes(page) && !validQuery(search)){location.replace('#buscar');return}
 switch(page){
 case 'conta':main.innerHTML=cliente.page(code,groundRoute);break;
 case 'check-in':main.innerHTML=checkin.page(code);break;
 case 'cartao':main.innerHTML=checkin.individual(code,groundRoute,groundDirection);break;
 case 'club':main.innerHTML=club.page();break;
 case 'beneficios':main.innerHTML=beneficios.pagina();break;
 case 'destinos':main.innerHTML=destinosPage();break;
 case 'malha':main.innerHTML=paginaMapa();break;
 case 'painel':main.innerHTML=painel();break;
 case 'companhia':
  main.innerHTML=company();
  break;
 case 'servicos':main.innerHTML=code==='executiva'?paginaExecutiva():code==='transporte'?transporte.page():services();break;
 case 'atendimento':main.innerHTML=support();break;
 case 'reservas':main.innerHTML=reservationPage();break;
 case 'voos':main.innerHTML='<div class="flight-results">'+results(code==='volta' && search.round && !!outbound)+'</div>';break;
 case 'assentos':if(!flight){location.replace('#voos');return}main.innerHTML=cabine.page();break;
 case 'adicionais':if(!flight){location.replace('#voos');return}main.innerHTML=extrasPage();break;
 case 'passageiros':if(!flight){location.replace('#voos');return}main.innerHTML=passengerForm();break;
 case 'revisao':if(!flight){location.replace('#voos');return}if(!contas.current()||!validPassengerDraft(search,draft)){location.replace('#passageiros');return}main.innerHTML=review();break;
 case 'pagamento':if(code!=='transporte'&&flight&&(!contas.current()||!validPassengerDraft(search,draft))){location.replace('#passageiros');return}main.innerHTML=pagamento.page(code);break;
 case 'emitida':case 'reserva':activeCode=code||'';main.innerHTML=recordPage(page==='emitida',activeCode);break;
 default:main.innerHTML=home(page==='buscar'?code:'voos');break
 }
 if(page==='club')club.mount(code,groundRoute);
 hoteis.mount();
 pacotes.mount();
 mountTravelPickers(main.querySelector("#hotel-form, #pkg-form"));
 mountCampaigns();
 observePlanner();
 const groundForm=main.querySelector('#groundform');if(groundForm){
   if(transporteCore.get(groundRoute))groundForm.elements.route.value=groundRoute;
   if(['to','from'].includes(groundDirection))groundForm.elements.direction.value=groundDirection;
   transporte.updateForm(groundForm);
 }
 document.title=(main.querySelector('h1')?.innerText.replace(/\n/g,' ')||'Voos e reservas')+' | VARION Airlines';
 const anchor=['buscar','ofertas','duvidas'].includes(page)?document.getElementById(page==='buscar'?'booking':page):null;
 if(anchor){anchor.scrollIntoView({block:'start'});anchor.focus({preventScroll:true})}
 else{window.scrollTo(0,0);if(location.hash)main.focus({preventScroll:true})}
}
function go(page){if(location.hash==='#'+page)render();else location.hash=page}
bindSearch(main);
bindAtlas(main);
main.addEventListener('click',cabine.click);
main.addEventListener('click',cliente.click);
main.addEventListener('keydown',cabine.key);
function updateStudentBenefit(){
 beneficios.updateStudents(main,search);
 remember();saveSelection();refreshPassengerSummary();
}
main.addEventListener('input',e=>{
 if(e.target.matches('[data-student-field]:not([type="checkbox"])'))updateStudentBenefit();
 if(e.target.matches('#passengerform input[name^="doc"]')){
  const value=passengerCpfMask(e.target.value);
  if(e.target.value!==value)e.target.value=value;
 }
});
main.addEventListener('change',e=>{
 if(e.target.matches('[data-student],[data-student-field]')){updateStudentBenefit();return}
 if(e.target.closest('#pay-form')){pagamento.update(e.target.closest('#pay-form'));return}
 if(e.target.closest('#passengerform') && !e.target.matches('[data-student]')){
  const form=e.target.form;
  if(e.target.name?.startsWith('doc'))e.target.value=passengerCpfMask(e.target.value);
  draft=readPassengerDraft(form);saveSelection();
  if(e.target.matches('input[name^="name"]'))refreshPassengerSummary();
 }
 const baggageChanged=bagagem.change(e,search,flight);
 if(baggageChanged || transporte.changeIntegrated(e,search,flight)){
  if(baggageChanged)saveSelection();
  const reviewSummary=main.querySelector('[data-extra-summary],[data-review-summary]');
  if(reviewSummary){const open=reviewSummary.querySelector('details.passenger-summary-details')?.open;reviewSummary.innerHTML=reviewSummary.hasAttribute('data-review-summary')?reviewFinancial(draft?.names||[]):passengerSummary(draft?.names||[]);if(open&&reviewSummary.querySelector('details.passenger-summary-details'))reviewSummary.querySelector('details.passenger-summary-details').open=true;}
  return;
 }
 if(e.target.closest('#groundform')){transporte.updateForm(e.target.closest('#groundform'));return}
 if(e.target.id==='airport-map')updateMap(e.target.value,'#airport-map');
 if(e.target.id==='board-date' && rede.dataValida(e.target.value)){boardDate=e.target.value;main.querySelector('tbody').innerHTML=boardRows()}
});
main.addEventListener('keydown',e=>{
 const pin=e.target.closest('[data-pin]');
 if(pin && ['Enter',' '].includes(e.key)){e.preventDefault();updateMap(pin.dataset.pin,'[data-pin="'+pin.dataset.pin+'"]')}
});
main.addEventListener('click',async e=>{
 const pin=e.target.closest('[data-pin]');if(pin){updateMap(pin.dataset.pin);return}
 const el=e.target.closest('button');if(!el)return;
 if(el.dataset.tripFilter){
  const list=el.closest('.mytrips-list'),filter=el.dataset.tripFilter;
  if(!list||!['upcoming','past'].includes(filter))return;
  list.querySelectorAll('[data-trip-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));
  list.querySelectorAll('[data-trip-list]').forEach(panel=>panel.hidden=panel.dataset.tripList!==filter);
  return;
 }
 if(el.hasAttribute('data-simulate-passengers')){simulatePassengerData(main.querySelector('#passengerform'));return}
 if(bagagem.step(e))return;
 if(el.dataset.filter){
  mapa.filtro=el.dataset.filter;
  main.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));
  const routes=visiveis();updateMap(routes.some(r=>r.code===mapa.code)?mapa.code:routes[0].code);return;
 }
 if(el.dataset.board){boardMode=el.dataset.board;main.innerHTML=painel();main.querySelector('[data-board="'+boardMode+'"]').focus({preventScroll:true});return}
 if(el.hasAttribute('data-benefit-search')){plan=defaultSearch(true);savePlan();go('buscar');return}
 const back=location.hash==='#voos/volta' && search.round && !!outbound;
 if(el.dataset.day){
  if(back){search.back=el.dataset.day;flight=null;draft=null}else{search.date=el.dataset.day;if(search.round && search.back<search.date)search.back=search.date;resetSelection()}
  remember();setPlanFromResults();saveSelection();go(back?'voos/volta':'voos');return;
 }
 if(el.hasAttribute('data-compare')){abrirComparacao(el);return}
 if(el.dataset.fare){selectFare(el.dataset.fare,back);return}
 if(el.dataset.dest){bookDestination(el.dataset.dest,el.dataset.offerDate);return}

});
main.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target,fd=new FormData(f);
 if(f.id==='pay-form'){pagamento.submit(f);return}
 if(f.id==='ci-lookup'||f.id==='ci-confirm'){checkin.submit(f);return}
 if(f.dataset.account){cliente.submit(f);return}
 if(f.id==='groundform'){transporte.confirm(f);return}
 if(f.id==='searchform'){submitSearch(f);return}
 if(f.id==='passengerform'){
  const candidate=readPassengerDraft(f);
  for(let i=0;i<search.count;i++){
   const checks=[['name',passengerNameValid(candidate.names[i]),'Informe nome e sobrenome.'],['birth',passengerBirthValid(search,i,candidate.details[i].birth),'A idade na data da ida deve corresponder à categoria do passageiro.'],['doc',passengerDocumentValid(candidate.details[i].document),'Informe o CPF no formato 000.000.000-00.']];
   for(const [prefix,valid,msg] of checks)if(!valid){const input=f.elements[prefix+i];input.setCustomValidity(msg);input.reportValidity();input.addEventListener('input',()=>input.setCustomValidity(''),{once:true});return}
  }
  draft=candidate;saveSelection();
  if(!contas.current()){go('conta/acessar/passageiros');return}
  if(validPassengerDraft(search,draft))go('revisao');
 }
 if(f.id==='lookupform'){
  const code=fd.get('code').trim().toUpperCase(),status=document.querySelector('#lookup-status');
  try{if(/^[A-Z0-9]{6}$/.test(code)&&contas.match(getRecord(code),String(fd.get('last')||'').trim())){contas.allow(code);go('reserva/'+code)}else{status.textContent='Reserva não encontrada. Confira o código e o sobrenome e use o navegador em que fez a reserva.'}}catch{status.textContent='Não foi possível consultar o armazenamento deste navegador.'}
 }
 if(f.id==='contactform'){
  const status=document.querySelector('#contact-status');
  try{const r=getRecord(activeCode);if(!r || !contas.canView(r))throw Error();r.email=fd.get('email').trim();localStorage.setItem(storagePrefix+activeCode,JSON.stringify(r));status.className='status';status.textContent='E-mail atualizado e salvo neste navegador.'}catch{status.className='error';status.textContent='Não foi possível salvar a alteração. Tente novamente.'}
 }
 if(f.id==='helpform'){const message=document.querySelector('#help-status');message.className='status';message.textContent='Prévia da mensagem: '+fd.get('message').trim()}
});
window.addEventListener('hashchange',render);
window.addEventListener('storage',e=>{
 if(e.key==='varion.sessao.v1'){sessionStorage.removeItem('varion.bilhete.aberto');render();}
});
render();
prepareWelcome();
