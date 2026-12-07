'use strict';

const pacotes = (() => {
  const range=(min,max,selected)=>Array.from({length:max-min+1},(_,i)=>min+i)
    .map(n=>`<option value="${n}" ${n===selected?'selected':''}>${n}</option>`).join('');
  const codes=()=>Object.keys(aeroportos).sort((a,b)=>city(a).localeCompare(city(b),'pt'));
  const airports=(list,selected)=>list.map(c=>`<option value="${c}" ${c===selected?'selected':''}>${airportLabel(c)}</option>`).join('');
  const stays=from=>codes().filter(c=>c!==from && hoteis.options(c).length);
  function form(){
    const start=rede.adicionar(today(),7);
    return `<section class="pkg"><div class="pkg-head"><div><span class="pkg-partner"><img class="pkg-symbol" src="assets/marca.png" alt=""><img class="pkg-wordmark" src="assets/nome.png" alt="VARION"><b aria-hidden="true">×</b><img class="pkg-cvc" src="assets/cvc.png" alt="CVC"></span><h2>Monte seu pacote de viagem</h2><p>Combine voos de ida e volta com a hospedagem no destino.</p></div><img src="assets/recife.jpg" alt=""></div>
      <form id="pkg-form"><div class="pkg-route">
      <label class="trip-field">${icon('takeoff')}<span>Origem</span><select name="from">${airports(codes(),'CNF')}</select></label>
      <label class="trip-field">${icon('pin')}<span>Destino</span><select name="to">${airports(stays('CNF'),'REC')}</select></label>
      <label class="trip-field">${icon('calendar')}<span>Ida</span><input name="start" type="date" required min="${today()}" value="${start}"></label>
      <label class="trip-field">${icon('calendar')}<span>Volta</span><input name="end" type="date" required min="${rede.adicionar(start,1)}" value="${rede.adicionar(start,3)}"></label></div>
      <div class="pkg-bottom"><label class="trip-field">${icon('people')}<span>Viajantes</span><select name="people">${range(1,8,2)}</select></label><label class="trip-field">${icon('hotel')}<span>Quartos</span><select name="rooms">${range(1,2,1)}</select></label>
      ${contas.mileBalance(contas.current())>0?'<label class="pkg-miles"><input type="checkbox" name="miles"> Usar milhas + dinheiro</label>':''}
      <button class="primary">${icon('search')} Buscar pacotes</button></div></form>
      <small class="pkg-note">Parceria simulada com a CVC para o projeto integrador.</small><div id="pkg-results" aria-live="polite"></div></section>`;
  }
  function lowest(from,to,date,count,earliest){
    const offers=rede.itinerarios(from,to,date,today(),count,earliest)
      .filter(f=>f.arrivalDate===date)
      .flatMap(f=>f.tarifas.filter(t=>t.lugares>=count).map(t=>({flight:f,price:t.valor})));
    return offers.sort((a,b)=>a.price-b.price || a.flight.minutes-b.flight.minutes)[0];
  }
  function mount(){
    const f=document.getElementById('pkg-form');
    if(!f)return;
    const {from,to,start,end,people,rooms,miles}=f.elements;
    const results=document.getElementById('pkg-results');
    f.oninput=()=>results.replaceChildren();
    f.onchange=e=>{
      if(e.target===from)to.innerHTML=airports(stays(from.value),to.value);
      if(e.target===people){
        const min=Math.ceil(+people.value/2);
        rooms.innerHTML=range(min,+people.value,Math.max(min,Math.min(+rooms.value,+people.value)));
      }
      if(e.target===start && start.validity.valid){
        end.min=rede.adicionar(start.value,1);
        if(end.value<end.min)end.value=end.min;
      }
      results.replaceChildren();
    };
    f.onsubmit=e=>{
      e.preventDefault();
      const count=Number(people.value);
      const out=lowest(from.value,to.value,start.value,count,Date.now());
      const back=out && lowest(to.value,from.value,end.value,count,out.flight.end);
      if(!back){
        results.innerHTML='<p class="pkg-empty">Nenhum pacote disponível para este período. Experimente outras datas ou outro destino.</p>';
        return;
      }
      const nights=(end.valueAsNumber-start.valueAsNumber)/86400000;
      const flights=(out.price+back.price)*count;
      const used=miles?.checked?Math.min(contas.mileBalance(contas.current()),Math.round(flights*100)):0;
      const itinerary=offer=>`${offer.flight.number} · ${offer.flight.departure}–${offer.flight.arrival}`;
      results.innerHTML=`<section><h3 tabindex="-1">Pacotes para <span>${city(to.value)}</span></h3>
        <p>${dateText(start.value)} – ${dateText(end.value)} · ${nights} <span>${nights===1?'noite':'noites'}</span></p>
        <div class="hotel-list">${hoteis.options(to.value).map(h=>{
          const stay=h.rate*nights*Number(rooms.value);
          return `<article><div class="hotel-photo"><img src="${h.image}" alt=""><small>Voo + hotel</small></div><div class="hotel-info"><h4>${h.name}</h4>
          <div class="hotel-price"><span>Total do pacote</span><strong>${money(flights+stay-used/100)}</strong>${used?`<span>+ ${used} milhas</span>`:''}</div>
          <details><summary>Detalhes do pacote</summary><dl><dt>Ida</dt><dd>${itinerary(out)}</dd><dt>Volta</dt><dd>${itinerary(back)}</dd><dt>Passagens</dt><dd>${money(flights)}</dd><dt>Hospedagem</dt><dd>${money(stay)}</dd></dl></details></div></article>`;
        }).join('')}</div></section>`;
      results.querySelector('h3').focus();
    };
  }
  return {form,mount};
})();
