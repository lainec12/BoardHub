const {chromium}=require('/tmp/check/node_modules/playwright-core');
const games=['checkers-brazilian','chess','tic-tac-toe','connect-four','domino','uno','battleship','memory','hangman','word-search','quiz','stop','puzzle','backgammon'];
const focus=['.checkers-board','.chess-grid','.ttt-grid25','.arc-four98','.domino-felt','.uno-table','.naval-grid','.memory-grid','.hangman-keyboard','.arc-word-grid98','.arc-quiz98','.arc-letter98','.arc-puzzle98','.arc-gammon98'];
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME,headless:true,args:['--no-sandbox']});
const logImage=async(p,id)=>{const data=(await p.screenshot({type:'jpeg',quality:78})).toString('base64');for(let i=0;i<data.length;i+=3100)console.log('PIC_'+id+' '+data.slice(i,i+3100))};
async function test(i){
const id=games[i],p=await b.newPage({viewport:{width:390,height:844}});
p.on('pageerror',e=>{process.exitCode=1;console.log('PAGEERR',id,e.message.slice(0,130))});
p.setDefaultTimeout(9000);
try{
await p.goto('http://localhost:3082/room/'+id,{waitUntil:'domcontentloaded'});
await p.locator('#player-name').fill('Visitante');
await p.getByRole('button',{name:/Jogar com robôs/i}).click();
await p.locator('.game-table35').waitFor();
await p.waitForTimeout(8400);
if(i===2)await p.locator('.ttt-cell25').nth(4).click({timeout:2000});
if(i===3)await p.locator('.arc-four-controls98 button').nth(3).click({timeout:2000});
if(i===7)await p.locator('.memory-card').first().click({timeout:2000});
if(i===0)await p.locator('.square.source').first().click({timeout:2000});
if(i===1)await p.locator('.chess-square[data-square="e2"]').click({timeout:1300});
await p.waitForTimeout(590);
for(const [width,height] of [[390,844],[360,740],[1366,768]]){
await p.setViewportSize({width,height});await p.waitForTimeout(200);
let m=await p.evaluate(sel=>{
let b=document.querySelector(sel),r=b?.getBoundingClientRect(),f=document.querySelector('.table-board35');
return [b?[r.x,r.y,r.width,r.height,r.bottom].map(Math.round):null,document.body.scrollWidth,f.scrollWidth-f.clientWidth,document.querySelector('.table-heading35 h2')?.innerText,document.querySelectorAll('img').length]},focus[i]);
console.log('GEOM',i,width,JSON.stringify(m));
const check=await p.evaluate(()=>{
const chat=document.querySelector('button.global-chat'),r=chat.getBoundingClientRect(),board=document.querySelector('.table-board35').getBoundingClientRect();
const c=document.querySelectorAll('.memory-card'),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
return [r.bottom<=board.top,chat.contains(hit),c.length,c.length?Math.round(c[c.length-1].getBoundingClientRect().bottom):0]});
console.log('CHECK',i,width,JSON.stringify(check));
if(!m[0]||m[1]>width+1||m[2]>1||!check[0]||!check[1]||i===7&&check[2]!==50)process.exitCode=1;
if(width===390||width===1366&&i<2)await logImage(p,i+'_'+width)
}
await p.setViewportSize({width:390,height:844});
const chat=p.locator('button.global-chat');
await chat.click();await p.locator('button.global-chat[aria-expanded="true"]').waitFor();console.log('CHATOK',id);
if(i===0||i===1){
await chat.evaluate(el=>el.click());await p.locator('button.global-chat[aria-expanded="false"]').waitFor();
 const end=p.locator(i?'.chess-square.target':'.square.destination').first();
 if(!await end.count())throw Error('Sem destino');{await p.setViewportSize({width:390,height:844});await end.click();await p.waitForTimeout(320);console.log('MOV',id,await p.locator('.last-play').innerText({timeout:2000}));await logImage(p,i+'_391');await p.waitForTimeout(1900);await logImage(p,i+'_392');}
}
}catch(e){process.exitCode=1;console.log('TESTERR',id,e.message.slice(0,120),(await p.locator('body').innerText()).slice(0,150))}
finally{await p.close()}
}
try{await Promise.all(games.map((_,i)=>i%4===Number(process.argv[2])?test(i):null))}finally{await b.close()}
})()
