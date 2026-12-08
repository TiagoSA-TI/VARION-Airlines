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
 const step=(n,title,current)=>`<span class="ci-step ${n===current?'ci-current':n<current?'ci-step-done':''}" ${n===current?'aria-current="step"':''}><b>${n<current?'✓':n}</b><span>${title}</span></span>`;
 const steps=n=>`<div class="ci-steps" aria-label="Etapas">${step(1,'Reserva',n)}${step(2,'Passageiros',n)}${step(3,'Cartões de embarque',n)}</div>`;
 const note='Projeto acadêmico · Sem validade para embarque real.';
 function frame(body,n){return `<div class="wrap sub ci-page"><a class="crumb" href="#inicio">Início</a><div class="ci-heading"><div><span class="ci-kicker">VARION AIRLINES · CHECK-IN DIGITAL</span><h1>Check-in digital</h1><p>Confirme os passageiros e acesse seus cartões de embarque.</p></div><div class="ci-hero-art" aria-hidden="true">${icon('ticket')}<i></i>${icon('fly')}</div></div>${steps(n)}${body}<p class="ci-note">${note}</p></div>`}
 function lookup(){
   const p=contas.current();
   let trips=[];try{if(p)trips=contas.trips(p.id).filter(r=>!r.groundOnly&&r.flight&&r.query&&Array.isArray(r.names)&&bookingLegs(r.flight).some(l=>eligible(l)||Object.keys(r.checkin?.legs||{}).length)).sort((a,b)=>a.flight.start-b.flight.start)}catch{}
   const lookupForm=`<form id="ci-lookup"><label class="formfield">Código da reserva<input name="code" required maxlength="6" minlength="6" pattern="[A-Za-z0-9]{6}" placeholder="Ex.: VR7K3P" autocapitalize="characters" autocomplete="off" spellcheck="false"></label><label class="formfield">Último sobrenome<input name="last" required maxlength="90" placeholder="Ex.: Silva" autocomplete="off"></label><button class="primary" type="submit">Localizar reserva ${arrow()}</button><p id="ci-status" role="alert" class="ci-error"></p></form>`;
   const own=trips.map(r=>{
     const legs=bookingLegs(r.flight),pending=!['Em andamento','Concluída'].includes(r.scene)&&legs.some((l,i)=>eligible(l)&&r.names.some((_,j)=>!stored(r,i)[j]?.at));
     return `<a class="ci-own-trip" href="#check-in/${e(r.code)}"><div><span class="ci-own-status">${pending?'Check-in disponível':'Consultar check-in'}</span><strong>${e(city(r.query.from))} → ${e(city(r.query.to))}</strong><small>${e(dateText(r.query.date))} · ${e(r.code)}</small></div><span class="ci-own-arrow">${arrow()}</span></a>`;
   }).join('');
   return frame(`<div class="ci-layout"><section class="ci-card">${p?`<h2>Suas viagens</h2><p>Selecione uma reserva da sua conta.</p>${own?'<div class="ci-own ci-own-list">'+own+'</div>':'<div class="ci-empty"><p>Nenhuma viagem disponível para check-in.</p><a class="secondary" href="#reservas">Minhas reservas ${arrow()}</a></div>'}<details class="ci-other"><summary>Consultar outra reserva</summary>${lookupForm}</details>`:`<h2>Encontre sua reserva</h2><p>Informe o localizador e o sobrenome do passageiro.</p>${lookupForm}<a class="ci-subtle" href="#reservas">Acessar minhas reservas</a>`}</section><aside class="ci-guide"><div class="ci-guide-icon">${icon('ticket')}</div><h2>Prepare seu embarque</h2><ol><li><b>Escolha sua reserva</b><span>Acesse sua viagem pelo localizador ou pela sua conta.</span></li><li><b>Confirme os passageiros</b><span>Confira os trechos e os assentos.</span></li><li><b>Acesse os cartões</b><span>Visualize, imprima ou salve seus cartões de embarque.</span></li></ol></aside></div>`,1);
 }
 function cards(r,legs){
   return legs.flatMap((leg,i)=>Object.entries(stored(r,i)).filter(([p,v])=>/^\d+$/.test(p)&&r.names[Number(p)]&&v?.at).map(([p,v])=>{
     const infant=Number(p)>=seatCount(r.query);
     return `<article class="ci-pass"><div class="ci-pass-top"><span class="ci-pass-brand"><img src="assets/marca.png" alt=""><img src="assets/nome.png" alt="VARION"></span><span>Cartão de embarque</span></div><div class="ci-pass-body"><div class="ci-pass-route"><div><strong>${e(leg.from)}</strong><small>${e(city(leg.from))}</small></div>${icon('fly')}<div><strong>${e(leg.to)}</strong><small>${e(city(leg.to))}</small></div></div><dl><div class="ci-pass-name"><dt>Passageiro</dt><dd>${e(r.names[p])}</dd></div><div><dt>Voo</dt><dd>${e(leg.number)}</dd></div><div><dt>Data</dt><dd>${e(dateText(leg.date))}</dd></div><div><dt>Partida</dt><dd>${e(leg.departure)}</dd></div><div><dt>Assento</dt><dd>${infant?'Bebê de colo':e(v.seat||'—')}</dd></div><div><dt>Tarifa</dt><dd>${e(leg.fare||'—')}</dd></div><div><dt>Portão</dt><dd>A definir</dd></div></dl></div><div class="ci-pass-stub"><div><small>Localizador</small><strong>${e(r.code)}</strong></div><div><small>Trecho ${i+1}</small><strong>${e(legDirection(r.flight,i))}</strong></div><span>✓ Check-in confirmado</span></div><p class="ci-watermark">PROJETO ACADÊMICO · SEM VALIDADE PARA EMBARQUE REAL</p></article>`;
   })).join('');
 }
 function page(code){
   code=String(code||'').toUpperCase();const r=record(code);if(!r||!contas.canView(r))return lookup();
   const legs=bookingLegs(r.flight),count=seatCount(r.query);
   const passes=cards(r,legs);
   const available=legs.some((leg,i)=>eligible(leg)&&!['Em andamento','Concluída'].includes(r.scene)&&r.names.some((_,p)=>!stored(r,i)[p]?.at));
   const pendingCount=legs.reduce((sum,leg,i)=>sum+(eligible(leg)&&!['Em andamento','Concluída'].includes(r.scene)?r.names.filter((_,p)=>!stored(r,i)[p]?.at).length:0),0);
   const segments=legs.map((leg,i)=>{
     const done=stored(r,i),open=eligible(leg)&&!['Em andamento','Concluída'].includes(r.scene);
     const complete=r.names.every((_,p)=>!!done[p]?.at);
     return `<section class="ci-segment"><div class="ci-segment-head"><div class="ci-segment-route"><span class="ci-kicker">${e(legDirection(r.flight,i))} · ${e(leg.number)}</span><div class="ci-route-codes"><strong>${e(leg.from)}</strong>${icon('fly')}<strong>${e(leg.to)}</strong></div><h3>${e(city(leg.from))} → ${e(city(leg.to))}</h3><p>${e(dateText(leg.date))} · ${e(leg.departure)} – ${e(arrivalLabel(leg))}</p></div><span class="ci-badge ${complete?'ci-done':open?'ci-ready':''}">${complete?'Concluído':open?'Disponível':'Encerrado'}</span></div>
       ${open&&!complete?`<div class="ci-segment-select"><button type="button" data-ci-select-all>Selecionar todos</button><button type="button" data-ci-clear>Limpar seleção</button></div>`:''}
       <div class="ci-passengers">${r.names.map((name,p)=>{const checked=!!done[p]?.at;const seat=done[p]?.seat||leg.seats?.[p];return `<label class="ci-person"><input type="checkbox" name="pick" value="${i}:${p}" ${checked?'checked disabled':!open?'disabled':'checked'}><span><strong>${e(name)}</strong><small>${e(travelerTitle(r.query,p))}</small></span><span class="ci-person-seat"><small>Assento</small><strong>${p>=count?'Bebê de colo':seat?e(seat):'A definir'}</strong></span>${checked?'<span class="ci-done-text">✓ Confirmado</span>':''}</label>`}).join('')}</div></section>`;
   }).join('');
   const allDone=legs.every((_,i)=>r.names.every((_,p)=>!!stored(r,i)[p]?.at));
   const confirmedCards=passes?`<section class="ci-cards" id="ci-cards"><div class="ci-card-title"><div><span class="ci-success-mark" aria-hidden="true">✓</span><h2>${allDone?'Check-in concluído':'Seus cartões de embarque'}</h2><p>Seus cartões estão disponíveis para consulta, impressão ou PDF.</p></div><button type="button" class="secondary" data-ci-print>Imprimir / salvar PDF</button></div><div class="ci-card-grid">${passes}</div><div class="ci-complete-actions"><a class="secondary" href="#reservas">Minhas reservas</a><a class="primary" href="#inicio">Voltar ao início ${arrow()}</a></div></section>`:'';
   if(allDone&&passes)return frame(confirmedCards,3);
   return frame(`<div class="ci-layout ci-trip-layout"><section class="ci-card"><div class="ci-card-title"><div><h2>Confirme os passageiros</h2><p>Selecione quem fará check-in em cada trecho.</p></div><div class="ci-code"><small>Localizador</small><strong>${e(r.code)}</strong></div></div><form id="ci-confirm" data-code="${e(r.code)}">${segments}${available?`<div class="ci-confirm-footer"><label class="ci-agree"><input type="checkbox" name="agree" required><span>Conferi os dados da viagem e confirmo a seleção dos passageiros.</span></label><div class="ci-confirm-action"><span class="ci-selection-count" aria-live="polite"><strong data-ci-count>${pendingCount}</strong> <span>seleções de passageiros</span></span><button class="primary" type="submit">Confirmar check-in ${arrow()}</button></div></div>`:'<p class="ci-info">Não há passageiros pendentes em trechos disponíveis.</p>'}<p id="ci-status" class="ci-error" role="alert"></p></form></section><aside class="ci-guide"><div class="ci-guide-icon">${icon('bag')}</div><h2>Antes de embarcar</h2><p>Os assentos já escolhidos serão mantidos. Caso ainda não tenha escolhido, um assento disponível será atribuído automaticamente.</p>${r.names.length>count?'<p>Bebês de colo devem estar acompanhados pelo adulto responsável.</p>':''}<a href="#reserva/${e(r.code)}">Ver detalhes da reserva →</a><a href="#check-in">Consultar outra reserva →</a></aside></div>${confirmedCards}`,2);
 }
 function refreshSelection(form){
   const count=form.querySelectorAll('input[name="pick"]:checked:not(:disabled)').length;
   const counter=form.querySelector('[data-ci-count]'),button=form.querySelector('[type=submit]');
   if(counter)counter.textContent=count;
   if(button)button.disabled=count===0;
 }
 function error(form,msg){const el=form.querySelector('#ci-status');if(el)el.textContent=msg}
 function otherSeats(r,leg){
   const used=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k?.startsWith(storagePrefix)||k===storagePrefix+r.code)continue;const other=JSON.parse(localStorage.getItem(k));if(!other?.flight||other.groundOnly)continue;bookingLegs(other.flight).forEach((l,j)=>{if(l.number===leg.number&&l.date===leg.date&&l.from===leg.from&&l.to===leg.to){used.push(...(l.seats||[]).filter(Boolean),...Object.values(stored(other,j)).map(x=>x.seat).filter(Boolean))}})}}catch{}return used;
 }
 async function submit(form){
   const fd=new FormData(form);
   if(form.id==='ci-lookup'){
     const code=String(fd.get('code')||'').trim().toUpperCase(),r=record(code);
     try{if(!r||!contas.match(r,String(fd.get('last')||'').trim()))throw Error('Reserva não encontrada. Confira o código e o sobrenome.');contas.allow(code);go('check-in/'+code)}catch(err){error(form,err.message)}return;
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
 if(typeof document!=='undefined'){
   document.addEventListener('click',event=>{
     if(event.target.closest('[data-ci-print]')){window.print();return}
     const control=event.target.closest('[data-ci-select-all],[data-ci-clear]');
     if(!control)return;
     const segment=control.closest('.ci-segment'),form=control.closest('#ci-confirm');
     if(!segment||!form)return;
     segment.querySelectorAll('input[name="pick"]:not(:disabled)').forEach(input=>input.checked=control.hasAttribute('data-ci-select-all'));
     refreshSelection(form);
   });
   document.addEventListener('change',event=>{
     if(event.target.matches('#ci-confirm input[name="pick"]'))refreshSelection(event.target.form);
   });
 }
 return {page,submit,link,eligible,allocate,validCode};
})();
