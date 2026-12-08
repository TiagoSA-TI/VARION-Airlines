'use strict';
const pagamento=(function(){
 'use strict';
 const groundKey='varion.pagamento.transporte.v1';
 const creditBrands={visa:'Visa',mastercard:'Mastercard',elo:'Elo',amex:'American Express',hipercard:'Hipercard'};
 const methods={pix:'Pix',...creditBrands,debito:'Cartão de débito',boleto:'Boleto bancário',paypal:'PayPal',applepay:'Apple Pay',googlepay:'Google Pay',miles:'Milhas'};
 const isCredit=method=>Object.hasOwn(creditBrands,method);
 const cents=v=>Math.round(v*100);
 function breakdown(total,n){
   if(!Number.isSafeInteger(total)||total<0||!Number.isInteger(n)||n<1||n>6)throw Error('Parcelamento inválido.');
   const each=Math.floor(total/n),rest=total%n;
   return Array.from({length:n},(_,i)=>each+(i<rest?1:0));
 }
 function makePayment(total,method,n,at=new Date().toISOString()){
   if(!Number.isSafeInteger(total)||total<0)throw Error('Valor inválido.');
   if(total===0){method='miles';n=1}
   else if(!Object.hasOwn(methods,method)||method==='miles')throw Error('Escolha uma forma de pagamento.');
   if(!isCredit(method))n=1;
   if(total>0&&n>total)throw Error('Parcelamento inválido.');
   return {version:1,status:'approved',method,amountCents:total,installments:n,parts:breakdown(total,n),at};
 }
 function flightQuote(){
   const profile=contas.current(),quote=precificacao.resumo(search,flight);
   const welcome=contas.discount(profile,quote,flight),ground=transporte.selected(search,flight),bags=bagagem.selected(search,flight);
   const transport=transporteCore.quote(ground).total,baggage=bagagem.total(bags),air=cents(quote.passagens),seats=cents(quote.adicionais);
   const total=cents(quote.total)-welcome+transport+baggage;
   if(!Number.isSafeInteger(total)||total<0)throw Error('Valor inválido.');
   const fingerprint=JSON.stringify([profile?.id||'',quote.beneficio.miles,search,bookingLegs(flight).map(l=>[l.number,l.date,l.fare,l.price,l.seats]),draft.names,draft.details,draft.email,ground,bags,air,seats,welcome,total]);
   return {profile,quote,welcome,ground,bags,transport,baggage,air,seats,total,fingerprint};
 }
 function readGround(){
   try{
     const raw=JSON.parse(sessionStorage.getItem(groundKey));
     if(!Array.isArray(raw)||!raw.length||raw.length>2)return null;
     const items=raw.map(i=>{
       if(!Array.isArray(i.passengers)||i.passengers.length<1||i.passengers.length>9||i.passengers.some((p,j)=>p!==j))throw Error();
       const slot=transporteCore.slots(i.code,i.direction,transporteCore.dateAt(i.start)).find(s=>s.start===i.start);
       if(!slot)throw Error();
       return {...slot,passengers:i.passengers};
     });
     if(items.length===2&&(items[0].code!==items[1].code||items[0].direction===items[1].direction||items[0].end>items[1].start||items[0].passengers.length!==items[1].passengers.length))return null;
     return items;
   }catch{return null}
 }
 function beginGround(items){sessionStorage.setItem(groundKey,JSON.stringify(items));go('pagamento/transporte')}
 const fmt=n=>money(n/100);
 const line=(label,value)=>`<div><dt>${label}</dt><dd>${value}</dd></div>`;
 const svg=(name)=>{
   const shapes={wallet:'<path d="M3 6h15a2 2 0 0 1 2 2v2H15a2 2 0 0 0 0 4h5v2a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z"/><path d="M20 10h2v4h-2m-5-2h.01"/>',barcode:'<path d="M3 5v14m3-14v14m4-14v14m3-14v14m2-14v14m4-14v14m2-14v14"/>',card:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18m-14 5h4"/>',pix:'<path d="m12 3 4.5 4.5-4.5 4.5-4.5-4.5L12 3Zm0 9 4.5 4.5L12 21l-4.5-4.5L12 12ZM3 12l4.5-4.5L12 12l-4.5 4.5L3 12Zm9 0 4.5-4.5L21 12l-4.5 4.5L12 12Z"/>',lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',check:'<path d="m5 12 4 4L19 6"/>'};
   return '<svg class="pay-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+shapes[name]+'</svg>';
 };
 function options(total){
   return Array.from({length:Math.min(6,total)},(_,i)=>{
     const n=i+1,parts=breakdown(total,n),label=n===1?`1x de ${fmt(total)} à vista`:parts.every(x=>x===parts[0])?`${n}x de ${fmt(parts[0])} sem juros`:`${n}x · ${fmt(parts[0])} / ${fmt(parts.at(-1))} sem juros`;
     return `<option value="${n}">${label}</option>`;
   }).join('');
 }
 function methodChoice(key,iconName,title,subtitle,checked=false){
   return `<label class="pay-option"><input type="radio" name="method" value="${key}" ${checked?'checked':''}>${svg(iconName)}<span><strong>${title}</strong><small>${subtitle}</small></span></label>`;
 }
 function brandLogo(key){
   if(key==='mastercard')return '<span class="pay-card-logo mastercard"><i></i><i></i></span>';
   return `<span class="pay-card-logo ${key}">${({visa:'VISA',elo:'elo',amex:'AMEX',hipercard:'Hiper',paypal:'PayPal',applepay:'Apple Pay',googlepay:'G Pay'})[key]}</span>`;
 }
 function simplePanel(key,iconName,title,description,total,label){
   return `<div class="pay-details" data-pay-panel="${key}" hidden><div class="pay-detail-head">${svg(iconName)}<div><strong>${title}</strong><p>${description}</p></div></div><div class="pay-pix-value"><span>${label}</span><strong>${fmt(total)}</strong></div></div>`;
 }
 function methodsHtml(total){
   if(total===0)return '<div class="pay-zero">'+svg('check')+'<div><strong>Valor coberto pelos benefícios</strong><p>Não há saldo a pagar.</p></div></div><input type="hidden" name="method" value="miles">';
   const endings={visa:'4242',mastercard:'5556',elo:'0001',amex:'0005',hipercard:'0008'};
   return `<fieldset class="pay-methods pay-method-grid"><legend>Forma de pagamento</legend>${methodChoice('pix','pix','Pix','À vista · confirmação imediata',true)}${methodChoice('card','card','Cartão de crédito','Em até 6x sem juros')}${methodChoice('debito','card','Cartão de débito','À vista')}${methodChoice('boleto','barcode','Boleto bancário','Pagamento à vista')}${methodChoice('wallet','wallet','Carteiras digitais','PayPal, Apple Pay e Google Pay')}</fieldset>
   <div class="pay-details" data-pay-panel="pix"><div class="pay-detail-head">${svg('pix')}<div><strong>Pagar com Pix</strong><p>Confirme o valor para concluir a compra.</p></div></div><div class="pay-pix-value"><span>Valor do Pix</span><strong>${fmt(total)}</strong></div></div>
   <div class="pay-details" data-pay-panel="card" hidden><div class="pay-detail-head">${svg('card')}<div><strong>Cartão de crédito</strong><p>Escolha um cartão de exemplo e o parcelamento.</p></div></div><div class="pay-cards pay-brand-grid">${Object.entries(creditBrands).map(([key,name],i)=>`<label><input type="radio" name="card" value="${key}" ${i===0?'checked':''} disabled>${brandLogo(key)}<span><strong>${name}</strong><small>•••• ${endings[key]}</small></span></label>`).join('')}</div><label class="formfield">Parcelamento<select name="installments" disabled>${options(total)}</select></label><p class="pay-installments" data-pay-installments aria-live="polite"></p></div>
   ${simplePanel('debito','card','Pagar com débito','Utilize o cartão de exemplo •••• 1234, com pagamento em uma única vez.',total,'Valor no débito')}
   ${simplePanel('boleto','barcode','Pagar com boleto','Confira o valor e confirme para concluir a etapa de pagamento. Não será emitido boleto bancário real.',total,'Valor do boleto')}
   <div class="pay-details" data-pay-panel="wallet" hidden><div class="pay-detail-head">${svg('wallet')}<div><strong>Carteiras digitais</strong><p>Selecione sua carteira preferida para pagar à vista.</p></div></div><div class="pay-cards pay-wallet-grid">${['paypal','applepay','googlepay'].map((key,i)=>`<label><input type="radio" name="wallet" value="${key}" ${i===0?'checked':''} disabled>${brandLogo(key)}<span><strong>${methods[key]}</strong></span></label>`).join('')}</div><div class="pay-pix-value"><span>Valor a pagar</span><strong>${fmt(total)}</strong></div></div>`;
 }
 function page(kind){
   const isGround=kind==='transporte';
   const items=isGround?readGround():null;
   if(isGround&&!items)return section('Pagamento','Seu traslado precisa ser selecionado novamente.','<a class="primary" href="#servicos/transporte">Escolher transporte</a>',true);
   if(!isGround&&(!flight||!draft))return section('Pagamento','Selecione seus voos antes de pagar.','<a class="primary" href="#buscar">Buscar voos</a>',true);
   const q=isGround?{total:transporteCore.quote(items).total,fingerprint:JSON.stringify(items)}:flightQuote();
   const back=isGround?'#servicos/transporte':'#revisao';
   const total=q.total;
   const priceRows=isGround?transporte.priceRows(items).map(([k,v])=>line(k,v)).join(''):line('Passagens',fmt(q.air))+line('Assentos',fmt(q.seats))+(q.baggage?line('Bagagem extra',fmt(q.baggage)):'')+(q.transport?line('Transporte',fmt(q.transport)):'')+(q.welcome?line('Desconto de boas-vindas','− '+fmt(q.welcome)):'');
   const itinerary=isGround?`<div class="pay-trip">${transporte.details(items)}</div>`:`<div class="pay-trip"><div class="pay-route"><strong>${esc(search.from)}</strong><span>${icon('fly')}</span><strong>${esc(search.to)}</strong></div><div class="pay-route-cities"><span>${esc(city(search.from))}</span><span>${esc(city(search.to))}</span></div><div class="pay-trip-meta">${esc(dateText(search.date))} · ${esc(passengerDescription(partyFor(search)))}</div>${search.round?`<div class="pay-trip-meta">Volta · ${esc(dateText(search.back))}</div>`:''}<details><summary>Ver detalhes da viagem</summary><div>${bookingLegs(flight).map(l=>`<p>${esc(l.number)} · ${esc(l.from)} → ${esc(l.to)} · ${esc(dateText(l.date))} · ${esc(l.departure)}</p>`).join('')}${draft.names.map(n=>`<p>${esc(n)}</p>`).join('')}</div></details></div>`;
   return `<div class="wrap sub pay-page"><a class="crumb" href="${back}">← ${isGround?'Voltar ao transporte':'Voltar à revisão'}</a><div class="pay-heading"><span class="pay-eyebrow">VARION · PAGAMENTO</span><h1>Falta pouco para sua viagem.</h1><p>Escolha como pagar e finalize sua reserva.</p></div><div class="pay-steps"><span>✓ ${isGround?'Transporte':'Voos e assentos'}</span><span>✓ Revisão</span><span aria-current="step"><b>3</b> Pagamento</span><span><b>4</b> Confirmação</span></div><div class="pay-layout"><section class="pay-main"><h2>${total?'Como você quer pagar?':'Confirme sua viagem'}</h2><form id="pay-form" data-kind="${isGround?'ground':'flight'}" data-fingerprint="${esc(q.fingerprint)}" data-total="${total}">${methodsHtml(total)}<div class="pay-action"><button type="submit" class="primary">${svg('lock')}<span>${total?'Confirmar pagamento':'Confirmar reserva'}</span>${total?`<strong>${fmt(total)}</strong>`:''}</button><p class="pay-disclaimer">Ambiente de demonstração · nenhuma cobrança real. Não informe dados bancários.</p><p id="pay-status" role="alert" class="pay-error"></p></div></form></section><aside class="pay-summary"><div class="pay-summary-head"><h2>Resumo da viagem</h2><a href="${back}">Editar</a></div>${itinerary}<dl class="pay-prices">${priceRows}</dl>${!isGround&&q.quote.beneficio.miles?`<p class="pay-saving">Milhas utilizadas: ${q.quote.beneficio.miles}</p>`:''}<div class="pay-total"><span>Total a pagar<small>Taxas e adicionais incluídos</small></span><strong>${fmt(total)}</strong></div></aside></div></div>`;
 }
 function update(form){
   const method=form.elements.method.value;
   for(const panel of form.querySelectorAll('[data-pay-panel]')){
     const active=panel.dataset.payPanel===method;
     panel.hidden=!active;
     for(const el of panel.querySelectorAll('input,select'))el.disabled=!active;
   }
   if(method!=='card')return;
   const n=Number(form.elements.installments.value),total=Number(form.dataset.total),parts=breakdown(total,n);
   const label=form.querySelector('[data-pay-installments]');
   label.textContent=parts.every(x=>x===parts[0])?`${n}x de ${fmt(parts[0])} · Total ${fmt(total)}`:`${n} parcelas: ${fmt(parts[0])} a ${fmt(parts.at(-1))} · Total ${fmt(total)}`;
 }
 function setStatus(form,msg){const el=form.querySelector('#pay-status');if(el)el.textContent=msg}
 async function submit(form){
   if(form.dataset.busy==='1')return;
   const fd=new FormData(form),method=fd.get('method')==='card'?fd.get('card'):fd.get('method')==='wallet'?fd.get('wallet'):fd.get('method'),n=fd.get('method')==='card'?Number(fd.get('installments')):1,ground=form.dataset.kind==='ground';
   const total=Number(form.dataset.total),fingerprint=form.dataset.fingerprint,button=form.querySelector('[type=submit]');
   form.dataset.busy='1';button.disabled=true;button.querySelector('span').textContent='Processando pagamento…';setStatus(form,'');
   try{
     await cliente.exclusive(()=>{
       if(!form.isConnected||!location.hash.startsWith('#pagamento'))return;
       let r;
       if(ground){
         const items=readGround();if(!items||JSON.stringify(items)!==fingerprint||transporteCore.quote(items).total!==total)throw Error('Os horários ou valores mudaram. Volte e revise o transporte.');
         r={code:contas.code(),groundOnly:true,transport:items,payment:makePayment(total,method,n)};
       }else{
         if(!flight||!validQuery(search)||!contas.current()||!validPassengerDraft(search,draft))throw Error('Entre na sua conta e revise os dados dos passageiros antes de continuar.');
         if(bookingLegs(flight).some(l=>l.start<=Date.now()))throw Error('Um dos voos já partiu. Escolha novos horários.');
         const q=flightQuote();
         if(q.quote.beneficio.miles>contas.mileBalance()){
           search.miles=contas.mileBalance();plan.miles=search.miles;remember();savePlan();saveSelection();render();setStatus(main.querySelector('#pay-form')||form,'Saldo de milhas atualizado. Confira o novo total.');return;
         }
         if(q.fingerprint!==fingerprint||q.total!==total){render();setStatus(main.querySelector('#pay-form')||form,'Sua viagem ou os valores mudaram. Confira o total antes de continuar.');return}
         r={code:contas.code(),owner:q.profile?.id||null,welcomeCents:q.welcome,beneficio:q.quote.beneficio,seatTotal:q.quote.adicionais,transport:q.ground,baggage:q.bags,query:{...search},flight:{...flight},names:[...draft.names],passengerDetails:draft.details.map(d=>({...d})),email:draft.email,payment:makePayment(total,method,n)};
       }
       // Store the approved payment and issued booking as a single record.
       localStorage.setItem(storagePrefix+r.code,JSON.stringify(r));
       try{contas.allow(r.code)}catch{}
       if(ground){try{sessionStorage.removeItem(groundKey)}catch{}}else resetSelection();
       go('emitida/'+r.code);
     });
   }catch(err){setStatus(form,err.message||'Não foi possível concluir o pagamento. Tente novamente.')}
   finally{if(form.isConnected){form.dataset.busy='0';button.disabled=false;button.querySelector('span').textContent=total?'Confirmar pagamento':'Confirmar reserva'}}
 }
 function receipt(r){
   const p=r.payment;if(!p||p.status!=='approved')return '';
   const method=methods[p.method]||'—',parts=p.parts||[];
   return `<section class="pay-receipt"><div class="pay-receipt-mark">${svg('check')}</div><div><h2>${p.amountCents?'Pagamento aprovado':'Reserva confirmada'}</h2><p>${esc(method)}${isCredit(p.method)?' · '+p.installments+'x sem juros':''}</p>${parts.length>1?`<small>${parts.every(x=>x===parts[0])?`${p.installments}x de ${fmt(parts[0])}`:`${p.installments} parcelas de ${fmt(parts.at(-1))} a ${fmt(parts[0])}`}</small>`:''}</div><strong>${fmt(p.amountCents)}</strong></section>`;
 }
 return {page,update,submit,receipt,beginGround,breakdown,makePayment,flightQuote};
})();
