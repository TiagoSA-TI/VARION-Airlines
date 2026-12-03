'use strict';
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const origin = process.env.VARION_TEST_URL || 'http://127.0.0.1:8000/';
async function checkout(page) {
  // Start with a schedule, fare and seat from the actual inventory.
  await page.evaluate(() => {
    search = {...defaultSearch(),from:'CNF',to:'GRU',date:rede.adicionar(today(),5)};
    remember();resetSelection();
    selectFare('0-0',false);
    flight.seats=[cabinSeats(flight).find(s=>s.state==='available' && !s.exit).id];
    saveSelection();go('passageiros');
  });
  await page.locator('#passengerform button').click();
  await page.locator('[data-ground-time]').first().evaluate(el=>{
    el.closest('details').open=true;
    el.selectedIndex=1;el.dispatchEvent(new Event('change',{bubbles:true}));
  });
  await page.locator('[data-ground-person]').first().check();
}
async function test(browser,width) {
  const ctx=await browser.newContext({viewport:{width,height:850}});
  const page=await ctx.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const go=async path=>{await page.goto(origin+'#'+path);await page.waitForFunction(()=>document.getElementById('route-content').children.length>0);};
  await go('conta/acessar');
  for(const key of ['novo','frequente','premium','proxima','emvoo']){
    await page.locator('.demo-picker summary').click();
    await page.locator('[data-persona="'+key+'"]').click();
    await page.locator('[data-logout]').waitFor();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await page.locator('[data-logout]').click();
  }
  const prices=await page.evaluate(()=>{
    const p=contas.demo('novo'), r=contas.trips('demo-proxima')[0];
    const out=[['Duo',2],['Family',3],['Student',1]].map(([plan,size])=>{
      const q={...r.query,count:size,party:{adults:size,children:0,infants:0},students:plan==='Student'?['adults-1']:[]};
      const quote=precificacao.resumo(q,r.flight);
      return quote.beneficio.plano===plan && contas.discount(p,quote,r.flight)===Math.round(Math.round(quote.passagens*100)*.05);
    });contas.logout();return out;
  });
  assert.deepEqual(prices,[true,true,true]);
  await checkout(page);
  await page.locator('[data-guest]').click();
  await page.locator('[data-confirm]').click();
  const code=await page.locator('.codearea strong').innerText();
  await go('reservas');
  await page.locator('[name=code]').fill(code);
  await page.locator('[name=last]').fill('Errado');
  await page.locator('#lookupform button').click();
  await page.waitForFunction(()=>document.querySelector('#lookup-status')?.textContent.includes('não encontrada'));
  await page.locator('[name=last]').fill('Prado');
  await page.locator('#lookupform button').click();
  await page.locator('.ticket').waitFor();
  await go('conta/criar');
  await page.locator('[data-account=create] button').click();
  const [id,pin]=await page.locator('.panel dd').allTextContents();
  await page.locator('[data-continue]').click();
  await page.locator('#claim summary').click();
  await page.locator('#claim [name=code]').fill(code);
  await page.locator('#claim [name=last]').fill('Prado');
  await page.locator('#claim button').click();
  await page.locator('a.journey').waitFor();
  await page.locator('[data-logout]').click();
  await checkout(page);
  const selection=()=>page.evaluate(()=>JSON.stringify([flight.number,flight.fare,flight.seats,transporte.selected(search,flight)]));
  const before=await selection();
  await page.locator('.identity a[href*="acessar"]').click();
  await page.locator('[name=id]').fill(id);await page.locator('[name=pin]').fill(pin);
  await page.locator('[data-account=login] button[type=submit]').click();
  await page.locator('[data-confirm]').waitFor();
  assert.equal(await selection(),before);
  await page.reload();
  assert.equal(await selection(),before);
  assert.ok(Number(await page.locator('[data-confirm]').getAttribute('data-confirm'))>0);
  await page.locator('[data-confirm]').click();await page.locator('.ticket').waitFor();
  assert.ok((await page.locator('.ticket').innerText()).includes('Boas-vindas VARION'));
  await checkout(page);
  assert.equal(await page.locator('[data-confirm]').getAttribute('data-confirm'),'0');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  const isolated=await browser.newContext();
  const fresh=await isolated.newPage();await fresh.goto(origin+'#conta/acessar');
  await fresh.locator('[data-account=login]').waitFor();
  assert.equal(await fresh.evaluate(()=>contas.read('demo-novo')),null);
  assert.deepEqual(errors,[]);
  await isolated.close();await ctx.close();console.log('OK '+width+'px');
}
(async()=>{const browser=await chromium.launch({channel:'chrome'});try{for(const width of [1280,390])await test(browser,width);}finally{await browser.close();}})().catch(err=>{console.error(err);process.exitCode=1;});
