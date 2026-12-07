'use strict';
const checkin=(function(){
 'use strict';
 const validCode=s=>/^[A-Z0-9]{6}$/.test(s);
 const eligible=(leg,now=Date.now())=>Number.isFinite(leg.start)&&leg.start>now;
 const stored=(r,i)=>r.checkin?.legs?.[i]||{};
 function allocate(leg,count,existing,pool,blocked=[]){
   const used=new Set([...blocked,...(leg.seats||[]).filter(Boolean),...Object.values(existing).map(x=>x.seat).filter(Boolean)]);
   const seats=Array.from({length:count},(_,i)=>existing[i]?.seat||leg.seats?.[i]||null);
   const candidates=pool.filter(s=>s.state==='available'&&!s.exit&&(s.category==='standard'||(leg.fare==='Executiva'&&s.category==='business')));
   for(let i=0;i<count;i++)if(!seats[i]){const s=candidates.find(s=>!used.has(s.id));if(!s)throw Error('Não há assentos disponíveis para concluir o check-in deste trecho.');seats[i]=s.id;used.add(s.id)}
   return seats;
 }
 function record(code){try{const r=validCode(code)&&getRecord(code);return r&&!r.groundOnly&&r.flight&&r.query&&Array.isArray(r.names)&&r.names.length?r:null}catch{return null}}
 const e=s=>esc(s);
 const arrow=()=>icon('arrowRight');
 const step=(n,title,active)=>`<span class="ci-step ${active?'ci-current':''}"><b>${n}</b><span>${title}</span></span>`;
 const steps=n=>`<div class="ci-steps" aria-label="Etapas">${step(1,'Localizar reserva',n===1)}${step(2,'Confirmar passageiros',n===2)}${step(3,'Cartão de embarque',n===3)}</div>`;
 const note='Check-in e cartões de embarque são simulados, sem validade para viagens reais.';
 function frame(body,n){return `<div class="wrap sub ci-page"><a class="crumb" href="#inicio">Início</a><div class="ci-heading"><div><span class="ci-kicker">VARION AIRLINES · CHECK-IN DIGITAL</span><h1>Seu embarque começa aqui.</h1><p>Confirme sua presença no voo e tenha seu cartão de embarque à mão.</p></div><div class="ci-hero-art" aria-hidden="true">${icon('ticket')}<i></i>${icon('fly')}</div></div>${steps(n)}${body}<p class="ci-note">${note}</p></div>`}
 function lookup(){
   let trips=[];try{const p=contas.current();if(p)trips=contas.trips(p.id).filter(r=>!r.groundOnly&&r.flight&&bookingLegs(r.flight).some(l=>eligible(l)||Object.keys(r.checkin?.legs||{}).length))}catch{}
   return frame(`<div class="ci-layout"><section class="ci-card"><span class="ci-kicker">ETAPA 01</span><h2>Encontre sua viagem</h2><p>Informe os dados da reserva feita neste navegador.</p><form id="ci-lookup"><label class="formfield">Código da reserva<input name="code" required maxlength="6" minlength="6" pattern="[A-Za-z0-9]{6}" placeholder="Ex.: VR7K3P" autocapitalize="characters" autocomplete="off" spellcheck="false"></label><label class="formfield">Último sobrenome fictício<input name="last" required maxlength="90" placeholder="Ex.: Silva" autocomplete="off"></label><button class="primary" type="submit">Localizar reserva ${arrow()}</button><p id="ci-status" role="alert" class="ci-error"></p></form>${trips.length?`<div class="ci-own"><h3>Suas viagens</h3>${trips.map(r=>`<a href="#check-in/${e(r.code)}"><span><strong>${e(r.query.from)} → ${e(r.query.to)}</strong><small>${e(dateText(r.query.date))} · ${e(r.code)}</small></span>${arrow()}</a>`).join('')}</div>`:''}<a class="ci-subtle" href="#reservas">Não encontrou seu código? Consulte suas viagens.</a></section><aside class="ci-guide"><div class="ci-guide-icon">${icon('ticket')}</div><h2>Embarque sem complicações</h2><ol><li><b>Encontre sua reserva</b><span>Use o código de seis caracteres e o sobrenome.</span></li><li><b>Confirme os passageiros</b><span>Selecione as pessoas e o trecho da viagem.</span></li><li><b>Tenha seu cartão em mãos</b><span>Visualize ou imprima seu cartão demonstrativo.</span></li></ol><div class="ci-info">Nesta simulação, o check-in pode ser feito em qualquer voo futuro, até a partida.</div></aside></div>`,1);
 }
 function cards(r,legs){
   return legs.flatMap((leg,i)=>Object.entries(stored(r,i)).filter(([p,v])=>/^\d+$/.test(p)&&r.names[Number(p)]&&v?.at).map(([p,v])=>{
     const infant=Number(p)>=seatCount(r.query);
     return `<article class="ci-pass"><div class="ci-pass-top"><span class="ci-pass-brand"><img src="assets/marca.png" alt=""><img src="assets/nome.png" alt="VARION"></span><span>Cartão de embarque<br><small>DEMONSTRATIVO</small></span></div><div class="ci-pass-body"><div class="ci-pass-route"><div><strong>${e(leg.from)}</strong><small>${e(city(leg.from))}</small></div>${icon('fly')}<div><strong>${e(leg.to)}</strong><small>${e(city(leg.to))}</small></div></div><dl><div class="ci-pass-name"><dt>Passageiro</dt><dd>${e(r.names[p])}</dd></div><div><dt>Voo</dt><dd>${e(leg.number)}</dd></div><div><dt>Data</dt><dd>${e(dateText(leg.date))}</dd></div><div><dt>Partida</dt><dd>${e(leg.departure)}</dd></div><div><dt>Assento</dt><dd>${infant?'Bebê de colo':e(v.seat||'—')}</dd></div><div><dt>Tarifa</dt><dd>${e(leg.fare||'—')}</dd></div><div><dt>Portão</dt><dd>A definir</dd></div></dl></div><div class="ci-pass-stub"><div><small>Localizador</small><strong>${e(r.code)}</strong></div><div><small>Trecho ${i+1}</small><strong>${e(legDirection(r.flight,i))}</strong></div><span>✓ Check-in confirmado</span></div><p class="ci-watermark">SEM VALIDADE PARA EMBARQUE REAL</p></article>`;
   })).join('');
 }
 function page(code){
   code=String(code||'').toUpperCase();const r=record(code);if(!r||!contas.canView(r))return lookup();
   const legs=bookingLegs(r.flight),count=seatCount(r.query);
   const passes=cards(r,legs);
   const segments=legs.map((leg,i)=>{
     const done=stored(r,i),open=eligible(leg)&&r.scene!=='Em andamento'&&r.scene!=='Concluída';
     const complete=r.names.every((_,p)=>!!done[p]?.at);
     return `<section class="ci-segment"><div class="ci-segment-head"><div><span class="ci-kicker">${e(legDirection(r.flight,i))} · Trecho ${i+1} · ${e(leg.number)}</span><h3>${e(city(leg.from))} <span>→</span> ${e(city(leg.to))}</h3><p>${e(dateText(leg.date))} · ${e(leg.departure)} – ${e(leg.arrival)}</p></div><span class="ci-badge ${complete?'ci-done':open?'ci-ready':''}">${complete?'Concluído':open?'Disponível':'Encerrado'}</span></div><div class="ci-passengers">${r.names.map((name,p)=>{const checked=!!done[p]?.at;const seat=done[p]?.seat||leg.seats?.[p];return `<label class="ci-person"><input type="checkbox" name="pick" value="${i}:${p}" ${checked||!open?'disabled': 'checked'}><span><strong>${e(name)}</strong><small>${e(travelerTitle(r.query,p))} · ${p>=count?'Bebê de colo':seat?e(seat):'Assento automático'}</small></span>${checked?'<span class="ci-done-text">✓ Confirmado</span>':''}</label>`}).join('')}</div></section>`;
   }).join('');
   const available=legs.some((leg,i)=>eligible(leg)&&!['Em andamento','Concluída'].includes(r.scene)&&r.names.some((_,p)=>!stored(r,i)[p]?.at));
   return frame(`<div class="ci-layout ci-trip-layout"><section class="ci-card"><div class="ci-card-title"><div><span class="ci-kicker">ETAPA 02</span><h2>Confirme os passageiros</h2></div><div class="ci-code"><small>Reserva</small><strong>${e(r.code)}</strong></div></div><p>Escolha quem fará check-in em cada trecho. Assentos já selecionados serão mantidos.</p><form id="ci-confirm" data-code="${e(r.code)}">${segments}${available?`<label class="ci-agree"><input type="checkbox" name="agree" required><span>Conferi os passageiros e os dados do voo e confirmo o check-in demonstrativo.</span></label><button class="primary" type="submit">Confirmar check-in ${arrow()}</button>`:'<p class="ci-info">Não há passageiros pendentes em trechos disponíveis.</p>'}<p id="ci-status" class="ci-error" role="alert"></p></form></section><aside class="ci-guide"><div class="ci-guide-icon">${icon('bag')}</div><h2>Antes de embarcar</h2><p>Confira o horário local de partida e os dados da sua reserva.</p><p>Se não escolheu assento, a VARION atribuirá um lugar disponível, sem cobrança adicional nesta simulação.</p><p>Bebês de colo devem estar acompanhados pelo adulto responsável.</p><a href="#reserva/${e(r.code)}">Ver detalhes da reserva →</a><a href="#check-in">Consultar outra reserva →</a></aside></div>${passes?`<section class="ci-cards" id="ci-cards"><div class="ci-card-title"><div><span class="ci-kicker">ETAPA 03</span><h2>Seus cartões de embarque</h2><p>Check-in confirmado. Você pode imprimir ou salvar como PDF pelo navegador.</p></div><button type="button" class="secondary" data-ci-print>Imprimir / salvar PDF</button></div><div class="ci-card-grid">${passes}</div></section>`:''}`,passes&&!available?3:2);
 }
 function error(form,msg){const el=form.querySelector('#ci-status');if(el)el.textContent=msg}
 function otherSeats(r,leg){
   const used=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k?.startsWith(storagePrefix)||k===storagePrefix+r.code)continue;const other=JSON.parse(localStorage.getItem(k));if(!other?.flight||other.groundOnly)continue;bookingLegs(other.flight).forEach((l,j)=>{if(l.number===leg.number&&l.date===leg.date&&l.from===leg.from&&l.to===leg.to){used.push(...(l.seats||[]).filter(Boolean),...Object.values(stored(other,j)).map(x=>x.seat).filter(Boolean))}})}}catch{}return used;
 }
 async function submit(form){
   const fd=new FormData(form);
   if(form.id==='ci-lookup'){
     const code=String(fd.get('code')||'').trim().toUpperCase(),r=record(code);
     try{if(!r||!contas.match(r,String(fd.get('last')||'').trim()))throw Error('Reserva não encontrada. Confira o código e o sobrenome no navegador da compra.');contas.allow(code);go('check-in/'+code)}catch(err){error(form,err.message)}return;
   }
   const picks=fd.getAll('pick').filter(s=>/^\d+:\d+$/.test(s));
   if(!picks.length){error(form,'Selecione pelo menos um passageiro para continuar.');return}
   if(fd.get('agree')!=='on'){error(form,'Confirme os dados antes de continuar.');return}
   const button=form.querySelector('[type=submit]');if(button)button.disabled=true;
   try{
     await cliente.exclusive(()=>{
       const r=record(form.dataset.code);if(!r||!contas.canView(r))throw Error('Localize sua reserva novamente.');
       const legs=bookingLegs(r.flight),count=seatCount(r.query);
       if(['Em andamento','Concluída'].includes(r.scene))throw Error('O check-in deste voo está encerrado.');
       r.checkin=r.checkin?.legs? r.checkin:{version:1,legs:{}};
       for(const [i,leg] of legs.entries()){
         const selected=[...new Set(picks.filter(s=>s.split(':')[0]===String(i)).map(s=>Number(s.split(':')[1])))];
         if(!selected.length)continue;
         if(!eligible(leg)||selected.some(p=>p<0||p>=r.names.length))throw Error('Este trecho não está mais disponível.');
         const done=stored(r,i);
         for(const p of selected.filter(p=>p>=count))if(!done[p-count]?.at&&!selected.includes(p-count))throw Error('Selecione também o adulto responsável pelo bebê de colo.');
         const seats=allocate(leg,count,done,cabinSeats(leg),otherSeats(r,leg));
         for(const p of selected)if(!done[p]?.at)done[p]={seat:p<count?seats[p]:null,at:new Date().toISOString()};
         r.checkin.legs[i]=done;
       }
       localStorage.setItem(storagePrefix+r.code,JSON.stringify(r));
     });
     if(form.isConnected){render();const target=document.getElementById('ci-cards');if(target){target.setAttribute('tabindex','-1');target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});target.focus({preventScroll:true})}}
   }catch(err){error(form,err.message||'Não foi possível salvar o check-in. Tente novamente.');if(button)button.disabled=false}
 }
 function link(r){const done=Object.values(r.checkin?.legs||{}).some(x=>Object.keys(x).length);return `<div class="ci-reservation-link"><div><strong>${done?'Cartão de embarque':'Check-in digital'}</strong><p>${done?'Consulte os cartões de embarque ou finalize outros trechos.':'Confirme os passageiros e obtenha seu cartão de embarque.'}</p></div><a class="primary" href="#check-in/${e(r.code)}">${done?'Ver cartões':'Fazer check-in'} ${arrow()}</a></div>`}
 if(typeof document!=='undefined')document.addEventListener('click',event=>{if(event.target.closest('[data-ci-print]'))window.print()});
 return {page,submit,link,eligible,allocate,validCode};
})();
