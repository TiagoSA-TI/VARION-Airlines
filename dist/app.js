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
const brand='<span class="brand"><img src="assets/marca.png" alt=""><img src="assets/nome.png" alt="Varion"></span>';
const homeLink='<a class="crumb" href="#inicio">Início</a>';
const section=(title,lead,body,narrow=false)=>'<div class="wrap sub'+(narrow?' narrow':'')+'">'+homeLink+'<h1>'+title+'</h1>'+(lead?'<p class="lead">'+lead+'</p>':'')+body+'</div>';
const field=(label,name,type,val='',props='')=>'<label class="formfield">'+label+'<input required name="'+name+'" type="'+type+'" value="'+esc(val)+'" '+props+'></label>';
const lookupForm=()=>'<form id="lookupform" class="lookupform"><label class="formfield">Código da reserva<input name="code" placeholder="Ex.: VR7K3P" maxlength="12" required autocapitalize="characters" spellcheck="false" autocomplete="off"></label><label class="formfield">Último sobrenome fictício<input name="last" placeholder="Dispensado para traslado avulso" maxlength="90" autocomplete="off"></label><button class="primary">'+icon('search')+' Consultar reserva</button></form><p id="lookup-status" class="error" role="status"></p>';
const rows = items=>'<dl class="facts">'+items.map(([title,value,cls])=>'<div class="'+(cls||'')+'"><dt>'+title+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>';
function summary(q,f,names=[],savedExtra,savedBenefit,savedTransport,savedWelcome,savedBaggage) {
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
 return details+beneficios.detalhe(beneficio)+bagagem.details(baggage,names,q)+transporte.details(ground,names)+rows(prices);
}
function passengerForm(){
 const names=Array.from({length:search.count},(_,i)=>{
   const selected=draft?.names[i] || (i===0 && contas.current()?.name) || contas.names[i%contas.names.length];
   const choices=[...new Set([selected,...contas.names])];
   return '<label class="formfield">Nome fictício · '+travelerTitle(search,i)+'<select name="name'+i+'">'+choices.map(n=>'<option '+(n===selected?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>';
 }).join('');
 return section('Dados dos passageiros','Use os nomes fictícios sugeridos e um endereço de exemplo.',cliente.checkout('passageiros')+'<div class="split"><form class="panel" id="passengerform"><h2>Quem vai viajar?</h2>'+names+beneficios.declaracao(search)+field('E-mail de contato','email','email',draft?.email || (contas.current()?contas.contact(contas.current()):'visitante@example.com'),'pattern="[^@ ]+@example[.]com" title="Use um endereço fictício terminado em @example.com" maxlength="120"')+'<div class="actions"><button class="primary">Revisar viagem</button><a class="link" href="#assentos">Alterar assentos</a></div></form><aside class="panel"><h2>Resumo da viagem</h2><div data-benefit-summary aria-live="polite">'+summary(search,flight)+'</div></aside></div>')
}
function review(){
 const {names,email}=draft;
 const quote=precificacao.resumo(search,flight);
 const profile=contas.current();
 return section('Confira sua viagem','Confira o trecho, os horários e os dados dos passageiros.',
  cliente.checkout('revisao')+bagagem.integrated(search,flight,names)+transporte.integrated(search,flight,names)+
  `<div class="panel"><div data-review-summary aria-live="polite">${summary(search,flight,names)}</div>
    ${rows([['Passageiros',names.map(esc).join('<br>')],['Contato',esc(email)]])}
    <p class="note">Esta reserva é ilustrativa e fica salva neste navegador. A confirmação não gera cobrança nem passagem válida para embarque.</p>
    <div class="actions"><button class="primary" data-miles="${quote.beneficio.miles}" data-confirm="${contas.discount(profile,quote,flight)}" data-owner="${esc(profile?.id||'')}">Confirmar reserva</button><a class="link" href="#passageiros">Corrigir dados</a><a class="link" href="#assentos">Alterar assentos</a></div>
    <p id="save-status" class="error" role="status"></p>
  </div>`,true);
}
function ticket(r){const {query:q,flight:f}=r;return '<article class="ticket"><div class="tickethead">'+brand+'<span>Reserva ilustrativa</span></div><div class="ticketbody"><div class="airline"><b>'+q.from+'</b><span></span>'+icon('fly')+'<span></span><b>'+q.to+'</b></div>'+summary(q,f,r.names,r.seatTotal??bookingLegs(f).reduce((v,l)=>v+seatFees(l,true),0),r.beneficio??null,r.transport??[],r.welcomeCents||0,r.baggage??[])+rows([['Passageiro'+(r.names.length>1?'s':''),r.names.map(esc).join('<br>')]])+'</div><div class="codearea"><small>Código da reserva</small><strong>'+esc(r.code)+'</strong></div></article>'}
function getRecord(code){const raw=localStorage.getItem(storagePrefix+code);return raw?JSON.parse(raw):null}
function recordPage(confirmed,code){
 let r;try{r=getRecord(code)}catch{}if(!r || !contas.canView(r))return reservationPage();
 if(r.groundOnly)return transporte.receipt(r,confirmed);
 let body=ticket(r)+checkin.link(r);
 if(!r.owner)body+='<p class="note">Guarde o código e o último sobrenome fictício ('+esc(r.names[0].trim().split(/\s+/).at(-1))+'). Para vincular esta viagem, abra sua conta e escolha Vincular uma reserva de visitante.</p><a class="secondary" href="#conta">Acessar minha conta</a>';
 if(confirmed)body+='<div class="actions"><a class="primary" href="#reservas">Ir para Minhas reservas</a><a class="secondary" href="#inicio">Voltar ao início</a></div>';
 else body+='<form id="contactform" class="panel"><h2>Contato da reserva</h2>'+field('E-mail de contato','email','email',r.email,'maxlength="120" pattern="[^@ ]+@example[.]com" title="Use um contato fictício @example.com"')+'<button class="primary">Salvar alteração</button><p id="contact-status" role="status"></p></form><div class="actions"><a class="link" href="#reservas">Consultar outra reserva</a></div>';
 return section(confirmed?'Reserva confirmada':'Sua reserva',confirmed?'Guarde o código abaixo para consultar sua viagem neste navegador.':'Veja os detalhes da viagem ou atualize seu e-mail de contato.',body,true)
}
function reservationPage(){return section('Minhas reservas','Use o código e o último sobrenome fictício de um passageiro no navegador da compra. Para traslados avulsos, basta o código.','<div class="panel">'+lookupForm()+'</div>',true)}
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
 const faqs=[['Onde encontro o código da reserva?','Você encontra o código de seis caracteres no resumo da viagem, logo após confirmar a reserva.'],['Como posso corrigir meu contato?','Abra Minhas reservas, informe o código e o último sobrenome fictício, altere o e-mail e selecione Salvar alteração.'],['A confirmação gera alguma cobrança?','As reservas são ilustrativas. Você pode consultar os dados da viagem sem informar cartão ou fazer pagamentos.'],['Posso consultar em outro aparelho?','As reservas ficam no navegador em que você confirmou a reserva. Volte ao mesmo navegador e aparelho para consultá-las.']];
 return section('Atendimento','Tire suas dúvidas sobre a viagem e a reserva.','<div class="split"><section class="panel"><h2>Dúvidas frequentes</h2>'+faqs.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')+'</section><form class="panel" id="helpform"><h2>Como podemos ajudar?</h2><p class="helper">Use dados de exemplo para revisar uma mensagem. O envio está indisponível.</p>'+field('Nome','name','text','','maxlength="90"')+field('E-mail','email','email','','maxlength="120"')+'<label class="formfield">Mensagem<textarea name="message" rows="3" required maxlength="1000"></textarea></label><button class="primary">Revisar mensagem</button><p id="help-status" role="status"></p></form></div>')
}
function render(){
 const [page,code,groundRoute,groundDirection]=location.hash.slice(1).split('/');
 if(page==='buscar' && code==='transfer'){
  location.replace('#servicos/transporte');return;
 }
 if(page==='companhia' && code==='apresentacao-final' && !tecnologia.active()){
  location.replace('#conta/acessar/apresentacao');return;
 }
 cliente.header(page);
 calendario.fecharImediato();
 const showingCanva=tecnologia.route(page,code,groundRoute);
 setMenu(false);
 document.querySelectorAll('header a').forEach(a=>{if(a.getAttribute('href')==='#'+page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(showingCanva){mountCampaigns();observePlanner();return}
 if(['voos','assentos','passageiros','revisao'].includes(page) && !validQuery(search)){location.replace('#buscar');return}
 switch(page){
 case 'conta':main.innerHTML=cliente.page(code,groundRoute);break;
 case 'check-in':main.innerHTML=checkin.page(code);break;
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
 case 'passageiros':main.innerHTML=flight?passengerForm():results();break;
 case 'revisao':main.innerHTML=flight?(draft?review():passengerForm()):results();break;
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
main.addEventListener('change',e=>{
 if(e.target.closest('#passengerform') && !e.target.matches('[data-student]')){
  const form=e.target.form;
  if(form.elements.email.validity.valid){
   draft={names:Array.from({length:search.count},(_,i)=>form.elements['name'+i].value),email:form.elements.email.value};
   saveSelection();
  }
 }
 const baggageChanged=bagagem.change(e,search,flight);
 if(baggageChanged || transporte.changeIntegrated(e)){
  if(baggageChanged)saveSelection();
  const reviewSummary=main.querySelector('[data-review-summary]');
  if(reviewSummary)reviewSummary.innerHTML=summary(search,flight,draft.names);
  return;
 }
 if(e.target.closest('#groundform')){transporte.updateForm(e.target.closest('#groundform'));return}
 if(e.target.matches('[data-student]')){
  search.students=Array.from(main.querySelectorAll('[data-student]:checked'),input=>input.dataset.student);
  remember();setPlanFromResults();saveSelection();
  const resumo=main.querySelector('[data-benefit-summary]');
  if(resumo){resumo.innerHTML=summary(search,flight);return}
  const back=location.hash==='#voos/volta' && search.round && !!outbound;
  const atualizado=document.createElement('div');
  atualizado.innerHTML=results(back);
  const replaceAll=selector=>{
    const novos=atualizado.querySelectorAll(selector);
    main.querySelectorAll(selector).forEach((antigo,i)=>antigo.replaceWith(novos[i]));
  };
  replaceAll('.date-strip');replaceAll('.fare-low');replaceAll('.fare-matrix');
  return;
 }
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
 if(el.hasAttribute('data-confirm')&&draft&&flight){
  el.disabled=true;
  try{
   const displayed=Number(el.dataset.confirm);
   await cliente.exclusive(()=>{
   const profile=contas.current(),quote=precificacao.resumo(search,flight);
   if(quote.beneficio.miles>contas.mileBalance()){
     search.miles=contas.mileBalance();plan.miles=search.miles;remember();savePlan();saveSelection();render();
     document.querySelector('#save-status').textContent='Saldo de milhas atualizado. Confira o total antes de confirmar.';return;
   }
   const welcomeCents=contas.discount(profile,quote,flight);
   if(Number(el.dataset.miles)!==quote.beneficio.miles || displayed!==welcomeCents || el.dataset.owner!==(profile?.id||'')){render();document.querySelector('#save-status').textContent='Sua conta ou benefício mudou. Confira o total atualizado antes de confirmar.';return;}
   const code=contas.code();
   const r={code,owner:profile?.id||null,welcomeCents,beneficio:quote.beneficio,seatTotal:quote.adicionais,
     transport:transporte.selected(search,flight),baggage:bagagem.selected(search,flight),
     query:{...search},flight:{...flight},names:[...draft.names],email:draft.email};
   localStorage.setItem(storagePrefix+code,JSON.stringify(r));contas.allow(code);resetSelection();go('emitida/'+code);
   })
  }catch{el.disabled=false;document.querySelector('#save-status').textContent='Não foi possível salvar a reserva. Permita o armazenamento neste navegador e tente novamente.'}
 }
});
main.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target,fd=new FormData(f);
 if(f.id==='ci-lookup'||f.id==='ci-confirm'){checkin.submit(f);return}
 if(f.dataset.account){cliente.submit(f);return}
 if(f.id==='groundform'){transporte.confirm(f);return}
 if(f.id==='searchform'){submitSearch(f);return}
 if(f.id==='passengerform'){
  const names=Array.from({length:search.count},(_,i)=>String(fd.get('name'+i)).trim());
  const invalid=names.findIndex(n=>n.length<2);if(invalid!==-1){const input=f.elements['name'+invalid];input.setCustomValidity('Informe um nome com pelo menos duas letras.');input.reportValidity();input.addEventListener('input',()=>input.setCustomValidity(''),{once:true});return}
  draft={names,email:fd.get('email').trim()};saveSelection();go('revisao')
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
