'use strict';

const campaigns = [
  {theme:'carnaval', label:'Carnaval em Belo Horizonte', title:'A folia começa no embarque.', copy:'Voe para Confins. O bloco te espera.', image:'campanha-carnaval-bh.webp', mobileImage:'campanha-carnaval-bh-mobile.webp', action:'Buscar voos para BH', destination:'CNF'},
  {theme:'festival', label:'Rock in Rio', title:'Cante até o último bis.', copy:'Voe para o Rio e viva o festival de perto.', image:'campanha-rock-in-rio.webp', mobileImage:'campanha-rock-in-rio-mobile.webp', action:'Buscar voos para o Rio', destination:'GIG'},
  {theme:'festas', label:'Festas de fim de ano', title:'Tem abraço te esperando.', copy:'Passe as festas em Buenos Aires com quem faz falta.', image:'buenos-aires.webp', action:'Buscar voos para Buenos Aires', destination:'EZE'},
  {theme:'club', label:'Varion Club · Em breve', title:'Viajar vai render pontos.', copy:'Conheça o programa de fidelidade da VARION.', image:'cabine-executiva.webp', action:'Conhecer o Club', href:'#club'},
  {theme:'pacotes', label:'Voo + hotel · Em breve', title:'Férias em um só lugar.', copy:'Combine passagem e hospedagem na mesma viagem.', image:'recife.jpg', action:'Explorar pacotes', href:'#buscar/pacotes'}
];
const modes = {
  voos:{name:'Voos', icon:'fly'}, hoteis:{name:'Hotéis', icon:'hotel'},
  pacotes:{name:'Pacotes', icon:'bag'}
};
let campaignIndex = 0;
let campaignPlayback;
let unmountCampaigns = () => {};

function booking(mode){
  const selected = Object.hasOwn(modes,mode) ? mode : 'voos';
  const links = Object.entries(modes).map(([key,item]) =>
    `<a href="#buscar/${key}" ${key===selected?'aria-current="page"':''}>${icon(item.icon)}${item.name}</a>`).join('');
  let content;
  if(selected==='voos') content=searchForm();
  else {
    const hotel=selected==='hoteis';
    content=`<div class="planned-search"><div><small>Disponível em breve</small>
      <h3>${hotel?'Hospedagens no seu destino':'Passagem e hotel na mesma viagem'}</h3>
      <p>${hotel?'A prévia de hotéis terá busca por destino e período, com integração simulada ao Booking.com.':'Escolha entre montar seu próprio pacote e explorar pacotes prontos, com integração simulada à CVC.'}</p></div>
      <a class="secondary" href="#destinos">Explorar destinos →</a></div>`;
  }
  return `<div class="mode-links" aria-label="Modalidades de viagem" role="group">${links}</div>${content}`;
}
function campaignPanel(){
  const c=campaigns[campaignIndex];
  const label=`<span>${c.action}</span>${icon('arrowRight')}`;
  const action=c.destination
    ? `<button class="campaign-action" type="button" data-campaign-to="${c.destination}">${label}</button>`
    : `<a class="campaign-action" href="${c.href}">${label}</a>`;
  const mobileSource=c.mobileImage?`<source media="(max-width: 680px)" srcset="assets/${c.mobileImage}">`:'';
  return `<article class="campaign-sheet" data-theme="${c.theme}">
    <picture class="campaign-visual" aria-hidden="true">
      ${mobileSource}<img src="assets/${c.image}" alt="" ${campaignIndex===0?'fetchpriority="high"':''} draggable="false">
    </picture>
    <div class="campaign-story"><small>${c.label}</small><h2>${c.title}</h2><p>${c.copy}</p>${action}</div>
  </article>`;
}
function campaignCarousel(){
  return `<section class="wrap campaigns" aria-label="Campanhas VARION">
    <div class="campaign-controls">
      <button type="button" data-campaign-playback aria-label="Pausar rotação automática">${icon('pause')}</button>
      <div class="campaign-progress" role="group" aria-label="Escolher campanha">
        ${campaigns.map((c,i)=>`<button type="button" data-campaign-index="${i}" aria-label="${c.label}" aria-controls="campaign-panel" ${i===campaignIndex?'aria-current="true"':''}></button>`).join('')}
      </div>
      <div class="campaign-navigation" role="group" aria-label="Navegação das campanhas">
        <button type="button" data-campaign-step="-1" aria-label="Campanha anterior" aria-controls="campaign-panel">${icon('chevronLeft')}</button>
        <button type="button" data-campaign-step="1" aria-label="Próxima campanha" aria-controls="campaign-panel">${icon('chevronRight')}</button>
      </div>
    </div>
    <div id="campaign-panel">${campaignPanel()}</div>
    <div class="sr" role="status" data-campaign-status></div>
  </section>`;
}
function mountCampaigns(){
  unmountCampaigns();
  const carousel=main.querySelector('.campaigns');
  if(!carousel || main.hidden)return;

  const panel=carousel.querySelector('#campaign-panel');
  const indicators=Array.from(carousel.querySelectorAll('[data-campaign-index]'));
  const playback=carousel.querySelector('[data-campaign-playback]');
  const status=carousel.querySelector('[data-campaign-status]');
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  let visible=false, hovering=matchMedia('(any-hover: hover)').matches && carousel.matches(':hover');
  let timer, swipe;

  function schedule(){
    clearTimeout(timer);
    if(carousel.isConnected && campaignPlayback && visible && !hovering && !swipe &&
      !document.hidden && !panel.contains(document.activeElement)){
      timer=setTimeout(()=>show(campaignIndex+1),8000);
    }
  }
  function setPlaying(next){
    campaignPlayback=next;
    playback.setAttribute('aria-label',next?'Pausar rotação automática':'Retomar rotação automática');
    playback.innerHTML=icon(next?'pause':'play');
    schedule();
  }
  function show(index,announce=false){
    const next=(index+campaigns.length)%campaigns.length;
    if(next!==campaignIndex){
      indicators[campaignIndex].removeAttribute('aria-current');
      campaignIndex=next;
      indicators[next].setAttribute('aria-current','true');
      panel.innerHTML=campaignPanel();
      if(announce)status.textContent=campaigns[next].title;
    }
    schedule();
  }

  carousel.addEventListener('click',event=>{
    const control=event.target.closest('.campaign-controls button');
    if(!control)return;
    if(control===playback)setPlaying(!campaignPlayback);
    else if(control.hasAttribute('data-campaign-index'))show(Number(control.dataset.campaignIndex),true);
    else show(campaignIndex+Number(control.dataset.campaignStep),true);
  });
  carousel.addEventListener('keydown',event=>{
    if(!event.target.closest('.campaign-controls'))return;
    if(event.key!=='ArrowLeft' && event.key!=='ArrowRight')return;
    event.preventDefault();
    show(campaignIndex+(event.key==='ArrowRight'?1:-1),true);
    if(event.target.hasAttribute('data-campaign-index'))indicators[campaignIndex].focus();
  });
  carousel.addEventListener('focusin',event=>{
    if(event.target.matches(':focus-visible'))setPlaying(false);
    else schedule();
  });
  panel.addEventListener('focusout',()=>queueMicrotask(schedule));
  carousel.addEventListener('pointerenter',event=>{
    if(event.pointerType!=='mouse')return;
    hovering=true;
    schedule();
  });
  carousel.addEventListener('pointerleave',event=>{
    if(event.pointerType!=='mouse')return;
    hovering=false;
    schedule();
  });
  panel.addEventListener('touchstart',event=>{
    const touch=event.touches.length===1?event.touches[0]:null;
    swipe=touch?{id:touch.identifier,x:touch.clientX,y:touch.clientY}:null;
    schedule();
  },{passive:true});
  function swipeDistance(touch){
    const x=touch.clientX-swipe.x, y=touch.clientY-swipe.y;
    return Math.abs(x)>Math.abs(y)*1.3?x:0;
  }
  panel.addEventListener('touchmove',event=>{
    const touch=event.changedTouches[0];
    if(swipe?.id===touch.identifier && Math.abs(swipeDistance(touch))>12 && event.cancelable)event.preventDefault();
  },{passive:false});
  panel.addEventListener('touchend',event=>{
    const touch=event.changedTouches[0];
    if(swipe?.id!==touch.identifier)return;
    const distance=swipeDistance(touch);
    swipe=null;
    if(Math.abs(distance)>45){
      if(event.cancelable)event.preventDefault();
      show(campaignIndex+(distance<0?1:-1),true);
    }else schedule();
  },{passive:false});
  panel.addEventListener('touchcancel',()=>{
    swipe=null;
    schedule();
  });

  const observer=new IntersectionObserver(([entry])=>{
    visible=entry.intersectionRatio>=.5;
    schedule();
  },{threshold:.5});
  const updateMotion=()=>{
    if(reducedMotion.matches)setPlaying(false);
  };
  observer.observe(carousel);
  reducedMotion.addEventListener('change',updateMotion);
  document.addEventListener('visibilitychange',schedule);
  setPlaying(campaignPlayback ?? !reducedMotion.matches);
  unmountCampaigns=()=>{
    clearTimeout(timer);
    observer.disconnect();
    reducedMotion.removeEventListener('change',updateMotion);
    document.removeEventListener('visibilitychange',schedule);
  };
}
function tripShortcuts(){
  const links=[
    ['ticket','Minhas viagens','Consulte suas reservas','#reservas'],
    ['takeoff','Painel de voos','Partidas e chegadas','#painel'],
    ['bus','Transporte','Ônibus para o aeroporto','#servicos/transporte'],
    ['people','Atendimento','Encontre ajuda','#atendimento']
  ];
  return `<nav class="wrap trip-shortcuts" aria-label="Atalhos de viagem">${links.map(([symbol,title,label,url])=>
    `<a href="${url}"><span class="shortcut-icon">${icon(symbol)}</span><span class="shortcut-text"><strong>${title}</strong><small>${label}</small></span>${icon('chevronRight')}</a>`).join('')}</nav>`;
}
function journeyServices(){
  return `<section class="journey-band" aria-labelledby="journey-heading"><div class="wrap">
    <h2 id="journey-heading">Mais para a sua viagem</h2>
    <div class="journey-grid">
      <a class="journey-executive" href="#servicos/executiva">
        <img src="assets/cabine-executiva.webp" alt="" loading="lazy" decoding="async">
        <div class="journey-executive-copy">
          <h3>Executiva VARION</h3>
          <p>Poltronas reclináveis, sala VIP e embarque prioritário.</p>
          <span class="journey-action"><span>Conhecer a cabine</span>${icon('arrowRight')}</span>
        </div>
      </a>
      <a class="journey-tile" href="#beneficios">
        <span class="shortcut-icon">${icon('people')}</span>
        <div><h3>Family, Duo e Student</h3>
          <p><span>Até</span> <strong>${beneficios.descontoMaximo}%</strong> <span>de desconto nas passagens elegíveis.</span></p>
        </div>${icon('chevronRight')}
      </a>
      <a class="journey-tile" href="#club">
        <span class="shortcut-icon">${icon('ticket')}</span>
        <div><h3><span>Varion Club</span> <small class="journey-status">Em breve</small></h3>
          <p>Conheça o futuro programa de pontos e recompensas.</p>
        </div>${icon('chevronRight')}
      </a>
    </div>
  </div></section>`;
}
function homeFaq(){
  const questions=[
    ['Como consulto minha reserva?', 'Abra <a href="#reservas">Minhas viagens</a> no mesmo navegador em que fez a reserva. Informe o código e o último sobrenome de um dos passageiros.'],
    ['Preciso criar uma conta para reservar?', 'Você pode concluir a reserva como visitante. Se criar uma conta, pode vincular a reserva depois.'],
    ['Como adiciono bagagem despachada?', 'Na revisão da reserva, abra <strong>Bagagem despachada</strong> e escolha quantas malas extras quer adicionar por passageiro e por sentido da viagem.'],
    ['Posso reservar apenas o ônibus?', 'Sim. Em <a href="#servicos/transporte">Transporte</a>, escolha a rota e o horário do ônibus. Para consultar a reserva depois, basta o código.'],
    ['Onde acompanho o status do meu voo?', 'Abra o <a href="#painel">Painel de voos</a> para consultar partidas e chegadas em Confins.']
  ];
  return `<section id="duvidas" class="wrap home-faq" aria-labelledby="home-faq-title" tabindex="-1">
    <h2 id="home-faq-title">Dúvidas de viagem</h2>
    <div class="home-faq-items">${questions.map(([question,answer])=>`<details name="home-travel-questions">
      <summary><span>${question}</span><span class="faq-indicator" aria-hidden="true"></span></summary>
      <p class="faq-answer">${answer}</p>
    </details>`).join('')}</div>
    <a class="home-faq-support" href="#atendimento">
      <span class="shortcut-icon">${icon('people')}</span>
      <span><strong>Ainda com dúvidas?</strong><small>Ir para o Atendimento</small></span>
      ${icon('arrowRight')}
    </a>
  </section>`;
}
function home(mode){
  return `<div class="homepage"><div class="wrap planner"><h1>Planeje sua viagem</h1>
    <section id="booking" class="booking" aria-label="Busca de viagens" tabindex="-1">${booking(mode)}</section></div>
    ${campaignCarousel()}
    ${tripShortcuts()}
    <section id="ofertas" class="wrap offer-section" tabindex="-1"><div class="section-head"><div><h2>Partindo de Confins</h2><p>Voos diretos pelo Brasil e pela América do Sul.</p></div><a href="#destinos">Ver todos os destinos →</a></div>
      <div class="featured-routes">${['SSA','SCL','GRU'].map(destaque).join('')}</div></section>
    ${journeyServices()}
    ${homeFaq()}</div>`;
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
  const to=event.target.closest('[data-campaign-to]')?.dataset.campaignTo;
  if(to){
    if(!rede.destinos(plan.from).includes(to))plan.from=to===rede.hub?'':rede.hub;
    plan.to=to;savePlan();go('buscar');
  }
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
