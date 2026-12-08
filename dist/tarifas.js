'use strict';
const experienciaExecutiva={
  antes:['Check-in exclusivo','Acesso à sala VIP','Embarque prioritário'],
  durante:['Poltrona reclinável com divisória','Apoio para as pernas','Mesa individual e entrada USB','Bebida de boas-vindas','Escolha de prato em voos longos','Tela individual com filmes e séries','Fones com cancelamento de ruído para uso durante o voo'],
  apos:['Entrega prioritária da bagagem']
};
const familiasTarifarias={
  'Básica':{percentual:100,bagagem:0,inclui:[],beneficios:['Item pessoal e bagagem de mão'],condicoes:['Bagagem despachada à parte','Seleção antecipada de assento paga','Remarcação com taxa']},
  Standard:{percentual:115,bagagem:1,inclui:['standard'],beneficios:['Item pessoal e bagagem de mão','1 bagagem despachada de 23 kg','Escolha de assento padrão'],condicoes:['Fileiras dianteiras e Mais espaço à parte','Remarcação com taxa']},
  Flex:{percentual:130,bagagem:1,inclui:['standard','preferred'],beneficios:['Item pessoal e bagagem de mão','1 bagagem despachada de 23 kg','Assento padrão ou nas fileiras dianteiras','Remarcação sem taxa','Possibilidade de reembolso antes do voo'],condicoes:['Assentos Mais espaço à parte','Eventual diferença tarifária na remarcação']},
  Executiva:{percentual:200,bagagem:2,inclui:['business'],beneficios:['Seleção de assento executivo','2 bagagens despachadas de 23 kg',...experienciaExecutiva.antes,...experienciaExecutiva.durante,...experienciaExecutiva.apos],condicoes:['Escolha de prato disponível apenas nos voos longos']}
};
function farePerSeat(total,lugares){return Math.round(Math.round(total*100)/Math.max(1,lugares))/100}
const farePresentation={
  'Básica':{tag:'Mais econômica',description:'O essencial para a sua viagem.',style:'basic'},
  Standard:{tag:'Recomendada',description:'Equilíbrio entre preço e conforto.',style:'standard'},
  Flex:{tag:'Mais flexível',description:'Mais liberdade para mudar seus planos.',style:'flex'},
  Executiva:{tag:'Experiência premium',description:'Mais conforto e exclusividade.',style:'executive'}
};
function compararVoos(f,i,back=false){
  const lugares=seatCount(search),disponiveis=f.tarifas.filter(t=>t.lugares>=lugares);
  const cotar=t=>beneficios.tarifa(search,t,back?outbound:null);
  const melhor=disponiveis.map(cotar).sort((a,b)=>a.final-b.final)[0];
  const menor=melhor?farePerSeat(melhor.final,lugares):null;
  const lista=(itens,kind='included')=>'<ul class="fare-feature-list '+kind+'">'+itens.map(v=>'<li><span class="fare-feature-icon" aria-hidden="true">'+(kind==='included'?'✓':'–')+'</span><span>'+v+'</span></li>').join('')+'</ul>';
  const opcoes=f.tarifas.map((t,j)=>{
    const info=familiasTarifarias[t.nome],executiva=t.nome==='Executiva',presentation=farePresentation[t.nome];
    const b=cotar(t),unit=farePerSeat(b.final,lugares),available=t.lugares>=lugares;
    return `<section class="fare-column fare-${presentation.style} ${executiva?'business-fare':''} ${available?'':'fare-unavailable'}">
      <div class="fare-card-heading"><span class="fare-card-tag">${presentation.tag}</span><h3>${t.nome}</h3><p>${presentation.description}</p></div>
      <div class="fare-card-price">${b.economia?`<s>${money(t.valor)}</s>`:''}<strong class="fare-unit">${money(unit)}</strong><small>${b.economia?'Preço médio por passageiro com assento':'Por passageiro com assento'}</small></div>
      <div class="fare-card-totals"><span>${lugares>1||search.count>1?'Total do grupo':'Total das passagens'}</span><strong>${money(b.final)}</strong></div>
      ${b.economia?`<details class="fare-discount-details"><summary><span>${b.plano?'Varion '+b.plano+' · '+b.percentual+'%':'Desconto aplicado'}</span><strong>− ${money(b.economia)}</strong></summary>${beneficios.detalhe(b)}</details>`:''}
      <div class="fare-features"><h4>Incluído</h4>${executiva?lista(['Assento executivo reclinável com divisória','Check-in exclusivo e sala VIP','Embarque e bagagem prioritários','2 bagagens despachadas de 23 kg'])+'<details class="fare-more"><summary>Todos os benefícios</summary>'+lista(info.beneficios)+'</details>':lista(info.beneficios)}</div>
      <div class="fare-conditions"><h4>Condições</h4>${lista(info.condicoes,'conditions')}</div>
      <button class="primary" data-fare="${i}-${j}" ${available?'':'disabled'}>${available?'Selecionar '+t.nome:'Sem lugares para o grupo'}</button></section>`;
  }).join('');
  const stops=Math.max(0,(f.segments?.length??1)-1);
  const tipo=stops?(stops===1?'1 conexão':stops+' conexões'):'Direto';
  const connections=stops?f.segments.slice(0,-1).map(l=>l.to):[];
  const detail=stops?`<details class="connection-detail"><summary><span>${icon('fly')} <span>Ver conexão</span> <small>${connections.join(' · ')}</small></span><i aria-hidden="true">⌄</i></summary><div class="connection-timeline">${f.segments.map((leg,index)=>
    (index?`<div class="connection-wait"><span class="connection-clock">${icon('calendar')}</span><div><strong>Tempo de conexão</strong><small>${city(leg.from)} · ${duration((leg.start-f.segments[index-1].end)/60000)}</small></div></div>`:'')+
    `<div class="connection-leg"><div class="connection-leg-meta"><b>${leg.number}</b><span>${frota[leg.aircraft].name}</span></div><div class="connection-route"><div><strong>${leg.departure} <span>${leg.from}</span></strong><small>${city(leg.from)} · ${dateText(leg.date)}</small></div><span class="connection-line" aria-hidden="true"></span><div><strong>${leg.arrival} <span>${leg.to}</span></strong><small>${city(leg.to)} · ${dateText(leg.arrivalDate||leg.date)}</small></div></div></div>`).join('')}</div></details>`:'';
  return `<article class="fare-flight"><button class="flight-toggle" type="button" data-compare="${i}" aria-haspopup="dialog" aria-expanded="false" aria-controls="fares-${i}">
    <span class="flight-meta"><span class="flight-kind ${stops?'flight-kind-connection':'flight-kind-direct'}">${tipo}</span><b>${f.number}</b><span class="flight-aircraft">${stops?f.segments.slice(0,-1).map(l=>city(l.to)).join(' → '):frota[f.aircraft].name+' · '+f.capacity+' assentos'}</span></span>
    <span class="fare-itinerary"><span class="fare-endpoint"><strong>${f.departure}</strong><b>${f.from}</b><small>${city(f.from)}</small></span><span class="fare-line"><small>${duration(f.minutes)}</small><span class="fare-track" aria-hidden="true"><i></i>${connections.map(()=>'<i class="fare-stop"></i>').join('')}${icon('fly')}<i></i></span><small>${stops?connections.join(' · '):'Direto'}</small></span><span class="fare-endpoint fare-arrival"><span class="fare-arrival-time"><strong>${f.arrival}</strong>${f.arrivalDate && f.arrivalDate>f.date?'<span class="fare-next-day" aria-label="Chegada no dia seguinte">+1 dia</span>':''}</span><b>${f.to}</b><small>${city(f.to)}</small></span></span>
    <span class="fare-low"><small>${menor===null?'Disponibilidade':'Por pessoa a partir de'}</small><b>${menor===null?'Grupo sem opção':money(menor)}</b>${melhor?.plano?`<small class="fare-benefit-label">Varion ${melhor.plano} · ${melhor.percentual}%</small>`:''}<span class="fare-compare">Comparar tarifas</span></span></button>
    ${detail}<dialog id="fares-${i}" class="fare-dialog" data-fare-count="${f.tarifas.length}" style="--fare-count:${f.tarifas.length}" aria-labelledby="fare-title-${i}"><div class="fare-dialog-shell"><div class="fare-dialog-heading"><div><span class="fare-dialog-kicker">${back?'Voo de volta':'Voo de ida'} · ${tipo}</span><h2 id="fare-title-${i}">Escolha sua tarifa</h2><p>${city(f.from)} (${f.from}) → ${city(f.to)} (${f.to}) · ${dateText(f.date)} · ${f.departure} – ${f.arrival}</p></div><button class="fare-dialog-close" type="button" data-fare-close aria-label="Fechar comparação" autofocus>×</button></div><div class="fare-dialog-nav" aria-label="Navegar entre tarifas">${f.tarifas.map((t,j)=>`<button type="button" data-fare-jump="${j}">${t.nome}</button>`).join('')}</div><div class="fare-dialog-scroll"><div class="fare-matrix">${opcoes}</div></div></div></dialog></article>`;
}
function abrirComparacao(btn){
  const dialog=document.getElementById(btn.getAttribute('aria-controls'));
  if(!dialog || dialog.open)return;
  const scroll=dialog.querySelector('.fare-dialog-scroll');
  if(!dialog.dataset.bound){
    dialog.dataset.bound='true';
    let backdropStart=false;
    dialog.addEventListener('pointerdown',e=>{backdropStart=e.target===dialog});
    dialog.addEventListener('click',e=>{
      const target=e.target.closest('button');
      if((e.target===dialog && backdropStart)||target?.hasAttribute('data-fare-close')){dialog.close();return}
      if(target?.hasAttribute('data-fare-jump')){
        const card=dialog.querySelectorAll('.fare-column')[Number(target.dataset.fareJump)];
        if(card)scroll.scrollTo({left:scroll.scrollLeft+card.getBoundingClientRect().left-scroll.getBoundingClientRect().left-12,top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
        return;
      }
      // Keep the existing delegated data-fare handler in app.js responsible for booking.
      if(target?.hasAttribute('data-fare')&&!target.disabled)dialog.close();
    });
    dialog.addEventListener('close',()=>{
      if(dialog.open)return;
      btn.setAttribute('aria-expanded','false');
    });
  }
  dialog.showModal();
  btn.setAttribute('aria-expanded','true');
  scroll.scrollTo({left:0,top:0,behavior:'instant'});
}
function paginaExecutiva(){
  return `<div class="wrap sub exec-page"><a class="crumb" href="#servicos">← Serviços</a>
    <div class="exec-hero"><div><p>Boeing 737 MAX 8</p><h1>Classe executiva</h1><p>Doze poltronas em três fileiras de dois pares. Escolha janela ou corredor e encontre seu espaço a bordo.</p><a href="#buscar">Buscar voos <span aria-hidden="true">↗</span></a></div><img src="assets/cabine-executiva.webp" alt="Ilustração de poltronas executivas lado a lado, com divisória e luz natural da janela"></div>
    <div class="exec-moments">${[['Antes do voo',experienciaExecutiva.antes],['Durante o voo',experienciaExecutiva.durante],['Após o voo',experienciaExecutiva.apos]].map(([nome,itens])=>`<section><h2>${nome}</h2><ul>${itens.map(v=>'<li>'+v+'</li>').join('')}</ul></section>`).join('')}</div>
    <p class="exec-note">A Executiva é exclusiva dos voos operados pelo Boeing 737 MAX 8. A escolha da poltrona na cabine executiva está incluída na tarifa.</p></div>`;
}
