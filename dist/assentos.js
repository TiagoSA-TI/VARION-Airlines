'use strict';
const cabine=(()=>{
  let legIndex=0,passenger=0,seats=[],pendingExit=null,openCategory='extra',leaving=false;
  const leg=()=>bookingLegs(flight)[legIndex];
  const model=()=>frota[leg().aircraft];
  const root=()=>document.querySelector('.seat-page');
  const find=id=>seats.find(s=>s.id===id);
  const assigned=i=>leg().seats?.[i];
  const person=i=>esc(draft?.names?.[i]||travelerTitle(search,i));
  const cost=n=>n?money(n):'Incluído';
  const stateNames={selected:'Selecionado',occupied:'Ocupado',blocked:'Indisponível',other:'Outra cabine'};
  function activate(i){
    legIndex=i;seats=cabinSeats(leg());pendingExit=null;openCategory=leg().fare==='Executiva'?'business':'extra';
    passenger=Array.from({length:seatCount(search)},(_,n)=>n).find(n=>!assigned(n))??0;
  }
  function chair(category,state='available'){
  const business=category==='business',w=business?46:32,h=business?44:34;
  const mark={selected:'M-6 0l4 4 8-9',occupied:'M-4-4l8 8m-8 0 8-8',blocked:'M-5 5L5-5',other:'M-5 0h10'}[state];
  return `<g class="upholstery"><rect class="seat-flat-shell" x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="${business?9:6}"/><path class="seat-flat-base" d="M${-w/2+5} ${h/2-7}H${w/2-5}"/>${mark?`<path class="seat-flat-mark" d="${mark}"/>`:''}</g>`;
}
  function sample(category,state='available'){
    return `<svg class="seat-sample ${category} ${state}" viewBox="${category==='business'?'-32 -30 64 60':'-23 -24 46 48'}" aria-hidden="true">${chair(category,state)}</svg>`;
  }
  function categories(){
    return `<h2>Tipos de assento</h2><div class="seat-categories">${(leg().fare==='Executiva'?['business']:['extra','preferred','standard']).map(k=>{
      const t=seatTypes[k],fee=categoryFee(leg(),k);
      return `<div class="seat-category ${k}"><button type="button" aria-controls="benefits-${k}" aria-expanded="${openCategory===k}" data-seat-category="${k}">${sample(k)}<span><strong>${t.label}</strong><small>${fee?'A partir de <b>'+money(fee)+'</b>':'Incluído na tarifa '+leg().fare}</small></span><i class="category-chevron"></i></button><div class="category-fold" id="benefits-${k}" aria-hidden="${openCategory!==k}" ${openCategory!==k?'inert':''}><div><ul>${t.benefits.map(b=>'<li>'+b+'</li>').join('')}</ul></div></div></div>`;
    }).join('')}</div><div class="seat-legend"><h3>Disponibilidade</h3>${[['available','Disponível'],...Object.entries(stateNames).filter(([key])=>key!=='other'||model().businessRows)].map(([s,label])=>`<span>${sample('standard',s)}${label}</span>`).join('')}</div>`;
  }
  function legProgress(l){
    const total=seatCount(search),count=(l.seats||[]).filter(Boolean).length;
    return count===total?'✓ Todos os assentos escolhidos':count+' de '+total+' assentos escolhidos';
  }
  function legTabs(){
    return bookingLegs(flight).map((l,i)=>`<button type="button" data-seat-leg="${i}" aria-pressed="${i===legIndex}"><span>${legDirection(flight,i)} · ${dateText(l.date)}</span><strong>${city(l.from)} <i aria-hidden="true">→</i> ${city(l.to)}</strong><span class="leg-progress">${legProgress(l)}</span></button>`).join('');
  }
  function mapHeader(){
    const m=model(),l=leg();
    return `<div class="map-ident"><div><small>Voo ${l.number} · ${l.fare}</small><h2>${m.name}</h2></div><span>${capacidade(l.aircraft)} assentos<br>${m.businessRows?'12 na executiva · 156 na econômica':m.rows+' fileiras · '+m.letters.length/2+'–'+m.letters.length/2}</span></div>`;
  }
  function glyphLabel(s,owner){
    const status=owner>=0?'Selecionado para '+person(owner):stateNames[s.state]||cost(s.fee);
    return [s.id,seatTypes[s.category].label,s.position,s.exit?'Saída de emergência':'',status].filter(Boolean).join(', ');
  }
  function seatGlyph(s,x,y,first){
    const owner=(leg().seats||[]).indexOf(s.id),state=owner>=0?'selected':s.state,label=glyphLabel(s,owner);
    return `<g transform="translate(${x} ${y})" class="seat-glyph ${s.category} ${state}" data-chair="${s.id}" role="button" tabindex="${s.id===first?0:-1}" aria-disabled="${s.state!=='available'||(owner>=0&&owner!==passenger)||(s.exit&&!exitEligible(search,passenger))}" aria-pressed="${owner>=0}" aria-label="${label}"><rect class="chair-hit" x="${s.category==='business'?-28:-21}" y="${s.category==='business'?-27:-24}" width="${s.category==='business'?56:42}" height="${s.category==='business'?54:48}" rx="7"/>${chair(s.category,state)}</g>`;
  }
  function diagram(){
  const m=model(),id=leg().aircraft,n=m.letters.length/2;
  const w=n===2?112:152,nose=id==='a319'?68:id==='max8'?88:81,tail=id==='max8'?86:64;
  const exitRows=m.extra.filter(r=>r>(m.businessRows||0)+1);
  const x=i=>i<n?-34-(n-i-1)*42:34+(i-n)*42;
  const bx=i=>[-102,-38,38,102][i];
  const y=r=>nose+55+(r-1)*45+exitRows.filter(e=>e<=r).length*29+(m.businessRows?18+Math.min(r-1,m.businessRows)*11+(r>m.businessRows?34:0):0);
  const end=y(m.rows)+42,h=end+tail;
  const tip=id==='a319'?.76:id==='max8'?.50:.64;
  const hull=`M0 5C${w*tip} 5 ${w} ${nose*.60} ${w} ${nose}V${end}Q${w*.94} ${end+tail*.56} 0 ${h}Q-${w*.94} ${end+tail*.56} -${w} ${end}V${nose}C-${w} ${nose*.60} -${w*tip} 5 0 5Z`;
  const wingY=y(m.wing)-24,wingDepth=id==='max8'?145:id==='a319'?110:130;
  const wings=[1,-1].map(sign=>`<g transform="scale(${sign} 1)"><path class="cabin-wing-flat" d="M${w-5} ${wingY}L${w+26} ${wingY+wingDepth*.66}L${w+26} ${wingY+wingDepth}L${w-5} ${wingY+wingDepth*.73}Z"/></g>`).join('');
  const columns=(letters,xx,yy)=>[...letters].map((c,i)=>`<text class="seat-col" x="${xx(i)}" y="${yy}">${c}</text>`).join('');
  const band=(yy,label)=>`<g class="cabin-divider" transform="translate(0 ${yy})"><path d="M-${w-12} 0H-65M65 0H${w-12}"/><text y="3">${label}</text></g>`;
  const service=yy=>`<g class="cabin-service-flat" transform="translate(0 ${yy})"><text x="${-w+38}" y="3">WC</text><text x="${w-38}" y="3">SERVIÇO</text></g>`;
  const gates=exitRows.map(r=>`<g class="exit-band cabin-exit-flat" transform="translate(0 ${y(r)-30})"><path d="M-${w-4} 0H-60M60 0H${w-4}"/><text y="3">SAÍDA DE EMERGÊNCIA</text><path class="exit-door" d="M-${w} -5v10M${w} -5v10"/></g>`).join('');
  const first=assigned(passenger)||seats.find(s=>s.state==='available')?.id;
  const firstEconomy=(m.businessRows||0)+1;
  return `<svg class="cabin-drawing type-${id}" viewBox="-${w+30} 0 ${(w+30)*2} ${h+9}" role="group" aria-label="Mapa de assentos de ${m.name}">
    <g aria-hidden="true">${wings}<path class="cabin-hull-flat" d="${hull}"/>
    <text class="cabin-front-label" y="${nose*.65}">FRENTE DA AERONAVE</text>${service(nose+5)}${service(end+7)}
    ${m.businessRows?band(y(1)-54,'EXECUTIVA')+columns(m.businessLetters,bx,y(1)-33)+band(y(firstEconomy)-53,'ECONÔMICA')+columns(m.letters,x,y(firstEconomy)-28):band(y(1)-35,'ECONÔMICA')+columns(m.letters,x,y(1)-19)}
    ${gates}${Array.from({length:m.rows},(_,i)=>`<text class="row-num" y="${y(i+1)+4}">${i+1}</text>`).join('')}
    <text class="cabin-front-label" y="${end+tail*.45}">FUNDO DA AERONAVE</text></g>
    ${seats.map(s=>seatGlyph(s,s.category==='business'?bx(s.col):x(s.col),y(s.row),first)).join('')}</svg>`;
}
  function amount(){
    const {beneficio,passagens,adicionais,total}=precificacao.resumo(search,flight);
    const ground=transporteCore.quote(transporte.selected(search,flight));
    return `${beneficio.economia?beneficios.detalhe(beneficio):'<div><span>Passagens</span><b>'+money(passagens)+'</b></div>'}<div><span>Escolha de assentos</span><b>${money(adicionais)}</b></div>${ground.subtotal?'<div><span>Transporte terrestre</span><b>'+money(ground.subtotal/100)+'</b></div><div><span>Desconto do transporte</span><b>− '+money(ground.discount/100)+'</b></div>':''}<div class="seat-grand"><strong>Total da viagem</strong><strong>${money((Math.round(total*100)+ground.total)/100)}</strong></div>`;
  }
  function roster(){
    const p=partyFor(search);
    return Array.from({length:seatCount(search)},(_,i)=>{
      const s=find(assigned(i));
      return `<div class="person-row" data-active="${i===passenger}"><button type="button" data-seat-person="${i}" aria-pressed="${i===passenger}">
        <b class="seat-badge">${s?s.id:'—'}</b><span>${i===passenger?'<small class="person-active">Selecionando para</small>':''}<strong>${person(i)}</strong><small>${s?seatTypes[s.category].label+' · '+s.position:'Assento a escolher'}${i<p.infants?' · Com bebê de colo':''}</small>${s?'<small class="person-fee">'+cost(s.fee)+'</small>':''}</span></button>
        ${s?`<button type="button" class="seat-erase" data-seat-remove="${i}" aria-label="Remover ${s.id} de ${person(i)}">×</button>`:''}</div>`;
    }).join('');
  }
  function nextLabel(){
    if(legIndex+1<bookingLegs(flight).length)return 'Próximo voo';
    return bookingLegs(flight).some(l=>l.seats?.some(Boolean))?'Continuar':'Continuar sem escolher';
  }
  function side(){
    const p=partyFor(search),l=leg();
    return `<h2>Passageiros</h2><p class="side-leg">${l.from} → ${l.to} · ${l.departure} – ${arrivalLabel(l)}</p><div class="seat-roster">${roster()}</div>${p.infants?'<p class="seat-infants">Bebês de colo viajam sem assento próprio.</p>':''}
      <div class="seat-bill">${amount()}</div><button type="button" class="primary seat-next" data-seat-next>${nextLabel()} <i aria-hidden="true">→</i></button>
      ${legIndex+1<bookingLegs(flight).length?'<button type="button" class="seat-later" data-seat-finish>Escolher os demais assentos depois</button>':''}<p class="seat-note">Você pode deixar lugares em aberto para depois, sem custo nesta etapa.</p>`;
  }
  let sideObserver=null;
  function syncStickySummary(){
    const el=root();if(!el)return;
    const total=el.querySelector('.seat-bill .seat-grand strong:last-child')?.textContent;
    const mini=el.querySelector('.seat-compact-price strong');
    if(mini&&total)mini.textContent=total;
  }
  function watchStickySummary(){
    sideObserver?.disconnect();
    const el=root(),side=el?.querySelector('.seat-side');if(!side)return;
    const measure=()=>{
      if(root()!==el){sideObserver?.disconnect();return}
      side.style.setProperty('--seat-summary-height',Math.ceil(side.getBoundingClientRect().height)+'px');
    };
    measure();syncStickySummary();
    if(typeof ResizeObserver!=='undefined'){sideObserver=new ResizeObserver(measure);sideObserver.observe(side)}
  }
  function page(){
    leaving=false;openCategory='extra';activate(0);
    queueMicrotask(watchStickySummary);
    return `<div class="wrap sub seat-page"><header class="seat-heading"><div><a class="crumb" href="#voos">← Voltar aos voos</a><h1>Escolha seus assentos</h1><p class="seat-subtitle">Selecione um lugar para cada passageiro e trecho da sua viagem.</p></div></header>
      <nav class="seat-legs" aria-label="Trechos da viagem">${legTabs()}</nav>
      <div class="seat-layout"><aside class="seat-catalog" aria-label="Categorias e disponibilidade">${categories()}</aside>
      <section class="seat-map-area" aria-label="Cabine da aeronave"><div class="map-header">${mapHeader()}<div class="seat-map-status"><div class="seat-inspector" role="status">Escolhendo para <strong>${person(passenger)}</strong></div></div><div class="seat-compact-summary"><span class="seat-compact-price"><small>Total da viagem</small><strong></strong></span><button type="button" class="seat-map-next" data-seat-next>${nextLabel()} <i aria-hidden="true">→</i></button></div></div>
      <div class="seat-scroll" aria-label="Mapa da cabine. Use a rolagem da página para percorrer as fileiras. Nas poltronas, use as setas para navegar e Enter para escolher.">${diagram()}</div><div class="seat-tooltip" aria-hidden="true" hidden></div></section>
      <aside class="seat-side" aria-label="Resumo da seleção">${side()}</aside></div>
      <dialog class="exit-check" aria-labelledby="exit-title"><form method="dialog"><h2 id="exit-title">Fileira de emergência</h2><p class="exit-context"></p><p>Para ocupar este assento, o passageiro precisa ter pelo menos 15 anos, compreender as instruções da tripulação e poder ajudar sem assistência ou responsabilidades que impeçam essa atuação.</p><div><button type="button" class="primary" data-seat-accept>Confirmar elegibilidade e escolher</button><button type="button" class="seat-later" data-seat-cancel>Escolher outro lugar</button></div></form></dialog></div>`;
  }
  function say(html){root().querySelector('.seat-inspector').innerHTML=html}
  function repaint(oldSeat,newSeat,focusSelector){
    const el=root(),list=el.querySelector('.seat-roster');
    hideTooltip();el.querySelectorAll('[data-seat-leg]').forEach(b=>{b.querySelector('.leg-progress').textContent=legProgress(bookingLegs(flight)[Number(b.dataset.seatLeg)])});
    list.innerHTML=roster();
    const bill=el.querySelector('.seat-bill'),value=amount();
    if(bill.innerHTML!==value){bill.innerHTML=value;bill.querySelector('.seat-grand').animate?.([{opacity:.55},{opacity:1}],180)}
    syncStickySummary();
    el.querySelectorAll('[data-seat-next]').forEach(b=>{b.innerHTML=nextLabel()+' <i aria-hidden="true">→</i>'});
    for(const g of el.querySelectorAll('[data-chair]')){
      const s=find(g.dataset.chair),owner=(leg().seats||[]).indexOf(s.id),state=owner>=0?'selected':s.state;
      g.setAttribute('aria-disabled',String(s.state!=='available'||(owner>=0&&owner!==passenger)||(s.exit&&!exitEligible(search,passenger))));
      if(s.id!==oldSeat && s.id!==newSeat)continue;
      g.setAttribute('class','seat-glyph '+s.category+' '+state+' seat-changed');
      g.setAttribute('aria-pressed',String(owner>=0));g.setAttribute('aria-label',glyphLabel(s,owner));
      g.querySelector('.upholstery').outerHTML=chair(s.category,state);
    }
    if(focusSelector)el.querySelector(focusSelector)?.focus({preventScroll:true});
  }
  function switchLeg(i){
    if(legIndex===i)return;
    hideTooltip();activate(i);const el=root();
    el.querySelector('.seat-legs').innerHTML=legTabs();el.querySelector('.seat-catalog').innerHTML=categories();
    el.querySelector('.map-ident').outerHTML=mapHeader();el.querySelector('.seat-side').innerHTML=side();
    syncStickySummary();
    const sc=el.querySelector('.seat-scroll');sc.innerHTML=diagram();
    el.querySelectorAll('[data-seat-next]').forEach(b=>{b.innerHTML=nextLabel()+' <i aria-hidden="true">→</i>'});
    el.querySelector('.seat-legs').scrollIntoView({block:'start',behavior:'auto'});
    el.querySelector('[data-seat-leg="'+i+'"]').focus({preventScroll:true});say('Escolhendo para <strong>'+person(passenger)+'</strong>');
  }
  function saveSeat(i,s){
    const l=leg(),old=assigned(i);
    (l.seats??=[])[i]=s?.id||null;(l.exitAccepted??=[])[i]=s?.exit?s.id:null;
    if(!legIndex && outbound && !outbound.segments){outbound.seats=l.seats;outbound.exitAccepted=l.exitAccepted}
    saveSelection();
    if(s){const next=Array.from({length:seatCount(search)},(_,idx)=>idx).find(idx=>!assigned(idx));passenger=next??i}else passenger=i;
    repaint(old,s?.id,s?null:'[data-seat-person="'+i+'"]');
    say(s?`<strong>${s.id} · ${person(i)}</strong> ${seatTypes[s.category].label} · ${s.position} · ${cost(s.fee)}${passenger!==i?' · Agora escolha para '+person(passenger):''}`:'Assento removido. Escolhendo para <strong>'+person(i)+'</strong>');
  }
  function selectSeat(id){
    const s=find(id);if(!s)return;
    const owner=(leg().seats||[]).indexOf(id);
    if(owner>=0){say(`<strong>${id} · ${person(owner)}</strong> Para trocar, selecione esse passageiro e escolha outra poltrona.`);return}
    if(s.state!=='available'){say('<strong>'+id+'</strong> '+stateNames[s.state]);return}
    if(s.exit){
      if(!exitEligible(search,passenger)){say('<strong>'+id+' · Saída de emergência</strong> Escolha outra fileira para '+person(passenger)+'.');return}
      pendingExit=id;const dlg=root().querySelector('.exit-check');
      dlg.querySelector('.exit-context').textContent=id+' · '+seatTypes[s.category].label+' · '+cost(s.fee);dlg.showModal();return;
    }
    saveSeat(passenger,s);
  }
  function finish(){
    if(leaving)return;leaving=true;const el=root();el.classList.add('seat-leaving');
    setTimeout(()=>{if(root()===el)go('passageiros')},110);
  }
  function click(e){
    const btn=e.target.closest('button,[data-chair]');if(!btn||!btn.closest('.seat-page'))return;
    if(btn.hasAttribute('data-seat-category')){
      const k=btn.dataset.seatCategory;openCategory=openCategory===k?null:k;
      root().querySelectorAll('[data-seat-category]').forEach(b=>{const open=b.dataset.seatCategory===openCategory;b.setAttribute('aria-expanded',open);const fold=document.getElementById(b.getAttribute('aria-controls'));fold.setAttribute('aria-hidden',!open);fold.inert=!open});return;
    }
    if(btn.hasAttribute('data-chair')){focusSeat(btn);selectSeat(btn.dataset.chair);return}
    if(btn.hasAttribute('data-seat-cancel')){pendingExit=null;root().querySelector('.exit-check').close();return}
    if(btn.hasAttribute('data-seat-accept')){
      const s=find(pendingExit);root().querySelector('.exit-check').close();pendingExit=null;
      if(s?.exit && s.state==='available' && exitEligible(search,passenger) && !leg().seats?.includes(s.id))saveSeat(passenger,s);return;
    }
    if(btn.hasAttribute('data-seat-leg')){switchLeg(Number(btn.dataset.seatLeg));return}
    if(btn.hasAttribute('data-seat-person')){passenger=Number(btn.dataset.seatPerson);repaint(null,null,'[data-seat-person="'+passenger+'"]');say('Escolhendo para <strong>'+person(passenger)+'</strong>');return}
    if(btn.hasAttribute('data-seat-remove')){saveSeat(Number(btn.dataset.seatRemove),null);return}
    if(btn.hasAttribute('data-seat-next')&&legIndex+1<bookingLegs(flight).length){switchLeg(legIndex+1);return}
    if(btn.hasAttribute('data-seat-next')||btn.hasAttribute('data-seat-finish'))finish();
  }
  function focusSeat(g){
    root().querySelector('[data-chair][tabindex="0"]')?.setAttribute('tabindex','-1');g.setAttribute('tabindex','0');g.focus({preventScroll:true});
  }
  function key(e){
    const g=e.target.closest('[data-chair]');if(!g)return;
    const s=find(g.dataset.chair);
    if(e.key==='Enter'||e.key===' '){e.preventDefault();selectSeat(s.id);return}
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();
    const horizontal=e.key==='ArrowLeft'||e.key==='ArrowRight';
    const step=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1;
    const row=seats.filter(v=>v.row===s.row+(horizontal?0:step));
    const next=horizontal?row[s.col+step]:row.find(v=>v.id.slice(-1)===s.id.slice(-1))||row[Math.min(s.col,row.length-1)];
    if(!next)return;
    const target=root().querySelector('[data-chair="'+next.id+'"]');focusSeat(target);target.scrollIntoView({block:'nearest'});say(target.getAttribute('aria-label').replace(/&/g,'&amp;').replace(/</g,'&lt;'));
  }
  function hideTooltip(){
    const tip=root()?.querySelector('.seat-tooltip');if(tip)tip.hidden=true;
  }
  function showTooltip(g){
    const el=root(),s=find(g.dataset.chair);if(!el||!s)return;
    const area=el.querySelector('.seat-map-area'),tip=el.querySelector('.seat-tooltip'),sc=el.querySelector('.seat-scroll');
    const owner=(leg().seats||[]).indexOf(s.id);
    const status=owner>=0?'Selecionado · '+cost(s.fee):s.state!=='available'?stateNames[s.state]:s.exit&&!exitEligible(search,passenger)?'Indisponível para este passageiro':cost(s.fee);
    tip.replaceChildren();const heading=document.createElement('strong'),detail=document.createElement('span');
    heading.textContent=s.id+' · '+s.position;detail.textContent=seatTypes[s.category].label+' · '+status;
    tip.append(heading,detail);tip.hidden=false;
    const a=area.getBoundingClientRect(),b=g.getBoundingClientRect(),v=sc.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
    const visibleTop=Math.max(v.top,el.querySelector('.map-header').getBoundingClientRect().bottom,0),visibleBottom=Math.min(v.bottom,window.innerHeight);
    if(b.bottom<=visibleTop||b.top>=visibleBottom){hideTooltip();return}
    tip.style.left=Math.max(6,Math.min(a.width-w-8,b.left-a.left+(b.width-w)/2))+'px';
    const above=b.top-a.top-h-7;
    tip.style.top=Math.max(visibleTop-a.top,Math.min(above>=visibleTop-a.top?above:b.bottom-a.top+7,visibleBottom-a.top-h))+'px';
  }
  document.addEventListener('pointerover',e=>{
    if(e.pointerType==='touch')return;
    const g=e.target.closest?.('.seat-page [data-chair]');
    if(g&&(!e.relatedTarget||!(e.relatedTarget instanceof Node)||!g.contains(e.relatedTarget)))showTooltip(g);
  });
  document.addEventListener('pointerout',e=>{
    const g=e.target.closest?.('.seat-page [data-chair]');
    if(g&&(!e.relatedTarget||!(e.relatedTarget instanceof Node)||!g.contains(e.relatedTarget)))hideTooltip();
  });
  document.addEventListener('focusin',e=>{
    const g=e.target.closest?.('.seat-page [data-chair]');
    if(g?.matches(':focus-visible'))showTooltip(g);
  });
  document.addEventListener('focusout',e=>{if(e.target.closest?.('.seat-page [data-chair]'))hideTooltip()});
  document.addEventListener('scroll',()=>{if(root())hideTooltip()},true);
  return {page,click,key};
})();
