'use strict';

const hoteis = (() => {
  // Demonstration rates per double room, in BRL.
  const destinations = [
    ['Rio de Janeiro','rio.jpg',285,['Casa da Lapa','Hotel Arpoador Sul','Suítes da Enseada']],
    ['Belo Horizonte','campanha-carnaval-bh.webp',215,['Casa Floresta','Savassi Jardim Hotel','Suítes da Serra']],
    ['São Paulo','sao-paulo.webp',290,['Casa Pinheiros','Hotel Paulista Norte','Suítes dos Jardins']],
    ['Recife','recife.jpg',225,['Casa das Pontes','Hotel Jardim do Recife','Suítes da Praia']],
    ['Salvador','salvador.jpg',230,['Casa do Carmo','Hotel Jardim da Barra','Suítes da Baía']],
    ['Brasília','brasilia.webp',245,['Casa das Asas','Hotel Eixo Verde','Suítes do Lago']],
    ['Buenos Aires','buenos-aires.webp',270,['Casa San Telmo','Hotel Jardín Palermo','Suites del Puerto']],
    ['Santiago','santiago.webp',310,['Casa del Parque','Hotel Jardín Andino','Suites Cordillera']]
  ];
  function options(code){
    const index=destinations.findIndex(([name])=>name===city(code));
    if(index<0)return [];
    const [,,base,names]=destinations[index];
    return names.map((name,i)=>({name,rate:base+[0,85,210][i],image:`assets/hoteis/${index}-${i}.webp`}));
  }
  function day(offset, base){
    const date=base?new Date(base+'T12:00:00'):new Date();
    date.setDate(date.getDate()+offset);
    return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
  }
  function form(){
    return `<div class="hotel-search"><div class="hotel-cover">
      <img src="assets/rio.jpg" alt=""><div><h2>Encontre sua hospedagem</h2><span id="hotel-place">Rio de Janeiro</span></div>
      </div><form id="hotel-form">
      <label class="trip-field">${icon('pin')}<span>Destino</span><select name="place">${destinations.map(([name],i)=>`<option value="${i}">${name}</option>`).join('')}</select></label>
      <label class="trip-field">${icon('calendar')}<span>Check-in</span><input type="date" required name="arrival" min="${day(0)}" value="${day(1)}"></label>
      <label class="trip-field">${icon('calendar')}<span>Check-out</span><input type="date" required name="departure" min="${day(2)}" value="${day(3)}"></label>
      <label class="trip-field">${icon('people')}<span>Hóspedes</span><select name="guests">${Array.from({length:8},(_,i)=>`<option value="${i+1}" ${i===1?'selected':''}>${i+1}</option>`).join('')}</select></label>
      <button class="primary">${icon('search')} Buscar hotéis</button>
      </form><div id="hotel-results" aria-live="polite"></div></div>`;
  }
  function mount(){
    const form=document.getElementById('hotel-form');
    if(!form)return;
    const {place,arrival,departure,guests}=form.elements;
    const results=document.getElementById('hotel-results');
    form.oninput=()=>{results.replaceChildren()};
    form.onchange=()=>{
      const [name,image]=destinations[place.value];
      document.querySelector('.hotel-cover img').src='assets/'+image;
      document.getElementById('hotel-place').textContent=name;
      if(arrival.validity.valid){
        departure.min=day(1,arrival.value);
        if(departure.value && departure.value<departure.min)departure.value=departure.min;
      }
      results.replaceChildren();
    };
    form.onsubmit=event=>{
      event.preventDefault();
      const [city,,base,names]=destinations[place.value];
      const nights=(departure.valueAsNumber-arrival.valueAsNumber)/86400000;
      const rooms=Math.ceil(Number(guests.value)/2);
      const amenities=['Wi-Fi incluído','Café da manhã e Wi-Fi','Café da manhã e piscina'];
      results.innerHTML=`<section><h3 tabindex="-1">Hospedagens em <span>${city}</span></h3>
        <p><span>Hospedagens e fotos ilustrativas</span> · ${nights} <span>${nights===1?'noite':'noites'}</span> · ${rooms} <span>${rooms===1?'quarto':'quartos'}</span></p>
        <div class="hotel-list">${names.map((name,i)=>{
          const rate=base+[0,85,210][i];
          return `<article><div class="hotel-photo"><img src="assets/hoteis/${place.value}-${i}.webp" alt="" width="336" height="185"><small>${['Essencial','Conforto','Superior'][i]}</small></div><div class="hotel-info"><h4>${name}</h4><p>${amenities[i]}</p>
            <div class="hotel-price"><span>Total da estadia</span><strong>${money(rate*nights*rooms)}</strong></div>
            <details><summary>Detalhes do preço</summary><p>${money(rate)} <span>por quarto e por noite</span> · ${rooms} <span>${rooms===1?'quarto':'quartos'}</span> × ${nights} <span>${nights===1?'noite':'noites'}</span></p></details></div></article>`;
        }).join('')}</div></section>`;
      results.querySelector('h3').focus();
    };
  }
  return {form,mount,options,cityName:index=>destinations[index][0]};
})();
