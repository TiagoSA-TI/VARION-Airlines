'use strict';
// Malha oficial. Horários de partida no hub, durações, tarifas e lotações são demonstrativos.
const rede = (() => {
  const hub = 'CNF';
  const brasil = 'America/Sao_Paulo';
  const diario = [0, 1, 2, 3, 4, 5, 6];
  const aeroportos = {};
  const rotas = [];
  function aeroporto(code, cidade, aeroporto, regiao, pais, lon, lat, zona) {
    aeroportos[code] = {code, cidade, aeroporto, regiao, pais, lon, lat, zona};
  }
  aeroporto(hub,'Belo Horizonte','Confins','Minas Gerais','Brasil',-43.972,-19.635,brasil);
  // Cada partida programada atende a ida e seu retorno operacional com a mesma aeronave.
  const partida = (hora,aircraft) => ({hora,aircraft});
  function rota(code,cidade,nome,regiao,pais,lon,lat,zona,minutos,partidas,dias=diario) {
    aeroporto(code,cidade,nome,regiao,pais,lon,lat,zona);
    const frequencia = dias.length === 7
      ? partidas.length === 1 ? '1 voo diário' : partidas.length+' voos diários'
      : dias.length+' voos semanais';
    rotas.push({code,minutos,partidas,dias,frequencia,internacional:pais!=='Brasil',numero:2100+rotas.length*10});
  }
  rota('GRU','São Paulo','Guarulhos','São Paulo','Brasil',-46.473,-23.436,brasil,80,[partida('06:10','max8'), partida('12:45','e190'), partida('18:40','a319')]);
  rota('GIG','Rio de Janeiro','Galeão','Rio de Janeiro','Brasil',-43.251,-22.810,brasil,65,[partida('07:10','a319'), partida('16:20','max8')]);
  rota('BSB','Brasília','Presidente Juscelino Kubitschek','Distrito Federal','Brasil',-47.921,-15.871,brasil,85,[partida('07:40','e190'), partida('17:20','a319')]);
  rota('POA','Porto Alegre','Salgado Filho','Rio Grande do Sul','Brasil',-51.171,-29.994,brasil,140,[partida('09:15','a319')]);
  rota('SSA','Salvador','Deputado Luís Eduardo Magalhães','Bahia','Brasil',-38.323,-12.908,brasil,100,[partida('08:30','a319')]);
  rota('REC','Recife','Guararapes','Pernambuco','Brasil',-34.919,-8.126,brasil,145,[partida('10:20','max8')]);
  rota('CWB','Curitiba','Afonso Pena','Paraná','Brasil',-49.176,-25.529,brasil,100,[partida('14:15','e190')]);
  rota('FOR','Fortaleza','Pinto Martins','Ceará','Brasil',-38.533,-3.776,brasil,165,[partida('09:45','max8')]);
  rota('EZE','Buenos Aires','Ezeiza','Buenos Aires','Argentina',-58.536,-34.822,'America/Argentina/Buenos_Aires',215,[partida('08:10','max8'),partida('18:15','max8')]);
  rota('SCL','Santiago','Arturo Merino Benítez','Santiago','Chile',-70.786,-33.393,'America/Santiago',285,[partida('09:05','max8')],[1,2,4,5,0]);
  rota('MVD','Montevidéu','Carrasco','Canelones','Uruguai',-56.030,-34.838,'America/Montevideo',165,[partida('11:10','a319')],[1,3,5,6]);
  rota('ASU','Assunção','Silvio Pettirossi','Central','Paraguai',-57.520,-25.240,'America/Asuncion',140,[partida('12:10','e190')],[2,4,6,0]);
  rota('LIM','Lima','Jorge Chávez','Callao','Peru',-77.114,-12.022,'America/Lima',330,[partida('07:05','max8')],[1,4,6]);
  rota('BOG','Bogotá','El Dorado','Bogotá','Colômbia',-74.147,4.702,'America/Bogota',370,[partida('06:45','max8')],[2,5,0]);
  const tresDias=[1,3,5], quatroDias=[0,2,4,6];
  rota('BEL','Belém','Val-de-Cans','Pará','Brasil',-48.476,-1.379,brasil,185,[partida('06:20','a319')]);
  rota('BVB','Boa Vista','Boa Vista','Roraima','Brasil',-60.692,2.841,'America/Boa_Vista',255,[partida('06:00','a319')],tresDias);
  rota('MCP','Macapá','Macapá','Amapá','Brasil',-51.072,0.051,brasil,200,[partida('08:15','e190')],tresDias);
  rota('PVH','Porto Velho','Governador Jorge Teixeira','Rondônia','Brasil',-63.902,-8.709,'America/Porto_Velho',200,[partida('06:05','a319')],tresDias);
  rota('RBR','Rio Branco','Plácido de Castro','Acre','Brasil',-67.898,-9.868,'America/Rio_Branco',225,[partida('07:00','a319')],tresDias);
  const porCodigo = Object.fromEntries(rotas.map(r=>[r.code,r]));
  const ligacoes=rotas.map(r=>({...r,base:hub}));
  function ligar(base,code,minutos,hora,aircraft,referencia,dias=diario){
    ligacoes.push({base,code,minutos,referencia,dias,partidas:[partida(hora,aircraft)],numero:3000+ligacoes.length*10});
  }
  ligar('BSB','BEL',150,'17:30','a319',[990, 810]);
  ligar('BSB','BVB',215,'06:10','a319',[1600, 1300],quatroDias);
  ligar('BSB','PVH',175,'07:00','e190',[1250, 1050],quatroDias);
  ligar('BSB','RBR',195,'06:30','a319',[1480, 1210],quatroDias);
  ligar('BEL','MCP',55,'07:10','e190',[470, 360]);
  ligar('REC','BEL',150,'13:00','a319',[1200, 950]);
  ligar('REC','FOR',85,'07:10','e190',[690, 550]);
  ligar('REC','SSA',85,'20:30','a319',[680, 540]);
  const destinos=origem=>Object.hasOwn(aeroportos,origem)?Object.keys(aeroportos).filter(c=>c!==origem):[];
  const vizinhos=Object.fromEntries(Object.keys(aeroportos).map(code=>[code,ligacoes.flatMap(r=>
    r.base===code?[r.code]:r.code===code?[r.base]:[])]));
  const formatadores = new Map();
  function local(ms,code) {
    const zona=aeroportos[code].zona;
    if (!formatadores.has(zona)) formatadores.set(zona,new Intl.DateTimeFormat('sv-SE',{timeZone:zona,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}));
    const [data,hora]=formatadores.get(zona).format(ms).split(' ');
    return {data,hora};
  }
  function adicionar(data,dias) {return new Date(Date.parse(data+'T12:00:00Z')+dias*86400000).toISOString().slice(0,10)}
  function dataValida(s) {return typeof s==='string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s+'T12:00:00Z')) && adicionar(s,0)===s}
  function voos(from,to,data,compra=local(Date.now(),hub).data) {
    if (!dataValida(data) || !destinos(from).includes(to)) return [];
    const rota=ligacoes.find(r=>(r.base===from && r.code===to)||(r.base===to && r.code===from));
    if(!rota)return [];
    const ida=from===rota.base;
    if (!rota.dias.includes(new Date(data+'T12:00:00Z').getUTCDay())) return [];
    return rota.partidas.map(({hora,aircraft},i)=>{
      const alvo=Date.parse(data+'T'+hora+':00Z');
      const noHub=local(alvo,rota.base);
      const base=alvo+(alvo-Date.parse(noHub.data+'T'+noHub.hora+':00Z'));
      const partida=ida?base:base+(rota.minutos+65)*60000;
      const chegada=partida+rota.minutos*60000;
      const saida=local(partida,from), fim=local(chegada,to);
      const numero=rota.numero+2*i+(ida?0:1);
      const seq=Math.floor(alvo/86400000)+numero;
      const voo={from,to,aircraft,capacity:capacidade(aircraft),date:saida.data,arrivalDate:fim.data,departure:saida.hora,arrival:fim.hora,start:partida,end:chegada,minutes:rota.minutos,number:'VN '+numero};
      voo.tarifas=precificacao.tarifas(rota,saida,compra,3+seq%21,voo);
      return voo;
    });
  }
  function juntar(legs){
    if(legs.length===1)return legs[0];
    const first=legs[0],last=legs.at(-1);
    const tarifas=first.tarifas.flatMap(t=>{
      const parts=legs.map(l=>l.tarifas.find(f=>f.nome===t.nome));
      if(parts.some(f=>!f))return [];
      return [{nome:t.nome,valor:parts.reduce((sum,f)=>sum+Math.round(f.valor*100),0)/100,
        lugares:Math.min(...parts.map(f=>f.lugares)),emCampanha:parts.some(f=>f.emCampanha),parts}];
    });
    return {from:first.from,to:last.to,start:first.start,end:last.end,date:first.date,arrivalDate:last.arrivalDate,
      departure:first.departure,arrival:last.arrival,minutes:(last.end-first.start)/60000,
      number:legs.map(l=>l.number).join(' / '),segments:legs,tarifas};
  }
  const timetable=new Map();
  function itinerarios(from,to,data,compra,places=1,earliest=0){
    if(!destinos(from).includes(to)||!dataValida(data))return [];
    function departures(a,b,day){
      const key=[a,b,day,compra].join('/');
      if(!timetable.has(key)){
        if(timetable.size>=1800)timetable.clear();
        timetable.set(key,voos(a,b,day,compra));
      }
      return timetable.get(key);
    }
    const found=[];
    function extend(at,legs,visited,remaining){
      const prev=legs.at(-1);
      for(const next of remaining===1?[to]:vizinhos[at]){
        if(visited.includes(next)||(next===to && remaining>1)||!vizinhos[at].includes(next))continue;
        if(remaining===2 && !vizinhos[next].includes(to))continue;
        const days=prev?[prev.arrivalDate,adicionar(prev.arrivalDate,1)]:[data];
        for(const day of days)for(const f of departures(at,next,day)){
          if(f.start<earliest || f.date!==day)continue;
          if(prev){
            const international=[prev.from,at,next].some(c=>aeroportos[c].pais!=='Brasil');
            const wait=(f.start-prev.end)/60000;
            if(wait<(international?90:60)||wait>16*60||f.end-legs[0].start>32*3600000)continue;
          }
          const path=[...legs,f];
          if(next===to)found.push(juntar(path));
          else extend(next,path,[...visited,next],remaining-1);
        }
      }
    }
    extend(from,[],[from],1);extend(from,[],[from],2);
    if(!found.some(f=>f.tarifas.some(t=>t.lugares>=places)))extend(from,[],[from],3);
    return found.sort((a,b)=>(a.segments?.length||1)-(b.segments?.length||1)||a.minutes-b.minutes||a.start-b.start);
  }
  return {hub,aeroportos,rotas,porCodigo,ligacoes,destinos,itinerarios,voos,local,adicionar,dataValida};
})();
