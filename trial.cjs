const {chromium}=require('/tmp/check/node_modules/playwright-core');
const games=['checkers-brazilian','chess','tic-tac-toe','connect-four','domino','uno','battleship','memory','hangman','word-search','quiz','stop','puzzle','backgammon'];
const focus=['.checkers-board','.chess-grid','.ttt-grid25','.arc-four98','.domino-felt','.uno-table','.naval-grid','.memory-grid','.hangman-keyboard','.arc-word-grid98','.arc-quiz98','.arc-letter98','.arc-puzzle98','.arc-gammon98'];
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME,headless:true,args:['--no-sandbox']});
const fs=require('fs'),{execFileSync}=require('child_process');
async function play(p,i){
const wait=n=>p.waitForTimeout(n),click=async(sel,j=0)=>p.locator(sel).nth(j).click({timeout:1300});
await wait(680);
if(i===0||i===1){await click(i?'.chess-square[data-square="e2"]':'.square.source');await wait(740);await click(i?'.chess-square.target':'.square.destination')}
if(i===2)await click('.ttt-cell25',4);
if(i===3)await click('.arc-four-controls98 button',3);
if(i===4){await click('.domino-hand button:enabled,.domino-actions button:enabled');await wait(650);if(await p.locator('.domino-actions button:enabled').count())await click('.domino-actions button:enabled')}
if(i===5)await click(await p.locator('.uno-hand button.playable').count()?'.uno-hand button.playable':'.uno-pile35:enabled');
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
async function record(p,i){
let path='/tmp/mesa'+i;fs.mkdirSync(path,{recursive:true});
let start=Date.now(),action=play(p,i).catch(e=>console.log('ACTIONERR',i,e.message.slice(0,130))),j=0;
while(Date.now()-start<4400){
const frame=await p.screenshot({type:'jpeg',quality:93});
const k=Math.round((Date.now()-start)*.012);
do{fs.writeFileSync(path+'/'+j+'.jpg',frame);j++}while(j<=k);
await p.waitForTimeout(Math.max(0,start+j*1000/12-Date.now()))
}
await action;
console.log('FRAMES',i,j);
}
function encode(i){
let path='/tmp/mesa'+i;
execFileSync('/tmp/check/node_modules/@ffmpeg-installer/linux-x64/ffmpeg',['-loglevel','error','-framerate','12','-i',path+'/%d.jpg','-pix_fmt','yuv420p','-c:v','libx264','-threads','2','-preset','fast','-crf','17','-movflags','+faststart',path+'.mp4']);
let s=fs.readFileSync(path+'.mp4').toString('base64');
for(let j=0;j<s.length;j+=3000)console.log('FILM_'+i+' '+s.slice(j,j+3000))
}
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
for(const [width,height] of [[390,844],[360,740],[320,640],[412,915],[1366,768]]){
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
const last=await p.evaluate(sel=>Math.round(document.querySelector(sel)?.getBoundingClientRect().bottom||0),({4:'.domino-hand',5:'.uno-hand',9:'.arc-word-grid98',11:'.arcade98 form button',12:'.arc-tray98'})[i]||focus[i]);
console.log('FIT',i,width,last,height);
if(width!==1366&&last>height+1)console.log('OVER',i,width,last-height);
}
await p.setViewportSize({width:390,height:844});await p.waitForTimeout(300);
await record(p,i);
const chat=p.locator('button.global-chat');
await chat.click();await p.locator('button.global-chat[aria-expanded="true"]').waitFor();console.log('CHATOK',id);
}catch(e){process.exitCode=1;console.log('TESTERR',id,e.message.slice(0,120),(await p.locator('body').innerText()).slice(0,150))}
finally{await p.close()}
}
try{await Promise.all(games.map((_,i)=>i%4===Number(process.argv[2])?test(i):null))}finally{await b.close()}
for(let i=Number(process.argv[2]);i<14;i+=4)if(fs.existsSync("/tmp/mesa"+i))encode(i)
})()
