const {chromium}=require('/tmp/check/node_modules/playwright-core');
const games=['checkers-brazilian','chess','tic-tac-toe','connect-four','domino','uno','battleship','memory','hangman','word-search','quiz','stop','puzzle','backgammon'];
const focus=['.checkers-board','.chess-grid','.ttt-grid25','.arc-four98','.domino-felt','.uno-table','.naval-grid','.memory-grid','.hangman-keyboard','.arc-word-grid98','.arc-quiz98','.arc-letter98','.arc-puzzle98','.arc-gammon98'];
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME,headless:true,args:['--no-sandbox']});
async function play(p,i){
const wait=n=>p.waitForTimeout(n),click=async(sel,j=0)=>p.locator(sel).nth(j).tap({timeout:4500});
await wait(680);
if(i===0||i===1){await click(i?'.chess-square[data-square="e2"]':'.square.source');await wait(740);await click(i?'.chess-square.target':'.square.destination')}
if(i===2)await click('.ttt-cell25',4);
if(i===3)await click('.arc-four-controls98 button',3);
if(i===4){await click('.domino-hand button:enabled,.domino-actions button:enabled');await wait(650);if(await p.locator('.domino-actions button:enabled').count())await click('.domino-actions button:enabled')}
if(i===5)await click(await p.locator(".uno-hand button.playable").count()?".uno-hand button.playable":".uno-pile35:enabled");
if(i===6){await click('.naval-cell',11);await wait(600);await click('.naval-cell',42)}
if(i===7){await click('.memory-card',8);await wait(750);await click('.memory-card',14)}
if(i===8)await click('.hangman-keyboard button',0);
if(i===9){
 const pair=await p.evaluate(()=>{let a=[...document.querySelectorAll('.arc-cell98')].map(x=>x.innerText),n=Math.sqrt(a.length);
 for(let w of document.querySelectorAll('.arc-words98 span'))for(let i=0;i<a.length;i++)for(let d of [1,n,n+1,n-1,-1,-n,-n-1,1-n])if([...w.innerText].every((x,j)=>a[i+j*d]===x))return [i,i+(w.innerText.length-1)*d];return [0,1]});
 await click('.arc-cell98',pair[0]);await wait(750);await click('.arc-cell98',pair[1])}
if(i===10){await wait(750);await click('.arc-quiz98 button',1)}
if(i===11){let letter=await p.locator('.arc-letter98').innerText();await p.locator('.arcade98 form input').first().pressSequentially(letter,{delay:100});await wait(700);await click('.arcade98 form input',1)}
if(i===12){const pos=await p.locator('.arc-tray98 button').first().evaluate(e=>Math.round(parseFloat(e.style.backgroundPositionX)*.03)+4*Math.round(parseFloat(e.style.backgroundPositionY)*.03));await click('.arc-tray98 button');await wait(760);await click('.arc-puzzle98 button',pos)}
if(i===13){await click('.arc-dice98 button');await wait(900);await click('.arc-moves98 button')}
console.log('PLAY',i)
}
games.push('ludo');focus.push('.p-flat-board');
const url='https://boardhub-wr54.onrender.com',vp={width:390,height:844},ctx=await b.newContext({viewport:vp,isMobile:true,hasTouch:true,deviceScaleFactor:2,locale:'pt-BR'}),p=await ctx.newPage();
p.setDefaultTimeout(12500);
let game='inicio',step='';
p.on('pageerror',e=>console.log('AUDIT JS',game,e.name));
p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(url))console.log('AUDIT HTTP',game,r.status(),r.request().resourceType())});
try{
let resp=await p.goto(url,{waitUntil:'domcontentloaded',timeout:90000});
console.log("AUDIT HOME",resp.status());
await p.getByRole('button',{name:/Jogar como convidado/i}).tap();
await p.waitForURL('**/lobby');
await p.waitForTimeout(1200);
console.log('AUDIT LOBBY',await p.evaluate(()=>[document.querySelectorAll('h2').length,innerWidth,document.body.scrollWidth,document.querySelectorAll('img').length,Array.from(document.images).filter(x=>x.complete&&!x.naturalWidth).length]));
for(let i of [14,7,0,6,1,5,9,2,12,8,10,3,13,4,11]){
game=games[i];step="abrir";
try{
await p.setViewportSize(vp);
await p.goto(url+'/room/'+game,{waitUntil:'domcontentloaded',timeout:30000});
await p.locator('#player-name').fill('Treino');
step="treino";
await p.getByRole('button',{name:/^Jogar com robôs$/i}).tap();
await p.locator(focus[i]).first().waitFor();
await p.waitForTimeout(550);
step="medir";
for(let [width,height] of [[320,640],[360,740],[412,915],[390,844]]){
await p.setViewportSize({width,height});await p.waitForTimeout(220);
let v=await p.evaluate(([s,end])=>{
let a=document.querySelector(s).getBoundingClientRect(),z=document.querySelector(end).getBoundingClientRect(),w=document.documentElement.clientWidth;
return [w,document.documentElement.scrollWidth,Math.round(a.x),Math.round(a.right),Math.round(z.bottom+scrollY),document.querySelectorAll('.memory-card').length,document.querySelectorAll('.p-power').length,document.querySelectorAll('.p-flat-token').length]},[focus[i],({4:'.domino-hand',5:'.uno-hand',11:'.arcade98 form button',12:'.arc-tray98',14:'.v-dice'})[i]||focus[i]]);
console.log("AUDIT SIZE",game,width,JSON.stringify(v),v[0]!==width||v[1]>width+1||v[2]<-1||v[3]>width+1||v[4]>height+1?'REVIEW':'OK')
}
step="toque";
if(i===14){
await p.locator('.v-dice').tap({timeout:25000});
await p.waitForSelector('canvas[data-face="rolling"]',{timeout:4000});
await p.waitForSelector('canvas[data-face]:not([data-face="rolling"])');
console.log("AUDIT DADO",await p.locator('.v-dice canvas').getAttribute('data-face'),await p.locator('.die-numeric').textContent());
}else await play(p,i);
await p.waitForTimeout(380);
step="chat";
await p.getByRole('button',{name:/Chat$/i}).first().tap();
const input=p.locator('.room-chat97 input[aria-label="Mensagem para os jogadores"]');
await input.fill('Teste local');
await p.setViewportSize({width:390,height:450});await p.waitForTimeout(450);
let pos=await input.boundingBox();
console.log("AUDIT CHAT",game,Math.round(pos.y+pos.height),pos.y>=0&&pos.y+pos.height<=450&&pos.x>=0&&pos.x+pos.width<=391?'OK':'REVIEW');
await input.fill('');await p.setViewportSize(vp);await p.getByRole('button',{name:'Fechar chat'}).tap();await p.locator('.room-chat97').waitFor({state:'hidden'});
console.log('AUDIT DONE',game);
}catch(e){console.log('AUDIT FAIL',game,step,e.message.split('\n')[0].slice(0,90));process.exitCode=1;}
finally{const leave=p.getByRole('button',{name:/^Sair( da sala)?$/i});if(await leave.count())await leave.first().tap({timeout:3500}).then(()=>p.waitForURL('**/lobby',{timeout:4500})).catch(()=>console.log("AUDIT EXIT",game))}
if(step==="treino"||step==="abrir")break;
}
}finally{await b.close()}
})()
