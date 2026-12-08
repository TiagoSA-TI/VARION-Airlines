'use strict';
const {aeroportos} = rede;
const city = code => aeroportos[code].cidade;
const airportLabel = code => city(code)+' ('+code+')';
const routeName = q => city(q.from)+' → '+city(q.to);
const today = () => rede.local(Date.now(),'CNF').data;
const dateText = iso => iso.split('-').reverse().join('/');
const duration = n => Math.floor(n/60)+'h'+String(n%60).padStart(2,'0');
const shortDay = iso => new Intl.DateTimeFormat('pt-BR',{weekday:'short',day:'2-digit',month:'2-digit',timeZone:'UTC'}).format(new Date(iso+'T12:00Z')).replace('.','');
const searchKey='varion.busca.v2';
function defaultSearch(round=false) {return {from:'',to:'',date:'',back:'',round,count:1,party:{adults:1,children:0,infants:0}}}
function validQuery(q) {
  return q && rede.destinos(q.from).includes(q.to) && rede.dataValida(q.date) && q.date>=today() && Number.isInteger(q.count) && (q.party ? validParty(q.party) && q.count===headcount(q.party) : q.count>=1 && q.count<=9) && typeof q.round==='boolean' && (!q.round || (rede.dataValida(q.back) && q.back>=q.date));
}
function restoreSearch() {
  try {const q=JSON.parse(sessionStorage.getItem(searchKey));if(validQuery(q)) return q;}catch{}
  return defaultSearch();
}
let search=restoreSearch(), outbound=null, flight=null, draft=null;
function remember() {try{sessionStorage.setItem(searchKey,JSON.stringify(search))}catch{}}
// The editable form and the submitted itinerary have independent lifetimes.
const formKey='varion.planejamento.v1';
function restorePlan() {
  let saved;
  try {saved=JSON.parse(sessionStorage.getItem(formKey))}catch{}
  const plan=defaultSearch(true), src=saved || (validQuery(search)?search:plan);
  plan.from=Object.hasOwn(aeroportos,src.from)?src.from:'';
  plan.to=Object.hasOwn(aeroportos,src.to) && (!plan.from || rede.destinos(plan.from).includes(src.to))?src.to:'';
  plan.date=rede.dataValida(src.date) && src.date>=today()?src.date:'';
  plan.back=(saved || src.round) && plan.date && rede.dataValida(src.back) && src.back>=plan.date?src.back:'';
  plan.coupon=src.coupon==='VARION10'?src.coupon:'';
  plan.milesOwner=src.milesOwner;
  plan.miles=Number.isSafeInteger(src.miles)?Math.max(0,src.miles):0;
  plan.round=src.round===true || Boolean(plan.back);
  plan.party=partyFor(src);plan.count=headcount(plan.party);
  plan.students=beneficios.estudantes({...plan,students:src.students});
  return plan;
}
let plan=restorePlan();
function savePlan(){try{sessionStorage.setItem(formKey,JSON.stringify(plan))}catch{}}
function setPlanFromResults(){plan={...search,party:partyFor(search),back:search.round?search.back:''};savePlan()}
// Mantém o valor escolhido durante a reserva, inclusive se a data da consulta mudar.
const selectionKey='varion.trechos.v2';
function saveSelection() {
  const key=leg=>leg && [leg.number,leg.fare,leg.seats||[],leg.exitAccepted||[],leg.price,!!leg.emCampanha,leg.segments?.map(key),leg.baggage];
  try {
    sessionStorage.setItem(selectionKey,JSON.stringify({query:JSON.stringify(search),draft,ida:key(flight||outbound),volta:key(flight?.returnLeg)}));
  } catch {}
}
function restoreSelection() {
  try {
    const saved=JSON.parse(sessionStorage.getItem(selectionKey));
    if(!saved || saved.query!==JSON.stringify(search))return;
    function findLeg(from,to,date,key) {
      if(!key)return null;
      const f=rede.itinerarios(from,to,date,today(),seatCount(search),from===search.to && outbound?outbound.end+45*60000:0).find(item=>item.number===key[0]);
      const fare=f?.tarifas.find(t=>t.nome===key[1] && t.lugares>=seatCount(search));
      return fare?selectJourney(f,fare,key):null;
    }
    const ida=findLeg(search.from,search.to,search.date,saved.ida);
    if(!ida)return;
    if(saved.draft?.names?.length===search.count && typeof saved.draft.email==='string')draft=saved.draft;
    if(!search.round){flight=ida;return}
    outbound=ida;
    const volta=findLeg(search.to,search.from,search.back,saved.volta);
    if(volta && volta.start>=ida.end+45*60000)flight={...ida,returnLeg:volta};
  } catch {}
}
restoreSelection();
function resetSelection(){outbound=null;flight=null;draft=null;saveSelection();transporte.clear()}
function bookDestination(code,offerDate) {
  if(!rede.porCodigo[code])return;
  plan.from=rede.hub;plan.to=code;
  if(rede.dataValida(offerDate) && offerDate>=today()){
    plan.date=offerDate;
    plan.round=false;
    plan.back='';
  }
  savePlan();go('buscar');
}
const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
function airportField(name,label,code) {
  return `<button class="fieldbox route-airport" type="button" data-route-end="${name}" aria-haspopup="dialog" aria-controls="airport-dialog">
    ${icon(name==='from'?'takeoff':'land')}<span><small>${label}</small><b>${code?airportLabel(code):'Cidade ou IATA'}</b></span></button>`;
}
function dateField(name,label,value) {
  return '<button class="fieldbox travel-date" type="button" data-date-field="'+name+'" aria-haspopup="dialog" aria-expanded="false">'+icon('calendar')+'<span><small>'+label+'</small><b class="'+(value?'':'placeholder')+'">'+(value?dateText(value):name==='date'?'Selecionar ida':'Adicionar volta')+'</b></span></button>';
}
function searchForm() {
  const profile=contas.current(),balance=contas.mileBalance(profile);
  const useMiles=profile?.id===plan.milesOwner && plan.miles>0;
  const expanded=location.hash==='#buscar' || Boolean(plan.from && plan.to);
  const milesOption=balance>0
    ? `<label class="flight-miles"><input type="checkbox" name="useMiles" ${useMiles?'checked':''}>Usar milhas</label>`
    : !profile?'<a class="flight-miles" href="#conta/acessar/buscar">Usar milhas</a>':'';
  return `<form id="searchform" data-round="${plan.round}">
    <div class="flight-search-header">
      <div class="trip-type" role="radiogroup" aria-label="Tipo de viagem">
        <label><input type="radio" name="tripType" value="round" ${plan.round?'checked':''}><span>Ida e volta</span></label>
        <label><input type="radio" name="tripType" value="one" ${plan.round?'':'checked'}><span>Somente ida</span></label>
      </div>
      <button type="button" class="flight-search-toggle" aria-label="Detalhes da busca" aria-controls="flight-search-options" aria-expanded="${expanded}">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      </button>
    </div>
    <div class="route-pair">
      ${airportField('from','Origem',plan.from)}
      <button type="button" class="route-swap" aria-label="Inverter trajeto" title="Inverter trajeto" ${!plan.from&&!plan.to?'disabled':''}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h15m-4-4 4 4-4 4M20 16H5m4 4-4-4 4-4"/></svg>
      </button>
      ${airportField('to','Destino',plan.to)}
    </div>
    <div id="flight-search-options" class="flight-search-options" ${expanded?'':'inert'}>
      <div class="flight-search-inner">
        <div class="flight-search-fields">
          <div class="flight-search-dates">
            ${dateField('date','Data de ida',plan.date)}
            ${dateField('back','Data da volta',plan.back)}
          </div>
          ${passengersField()}
          <label class="flight-promo fieldbox">
            <small>Código promocional</small>
            <input name="coupon" autocomplete="off" maxlength="24" placeholder="Opcional" value="${esc(plan.coupon||'')}">
          </label>
        </div>
        <div class="flight-search-actions">
          ${milesOption}
          <button class="primary" type="submit">${icon('search')} Buscar voos</button>
        </div>
      </div>
    </div>
  </form>`;
}
function submitSearch(form) {
  if(form.querySelector('.flight-search-options').inert)return;
  const couponInput=form.elements.coupon;
  const coupon=couponInput.value.trim().toUpperCase();
  if(coupon && coupon!=='VARION10'){
    couponInput.setCustomValidity(regional.text('Código promocional inválido.'));
    couponInput.focus();couponInput.reportValidity();couponInput.setCustomValidity('');return;
  }
  const miles=form.elements.useMiles?.checked?contas.mileBalance():0;
  plan.coupon=coupon;plan.miles=miles;plan.milesOwner=miles?contas.current()?.id:null;savePlan();
  const {from,to}=plan;
  if(!from || !rede.destinos(from).includes(to)){
    form.querySelector('[data-route-end="'+(from?'to':'from')+'"]').click();return;
  }
  if(!plan.date || plan.date<today()){calendario.abrir(form.querySelector('[data-date-field=date]'));return}
  if(plan.round && (!plan.back || plan.back<plan.date)){calendario.abrir(form.querySelector('[data-date-field=back]'));return}
  const q={from,to,coupon,miles,milesOwner:plan.milesOwner,date:plan.date,back:plan.round?plan.back:'',round:plan.round,count:headcount(plan.party),party:{...plan.party},students:beneficios.estudantes(plan)};
  if(!validQuery(q))return;
  search=q;remember();setPlanFromResults();resetSelection();go('voos');
}
function legQuery(back) {return back?{from:search.to,to:search.from,date:search.back}:search}
let dataCotacao;
function optionsFor(back,date) {
  const q=legQuery(back);
  return rede.itinerarios(q.from,q.to,date,dataCotacao||today(),seatCount(search),back && outbound?outbound.end+45*60000:0);
}
function lowest(back,date){
  const prices=optionsFor(back,date).flatMap(f=>f.tarifas.filter(t=>t.lugares>=seatCount(search)).map(t=>beneficios.tarifa(search,t,back?outbound:null).final));
  return prices.length?Math.min(...prices):null;
}
function arrivalLabel(f){return f.arrival+(f.arrivalDate && f.arrivalDate>f.date?' (+1 dia)':'')}
function results(back=false) {
  dataCotacao=today();
  const q=legQuery(back),list=optionsFor(back,q.date);
  const dates=Array.from({length:7},(_,i)=>rede.adicionar(q.date,i-3)).filter(d=>d>=today()&&(!back||d>=search.date));
  const datePrices=dates.map(d=>({d,price:lowest(back,d)}));
  const bestDatePrice=Math.min(...datePrices.filter(x=>x.price!==null).map(x=>x.price));
  const strip=datePrices.map(({d,price})=>'<button type="button" data-day="'+d+'" '+(q.date===d?'aria-current="date"':'')+' class="'+(price!==null&&price===bestDatePrice?'date-best':'')+'"><span>'+shortDay(d)+'</span><strong>'+(price===null?'Sem opção':money(farePerSeat(price,seatCount(search))))+'</strong>'+(price!==null&&price===bestDatePrice?'<small class="date-best-label">Menor preço</small>':'')+'</button>').join('');
  const flights=list.map((f,i)=>compararVoos(f,i,back)).join('');
  let empty='';
  if(lowest(back,q.date)===null){
    let sugestao=q.date;do{sugestao=rede.adicionar(sugestao,1)}while(lowest(back,sugestao)===null && sugestao<rede.adicionar(q.date,30));
    empty='<div class="empty-flights"><h2>Nenhuma opção para esta data</h2><p>'+(!list.length?'Não há voos disponíveis para este trecho e horário.':'As tarifas disponíveis não acomodam todos os passageiros.')+'</p>'+(lowest(back,sugestao)!==null?'<button class="secondary" data-day="'+sugestao+'">Ver voos em '+dateText(sugestao)+'</button>':'')+'</div>';
  }
  const tripStage=back?'Volta · 2 de 2':search.round?'Ida · 1 de 2':'Somente ida';
  const travelSummary=`<section class="results-overview" aria-label="Resumo da busca">
    <div class="results-overview-main">
      <div class="results-overview-route"><div class="results-stage"><span class="eyebrow">${tripStage}</span><span class="results-progress" aria-hidden="true"><i class="active"></i>${search.round?`<i class="${back?'active':''}"></i>`:''}</span></div>
      <h1><span>${city(q.from)} <small>${q.from}</small></span><span class="results-route-arrow" aria-hidden="true">${icon('arrowRight')}</span><span>${city(q.to)} <small>${q.to}</small></span></h1></div>
      <a class="results-edit-search" href="#buscar">${icon('search')} <span>Alterar busca</span></a>
    </div>
    <div class="results-overview-meta">
      <div class="results-meta-item">${icon('calendar')}<span><small>${back?'Volta':'Ida'}</small><strong>${dateText(q.date)}</strong></span></div>
      <div class="results-meta-item">${icon('people')}<span><small>Passageiros</small><strong>${passengerDescription(partyFor(search))}</strong></span></div>
      <span class="results-local-time">Horários locais</span>
    </div>
    ${back?`<div class="results-selected-outbound"><div><strong>Ida selecionada</strong><span>${outbound.number} · ${dateText(outbound.date)} · ${outbound.departure}</span></div><a href="#voos">Alterar ida ${icon('arrowRight')}</a></div>`:''}
  </section>`;
  return '<div class="wrap sub results-page">'+homeLink+travelSummary+'<h2 class="date-title">Compare as datas</h2><div class="date-strip" aria-label="Menor tarifa disponível por data">'+strip+'</div><p class="result-note">Valores médios por passageiro com assento, por trecho.</p>'+empty+flights+'</div>';
}
function selectJourney(f,t,saved){
  const leg={...f,fare:t.nome,price:saved?.[4]??t.valor,emCampanha:saved?.[5]??t.emCampanha};
  if(Array.isArray(saved?.[7]))leg.baggage=saved[7];
  if(f.segments){
    leg.segments=f.segments.map((part,i)=>selectJourney(part,t.parts[i],saved?.[6]?.[i]));
  }else{
    leg.exitAccepted=saved?.[3]||[];
    leg.seats=restoredSeats(leg,saved?.[2]||[],seatCount(search),search,leg.exitAccepted);
  }
  return leg;
}
function selectFare(value,back){
  const [i,j]=value.split('-').map(Number),f=optionsFor(back,legQuery(back).date)[i],t=f?.tarifas[j];
  if(!t||t.lugares<seatCount(search))return;
  const previous=back?flight?.returnLeg:(flight||outbound);
  const same=previous?.date===f.date && previous?.number===f.number;
  const leg=selectJourney(f,t);
  if(same){
    if(previous.fare===leg.fare && previous.baggage)leg.baggage=previous.baggage;
    directionLegs(leg).forEach((part,index)=>{
      const old=directionLegs(previous)[index];
      part.exitAccepted=old.exitAccepted||[];
      part.seats=restoredSeats(part,old.seats,seatCount(search),search,part.exitAccepted);
    });
  }
  if(!back && search.round){outbound=leg;if(!same)flight=null;else if(flight)flight={...leg,returnLeg:flight.returnLeg};saveSelection();go('voos/volta');return}
  flight=back?{...outbound,returnLeg:leg}:leg;saveSelection();go('assentos');
}
