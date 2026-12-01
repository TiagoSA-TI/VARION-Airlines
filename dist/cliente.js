'use strict';
const cliente = (() => {
  const select = (label,key,options,value) => '<label class="formfield">'+label+'<select name="'+key+'">'+options.map(s=>'<option '+(s===value?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select></label>';
  const button = (text,href,cls='secondary') => '<a class="'+cls+'" href="#'+href+'">'+text+'</a>';
  const message = '<p class="error" data-account-status role="status"></p>';
  const routes = ['passageiros','revisao','buscar'];
  function suffix(ret) { return routes.includes(ret)?'/'+ret:''; }
  function next(ret) { go(ret==='buscar' || (routes.includes(ret) && flight)?ret:'conta'); }
  function header(page) {
    const tail=suffix(page);
    const links=document.querySelector('.account-links'), p=contas.current();
    const trigger=links.querySelector(':scope > a'), card=links.querySelector('#welcome-note');
    trigger.textContent=p?'Minha conta':'Fazer login';
    trigger.href='#'+(p?'conta':'conta/acessar'+tail);
    card.querySelector('.login-enter').href='#conta/acessar'+tail;
    card.querySelector('.login-create').href='#conta/criar'+tail;
    if(p){
      card.hidden=true;
      trigger.removeAttribute('aria-expanded');
      trigger.removeAttribute('aria-controls');
    }else{
      if(page==='conta')card.hidden=true;
      trigger.setAttribute('aria-controls','welcome-note');
      trigger.setAttribute('aria-expanded',String(!card.hidden));
    }
  }
  function checkout(page) {
    const p=contas.current();
    if (p) return '<div class="identity"><strong>'+esc(p.name)+'</strong><span>Conta conectada · '+esc(contas.contact(p))+'</span></div>';
    const tail=suffix(page);
    return '<div class="identity"><h2>Como quer viajar?</h2><p>Entre para usar o benefício de boas-vindas ou siga como visitante.</p><div class="actions">'+button('Acessar conta','conta/acessar'+tail)+button('Criar conta','conta/criar'+tail)+'<button type="button" class="link" data-guest>Continuar como visitante</button></div></div>';
  }
  function auth(mode,ret) {
    const tail=suffix(ret);
    const access=field('Identificador da conta','id','text','','placeholder="via-…" maxlength="20" autocomplete="off" autocapitalize="none"');
    const pin=field('Chave demonstrativa','pin','text','','placeholder="VR-…" maxlength="11" autocomplete="off" autocapitalize="characters"');
    const make=mode==='criar',recover=mode==='recuperar';
    const title=make?'Crie sua conta':recover?'Recupere o acesso':'Acesse sua conta';
    const form='<form class="account-form" data-account="'+(make?'create':recover?'recover':'login')+'"><p>'+ (make?'Escolha um nome fictício. Vamos gerar seu identificador e sua chave.':recover?'Informe seu identificador para gerar outra chave neste navegador.':'Use o identificador e a chave gerados no cadastro.')+'</p>'+
      (make?select('Nome de apresentação','name',contas.names):access+(recover?'':pin))+
      '<button class="primary">'+(make?'Criar conta demonstrativa':recover?'Gerar nova chave':'Entrar')+'</button>'+message+
      (make||recover?button('Já tenho acesso','conta/acessar'+tail,'link'):button('Recuperar chave','conta/recuperar'+tail,'link')+' · '+button('Criar conta','conta/criar'+tail,'link'))+'</form>';
    return section(title,'Ambiente demonstrativo. Use apenas os dados fictícios gerados aqui.',
      '<div class="account-layout"><aside class="account-cover"><span>Boas-vindas VARION</span><h2>Sua primeira viagem com 5% OFF.</h2><p>O desconto entra automaticamente nas passagens elegíveis ao confirmar com sua conta.</p></aside><div>'+form+
      '<details class="demo-picker"><summary>Contas para apresentação</summary>'+contas.personas.map(([key,name,scene])=>'<button type="button" data-persona="'+key+'"><strong>'+name+'</strong><span>'+scene+' →</span></button>').join('')+'</details></div></div>'+
      (tail?button(ret==='buscar'?'Voltar à busca':'Voltar à reserva',ret,'link'):''));
  }
  function tripList(list) {
    return list.length?list.map(r=>'<a class="journey" href="#reserva/'+esc(r.code)+'"><strong>'+esc(routeName(r.query))+'</strong><span>'+dateText(r.query.date)+' · '+esc(r.flight.number)+'</span><small>'+esc(r.scene || (r.flight.end<Date.now()?'Concluída':'Confirmada'))+' · '+esc(r.code)+'</small></a>').join(''):'<p>Nenhuma viagem nesta lista.</p>';
  }
  function dashboard(p) {
    const list=contas.trips(p.id).sort((a,b)=>b.flight.start-a.flight.start);
    const past=r=>r.scene?r.scene==='Concluída':r.flight.end<Date.now();
    return section('Olá, '+esc(p.name.split(' ')[0]),'Sua área de viagens VARION.',
      '<div class="account-layout"><aside class="account-cover"><span>Seu benefício</span><h2>'+ (contas.available(p)?'5% na primeira compra.':'Boas-vindas utilizado.')+'</h2><p>'+ (contas.available(p)?'Válido nas passagens elegíveis. Assentos e traslados são calculados à parte.':'Consulte suas viagens para rever as condições de cada reserva.')+'</p>'+button('Buscar um voo','buscar')+'</aside><div class="account-trips">'+(p.demo==='emvoo'?'<p class="note">Cenário de apresentação fixado durante o voo.</p>':'')+(p.demo?'<p><strong>Saldo de milhas</strong> · '+contas.mileBalance(p)+'</p>':'')+'<h2>Próximas viagens e em andamento</h2>'+tripList(list.filter(r=>!past(r)))+'<h2>Histórico</h2>'+tripList(list.filter(past))+'</div></div>'+
      '<div class="account-tools"><details><summary>Perfil e preferências</summary><form data-account="profile">'+select('Nome fictício','name',contas.names,p.name)+select('Preferência de assento','preference',['Sem preferência','Janela','Corredor'],p.preference)+'<p>Identificador · '+esc(p.id)+'</p><button class="primary">Salvar perfil</button>'+message+'</form></details>'+
      '<details id="claim"><summary>Vincular uma reserva de visitante</summary><form data-account="claim">'+field('Código da reserva','code','text','','maxlength="6"')+field('Último sobrenome fictício do passageiro','last','text')+'<button class="primary">Vincular à minha conta</button>'+message+'</form></details>'+
      '<details><summary>Serviços em preparação</summary><p>Varion Club · Pontos, Indique e Ganhe e assinaturas Start, Plus e Premium.</p>'+(p.clubPreview?'<p>Perfil demonstrativo preparado para a assinatura Premium.</p>':'')+'<p>Check-in digital, cartão de embarque e rastreamento de bagagens estarão disponíveis em etapas futuras.</p></details></div>'+
      '<div class="actions"><button class="secondary" data-logout>Sair da conta</button>'+(p.demo?'<button class="link" data-reset>Restaurar este perfil demonstrativo</button>':'')+'</div>'+message);
  }
  function page(mode,ret) {
    const p=contas.current();
    return p?dashboard(p):auth(mode,ret);
  }
  function receipt(p,pin,ret) {
    main.innerHTML=section('Guarde seu acesso demonstrativo','Você pode usar estes dados para voltar no mesmo navegador.',
      '<div class="panel">'+rows([['Identificador',esc(p.id)],['Chave demonstrativa',esc(pin)]])+'<button class="primary" data-continue>Continuar</button></div>',true);
    main.querySelector('[data-continue]').onclick=()=>{if(location.hash==='#conta')render();else next(ret)};
    header(); main.focus();
  }
  function syncDraft(p) {
    if (!draft || !p) return;
    if (draft.names[0]===contas.names[0] || !draft.names[0]) draft.names[0]=p.name;
    if (!draft.email || draft.email==='visitante@example.com') draft.email=contas.contact(p);
    saveSelection();
  }
  async function submit(form) {
    const data=Object.fromEntries(new FormData(form)), ret=location.hash.split('/')[2], status=form.querySelector('[data-account-status]');
    const id=(data.id || '').trim().toLowerCase();
    const action=form.querySelector('button');action.disabled=true;
    try {
      switch(form.dataset.account) {
      case 'create': {
        const {p,pin}=await contas.create(data.name); contas.enter(p);syncDraft(p);receipt(p,pin,ret);break;
      }
      case 'recover': {
        const p=contas.read(id);
        if(!p || p.demo)throw Error('Identificador não encontrado neste navegador.');
        const pin=await contas.issue(p);contas.enter(p);syncDraft(p);receipt(p,pin,ret);break;
      }
      case 'login':
        if(!await contas.login(id,data.pin.trim().toUpperCase()))throw Error('Confira o identificador e a chave demonstrativa.');
        syncDraft(contas.current());next(ret);break;
      case 'profile': {
        const p=contas.current();p.name=data.name;p.preference=data.preference;contas.save(p);render();
        main.querySelector('.account-tools details').open=true;
        main.querySelector('[data-account-status]').textContent='Perfil atualizado.';break;
      }
      case 'claim':
        await exclusive(()=>contas.claim(data.code.trim().toUpperCase(),data.last.trim()));render();
        main.querySelector('#claim').open=true;main.querySelector('#claim [role=status]').textContent='Reserva vinculada.';break;
      }
    } catch(e) { status.textContent=e.message || 'Não foi possível salvar os dados neste navegador.'; }
    finally {action.disabled=false;}
  }
  function exclusive(task) { return navigator.locks?navigator.locks.request('varion.reservas',task):task(); }
  function click(e) {
    const el=e.target.closest('button');if(!el)return;
    if(el.dataset.persona) {
      try {const p=contas.demo(el.dataset.persona);syncDraft(p);next(location.hash.split('/')[2]);}
      catch {main.querySelector('[data-account-status]').textContent='Não foi possível abrir a demonstração neste navegador.';}
    }
    if(el.hasAttribute('data-guest')){
      el.closest('.identity').innerHTML='<strong>Você está viajando como visitante.</strong>';
      main.querySelector('#passengerform select, [data-confirm]')?.focus();
    }
    if(el.hasAttribute('data-logout')){contas.logout();go('conta/acessar');}
    if(el.hasAttribute('data-reset') && confirm('Restaurar somente este perfil? As compras feitas nele serão removidas e as reservas vinculadas voltarão a ser de visitante.')){
      contas.reset(contas.current());render();
    }
  }
  return {header,page,checkout,submit,click,exclusive};
})();
