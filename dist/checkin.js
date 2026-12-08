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
function boardingQr(text){
 const bytes=Array.from(text,c=>c.charCodeAt(0)),size=37;if(bytes.length>106||bytes.some(b=>b>127))throw Error('QR payload too long');
 const bits=[],put=(n,k)=>{for(let i=k-1;i>=0;i--)bits.push(n>>>i&1)};
 put(4,4);put(bytes.length,8);for(const byte of bytes)put(byte,8);put(0,Math.min(4,864-bits.length));while(bits.length%8)bits.push(0);
 const data=[];for(let i=0;i<bits.length;i+=8)data.push(bits.slice(i,i+8).reduce((a,b)=>a*2+b,0));for(let pad=0;data.length<108;pad++)data.push(pad%2?17:236);
 const mul=(a,b)=>{let r=0;while(b){if(b&1)r^=a;b>>>=1;a<<=1;if(a&256)a^=285}return r};
 let gen=[1],root=1;for(let i=0;i<26;i++){const next=Array(gen.length+1).fill(0);gen.forEach((v,j)=>{next[j]^=v;next[j+1]^=mul(v,root)});gen=next;root=mul(root,2)}
 const rem=[...data,...Array(26).fill(0)];for(let i=0;i<108;i++){const v=rem[i];for(let j=0;j<gen.length;j++)rem[i+j]^=mul(v,gen[j])}const stream=[...data,...rem.slice(108)];
 const m=Array.from({length:size},()=>Array(size).fill(null));const set=(x,y,v)=>{if(x>=0&&x<size&&y>=0&&y<size)m[y][x]=v?1:0};
 for(const [cx,cy] of [[3,3],[size-4,3],[3,size-4]])for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy));set(cx+dx,cy+dy,d!==2&&d!==4)}
 for(let i=8;i<size-8;i++){set(i,6,i%2===0);set(6,i,i%2===0)}
 for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(30+dx,30+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1);
 const fmt=0x77c4,fb=i=>fmt>>>i&1;for(let i=0;i<6;i++)set(8,i,fb(i));set(8,7,fb(6));set(8,8,fb(7));set(7,8,fb(8));for(let i=9;i<15;i++)set(14-i,8,fb(i));for(let i=0;i<8;i++)set(size-1-i,8,fb(i));for(let i=8;i<15;i++)set(8,size-15+i,fb(i));set(8,size-8,1);
 let bit=0,up=true;for(let x=size-1;x>=1;x-=2){if(x===6)x--;for(let y=0;y<size;y++){const row=up?size-1-y:y;for(let j=0;j<2;j++){const col=x-j;if(m[row][col]!==null)continue;const v=bit<stream.length*8?(stream[bit>>>3]>>>(7-(bit&7)))&1:0;m[row][col]=v^((row+col)%2===0?1:0);bit++}}up=!up}return m;
}
function cardPath(code,i,p){return '#cartao/'+code+'/'+i+'/'+p}
function cardUrl(code,i,p){return 'https://varion-airlines.vercel.app/'+cardPath(code,i,p)}
function qrMarkup(url){
 const m=boardingQr(url),path=m.flatMap((row,y)=>row.map((v,x)=>v?'M'+(x+4)+' '+(y+4)+'h1v1h-1z':'')).join('');
 return '<svg class="ci-qr" viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="QR Code do cartão de embarque" shape-rendering="crispEdges"><rect width="45" height="45" fill="white"/><path fill="#111111" d="'+path+'"/></svg>';
}
function cardData(r,leg,i,p,v){
 const infant=p>=seatCount(r.query),[h,m]=String(leg.departure).split(':').map(Number),mins=h*60+m-35,n=(mins+1440)%1440;
 const boarding=Number.isFinite(mins)?String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')+(mins<0?' (dia anterior)':''):'A definir';
 const row=Number(String(v.seat||'').match(/\d+/)?.[0]||0),group=infant||p<partyFor(r.query).infants?'Prioritário':leg.fare==='Executiva'?'1':row>=15?'2':'3';
 return {boarding,group,seat:infant?'Bebê de colo':v.seat||'A definir',url:cardUrl(r.code,i,p)};
}
function passCard(r,leg,i,p,v,single=false){
 const d=cardData(r,leg,i,p,v),ref=r.code+':'+i+':'+p;
 return `<article class="ci-pass"><div class="ci-pass-top"><span class="ci-pass-brand"><img src="assets/marca.png" alt=""><img src="assets/nome.png" alt="VARION"></span><span>Cartão de embarque</span></div><div class="ci-pass-body"><div class="ci-pass-route"><div><strong>${e(leg.from)}</strong><small>${e(city(leg.from))}</small></div>${icon('fly')}<div><strong>${e(leg.to)}</strong><small>${e(city(leg.to))}</small></div></div><dl><div class="ci-pass-name"><dt>Passageiro</dt><dd>${e(r.names[p])}</dd></div><div><dt>Voo</dt><dd>${e(leg.number)}</dd></div><div><dt>Data</dt><dd>${e(dateText(leg.date))}</dd></div><div><dt>Embarque previsto</dt><dd>${e(d.boarding)}</dd></div><div class="ci-pass-seat"><dt>Assento</dt><dd>${e(d.seat)}</dd></div><div><dt>Partida</dt><dd>${e(leg.departure)}</dd></div><div><dt>Grupo</dt><dd>${e(d.group)}</dd></div><div><dt>Tarifa</dt><dd>${e(leg.fare||'—')}</dd></div><div><dt>Portão</dt><dd>A definir</dd></div></dl><div class="ci-qr-wrap">${qrMarkup(d.url)}<small>Escaneie para consultar o cartão</small></div></div><div class="ci-pass-stub"><div><small>Localizador</small><strong>${e(r.code)}</strong></div><div><small>Trecho ${i+1}</small><strong>${e(legDirection(r.flight,i))}</strong></div><span>✓ Check-in confirmado</span></div><p class="ci-watermark">PROJETO ACADÊMICO · SEM VALIDADE PARA EMBARQUE REAL</p><div class="ci-pass-actions">${single?'':'<a class="secondary" href="'+cardPath(r.code,i,p)+'">Abrir cartão '+arrow()+'</a>'}<button class="primary" type="button" data-ci-share="${e(ref)}">Compartilhar cartão</button>${single?'<button type="button" class="secondary" data-ci-copy="'+e(ref)+'">Copiar link</button>':''}<small class="ci-share-status" role="status"></small></div></article>`;
}
function cards(r,legs){
 return legs.flatMap((leg,i)=>Object.entries(stored(r,i)).filter(([p,v])=>/^\d+$/.test(p)&&r.names[Number(p)]&&v?.at).map(([p,v])=>passCard(r,leg,i,Number(p),v))).join('');
}
function getPass(code,i,p){
 if(!validCode(code)||!/^\d+$/.test(String(i))||!/^\d+$/.test(String(p)))return null;
 const r=record(code);if(!r||!contas.canView(r))return null;
 i=Number(i);p=Number(p);const leg=bookingLegs(r.flight)[i],v=stored(r,i)[p];
 return leg&&r.names[p]&&v?.at?{r,leg,i,p,v}:null;
}
function individual(code,i,p){
 const item=getPass(String(code||'').toUpperCase(),i,p);
 if(!item)return frame('<section class="ci-card"><h2>Cartão indisponível neste navegador</h2><p>Acesse a conta e a reserva no navegador em que realizou o check-in para consultar o cartão.</p><a class="secondary" href="#reservas">Minhas reservas '+arrow()+'</a></section>',3);
 const {r,leg,v}=item;
 return frame('<section class="ci-cards ci-individual" id="ci-cards"><div class="ci-card-title"><div><h2>Seu cartão de embarque</h2><p>Apresente ou compartilhe seu cartão.</p></div><button type="button" class="secondary" data-ci-print>Imprimir / salvar PDF</button></div><div class="ci-card-grid">'+passCard(r,leg,item.i,item.p,v,true)+'</div><div class="ci-complete-actions"><a class="secondary" href="#check-in/'+e(r.code)+'">Ver todos os cartões</a><a class="primary" href="#reservas">Minhas reservas '+arrow()+'</a></div></section>',3);
}
async function cardImage(item){
 const {r,leg,i,p,v}=item,d=cardData(r,leg,i,p,v),canvas=document.createElement('canvas');canvas.width=720;canvas.height=1120;
 const c=canvas.getContext('2d');if(!c)throw Error('Não foi possível gerar a imagem.');
 c.fillStyle='#fff';c.fillRect(0,0,720,1120);c.fillStyle='#54269b';c.fillRect(0,0,720,120);
 const txt=(s,x,y,size=24,color='#142d59',bold=false,max=630)=>{c.font=(bold?'bold ':'')+size+'px Arial,sans-serif';c.fillStyle=color;c.fillText(String(s),x,y,max)};
 txt('VARION AIRLINES',40,50,27,'#fff',true);txt('CARTÃO DE EMBARQUE',40,85,20,'#fff');
 txt(leg.from+'  →  '+leg.to,40,195,57,'#54269b',true);txt(city(leg.from)+'  →  '+city(leg.to),40,232,23);
 txt('PASSAGEIRO',40,285,16,'#677389');txt(r.names[p],40,321,30,'#142d59',true);
 const fields=[['VOO',leg.number],['DATA',dateText(leg.date)],['EMBARQUE PREVISTO',d.boarding],['PARTIDA',leg.departure],['ASSENTO',d.seat],['GRUPO',d.group],['PORTÃO','A definir'],['LOCALIZADOR',r.code]];
 fields.forEach(([label,value],j)=>{const x=40+j%2*340,y=375+Math.floor(j/2)*82;txt(label,x,y,16,'#677389');txt(value,x,y+32,26,'#142d59',true,300)});
 const matrix=boardingQr(d.url),scale=6,x=225,y=715;c.fillStyle='white';c.fillRect(x,y,270,270);c.fillStyle='#111';matrix.forEach((row,dy)=>row.forEach((v,dx)=>{if(v)c.fillRect(x+(dx+4)*scale,y+(dy+4)*scale,scale,scale)}));
 txt('Escaneie para consultar o cartão',195,1009,19,'#677389');txt('CHECK-IN CONFIRMADO',40,1050,22,'#22674b',true);txt('PROJETO ACADÊMICO · SEM VALIDADE PARA EMBARQUE REAL',40,1090,17,'#677389',false,640);
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('Não foi possível gerar a imagem.');
 return new File([blob],'VARION-'+r.code+'-'+(i+1)+'-'+(p+1)+'.png',{type:'image/png'});
}
async function sharePass(button,copy=false){
 const [code,i,p]=(button.dataset.ciShare||button.dataset.ciCopy||'').split(':'),item=getPass(code,i,p),status=button.closest('.ci-pass-actions')?.querySelector('.ci-share-status');
 if(!item)return;button.disabled=true;
 try{
   if(copy){await navigator.clipboard.writeText(cardUrl(code,Number(i),Number(p)));if(status)status.textContent='Link copiado.';return}
   const file=await cardImage(item);
   if(navigator.share&&navigator.canShare?.({files:[file]})){
     await navigator.share({files:[file],title:'Cartão de embarque VARION'});if(status)status.textContent='Cartão compartilhado.';
   }else{
     const a=document.createElement('a'),objectUrl=URL.createObjectURL(file);a.href=objectUrl;a.download=file.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(objectUrl),1000);
     if(status)status.textContent='Imagem salva para compartilhar.';
   }
 }catch(err){if(err.name!=='AbortError'&&status)status.textContent='Não foi possível compartilhar. Tente novamente.'}
 finally{button.disabled=false}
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
     const share=event.target.closest('[data-ci-share],[data-ci-copy]');if(share){sharePass(share,share.hasAttribute('data-ci-copy'));return}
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
 return {page,individual,submit,link,eligible,allocate,validCode};
})();
