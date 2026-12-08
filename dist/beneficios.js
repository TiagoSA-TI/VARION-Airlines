'use strict';
const beneficios = (() => {
  const planos = {
    Family:{taxa:10, titulo:'Três ou quatro pessoas', descricao:'Viaje em um grupo de três ou quatro passageiros com assento. O desconto vale para as passagens de todos no grupo.'},
    Duo:{taxa:7, titulo:'Viagem a dois', descricao:'Duas pessoas com assento na mesma reserva já formam uma dupla. Vale para amigos, colegas, familiares ou um casal.'},
    Student:{taxa:12, titulo:'Estudantes de escolas bilíngues', descricao:'Identifique quem estuda em uma escola bilíngue ao preencher os dados dos passageiros. O desconto vale para as passagens desses estudantes.'}
  };
  const politica={combinarComCampanhas:false};
  function lugares(q) {
    const p=partyFor(q);
    return [['adults',p.adults],['children',p.children]].flatMap(([tipo,n])=>
      Array.from({length:n},(_,i)=>({id:tipo+'-'+(i+1),nome:(tipo==='adults'?'Adulto ':'Criança ')+(i+1)})));
  }
  function validStudent(v){
    return !!v && typeof v.school==='string' && v.school.trim().length>=3 && v.school.length<=120
      && typeof v.registration==='string' && /^[\p{L}\p{N} .\/_-]{3,40}$/u.test(v.registration.trim())
      && v.confirmed===true;
  }
  function estudantes(q){
    return lugares(q).map(p=>p.id).filter(id=>validStudent(q.studentDetails?.[id]));
  }
  function cotar(q,voos,permitir=true){
    const qtd=seatCount(q),alunos=estudantes(q).length;
    const custos=voos.map(t=>Math.round(t.price*100));
    const original=custos.reduce((v,c)=>v+c*qtd,0);
    let escolhido=null,economia=0,descontos=custos.map(()=>0);
    if(permitir && (politica.combinarComCampanhas || !voos.some(t=>t.emCampanha))){
      for(const [nome,quantidade] of [['Family',qtd===3||qtd===4?qtd:0],['Duo',qtd===2?qtd:0],['Student',alunos]]){
        const valores=custos.map(c=>Math.round(c*planos[nome].taxa/100)*quantidade);
        const soma=valores.reduce((a,b)=>a+b,0);
        if(soma>economia){escolhido=nome;economia=soma;descontos=valores}
      }
    }
    const profile=q.miles && permitir?contas.current():null;
    let remainingMiles=profile?.demo && profile.id===q.milesOwner && Number.isSafeInteger(q.miles)?Math.max(0,q.miles):0;
    const trechos=custos.map((unit,i)=>{
      const base=unit*qtd, afterPlan=base-descontos[i];
      const coupon=permitir && q.coupon==='VARION10'?Math.round(afterPlan*.1):0;
      const miles=Math.min(remainingMiles,afterPlan-coupon);
      remainingMiles-=miles;
      const final=afterPlan-coupon-miles;
      return {original:base/100,economia:(base-final)/100,final:final/100,couponCents:coupon,miles};
    });
    const couponCents=trechos.reduce((sum,t)=>sum+t.couponCents,0);
    const miles=trechos.reduce((sum,t)=>sum+t.miles,0);
    const savings=economia+couponCents+miles;
    return {plano:escolhido,percentual:planos[escolhido]?.taxa||0,original:original/100,economia:savings/100,
      final:(original-savings)/100,elegiveis:escolhido==='Student'?alunos:escolhido?qtd:0,
      couponCents,miles,trechos};
  }
  function tarifa(q,t,ida){
    const atuais=(t.parts||[t]).map(p=>({price:p.valor,emCampanha:p.emCampanha}));
    const quote=cotar(q,[...(ida?directionLegs(ida):[]),...atuais]);
    const totals={original:0,economia:0,final:0};
    for(const leg of quote.trechos.slice(-atuais.length)){
      for(const key of Object.keys(totals))totals[key]=(Math.round(totals[key]*100)+Math.round(leg[key]*100))/100;
    }
    const parts=quote.trechos.slice(-atuais.length);
    return {...quote,...totals,couponCents:parts.reduce((v,p)=>v+p.couponCents,0),miles:parts.reduce((v,p)=>v+p.miles,0)};
  }
  function detalhe(b){
    if(!b?.plano && !b?.couponCents && !b?.miles)return '';
    const extras=(b.couponCents?'<div><dt>Cupom VARION10</dt><dd>− '+money(b.couponCents/100)+'</dd></div>':'')+
      (b.miles?'<div><dt>Milhas utilizadas</dt><dd>'+b.miles+' · − '+money(b.miles/100)+'</dd></div>':'');
    const quem=b.plano==='Student'?' · '+b.elegiveis+(b.elegiveis===1?' estudante':' estudantes'):'';
    return `<section class="benefit-saving" aria-label="Benefício aplicado"><strong>${b.plano?'Varion '+b.plano+' · '+b.percentual+'%':'Desconto na reserva'}</strong><small>Passagens${quem}</small><dl><div><dt>Valor original</dt><dd>${money(b.original)}</dd></div>${b.plano?'<div><dt>Desconto do plano</dt><dd>− '+money((Math.round(b.economia*100)-(b.couponCents||0)-(b.miles||0))/100)+'</dd></div>':''}${extras}<div><dt>Com desconto</dt><dd>${money(b.final)}</dd></div></dl></section>`;
  }
  function declaracao(q){
    const selected=q.studentDetails||{};
    return `<details class="student-declaration" ${Object.keys(selected).length?'open':''}><summary><span class="student-emblem">${icon('people')}</span><span class="student-title"><strong>Varion Student</strong><small>Estudantes de escolas bilíngues</small></span><span class="student-rate">12% de desconto</span></summary><div class="student-body"><p>Selecione os estudantes e informe os dados da instituição de ensino para solicitar o benefício nas passagens.</p>
      <div class="student-list">${lugares(q).map((p,i)=>{
        const v=selected[p.id],complete=validStudent(v);
        return `<section class="student-person" data-student-card="${p.id}"><label class="student-select"><input type="checkbox" data-student="${p.id}" ${v?'checked':''} aria-controls="student-fields-${p.id}"><span><strong>${esc(p.nome)}</strong><small data-student-status aria-live="polite">${complete?'Dados completos':v?'Dados pendentes':'Não selecionado'}</small></span></label><div id="student-fields-${p.id}" class="student-fields" ${v?'':'hidden'}><div class="student-field-grid"><label class="formfield">Instituição de ensino<input type="text" data-student-field="school" maxlength="120" autocomplete="off" placeholder="Nome da escola" value="${esc(v?.school||'')}"></label><label class="formfield">Número de matrícula<input type="text" data-student-field="registration" maxlength="40" autocomplete="off" placeholder="Informe a matrícula" value="${esc(v?.registration||'')}"></label></div><label class="student-confirm"><input type="checkbox" data-student-field="confirmed" ${v?.confirmed?'checked':''}><span>Confirmo que o passageiro possui matrícula ativa em uma escola bilíngue.</span></label></div></section>`;
      }).join('')}</div><p class="student-note">O benefício depende do preenchimento completo. Aplicamos automaticamente o plano que gerar a maior economia para a reserva.</p></div></details>`;
  }
  function updateStudents(root,q){
    const next={};
    for(const card of root.querySelectorAll('[data-student-card]')){
      const check=card.querySelector('[data-student]'),fields=card.querySelector('.student-fields'),status=card.querySelector('[data-student-status]');
      fields.hidden=!check.checked;
      if(check.checked){
        const v={school:fields.querySelector('[data-student-field="school"]').value.trim(),registration:fields.querySelector('[data-student-field="registration"]').value.trim(),confirmed:fields.querySelector('[data-student-field="confirmed"]').checked};
        next[check.dataset.student]=v;
        status.textContent=validStudent(v)?'Dados completos':'Dados pendentes';
      }else status.textContent='Não selecionado';
      card.classList.toggle('student-complete',check.checked&&validStudent(next[check.dataset.student]));
    }
    q.studentDetails=next;
    q.students=estudantes(q);
  }
  function inicio(){
    return `<section class="benefit-home wrap"><img loading="lazy" src="assets/rio.jpg" alt="Baía de Guanabara e Pão de Açúcar no Rio de Janeiro"><div><p class="eyebrow">Benefícios VARION</p><h2>Com quem você vai?</h2><p>Em dupla, em grupo ou como estudante de escola bilíngue, sua viagem pode ter um desconto nas passagens.</p><a href="#beneficios">Conhecer os planos gratuitos <span aria-hidden="true">↗</span></a></div></section>`;
  }
  function pagina(){
    return `<article class="wrap sub benefit-guide">${homeLink}<div class="benefit-intro"><div><p class="eyebrow">Benefícios VARION</p><h1>Planos para quem viaja com você</h1><p>Três planos gratuitos. A cada reserva, aplicamos automaticamente o que oferece a maior economia.</p><button class="primary" data-benefit-search>Buscar passagens →</button></div><img src="assets/recife.jpg" alt="Orla do Recife vista do alto"></div>${Object.entries(planos).map(([nome,p])=>`<section class="benefit-rule"><div><small>${p.titulo}</small><h2>Varion ${nome}</h2></div><strong>${p.taxa}<small>%</small></strong><p>${p.descricao}</p></section>`).join('')}<div class="benefit-terms"><h2>Como calculamos a economia</h2><p>Contamos adultos e crianças com assento para o Duo e o Family. Bebês de colo viajam sem tarifa. O desconto incide sobre as passagens de ida e de volta. A escolha de assentos, bagagens e outros adicionais mantêm seus preços.</p><p>Os planos são gratuitos, sem assinatura ou mensalidade. Usamos um único plano por reserva. Descontos de campanhas e planos comerciais são aplicados separadamente.</p></div></article>`;
  }
  const descontoMaximo=Math.max(...Object.values(planos).map(plano=>plano.taxa));
  return {cotar,tarifa,estudantes,detalhe,declaracao,updateStudents,inicio,pagina,descontoMaximo};
})();
