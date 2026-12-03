'use strict';

const campaigns = [
  {label:'Natal e Ano Novo', title:'O melhor destino é o reencontro.', copy:'Escolha seu voo para as festas de fim de ano. Tem gente contando os dias para ver você.', image:'buenos-aires.webp', alt:'Puerto Madero iluminado à noite', place:'Buenos Aires, Argentina', action:'Encontrar meu voo', href:'#buscar'},
  {label:'Carnaval de Belo Horizonte 2027', title:'O próximo bloco é em BH.', copy:'Do desembarque em Confins ao Carnaval mineiro. A participação no trio da Ivete é uma proposta simulada da VARION.', poster:'BH', action:'Buscar voos para BH', destination:'CNF'},
  {label:'Rock in Rio', title:'Seu destino é o palco.', copy:'Planeje seu voo para o Rio de Janeiro. O camarote VARION é uma proposta simulada para o festival.', image:'rio.jpg', alt:'Baía de Guanabara vista do alto', place:'Rio de Janeiro, Brasil', action:'Buscar voos para o Rio', destination:'GIG'},
  {label:'Varion Club · Em breve', title:'Cada viagem vai contar.', copy:'Conheça a proposta do clube de pontos e recompensas da VARION.', image:'cabine-executiva.webp', alt:'Interior da cabine executiva', action:'Conhecer o Club', href:'#club'},
  {label:'Pacotes de viagem · Em breve', title:'Do voo à hospedagem.', copy:'Veja como vai funcionar a escolha de voo e hotel para uma mesma viagem.', image:'recife.jpg', alt:'Orla do Recife vista do alto', place:'Recife, Brasil', action:'Explorar pacotes', href:'#buscar/pacotes'}
];
const modes = {
  voos:{name:'Voos', icon:'fly'}, hoteis:{name:'Hotéis', icon:'hotel'},
  pacotes:{name:'Pacotes', icon:'bag'}, transfer:{name:'Transfer', icon:'bus'}
};
let campaignIndex = 0;

function booking(mode){
  const selected = Object.hasOwn(modes,mode) ? mode : 'voos';
  const links = Object.entries(modes).map(([key,item]) =>
    `<a href="#buscar/${key}" ${key===selected?'aria-current="page"':''}>${icon(item.icon)}${item.name}</a>`).join('');
  let content;
  if(selected==='voos') content=searchForm();
  else if(selected==='transfer') content=transferSearch();
  else {
    const hotel=selected==='hoteis';
    content=`<div class="planned-search"><div><small>Disponível em breve</small>
      <h3>${hotel?'Hospedagens no seu destino':'Passagem e hotel na mesma viagem'}</h3>
      <p>${hotel?'A prévia de hotéis terá busca por destino e período, com integração simulada ao Booking.com.':'Escolha entre montar seu próprio pacote e explorar pacotes prontos, com integração simulada à CVC.'}</p></div>
      <a class="secondary" href="#destinos">Explorar destinos →</a></div>`;
  }
  return `<div class="mode-links" aria-label="Modalidades de viagem" role="group">${links}</div>${content}`;
}
function transferSearch(){
  const options=transporteCore.routes.map(r=>`<option value="${r.code}">${esc(r.terminal)} · ${r.code}</option>`).join('');
  return `<form id="transfer-search" class="transfer-search"><label>Rota<select name="route">${options}</select></label>
    <label>Sentido<select name="direction"><option value="to">Rodoviária → aeroporto</option><option value="from">Aeroporto → rodoviária</option></select></label>
    <button class="primary">Ver horários →</button><p>Reserve só o ônibus, mesmo sem passagem aérea.</p></form>`;
}
function campaignPanel(){
  const c=campaigns[campaignIndex];
  const action=c.destination?`<button class="campaign-action" data-campaign-to="${c.destination}">${c.action} →</button>`:`<a class="campaign-action" href="${c.href}">${c.action} →</a>`;
  const visual=c.image?`<img src="assets/${c.image}" alt="${c.alt}" fetchpriority="high">${c.place?`<figcaption>${icon('pin')}${c.place}</figcaption>`:''}`:`<div class="bh-poster" aria-hidden="true"><b>BH</b><span>CARNAVAL<br>2027</span></div>`;
  return `<article class="campaign-sheet"><div class="campaign-story"><small>${c.label}</small><h2>${c.title}</h2><p>${c.copy}</p>${action}</div><figure>${visual}</figure></article>`;
}
function home(mode){
  return `<div class="homepage"><div class="wrap planner"><h1>Planeje sua viagem</h1>
    <section id="booking" class="booking" aria-label="Busca de viagens" tabindex="-1">${booking(mode)}</section></div>
    <section class="wrap campaigns" aria-label="Campanhas VARION" aria-roledescription="carrossel">
      <div id="campaign-panel" aria-live="polite" aria-atomic="true">${campaignPanel()}</div>
      <div class="campaign-controls"><div class="campaign-progress" aria-hidden="true">${campaigns.map((_,i)=>`<i class="${i===campaignIndex?'current':''}"></i>`).join('')}</div>
      <button type="button" data-campaign-step="-1" aria-label="Campanha anterior">←</button><button type="button" data-campaign-step="1" aria-label="Próxima campanha">→</button></div>
    </section>
    <div class="wrap trip-shortcuts">${[['ticket','Minhas viagens','#reservas'],['takeoff','Painel de voos','#painel'],['bus','Transfer rodoviário','#buscar/transfer'],['people','Atendimento','#atendimento']].map(([i,t,h])=>`<a href="${h}">${icon(i)}${t}<span aria-hidden="true">↗</span></a>`).join('')}</div>
    <section id="ofertas" class="wrap offer-section" tabindex="-1"><div class="section-head"><div><h2>Partindo de Confins</h2><p>Voos diretos pelo Brasil e pela América do Sul.</p></div><a href="#destinos">Ver todos os destinos →</a></div>
      <div class="featured-routes">${['SSA','SCL','GRU'].map(destaque).join('')}</div></section>
    <section class="journey-band"><div class="wrap journey-layout"><div><h2>Mais para a sua viagem</h2><p>Do caminho até o aeroporto ao lugar que você escolhe na cabine.</p></div>
      <div class="journey-links"><a href="#beneficios"><strong>Family, Duo e Student</strong><span>Consulte os descontos conforme o perfil dos passageiros.</span></a>
      <a href="#servicos/executiva"><strong>Executiva VARION</strong><span>Conheça a cabine do Boeing 737 MAX 8.</span></a>
      <a href="#club"><strong>Varion Club <small>Em breve</small></strong><span>Veja a proposta do clube de pontos e recompensas.</span></a></div></div></section>
    <section class="wrap home-faq"><h2>Dúvidas de viagem</h2><div><details><summary>Como consulto minha reserva?</summary><p>Abra <a href="#reservas">Minhas viagens</a> e informe o código e o último sobrenome fictício no navegador da reserva.</p></details>
      <details><summary>Posso reservar apenas o ônibus?</summary><p>Sim. Escolha sua rota no <a href="#buscar/transfer">transfer rodoviário</a> para consultar horários nos dois sentidos.</p></details>
      <details><summary>Preciso criar uma conta para reservar?</summary><p>Você pode concluir a reserva como visitante. Use dados de exemplo na demonstração.</p></details></div></section></div>`;
}
function futureService(page,part){
  const content={
    'check-in':['Check-in digital','O check-in estará disponível em uma próxima etapa.','Já tem uma reserva?','Consulte seus passageiros, trechos e horários usando o código da reserva.','Consultar minha viagem','#reservas'],
    club:['Varion Club','O futuro programa de fidelidade da VARION.','Pontos e recompensas','As modalidades Start, Plus e Premium estão em preparação. Os planos gratuitos Family, Duo e Student já estão disponíveis.','Ver os planos gratuitos','#beneficios']
  }[page];
  const [title,lead,heading,copy,action,href]=content;
  return section(title,lead,`<div class="future-service"><small>Em breve</small><h2>${heading}</h2><p>${copy}</p><a class="primary" href="${href}">${action} →</a></div>`,true);
}
document.addEventListener('click',event=>{
  const currentLink=event.target.closest('a[href^="#"]');
  if(currentLink && currentLink.hash===location.hash && (location.hash.startsWith('#buscar') || location.hash==='#ofertas')){
    event.preventDefault();
    render();
    return;
  }
  const step=event.target.closest('[data-campaign-step]');
  if(step){
    campaignIndex=(campaignIndex+Number(step.dataset.campaignStep)+campaigns.length)%campaigns.length;
    document.getElementById('campaign-panel').innerHTML=campaignPanel();
    document.querySelectorAll('.campaign-progress i').forEach((item,i)=>item.classList.toggle('current',i===campaignIndex));
  }
  const to=event.target.closest('[data-campaign-to]')?.dataset.campaignTo;
  if(to==='CNF'){
    plan.from=rede.destinos(plan.from).includes(to)?plan.from:'';
    plan.to=to;savePlan();go('buscar');
  }else if(to){bookDestination(to)}
  document.querySelectorAll('.nav-group[open]').forEach(group=>{
    if(!group.contains(event.target))group.open=false;
  });
});
document.addEventListener('keydown',event=>{
  if(event.key!=='Escape')return;
  const group=document.querySelector('.nav-group[open]');
  if(group){group.open=false;group.querySelector('summary').focus()}
});
function prepareWelcome(){
  const note=document.getElementById('welcome-note'), links=note.parentElement;
  const trigger=links.querySelector(':scope > a');
  const close=note.querySelector('.login-close');
  function show(){
    if(contas.current() || tecnologia.active())return;
    note.hidden=false;
    trigger.setAttribute('aria-expanded','true');
  }
  function hide(restore=false){
    note.hidden=true;
    if(!contas.current() && !tecnologia.active())trigger.setAttribute('aria-expanded','false');
    if(restore && trigger.getClientRects().length)trigger.focus();
  }
  trigger.addEventListener('click',event=>{
    if(contas.current() || tecnologia.active() || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
    event.preventDefault();
    if(note.hidden)show();else hide();
  });
  close.addEventListener('click',()=>hide(true));
  document.addEventListener('pointerdown',event=>{
    if(!note.hidden && !links.contains(event.target) && !event.target.closest('.menu-toggle'))hide();
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && !note.hidden){event.preventDefault();hide(true)}
  });
  window.addEventListener('hashchange',()=>hide());
  if(!location.hash || ['#inicio','#buscar','#buscar/voos'].includes(location.hash))show();
}

const plannerObserver=new IntersectionObserver(entries=>{
  const entry=entries[entries.length-1];
  document.body.classList.toggle('planner-out',!entry.isIntersecting && entry.boundingClientRect.bottom<=72);
},{rootMargin:'-72px 0px 0px 0px'});
function observePlanner(){
  plannerObserver.disconnect();
  document.body.classList.remove('planner-out');
  const planner=document.querySelector('#booking');
  if(planner && !main.hidden)plannerObserver.observe(planner);
}
