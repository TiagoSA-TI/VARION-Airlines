'use strict';
const cliente = (() => {
  const select = (label,key,options,value) => '<label class="formfield">'+label+'<select name="'+key+'">'+options.map(s=>'<option '+(s===value?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select></label>';
  const button = (text,href,cls='secondary') => '<a class="'+cls+'" href="#'+href+'">'+text+'</a>';
  const message = '<p class="error" data-account-status role="status"></p>';
  const routes = ['passageiros','revisao','buscar','club'];
  function suffix(ret) { return routes.includes(ret)?'/'+ret:''; }
  function next(ret) { go(ret==='club' || ret==='buscar' || (routes.includes(ret) && flight)?ret:'conta'); }
  function header(page) {
    const tail=suffix(page);
    const links=document.querySelector('.account-links'), signedIn=Boolean(contas.current());
    const trigger=links.querySelector(':scope > a'), card=links.querySelector('#welcome-note');
    trigger.textContent=signedIn?'Minha conta':'Fazer login';
    trigger.href='#'+(signedIn?'conta':'conta/acessar'+tail);
    card.querySelector('.login-enter').href='#conta/acessar'+tail;
    card.querySelector('.login-create').href='#conta/criar'+tail;
    if(signedIn){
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
    if(page==='passageiros'){
      if(p)return '<div class="identity passenger-identity"><div class="passenger-identity-text"><span class="passenger-person-icon">'+icon('people')+'</span><div><strong>'+esc(p.name)+'</strong><small>Conta conectada · '+esc(contas.contact(p))+'</small></div></div></div>';
      return `<section class="identity passenger-identity checkout-signin" aria-labelledby="checkout-signin-title"><div class="passenger-identity-text"><span class="passenger-person-icon checkout-signin-icon" aria-hidden="true">${icon('people')}</span><div class="checkout-signin-copy"><span class="checkout-signin-kicker">SUA CONTA VARION</span><strong id="checkout-signin-title">Sua viagem, ainda mais fácil</strong><small>Entre para gerenciar suas reservas e aproveitar os benefícios da sua conta.</small><div class="checkout-signin-offer"><strong>5% de desconto</strong><span>na primeira compra de passagens elegíveis</span></div></div></div><div class="passenger-identity-actions"><a class="primary" href="#conta/acessar${suffix(page)}">Fazer login ${icon('arrowRight')}</a><button type="button" class="passenger-guest" data-guest>Continuar como visitante</button></div></section>`;
    }
    if (p) return '<div class="identity"><strong>'+esc(p.name)+'</strong><span>Conta conectada · '+esc(contas.contact(p))+'</span></div>';
    const tail=suffix(page);
    return '<div class="identity"><h2>Como quer viajar?</h2><p>Entre para usar o benefício de boas-vindas ou siga como visitante.</p><div class="actions">'+button('Acessar conta','conta/acessar'+tail)+button('Criar conta','conta/criar'+tail)+'<button type="button" class="link" data-guest>Continuar como visitante</button></div></div>';
  }
  function auth(mode,ret) {
    const tail=suffix(ret);
    const make=mode==='criar',recover=mode==='recuperar';
    const login=!make && !recover;
    const title=make?'Crie sua conta':recover?'Recupere o acesso':'Entre na sua conta';
    const instruction=make?'Escolha um nome fictício para gerar seu acesso.':recover?'Informe seu usuário para gerar uma nova senha neste navegador.':'Entre para gerenciar suas viagens.';
    const access=field('Usuário','id','text','','maxlength="64" autocomplete="username" autocapitalize="none" spellcheck="false"');
    const password=`<div class="auth-password">
      <label class="formfield">Senha<input required id="auth-password" name="pin" type="password" maxlength="128" autocomplete="current-password"></label>
      <button class="auth-reveal" type="button" data-password-toggle aria-controls="auth-password" aria-pressed="false">Mostrar</button>
    </div>`;
    const form=`<form class="account-form auth-form" method="post" data-account="${make?'create':recover?'recover':'login'}">
      ${make?select('Nome fictício','name',contas.names):access}
      ${login?password+button('Esqueci minha senha','conta/recuperar'+tail,'auth-recovery'):''}
      ${message}
      <button class="primary" type="submit">${make?'Criar conta':recover?'Gerar nova senha':'Entrar'}</button>
    </form>`;
    const examples=login?`<details class="demo-picker"><summary>Contas de exemplo</summary>${contas.personas.map(([key,name,scene])=>`<button type="button" data-persona="${key}"><strong>${name}</strong><span>${scene}</span></button>`).join('')}</details>`:'';
    return `<div class="auth-page">
      <section class="auth-content" aria-labelledby="auth-title">
        <div class="brand auth-brand"><img src="assets/marca.png" alt=""><img src="assets/nome.png" alt="VARION"></div>
        <h1 id="auth-title">${title}</h1><p class="auth-lead">${instruction}</p>
        ${form}
        <p class="auth-register">${login?'Primeira vez na VARION? '+button('Criar conta','conta/criar'+tail,'auth-link'):button('Já tenho acesso','conta/acessar'+tail,'auth-link')}</p>
        ${examples}
        ${button(tail?(ret==='club'?'Voltar ao Club':ret==='buscar'?'Voltar à busca':'Voltar à reserva'):'Voltar ao início',tail?ret:'inicio','auth-back')}
      </section>
    </div>`;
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
      '<details><summary>Varion Club</summary><p>'+(club.active(p)?'Seu plano: '+club.active(p):'Conheça os planos de assinatura e benefícios.')+'</p><p><a href="#club">Acessar Varion Club →</a></p></details><details><summary>Check-in digital</summary><p>Confirme os passageiros e acesse os cartões de embarque demonstrativos.</p><p><a href="#check-in">Fazer check-in →</a></p></details><details><summary>Serviços em preparação</summary><p>Rastreamento de bagagens estará disponível em etapas futuras.</p></details></div>'+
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
    const id=(data.id || '').trim().toLowerCase().normalize('NFC');
    const action=form.querySelector('[type="submit"]') || form.querySelector('button');
    if(action.disabled)return;
    action.disabled=true;
    status.textContent='';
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
        if(!await contas.login(id,data.pin.trim().toUpperCase()))throw Error('Confira o usuário e a senha.');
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
    if(el.hasAttribute('data-password-toggle')){
      const input=el.form.elements.pin;
      const visible=input.type==='password';
      input.type=visible?'text':'password';
      el.textContent=visible?'Ocultar':'Mostrar';
      el.setAttribute('aria-pressed',String(visible));
    }
    if(el.dataset.persona) {
      try {const p=contas.demo(el.dataset.persona);syncDraft(p);next(location.hash.split('/')[2]);}
      catch {main.querySelector('[data-account-status]').textContent='Não foi possível abrir a demonstração neste navegador.';}
    }
    if(el.hasAttribute('data-guest')){
      const identity=el.closest('.identity');
      if(identity.classList.contains('checkout-signin')){
        identity.removeAttribute('aria-labelledby');
        identity.classList.add('checkout-guest-confirmed');
        identity.innerHTML='<div class="checkout-guest-copy"><strong>Você está viajando como visitante.</strong><small>Você pode concluir sua reserva normalmente.</small></div>'+button('Fazer login','conta/acessar'+suffix('passageiros'),'passenger-guest');
      }else identity.innerHTML='<strong>Você está viajando como visitante.</strong>';
      main.querySelector('#passengerform select, .baggage-panel>summary, [data-confirm]')?.focus();
    }
    if(el.hasAttribute('data-logout')){contas.logout();go('conta/acessar');}
    if(el.hasAttribute('data-reset') && confirm('Restaurar somente este perfil? As compras feitas nele serão removidas e as reservas vinculadas voltarão a ser de visitante.')){
      contas.reset(contas.current());render();
    }
  }
  return {header,page,checkout,submit,click,exclusive};
})();
