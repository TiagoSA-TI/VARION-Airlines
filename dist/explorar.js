'use strict';
const imagens={
 SCL:['santiago.webp','Costanera Center e a paisagem de Santiago ao entardecer'],
 GRU:['sao-paulo.webp','Avenida Paulista vista do alto'],
 SSA:['salvador.jpg','Casarões do Pelourinho, em Salvador']
};
function foto(code){const [src,alt]=imagens[code];return '<img src="assets/'+src+'" alt="'+alt+'" loading="lazy">'}
function linkBusca(code,texto){
  return `<button type="button" class="dest-link" data-dest="${code}"
    aria-label="${texto} para ${esc(city(code))}"><span>${texto}</span>${icon('arrowRight')}</button>`;
}
function destaque(code) {
  const a=aeroportos[code],compra=today();
  // Cota a semana a partir de 21 dias e leva a data da oferta ao formulário.
  let oferta=null;
  for(let dias=21;dias<28;dias++){
    const data=rede.adicionar(compra,dias);
    for(const voo of rede.voos(rede.hub,code,data,compra)){
      const economica=voo.tarifas[0];
      if(economica.lugares>=seated(plan.party) && (!oferta || economica.valor<oferta.valor))
        oferta={data,valor:economica.valor};
    }
  }
  const preco=oferta?`<div id="offer-price-${code}" class="offer-price"><small>A partir de</small><strong>${money(oferta.valor)}</strong></div>`
    :'<p class="offer-context">Consulte datas e tarifas.</p>';
  return `<article class="destination-offer" data-photo="${code}">
    <div class="offer-photo">${foto(code)}</div>
    <div class="offer-body">
      <p class="offer-location"><span>${a.pais}</span> <span aria-hidden="true">·</span> <span>${code}</span></p>
      <h3>${a.cidade}</h3>
      <div class="offer-bottom"><div>
        ${preco}
        ${oferta?`<p id="offer-context-${code}" class="offer-context"><span>Por pessoa, só ida</span><time datetime="${oferta.data}">${dateText(oferta.data)}</time></p>`:''}
      </div><span class="offer-cta" aria-hidden="true"><span>Ver voos</span>${icon('arrowRight')}</span></div>
    </div>
    <button type="button" class="offer-trigger" data-dest="${code}" aria-label="Ver voos para ${esc(a.cidade)}"
      ${oferta?`data-offer-date="${oferta.data}" aria-describedby="offer-price-${code} offer-context-${code}"`:''}></button>
  </article>`;
}
const atlas={scope:'all',query:''};
const atlasScopes=[['all','Todos'],['domestic','Brasil'],['international','Internacionais']];
const atlasRoutes=rede.rotas.slice().sort((a,b)=>city(a.code).localeCompare(city(b.code),'pt-BR'));

function atlasMatches(){
  const terms=normalize(atlas.query).split(/\s+/).filter(Boolean);
  return atlasRoutes.filter(route=>{
    if(atlas.scope!=='all' && route.internacional!==(atlas.scope==='international'))return false;
    const {code,cidade,aeroporto,regiao,pais}=aeroportos[route.code];
    const names=[code,cidade,aeroporto,regiao,pais];
    const text=normalize([...names,...names.map(spanishText)].join(' '));
    return terms.every(term=>text.includes(term));
  });
}
function atlasCount(routes){
  return `${routes.length} ${routes.length===1?'destino':'destinos'}`;
}
function atlasCards(routes){
  if(!routes.length){
    return `<div class="atlas-empty">
      <h2>Nenhum destino encontrado</h2><p>Tente outra cidade ou código de aeroporto.</p>
      <button type="button" class="secondary" data-atlas-reset>Limpar filtros</button>
    </div>`;
  }
  return routes.map(({code,frequencia,minutos,internacional})=>{
    const {cidade,aeroporto,regiao,pais}=aeroportos[code];
    const subtitles=[...new Set([aeroporto,internacional?pais:regiao])].filter(label=>label!==cidade);
    return `<button type="button" class="atlas-destination" data-dest="${code}" aria-label="Buscar voos para ${esc(cidade)}"
      aria-describedby="atlas-information-${code} atlas-times-${code}">
      <span class="atlas-card-head"><b class="airport-code">${code}</b>
        <span class="atlas-card-text"><strong>${cidade}</strong><small id="atlas-information-${code}">${subtitles.map(label=>`<span>${label}</span>`).join(' <span aria-hidden="true">·</span> ')}</small></span>
        ${icon('chevronRight')}
      </span>
      <span class="atlas-card-meta" id="atlas-times-${code}"><span>${frequencia}</span><span><span class="sr">Duração prevista</span> ${duration(minutos)}</span></span>
    </button>`;
  }).join('');
}
function destinosPage(){
  const routes=atlasMatches();
  return `<div class="wrap sub atlas">${homeLink}
    <div class="atlas-head">
      <div><h1>Nossos destinos</h1><p class="lead">Explore os destinos com voos diretos de Confins.</p></div>
      <a class="secondary atlas-map-link" href="#malha">${icon('pin')} <span>Explorar no mapa</span></a>
    </div>
    <div class="atlas-tools">
      <label class="atlas-search">${icon('search')}<span class="sr">Buscar destinos</span>
        <input type="search" id="atlas-query" autocomplete="off" placeholder="Cidade, país ou aeroporto" value="${esc(atlas.query)}" aria-controls="atlas-results">
      </label>
      <div class="atlas-filters" role="group" aria-label="Filtrar destinos">${atlasScopes.map(([scope,label])=>
        `<button type="button" data-atlas-scope="${scope}" aria-pressed="${scope===atlas.scope}" aria-controls="atlas-results">${label}</button>`).join('')}</div>
    </div>
    <p class="atlas-count" role="status" data-atlas-count>${atlasCount(routes)}</p>
    <div id="atlas-results" class="atlas-grid">${atlasCards(routes)}</div>
  </div>`;
}
function bindAtlas(root){
  function update(page){
    const routes=atlasMatches();
    page.querySelector('[data-atlas-count]').textContent=atlasCount(routes);
    page.querySelector('#atlas-results').innerHTML=atlasCards(routes);
  }
  root.addEventListener('input',event=>{
    if(event.target.id!=='atlas-query')return;
    atlas.query=event.target.value;
    update(event.target.closest('.atlas'));
  });
  root.addEventListener('click',event=>{
    const button=event.target.closest('[data-atlas-scope],[data-atlas-reset]');
    if(!button)return;
    const page=button.closest('.atlas'),reset=button.hasAttribute('data-atlas-reset');
    atlas.scope=reset?'all':button.dataset.atlasScope;
    if(reset){
      atlas.query='';
      const input=page.querySelector('#atlas-query');
      input.value='';
      input.focus();
    }
    page.querySelectorAll('[data-atlas-scope]').forEach(control=>
      control.setAttribute('aria-pressed',String(control.dataset.atlasScope===atlas.scope)));
    update(page);
  });
}
const mapa={filtro:'Todas',code:'EZE'};
const filtros=['Todas','Nacionais','Internacionais'];
const visiveis=()=>rede.rotas.filter(r=>mapa.filtro==='Todas'||r.internacional===(mapa.filtro==='Internacionais'));
const ponto=(lon,lat)=>[(lon+85)*11.9,(11-lat)*12.8];
const coord=(lon,lat)=>ponto(lon,lat).map(n=>n.toFixed(1)).join(' ');
let contornos;
function mapaSVG(){
  if(!contornos)contornos=GEOGRAFIA.map(p=>'<path class="land '+(p.id==='BRA'?'brazil':'')+'" fill-rule="evenodd" d="'+p.aneis.map(r=>'M'+r.map(([x,y])=>coord(x,y)).join('L')+'Z').join('')+'"/>').join('');
  const hub=aeroportos.CNF,[hx,hy]=ponto(hub.lon,hub.lat);
  const view=mapa.filtro==='Nacionais'?'105 55 535 510':'0 15 705 633';
  const routes=visiveis().sort((a,b)=>(a.code===mapa.code)-(b.code===mapa.code));
  const lines=rede.ligacoes.filter(r=>routes.some(v=>v.code===r.code) && (r.base===rede.hub || mapa.filtro!=='Internacionais'));
  const curves=lines.map(r=>{
    const a=aeroportos[r.base],b=aeroportos[r.code];
    const [x,y]=ponto(a.lon,a.lat),[x2,y2]=ponto(b.lon,b.lat);
    const selected=r.code===mapa.code || r.base===mapa.code;
    return '<path class="air-path '+(selected?'selected':'')+'" d="M'+x+' '+y+' Q'+((x+x2)/2+(y2-y)*.19)+' '+((y+y2)/2-(x2-x)*.19)+' '+x2+' '+y2+'" pathLength="1"/>';
  }).join('');
  const offsets={GRU:[-9,3],CWB:[-9,5],EZE:[-12,17],MVD:[11,13],GIG:[10,12],POA:[10,3],ASU:[-10,4],BOG:[11,4],LIM:[-10,5],SCL:[-10,4]};
  const pins=routes.map(r=>{const a=aeroportos[r.code],[x,y]=ponto(a.lon,a.lat),[dx,dy]=offsets[r.code]||[10,2];
    return '<g class="map-pin '+(r.code===mapa.code?'selected':'')+'" data-pin="'+r.code+'" role="button" tabindex="0" aria-label="Selecionar '+city(r.code)+'" aria-pressed="'+(r.code===mapa.code)+'" transform="translate('+x+' '+y+')"><circle class="hit" r="12"/><circle class="dot" r="4.5"/><text x="'+dx+'" y="'+dy+'" text-anchor="'+(dx<0?'end':'start')+'">'+r.code+'</text></g>';}).join('');
  return '<svg viewBox="'+view+'" class="route-map" role="group" aria-label="Mapa de rotas"><defs><pattern id="graticula" width="59.5" height="64" patternUnits="userSpaceOnUse"><path d="M0 64V0H59.5" fill="none" stroke="#a9c1ca" stroke-width=".65"/></pattern></defs><rect x="-50" y="-50" width="850" height="1000" fill="#dce8eb"/>'+contornos+'<rect x="-50" y="-50" width="850" height="1000" fill="url(#graticula)" pointer-events="none"/><text class="water-name" x="54" y="410" transform="rotate(-74 54 410)">PACÍFICO</text><text class="water-name" x="514" y="552" transform="rotate(-55 514 552)">ATLÂNTICO</text><text class="country-name" x="340" y="247">BRASIL</text>'+curves+pins+'<g class="hub" transform="translate('+hx+' '+hy+')"><circle r="9"/><circle r="4"/><text x="13" y="-4">CNF · Confins</text></g></svg>';
}
function mapaPanel(){
  const r=rede.porCodigo[mapa.code],a=aeroportos[r.code],dias=['dom','seg','ter','qua','qui','sex','sáb'];
  return '<div class="map-layout"><div class="map-canvas">'+mapaSVG()+'<small>Cartografia · Natural Earth</small></div><div class="map-detail"><label for="airport-map">Selecione um destino</label><select id="airport-map">'+visiveis().map(v=>'<option value="'+v.code+'" '+(v.code===r.code?'selected':'')+'>'+airportLabel(v.code)+'</option>').join('')+'</select><div class="map-detail-copy"><span class="eyebrow">'+a.pais+' · Voo direto</span><h2>'+a.cidade+'</h2><p>'+a.aeroporto+' ('+a.code+')</p><div class="map-itin"><b>CNF</b><i></i>'+icon('fly')+'<i></i><b>'+a.code+'</b></div><dl><div><dt>CNF · Frequência</dt><dd>'+r.frequencia+'</dd></div><div><dt>Operação</dt><dd>'+(r.dias.length===7?'Todos os dias':[1,2,3,4,5,6,0].filter(i=>r.dias.includes(i)).map(i=>dias[i]).join(', '))+'</dd></div><div><dt>Duração prevista</dt><dd>'+duration(r.minutos)+'</dd></div></dl>'+linkBusca(a.code,'Buscar passagens')+'</div></div></div>';
}
function paginaMapa(){return '<div class="wrap sub map-page">'+homeLink+'<h1>Mapa de rotas</h1><p class="lead">Parta de Confins e explore cada ligação da VARION.</p><div class="map-filters" role="group" aria-label="Filtrar rotas">'+filtros.map(f=>'<button data-filter="'+f+'" aria-pressed="'+(mapa.filtro===f)+'">'+f+'</button>').join('')+'</div><div id="map-body">'+mapaPanel()+'</div></div>'}
function updateMap(code,focus=''){
  if(!rede.porCodigo[code])return;
  mapa.code=code;document.getElementById('map-body').innerHTML=mapaPanel();
  if(focus)document.querySelector(focus)?.focus({preventScroll:true});
}
let boardDate=today(), boardMode='partidas';
function boardRows(){
  const outbound=boardMode==='partidas';
  const list=rede.rotas.flatMap(r=>rede.voos(outbound?'CNF':r.code,outbound?r.code:'CNF',boardDate)).filter(f=>(outbound?f.date:f.arrivalDate)===boardDate).sort((a,b)=>outbound?a.start-b.start:a.end-b.end);
  return list.map(f=>{
    const code=outbound?f.to:f.from,hh=outbound?f.departure:f.arrival;
    const [h,m]=hh.split(':').map(Number),delta=h*60+m-720;
    const status=outbound?(delta<0?'Partiu':delta<=35?'Em embarque':'Previsto'):(delta<0?'Chegou':delta<=40?'Em aproximação':'Previsto');
    return '<tr><td>'+hh+'</td><td>'+f.number+'</td><td>'+city(code)+' <small>'+code+'</small></td><td><span class="board-status '+(delta<0?'past':delta<=40?'soon':'')+'">'+status+'</span></td></tr>';
  }).join('');
}
function painel(){return '<div class="wrap sub board-page">'+homeLink+'<span class="eyebrow">Aeroporto de Confins · CNF</span><h1>Painel de voos</h1><p class="lead">Partidas e chegadas em Belo Horizonte. Status simulados para as 12h da data consultada, no horário de Confins.</p><div class="board-tools"><div class="map-filters">'+['partidas','chegadas'].map(m=>'<button data-board="'+m+'" aria-pressed="'+(m===boardMode)+'">'+(m==='partidas'?'Partidas':'Chegadas')+'</button>').join('')+'</div><label>Data <input type="date" id="board-date" required value="'+boardDate+'"></label></div><table class="board-table"><caption class="sr">'+boardMode+' em Confins</caption><thead><tr><th>Hora</th><th>Voo</th><th>'+(boardMode==='partidas'?'Destino':'Origem')+'</th><th>Status</th></tr></thead><tbody>'+boardRows()+'</tbody></table></div>'}
