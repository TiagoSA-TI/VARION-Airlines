'use strict';
// All stored fares and business calculations use BRL. The factors represent
// units per real in the demonstration, independent of the interface language.
const regional = (() => {
  const markets = {
    BRL:['BR',1], ARS:['AR',250], CLP:['CL',175], UYU:['UY',7.4],
    PYG:['PY',1300], PEN:['PE',0.65], COP:['CO',740]
  };
  const key='varion.regional.v1';
  let language='pt', currency='BRL';
  try {
    const saved=JSON.parse(localStorage.getItem(key));
    if(['pt','es'].includes(saved?.language))language=saved.language;
    if(Object.hasOwn(markets,saved?.currency))currency=saved.currency;
  } catch {}
  const locale=()=>language+'-'+markets[currency][0];
  const form=document.querySelector('.region-form'), dialog=form.closest('dialog');
  const trigger=document.querySelector('.region-trigger');
  const originals=new WeakMap();
  const attributes=['aria-label','alt','placeholder','title'];
  let formatter;
  function display(raw){
    const translated=language==='es'?spanishText(raw):raw;
    if(language==='pt' && currency==='BRL')return translated;
    return translated.replace(/R\$\s*([\d.]+,\d{2})/g,(_,amount)=>
      formatter.format(Number(amount.replaceAll('.','').replace(',','.'))*markets[currency][1]));
  }
  function update(node,attr){
    const current=attr?node.getAttribute(attr):node.data;
    if(!current?.trim())return;
    const values=originals.get(node)||{};
    const prev=values[attr];
    const source=prev?.shown===current?prev.source:current;
    const shown=display(source);
    if(shown===current && !prev)return;
    values[attr]={source,shown};originals.set(node,values);
    if(shown!==current){
      if(attr)node.setAttribute(attr,shown);
      else node.data=shown;
    }
  }
  function visit(node){
    if(node.nodeType===3){update(node,'');return}
    if(node.nodeType!==1 || node.matches('script,style,textarea,[translate=no]'))return;
    if(node.matches('option:not([value])'))node.value=node.textContent;
    for(const attr of attributes)if(node.hasAttribute(attr))update(node,attr);
    for(const child of node.childNodes)visit(child);
  }
  function options(lang){
    const names=new Intl.DisplayNames(lang,{type:'currency'});
    const countries=new Intl.DisplayNames(lang,{type:'region'});
    form.elements.currency.replaceChildren(...Object.entries(markets).map(([code,[country]])=>
      new Option(countries.of(country)+' · '+names.of(code)+' ('+code+')',code)));
  }
  const observer=new MutationObserver(records=>{
    for(const record of records){
      if(record.type==='attributes')update(record.target,record.attributeName);
      else if(record.type==='characterData')update(record.target,'');
      else for(const node of record.addedNodes)visit(node);
    }
  });
  function apply(){
    document.documentElement.lang=locale();
    formatter=new Intl.NumberFormat(locale(),{style:'currency',currency,currencyDisplay:currency==='BRL'?'symbol':'code'});
    trigger.querySelector('span').textContent=language.toUpperCase()+' · '+currency;
    trigger.setAttribute('aria-label',(language==='es'?'Idioma y moneda':'Idioma e moeda')+' · '+currency);
    visit(document.body);
    visit(document.querySelector('title'));
  }
  trigger.onclick=()=>{
    form.elements.language.value=language;
    options(language);form.elements.currency.value=currency;dialog.showModal();
  };
  form.elements.language.onchange=()=>{
    const selected=form.elements.currency.value;options(form.elements.language.value);form.elements.currency.value=selected;
  };
  form.addEventListener('submit',event=>{
    if(event.submitter?.value!=='apply')return;
    language=form.elements.language.value;currency=form.elements.currency.value;
    try{localStorage.setItem(key,JSON.stringify({language,currency}))}catch{}
    apply();
  });
  apply();
  observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attributes});
  observer.observe(document.querySelector('title'),{subtree:true,childList:true,characterData:true});
  return {locale,text:display};
})();
