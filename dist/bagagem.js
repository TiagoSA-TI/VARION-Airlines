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
      const passengers=Array.from({length:seatCount(query)},(_,person)=>{
        const count=quantity(leg.baggage?.[person]);
        const name=esc(names[person]||travelerTitle(query,person));
        return `<label class="baggage-passenger"><span>${name}</span><select data-baggage-leg="${index}" data-baggage-person="${person}" aria-describedby="baggage-rate-${index}">
          ${options.map((text,value)=>`<option value="${value}" ${value===count?'selected':''}>${text}</option>`).join('')}
        </select></label>`;
      }).join('');
      return `<fieldset class="baggage-direction"><legend><span>${directions[index]}</span> · <span>${routeName(leg)}</span></legend>
        <p>${allowanceText[included]}${included?' · <span>por passageiro</span>':''}</p>
        <p id="baggage-rate-${index}"><strong>${money(unitPrice(leg)/100)}</strong> <span>por mala extra de até 23 kg</span></p>
        ${passengers}</fieldset>`;
    }).join('');
    return `<details class="panel baggage-panel" ${selected(query,flight).length?'open':''}>
      <summary>${icon('bag')}<span><strong>Bagagem despachada</strong><small>Confira a franquia da tarifa e adicione malas extras.</small></span>${icon('chevronRight')}</summary>
      <div class="baggage-options">${legs}</div>
    </details>`;
  }

  function change(event,query,flight){
    const input=event.target;
    if(!input.matches('[data-baggage-leg]') || !flight)return false;
    const direction=Number(input.dataset.baggageLeg),person=Number(input.dataset.baggagePerson);
    const leg=journeys(flight)[direction];
    if(!leg || !Number.isInteger(person) || person<0 || person>=seatCount(query))return false;
    leg.baggage=Array.from({length:seatCount(query)},(_,index)=>
      quantity(index===person?Number(input.value):leg.baggage?.[index]));
    return true;
  }

  function details(items,names,query){
    if(!items.length)return '';
    return '<section class="baggage-details"><h3>Malas adicionais</h3>'+rows(items.map(item=>[
      `<span>${esc(names[item.passenger]||travelerTitle(query,item.passenger))}</span> · <span>${directions[item.direction]}</span>`,
      `<span>${options[item.count]}</span> · ${money(item.unitCents*item.count/100)}`
    ]))+'</section>';
  }

  return {selected,total,integrated,change,details};
})();
