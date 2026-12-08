'use strict';
const contas = (() => {
  const prefix = 'varion.cliente.v1.';
  const sessionKey = 'varion.sessao.v1';
  const personas = [
    ['novo','Lia Prado','Cliente novo'],
    ['apresentacao','Alex Monteiro','Apresentação: compra e check-in'],
    ['frequente','Caio Neves','Cliente frequente'],
    ['premium','Iara Luz','Cliente Premium'],
    ['proxima','Davi Reis','Viagem próxima'],
    ['emvoo','Nina Vale','Em viagem']
  ];
  const names = [...personas.map(p => p[1]), 'Luca Serra', 'Luna Melo', 'Noa Rios'];
  const read = id => id && JSON.parse(localStorage.getItem(prefix + id));
  const save = profile => localStorage.setItem(prefix + profile.id, JSON.stringify(profile));
  function current() {
    try { return read(localStorage.getItem(sessionKey)); } catch { return null; }
  }
  function records() {
    const list = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(storagePrefix)) {
        const r = JSON.parse(localStorage.getItem(key));
        if (r) list.push(r);
      }
    }
    return list;
  }
  function mileBalance(p=current()){
    if(!p?.demo)return 0;
    try{return Math.max(0,10000-trips(p.id).filter(r=>!r.claimed).reduce((sum,r)=>sum+(r.beneficio?.miles||0),0))}
    catch{return 0}
  }
  const trips = id => records().filter(r => r.owner === id);
  function available(p) {
    return !!p && !p.priorPurchase && !trips(p.id).some(r => r.welcomeCents > 0);
  }
  function discount(p, quote, flight) {
    if (!available(p) || bookingLegs(flight).some(l => l.emCampanha)) return 0;
    if (quote.beneficio.plano && !['Family','Duo','Student','Varion Club'].includes(quote.beneficio.plano)) return 0;
    return Math.round(Math.round(quote.passagens * 100) * .05);
  }
  function random(size) {
    return Array.from(crypto.getRandomValues(new Uint8Array(size)), b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
  }
  function code() {
    let value;
    do { value = random(6); } while (localStorage.getItem(storagePrefix + value));
    return value;
  }
  async function digest(id, pin) {
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(id + '/' + pin));
    return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2,'0')).join('');
  }
  async function issue(profile) {
    const pin = 'VR-' + random(8);
    profile.verifier = await digest(profile.id, pin);
    save(profile);
    return pin;
  }
  async function create(name) {
    let id;
    do { id = 'via-' + random(7).toLowerCase(); } while (read(id));
    const p = {id, name, preference:'Sem preferência'};
    return {p, pin:await issue(p)};
  }
  async function login(id, pin) {
    // Public demonstration credentials, never a real account or password.
    if(id==='demo' || id==='demo-apresentacao'){
      if(!(id==='demo'&&pin==='123') && !(id==='demo-apresentacao'&&['VARION123','123'].includes(pin)))return false;
      demo('apresentacao');return true;
    }
    const p = read(id);
    if (!p || p.demo || p.verifier !== await digest(id,pin)) return false;
    enter(p); return true;
  }
  function enter(p) {
    sessionStorage.removeItem('varion.bilhete.aberto');
    localStorage.setItem(sessionKey,p.id);
  }
  function logout() {
    localStorage.removeItem(sessionKey);
    sessionStorage.removeItem('varion.bilhete.aberto');
  }
  const contact = p => p.id + '@example.com';
  function seedTrip(p, destination, offset, scene) {
    const date = rede.adicionar(today(),offset);
    const flight = rede.voos('CNF',destination,date,rede.adicionar(date,-30))[0];
    const fare = flight.tarifas.find(t => t.lugares && (p.demo !== 'premium' || t.nome === 'Executiva')) || flight.tarifas[0];
    Object.assign(flight,{fare:fare.nome,price:fare.valor});
    flight.seats = [cabinSeats(flight).find(s => s.state === 'available' && !s.exit).id];
    const query = {...defaultSearch(),from:'CNF',to:destination,date};
    const quote = precificacao.resumo(query,flight);
    const slot = transporteCore.compatible('CNF','to',flight,false,0).at(-1);
    const record = {code:code(),owner:p.id,fixture:true,scene,query,flight,names:[p.name],email:contact(p),
      beneficio:quote.beneficio,seatTotal:quote.adicionais,welcomeCents:0,
      transport:scene === 'Próxima viagem' && slot ? [{...slot,passengers:[0]}] : []};
    localStorage.setItem(storagePrefix+record.code,JSON.stringify(record));
  }
  function demo(key) {
    const item = personas.find(x => x[0] === key);
    if (!item) throw Error('Perfil indisponível.');
    const id = 'demo-' + key;
    let p = read(id);
    if (!p) {
      p = {id,demo:key,name:item[1],preference:'Sem preferência',priorPurchase:!['novo','apresentacao'].includes(key),
        clubPreview:key === 'premium'?'Premium':null};
      // Remove seeds left by an interrupted first use before trying again.
      trips(id).filter(r=>r.fixture).forEach(r=>localStorage.removeItem(storagePrefix+r.code));
      if (['frequente','premium'].includes(key)) {
        seedTrip(p,'REC',-35,'Concluída'); seedTrip(p,'GRU',-12,'Concluída');
      }
      if (key === 'proxima') seedTrip(p,'GIG',2,'Próxima viagem');
      if (key === 'emvoo') seedTrip(p,'REC',0,'Em andamento');
      save(p);
    }
    enter(p);
    return p;
  }
  function reset(p) {
    if (!p?.demo) return;
    trips(p.id).forEach(r => {
      if (r.claimed) {
        delete r.owner; delete r.claimed;
        localStorage.setItem(storagePrefix+r.code,JSON.stringify(r));
      } else localStorage.removeItem(storagePrefix+r.code);
    });
    localStorage.removeItem(prefix+p.id);
    return demo(p.demo);
  }
  const surname = name => normalize(String(name || '').split(/\s+/).filter(Boolean).at(-1) || '');
  function match(r, last) {
    return !!r && (r.groundOnly || r.names.some(name => surname(name) === normalize(last)));
  }
  function allow(code) { sessionStorage.setItem('varion.bilhete.aberto',code); }
  function canView(r) {
    return r.groundOnly || current()?.id === r.owner && !!r.owner || sessionStorage.getItem('varion.bilhete.aberto') === r.code;
  }
  function claim(code,last) {
    const p = current(), r = getRecord(code);
    if (!p || !r || r.owner || r.groundOnly || !match(r,last)) throw Error('Confira o código e o sobrenome de uma reserva de visitante.');
    r.owner=p.id; r.claimed=true;
    localStorage.setItem(storagePrefix+code,JSON.stringify(r));
  }
  return {mileBalance,personas,names,read,save,current,trips,available,discount,code,create,issue,login,enter,logout,contact,demo,reset,match,allow,canView,claim};
})();
