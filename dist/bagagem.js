'use strict';

const bagagem=(()=>{
  const allowanceText=['Sem mala despachada incluída','1 bagagem despachada de 23 kg','2 bagagens despachadas de 23 kg'];
  const options=['Nenhuma', '1 mala extra', '2 malas extras'];
  const directions=['Ida','Volta'];
  const journeys=flight=>[flight,flight.returnLeg].filter(Boolean);
  const quantity=value=>Number.isInteger(value) && value>0 && value<options.length?value:0;
  const unitPrice=leg=>[leg.from,leg.to].some(code=>rede.aeroportos[code].pais!=='Brasil')?14900:9900;
  const total=items=>items.reduce((sum,item)=>sum+item.count*item.unitCents,0);

  function selected(query,flight){
    return journeys(flight).flatMap((leg,direction)=>
      Array.from({length:seatCount(query)},(_,passenger)=>{
        const count=quantity(leg.baggage?.[passenger]);
        return count?{direction,passenger,count,unitCents:unitPrice(leg)}:null;
      }).filter(Boolean));
  }

  function integrated(query,flight,names){
    const legs=journeys(flight).map((leg,index)=>{
      const included=familiasTarifarias[leg.fare]?.bagagem ?? 0;
      const rate=unitPrice(leg), subtotal=Array.from({length:seatCount(query)},(_,person)=>quantity(leg.baggage?.[person])*rate).reduce((a,b)=>a+b,0);
      const passengers=Array.from({length:seatCount(query)},(_,person)=>{
        const count=quantity(leg.baggage?.[person]);
        const name=esc(names[person]||travelerTitle(query,person));
        return `<div class="baggage-passenger" role="group" aria-label="${name}">
          <div class="baggage-person-label"><strong>${name}</strong><small data-baggage-person-total>${money(count*rate/100)}</small></div>
          <div class="baggage-stepper" aria-describedby="baggage-rate-${index}">
            <button type="button" data-baggage-step="-1" aria-label="Remover mala extra" ${count===0?'disabled':''}>−</button>
            <span data-baggage-amount aria-live="polite" aria-atomic="true">${count}</span>
            <button type="button" data-baggage-step="1" aria-label="Adicionar mala extra" ${count===options.length-1?'disabled':''}>+</button>
            <input type="hidden" data-baggage-leg="${index}" data-baggage-person="${person}" value="${count}">
          </div></div>`;
      }).join('');
      return `<section class="baggage-direction" aria-labelledby="baggage-title-${index}">
        <div class="baggage-route-header"><div><span class="baggage-direction-label">${directions[index]}</span><h3 id="baggage-title-${index}">${city(leg.from)} <span class="baggage-route-arrow" aria-hidden="true">→</span> ${city(leg.to)}</h3></div><span class="baggage-route-code">${leg.from} · ${leg.to}</span></div>
        <div class="baggage-allowance ${included?'has-allowance':''}">${icon('bag')}<div><strong>${included?'Franquia incluída':'Franquia da tarifa'}</strong><small>${allowanceText[included]}${included?' · <span>por passageiro</span>':''}</small></div></div>
        <div class="baggage-extra-heading"><div><strong>Malas extras</strong><small>Até 2 malas extras por passageiro</small></div><div id="baggage-rate-${index}" class="baggage-rate"><strong>${money(rate/100)}</strong><small>por mala extra de até 23 kg</small></div></div>
        <div class="baggage-passengers">${passengers}</div>
        <div class="baggage-subtotal"><span>Subtotal de malas extras</span><strong data-baggage-subtotal aria-live="polite">${money(subtotal/100)}</strong></div>
      </section>`;
    }).join('');
    const extras=selected(query,flight).reduce((sum,item)=>sum+item.count,0);
    return `<details class="panel baggage-panel" ${extras?'open':''}>
      <summary>${icon('bag')}<span><strong>Bagagem despachada</strong><small>Confira a franquia da tarifa e adicione malas extras.</small></span>${icon('chevronRight')}</summary>
      <div class="baggage-options">${legs}</div>
    </details>`;
  }

  function step(event){
    const button=event.target.closest('[data-baggage-step]');
    if(!button || button.disabled)return false;
    const row=button.closest('.baggage-passenger'), input=row?.querySelector('[data-baggage-leg]');
    if(!input)return false;
    const next=Number(input.value)+Number(button.dataset.baggageStep);
    if(!Number.isInteger(next)||next<0||next>=options.length)return false;
    input.value=String(next);
    input.dispatchEvent(new Event('change',{bubbles:true}));
    if(button.disabled)row.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
    return true;
  }

  function change(event,query,flight){
    const input=event.target;
    if(!input.matches('[data-baggage-leg]') || !flight)return false;
    const direction=Number(input.dataset.baggageLeg),person=Number(input.dataset.baggagePerson);
    const leg=journeys(flight)[direction];
    if(!leg || !Number.isInteger(person) || person<0 || person>=seatCount(query))return false;
    leg.baggage=Array.from({length:seatCount(query)},(_,index)=>
      quantity(index===person?Number(input.value):leg.baggage?.[index]));
    const row=input.closest('.baggage-passenger'),section=input.closest('.baggage-direction'),count=leg.baggage[person],rate=unitPrice(leg);
    if(row && section){
      row.querySelector('[data-baggage-amount]').textContent=count;
      row.querySelector('[data-baggage-person-total]').textContent=money(count*rate/100);
      row.querySelector('[data-baggage-step="-1"]').disabled=count===0;
      row.querySelector('[data-baggage-step="1"]').disabled=count===options.length-1;
      section.querySelector('[data-baggage-subtotal]').textContent=money(leg.baggage.reduce((sum,n)=>sum+quantity(n)*rate,0)/100);
    }
    return true;
  }

  function details(items,names,query){
    if(!items.length)return '';
    return '<section class="baggage-details"><h3>Malas adicionais</h3>'+rows(items.map(item=>[
      `<span>${esc(names[item.passenger]||travelerTitle(query,item.passenger))}</span> · <span>${directions[item.direction]}</span>`,
      `<span>${options[item.count]}</span> · ${money(item.unitCents*item.count/100)}`
    ]))+'</section>';
  }

  return {selected,total,integrated,change,step,details};
})();
