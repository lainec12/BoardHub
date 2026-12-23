const {chromium}=require('/tmp/check/node_modules/playwright-core');
const games=['checkers-brazilian','chess','tic-tac-toe','connect-four','domino','uno','battleship','memory','hangman','word-search','quiz','stop','puzzle','backgammon'];
const focus=['.checkers-board','.chess-grid','.ttt-grid25','.arc-four98','.domino-felt','.uno-table','.naval-grid','.memory-grid','.hangman-keyboard','.arc-word-grid98','.arc-quiz98','.arc-letter98','.arc-puzzle98','.arc-gammon98'];
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME,headless:true,args:['--no-sandbox']});
const logImage=async(p,id)=>{const data=(await p.screenshot({type:'jpeg',quality:78})).toString('base64');for(let i=0;i<data.length;i+=3100)console.log('PIC_'+id+' '+data.slice(i,i+3100))};
async function test(i){
const id=games[i],p=await b.newPage({viewport:{width:390,height:844}});
p.on('pageerror',e=>console.log('PAGEERR',id,e.message.slice(0,130)));
p.setDefaultTimeout(9000);
try{
await p.goto('http://localhost:3082/room/'+id,{waitUntil:'domcontentloaded'});
await p.locator('#player-name').fill('Visitante');
await p.getByRole('button',{name:/Jogar com robôs/i}).click();
await p.locator('.game-table35').waitFor();
await p.waitForTimeout(620);
if(i===2)await p.locator('.ttt-cell25').nth(4).click({timeout:2000}).catch(()=>{});
if(i===3)await p.locator('.arc-four-controls98 button').nth(3).click({timeout:2000}).catch(()=>{});
if(i===7)await p.locator('.memory-card').first().click({timeout:2000}).catch(()=>{});
if(i===0)await p.locator('.square.source').first().click({timeout:2000}).catch(()=>{});
if(i===1)await p.locator('.chess-square[data-square="e2"]').click({timeout:1300}).catch(()=>{});
await p.waitForTimeout(590);
for(const [width,height] of [[390,844],[360,740],[1366,768]]){
await p.setViewportSize({width,height});await p.waitForTimeout(200);
let m=await p.evaluate(sel=>{
let b=document.querySelector(sel),r=b?.getBoundingClientRect(),f=document.querySelector('.table-board35');
return [b?[r.x,r.y,r.width,r.height,r.bottom].map(Math.round):null,document.body.scrollWidth,f.scrollWidth-f.clientWidth,document.querySelector('.table-heading35 h2')?.innerText,document.querySelectorAll('img').length]},focus[i]);
console.log('GEOM',i,width,JSON.stringify(m));
if(width===390||width===1366&&i<2)await logImage(p,i+'_'+width)
}
if(i===0||i===1){
 const end=p.locator(i?'.chess-square.target':'.square.destination').first();
 if(await end.count()){await end.click();await p.waitForTimeout(320);console.log('MOV',id,await p.locator('.last-play').innerText({timeout:2000}));}
}
}catch(e){console.log('TESTERR',id,e.message.slice(0,120),(await p.locator('body').innerText()).slice(0,150))}
finally{await p.close()}
}
try{for(let i=Number(process.argv[2]);i<games.length;i+=4)await test(i)}finally{await b.close()}
})()
