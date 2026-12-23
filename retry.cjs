const {chromium}=require('/tmp/check/node_modules/playwright-core'),assert=require('node:assert/strict');
const url='https://boardhub-wr54.onrender.com',btn=(p,name)=>p.getByRole('button',{name}),wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME,headless:true,args:['--no-sandbox']});
async function page(w=390){const p=await b.newPage({viewport:{width:w,height:w===390?844:740},isMobile:true,hasTouch:true,locale:'pt-BR'});p.setDefaultTimeout(40000);return p}
let step;
async function run(test,fn){step='inicio';try{await fn();console.log('QA PASS',test)}catch(e){console.log('QA FAIL',test,step,e.message.split('\n')[0].slice(0,110));process.exitCode=1}}
try{
await run('loja',async()=>{
const p=await page();
p.on('response',r=>{if(r.url().startsWith('https://accounts.google.com/gsi/')) console.log('QA GSI',r.status(),r.request().resourceType())});
const started=Date.now();await p.goto(url,{timeout:90000,waitUntil:'domcontentloaded'});await btn(p,/Jogar como convidado/).waitFor();console.log('QA LOAD',Date.now()-started);await wait(2500);
console.log('QA GOOGLE',await p.locator('#google-access iframe').count(),await p.locator('#google-access iframe').first().isVisible());
await btn(p,/Jogar como convidado/).tap();
step='loja';await btn(p,/^Loja$/).tap();
const balance=async()=>Number((await p.locator('.balance').innerText()).replace(/\D/g,''));
const before=await balance();
await p.locator('select').filter({has:p.locator('option[value="price"]')}).first().selectOption('price');
await wait(500);
let item=p.locator('article.product98').filter({has:btn(p,/^Comprar$/)}).first();
console.log('QA ITENS',before,await btn(p,/^Comprar$/).count(),await btn(p,/Foticas insuficientes/).count());
step='escolher';let name=await item.locator('h2').innerText(),cost=parseInt(await item.locator('.skin-status98').innerText());
assert(cost>0&&before>=cost);await btn(item,/^Comprar$/).tap();await wait(600);
const after=await balance();console.log('QA COMPRA',name,before,cost,after);assert.equal(after,before-cost);
step='inventario';await btn(p,/^Inventário$/).tap();await p.getByPlaceholder('Nome ou ID').fill(name);
item=p.locator('article.product98').filter({has:p.getByRole('heading',{name,exact:true})}).first();
await item.waitFor();if(await btn(item,/^Equipar$/).count())await btn(item,/^Equipar$/).tap();
await btn(item,/^Equipado$/).waitFor();step='persistencia';await p.reload({waitUntil:'domcontentloaded'});await p.getByPlaceholder('Nome ou ID').fill(name);await btn(item,/^Equipado$/).waitFor();assert.equal(await balance(),after);
console.log('QA SALVO',after,await btn(item,/^Comprar$/).count());await p.close()
});
for(let game of ['tic-tac-toe']){
await run(game,async()=>{
const a=await page(),d=await page(360),ps=[a,d],both=fn=>Promise.all(ps.map(fn));
try{
step='criar';await a.goto(url+'/room/'+game,{waitUntil:'domcontentloaded'});await a.locator('#player-name').fill('Dupla A');await btn(a,/^Criar sala com amigos$/).tap();
await btn(a,/Iniciar partida/).waitFor();const code=(await a.locator('header').first().innerText()).match(/Sala ([A-Z0-9]{6})/i)[1];
step='entrar';await d.goto(url+'/room/'+game+'?code='+code,{waitUntil:'domcontentloaded'});await d.locator('#player-name').fill('Dupla B');await btn(d,/^Entrar com código$/).tap();
step='iniciar';await btn(a,/Iniciar partida/).tap();let sel={'tic-tac-toe':'.ttt-cell25',ludo:'.v-dice',chess:'.chess-square',memory:'.memory-card'}[game];
await both(p=>p.locator(sel).first().waitFor());await wait(850);console.log('QA PAIRED',game);
if(game==='tic-tac-toe'){
for(let idx of [0,3,1,4,2]){
step='casa'+idx;
const turn=(await a.locator(sel).nth(idx).isEnabled())?a:d;
await turn.locator(sel).nth(idx).tap();await both(p=>p.locator(sel).nth(idx).locator('span').waitFor());
const marks=await both(p=>p.locator(sel).evaluateAll(ns=>ns.map(n=>n.innerText||'-').join('')));assert.equal(marks[0],marks[1]);console.log('QA SYNC',marks[0]);
if(idx===3){step='reconectar';await d.reload({waitUntil:'domcontentloaded'});await d.locator('.ttt-cell25 span').first().waitFor();await wait(800);console.log('QA RESUME',await d.locator('.ttt-cell25 span').count())}}
await both(p=>btn(p,/Jogar revanche/).waitFor());console.log('QA FINISH',await both(p=>p.locator('.win35').count()))
}
if(game==='ludo'){
step='dado';await Promise.any(ps.map(p=>p.locator('.v-dice:enabled').waitFor()));let turn=await a.locator('.v-dice').isEnabled()?a:d;
await turn.locator('.v-dice').tap();await both(p=>p.waitForSelector('canvas[data-face="rolling"]'));await both(p=>p.waitForSelector('canvas[data-face]:not([data-face="rolling"])'));
let face=await both(p=>p.locator('.v-dice canvas').getAttribute('data-face'));console.log('QA DICE',face);assert.equal(...face)}
if(game==='chess'){
for(let [x,y] of [['e2','e4'],['e7','e5']]){
step=x;let square=(p,z)=>p.locator('.chess-square[data-square="'+z+'"]');
let turn=await a.locator('.table-status35').innerText();let p=turn.includes('Sua vez')?a:d;
await square(p,x).tap();await square(p,y).tap();await both(q=>q.locator('.last-play').filter({hasText:y}).waitFor());console.log('QA MOVE',y)}}
if(game==='memory'){
step='cartas';let p=(await a.locator(sel).first().isEnabled())?a:d;
for(let idx of [0,1]){await p.locator(sel).nth(idx).tap();await both(q=>q.locator('.memory-card.revealed').nth(idx).waitFor());console.log('QA CARDS',idx+1)}}
}finally{await both(async p=>{let leave=btn(p,/^Sair( da sala)?$/);if(await leave.count())await leave.first().tap({timeout:2500}).then(()=>p.waitForURL('**/lobby',{timeout:4000})).catch(()=>{});await p.close()})}
})}
}finally{await b.close()}
})()
