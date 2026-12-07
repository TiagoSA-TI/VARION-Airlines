'use strict';
(function(){
  'use strict';
  const root=document.getElementById('route-content');
  const fox='<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><circle cx="48" cy="48" r="47" fill="#eee5ff"/><path d="M20 92 25 73 42 65H54L71 73 78 92" fill="#54269b"/><path d="m42 69 6 16 6-16-6-4Z" fill="#fff"/><path d="m18 47-2-34Q17 6 24 12L43 30Q48 28 53 30L72 12Q79 6 80 13L78 47 85 57 72 61Q63 75 48 76 33 75 24 61L11 57Z" fill="#f28b2b"/><path d="m23 18 3 23 13-10Zm50 0-3 23-13-10Z" fill="#ffcfbd"/><path d="M20 51q12-4 28 9 16-13 28-9l-5 13q-9 12-23 12T25 64Z" fill="#fff4e4"/><path d="M30 45q6-6 12 0m12 0q6-6 12 0" fill="none" stroke="#502b2a" stroke-width="3" stroke-linecap="round"/><ellipse cx="48" cy="60" rx="7" ry="4.7" fill="#502b2a"/><path d="M42 67q6 5 12 0" fill="none" stroke="#502b2a" stroke-width="2" stroke-linecap="round"/><path d="m38 30 10-10 3 8 10-5-5 11" fill="#f28b2b"/><path d="m48 78-3 5 3 10 3-10Z" fill="#a88af1"/></svg>';
  const dict={
    title:['Sua viagem, mais simples com a Vari.','Tu viaje, más sencillo con Vari.'],
    intro:['Conheça sua companheira digital. Encontre voos, consulte sua reserva e esclareça dúvidas em poucos passos.','Conoce a tu compañera digital. Encuentra vuelos, consulta tu reserva y resuelve dudas en pocos pasos.'],
    assistant:['Assistente virtual','Asistente virtual'], talk:['Conversar com a Vari','Hablar con Vari'], help:['Como posso ajudar?','¿Cómo puedo ayudarte?'],
    greeting:['Olá! Eu sou a Vari, sua companheira de viagem. Posso ajudar você a encontrar o próximo destino ou cuidar de uma reserva. Por onde começamos?','¡Hola! Soy Vari, tu compañera de viaje. Puedo ayudarte a encontrar tu próximo destino o consultar una reserva. ¿Por dónde empezamos?'],
    demo:['Atendimento automatizado · Ambiente demonstrativo','Atención automatizada · Entorno de demostración'],
    privacy:['Não informe dados pessoais ou senhas.','No compartas datos personales ni contraseñas.'],
    input:['Digite sua dúvida…','Escribe tu pregunta…'], send:['Enviar mensagem','Enviar mensaje'], close:['Minimizar conversa','Minimizar conversación'], reset:['Nova conversa','Nueva conversación'], typing:['Vari está digitando…','Vari está escribiendo…'],
    open:['Abrir assistente Vari','Abrir asistente Vari'], action:['Acessar','Acceder'],
    flight:['Consultar voos','Buscar vuelos'], check:['Fazer check-in','Hacer check-in'], bag:['Bagagem','Equipaje'], deals:['Ofertas','Ofertas'], booking:['Minhas viagens','Mis viajes'], club:['Varion Club','Varion Club'], faq:['Tirar dúvidas','Resolver dudas'], board:['Painel de voos','Panel de vuelos'], hotel:['Hotéis','Hoteles'], package:['Pacotes','Paquetes'], transfer:['Transporte','Transporte'], account:['Minha conta','Mi cuenta'],
    flightReply:['Vamos encontrar sua próxima viagem! Na busca, escolha a origem, o destino, as datas e os passageiros para comparar os voos disponíveis.','¡Busquemos tu próximo viaje! Elige el origen, destino, fechas y pasajeros para comparar los vuelos disponibles.'],
    checkReply:['Você já pode fazer check-in digital! Localize sua reserva com o código e o sobrenome, confirme os passageiros e acesse os cartões de embarque demonstrativos.','¡Ya puedes hacer check-in digital! Localiza tu reserva con el código y apellido, confirma los pasajeros y accede a las tarjetas de embarque de demostración.'],
    bagReply:['A franquia de bagagem despachada depende da tarifa escolhida: há opções sem mala incluída, com uma ou com duas malas de 23 kg. Você pode consultar as tarifas e adicionar bagagem durante a reserva.','El equipaje facturado depende de la tarifa: hay opciones sin maleta, con una o con dos maletas de 23 kg. Puedes consultar las tarifas y añadir equipaje durante la reserva.'],
    dealsReply:['As ofertas da VARION estão na página inicial. Consulte as datas e o preço indicado antes de escolher o voo.','Las ofertas de VARION están en la página de inicio. Consulta las fechas y el precio indicado antes de elegir tu vuelo.'],
    bookingReply:['Tenha em mãos o código de seis caracteres e o último sobrenome fictício. A reserva fica salva no navegador em que foi confirmada.','Ten a mano el código de seis caracteres y el último apellido ficticio. La reserva se guarda en el navegador donde se confirmó.'],
    clubReply:['No Varion Club você pode conhecer os benefícios, comparar as opções e simular o acúmulo de pontos.','En Varion Club puedes conocer los beneficios, comparar opciones y simular la acumulación de puntos.'],
    faqReply:['Você pode consultar as perguntas frequentes sobre reservas e viagens na central de atendimento. Também posso orientar sobre bagagem, voos, ofertas e serviços.','Puedes consultar las preguntas frecuentes sobre reservas y viajes en el centro de atención. También puedo orientarte sobre equipaje, vuelos, ofertas y servicios.'],
    boardReply:['Consulte partidas e chegadas simuladas em Confins pelo painel de voos.','Consulta salidas y llegadas simuladas en Confins en el panel de vuelos.'],
    hotelReply:['Você pode pesquisar hospedagens na seção de hotéis, selecionando o destino e as datas.','Puedes buscar alojamiento en la sección de hoteles, eligiendo el destino y las fechas.'],
    packageReply:['Explore as opções de pacotes de viagem da VARION na área de pacotes.','Explora las opciones de paquetes de viaje de VARION en la sección de paquetes.'],
    transferReply:['A seção de transporte permite consultar e reservar traslados entre rodoviária e aeroporto.','La sección de transporte permite consultar y reservar traslados entre la terminal de autobuses y el aeropuerto.'],
    accountReply:['Acesse sua conta para acompanhar as reservas vinculadas e os benefícios disponíveis.','Accede a tu cuenta para consultar reservas vinculadas y beneficios disponibles.'],
    paymentReply:['Na revisão da viagem, avance para pagamento e escolha Pix, cartão de crédito em até 6 vezes sem juros, cartão de débito, boleto ou carteira digital (PayPal, Apple Pay e Google Pay). Use os meios de exemplo.','En la revisión del viaje, continúa al pago y elige Pix, tarjeta de crédito hasta en 6 cuotas sin intereses, tarjeta de débito, boleto o billetera digital (PayPal, Apple Pay y Google Pay). Usa los medios de ejemplo.'],
    fallback:['Ainda não encontrei uma resposta para essa pergunta. Tente perguntar sobre voos, bagagem, reservas, ofertas ou Varion Club.','Aún no encontré una respuesta a esa pregunta. Prueba preguntar sobre vuelos, equipaje, reservas, ofertas o Varion Club.'],
    thanks:['Por nada! Se precisar de mais alguma coisa, estou por aqui.','¡De nada! Si necesitas algo más, estoy aquí.'],
    preview:['Encontre o que precisa','Encuentra lo que necesitas'], tagline:['Da busca ao embarque, um caminho mais fácil.','De la búsqueda al embarque, un camino más fácil.']
  };
  const lang=()=>document.documentElement.lang.startsWith('es')?1:0;
  const t=k=>dict[k]?.[lang()]||k;
  const topics={
    flight:['flightReply','#buscar','fly'],check:['checkReply','#check-in','ticket'],bag:['bagReply','#buscar','bag'],deals:['dealsReply','#ofertas','tag'],booking:['bookingReply','#reservas','ticket'],club:['clubReply','#club','star'],faq:['faqReply','#atendimento','help'],board:['boardReply','#painel','clock'],hotel:['hotelReply','#buscar/hoteis','hotel'],package:['packageReply','#buscar/pacotes','bag'],transfer:['transferReply','#servicos/transporte','bus'],account:['accountReply','#conta','people']
  };
  const icons={fly:'<path d="m22 2-7 20-4-9-9-4 20-7Zm-11 11 7-7"/>',ticket:'<path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4Z"/><path d="M15 8v2m0 4v2"/>',bag:'<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M8 7V4h8v3M8 10v7m8-7v7"/>',tag:'<path d="M3 3h9l9 9-9 9-9-9Z"/><circle cx="8" cy="8" r="1"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 2.8c-1 .5-1 1.2-1 2.2m0 3h.01"/>',star:'<path d="m12 3 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',hotel:'<path d="M3 20V5m0 11h18v4M6 8h4v5H6Zm4 5h11v3"/>',bus:'<rect x="5" y="3" width="14" height="16" rx="3"/><path d="M5 12h14M8 19v3m8-3v3"/>',people:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',send:'<path d="m22 2-7 20-4-9-9-4 20-7Zm-11 11 7-7"/>',arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',chat:'<path d="M20 11a8 8 0 0 1-8 8H4l2-4a8 8 0 1 1 14-4Z"/><path d="M9 11h.01m3 0h.01m3 0h.01"/>'};
  const ico=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>';
  const quick=['flight','check','bag','deals','booking','club','faq'];
  const widget=document.createElement('div');widget.id='vari-assistant';widget.setAttribute('translate','no');document.body.append(widget);
  widget.innerHTML='<button type="button" class="vari-launch" aria-controls="vari-panel" aria-expanded="false"><span class="vari-avatar">'+fox+'</span><span class="vari-launch-label">Vari<small data-vari-t="assistant"></small></span><span class="vari-live"></span></button><section id="vari-panel" class="vari-panel" role="region" aria-labelledby="vari-heading" hidden><div class="vari-head"><span class="vari-avatar">'+fox+'</span><div><strong id="vari-heading">Vari</strong><small data-vari-t="assistant"></small></div><button type="button" data-vari-reset title="" aria-label="">↻</button><button type="button" data-vari-close title="" aria-label="">×</button></div><div class="vari-log" role="log" aria-live="polite" aria-relevant="additions text"></div><div class="vari-quick" aria-label="Vari"></div><form class="vari-form"><input maxlength="300" autocomplete="off" type="text" required><button type="submit">'+ico('send')+'</button></form><small class="vari-disclaimer" data-vari-t="privacy"></small></section>';
  const launch=widget.querySelector('.vari-launch'),panel=widget.querySelector('.vari-panel'),log=widget.querySelector('.vari-log'),form=widget.querySelector('.vari-form'),input=form.querySelector('input'),chips=widget.querySelector('.vari-quick');
  let history=[{key:'greeting'}],busy=false,timer=0,origin=null;
  function labels(){
    widget.querySelectorAll('[data-vari-t]').forEach(el=>el.textContent=t(el.dataset.variT));
    launch.setAttribute('aria-label',t('open'));input.placeholder=t('input');input.setAttribute('aria-label',t('input'));
    form.querySelector('button').setAttribute('aria-label',t('send'));
    for(const k of ['reset','close']){const b=widget.querySelector('[data-vari-'+k+']');b.title=t(k);b.setAttribute('aria-label',t(k))}
    chips.innerHTML=quick.map(k=>'<button type="button" data-vari-topic="'+k+'">'+ico(topics[k][2])+'<span>'+t(k)+'</span></button>').join('');
  }
  function draw(){
    log.replaceChildren();
    for(const item of history){
      const row=document.createElement('div');row.className='vari-msg '+(item.user?'vari-user':'vari-bot');
      const copy=document.createElement('p');copy.textContent=item.user?item.text:t(item.key);row.append(copy);
      if(item.topic && topics[item.topic]){
        const a=document.createElement('a');a.href=topics[item.topic][1];a.className='vari-link';a.textContent=t(item.topic==='bag'?'flight':item.topic)+' →';a.addEventListener('click',()=>close(false));row.append(a);
      }
      log.append(row);
    }
    if(busy){const el=document.createElement('div');el.className='vari-typing';el.textContent=t('typing');log.append(el)}
    log.scrollTop=log.scrollHeight;
  }
  function open(trigger){if(widget.hidden)return;origin=trigger||launch;panel.hidden=false;launch.setAttribute('aria-expanded','true');launch.classList.add('vari-active');draw();input.focus({preventScroll:true})}
  function close(restore=true){if(panel.hidden)return;panel.hidden=true;launch.classList.remove('vari-active');launch.setAttribute('aria-expanded','false');if(restore)(origin?.isConnected?origin:launch).focus({preventScroll:true})}
  function intent(text){
    const s=text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    const rules=[['check',/check[\s-]?in|cartao de embarque|tarjeta de embarque/],['bag',/bagagem|mala|equipaje|maleta|mochila/],['board',/painel|status do voo|atraso|partidas|chegadas|estado del vuelo/],['booking',/reserv|localizador|codigo|minhas viagens|mis viajes|sobrenome|apellido/],['club',/club|milha|milla|ponto|punto|fidelidade|fidelidad/],['deals',/promo|oferta|cupom|cupon|desconto|descuento/],['hotel',/hotel|hosped|alojamiento/],['package',/pacote|paquete|cvc/],['transfer',/transporte|traslado|transfer|onibus/],['account',/conta|cuenta|login|senha|contrasena|cadastro/],['paymentReply',/pagament|pago|cobranca|cobro|cartao|tarjeta|debito|boleto|paypal|apple pay|google pay|pix/],['flight',/voo|vuelo|passagem|pasaje|destino|aeroporto|aeropuerto|viajar/],['faq',/duvida|ajuda|ayuda|atendimento|atencion|pergunta|pregunta/],['thanks',/obrigad|gracias|valeu/],['greeting',/^(oi|ola|hola|bom dia|boa tarde|boa noite|buenos dias|buenas tardes)[!.\s]*$/]];
    return rules.find(([,re])=>re.test(s))?.[0]||'fallback';
  }
  function submit(text,topic){if(busy||!text.trim())return;history.push({user:true,text:text.trim().slice(0,300)});input.value='';busy=true;draw();const k=topic||intent(text);timer=setTimeout(()=>{busy=false;history.push(topics[k]?{key:topics[k][0],topic:k}:{key:k});draw()},350)}
  launch.addEventListener('click',()=>panel.hidden?open(launch):close());
  widget.querySelector('[data-vari-close]').addEventListener('click',()=>close());
  widget.querySelector('[data-vari-reset]').addEventListener('click',()=>{clearTimeout(timer);busy=false;history=[{key:'greeting'}];draw();input.focus()});
  form.addEventListener('submit',e=>{e.preventDefault();submit(input.value)});
  chips.addEventListener('click',e=>{const b=e.target.closest('[data-vari-topic]');if(b)submit(t(b.dataset.variTopic),b.dataset.variTopic)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden&&!document.querySelector('dialog[open]')){e.preventDefault();close()}});
  function mount(){
    const blocked=/^#conta(?:\/|$)|^#companhia\/apresentacao-final(?:\/|$)/.test(location.hash)||document.body.classList.contains('canva-presenting');
    if(blocked)close(false);widget.hidden=blocked;
    const home=root.querySelector('.homepage');if(!home||home.querySelector('.vari-promo'))return;
    const section=document.createElement('section');section.className='wrap vari-promo';section.setAttribute('translate','no');
    section.innerHTML='<div class="vari-copy"><span class="vari-eyebrow">'+ico('chat')+' VARION · '+t('assistant')+'</span><h2>'+t('title')+'</h2><p>'+t('intro')+'</p><button type="button" class="vari-cta">'+t('talk')+ico('arrow')+'</button><small>'+t('demo')+'</small></div><div class="vari-art"><div class="vari-orbit"></div><div class="vari-portrait">'+fox+'</div><div class="vari-preview"><b>Vari <span>✦</span></b><p>'+t('help')+'</p><div>'+['flight','booking','bag'].map(k=>'<button type="button" data-vari-topic="'+k+'">'+ico(topics[k][2])+t(k)+'</button>').join('')+'</div></div></div>';
    section.querySelector('.vari-cta').addEventListener('click',e=>open(e.currentTarget));
    section.querySelectorAll('[data-vari-topic]').forEach(b=>b.addEventListener('click',()=>{open(b);submit(t(b.dataset.variTopic),b.dataset.variTopic)}));
    const faq=root.querySelector('.home-faq');if(faq)faq.before(section);else home.append(section);
    if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const observer=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){section.classList.add('vari-reveal');observer.disconnect()}},{threshold:.15});observer.observe(section)}
  }
  labels();draw();mount();
  window.addEventListener('hashchange',mount);
  new MutationObserver(mount).observe(root,{childList:true});
  new MutationObserver(()=>{labels();draw();root.querySelector('.vari-promo')?.remove();mount()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
