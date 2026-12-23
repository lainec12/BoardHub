const {chromium}=require('/tmp/check/node_modules/playwright-core'),assert=require('node:assert/strict');
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME,headless:true,args:['--no-sandbox']});
try{
const p=await b.newPage({viewport:{width:390,height:844}});
p.on('pageerror',e=>console.log('UIERROR',e.message.slice(0,160)));
await p.goto('http://localhost:3082/room/ludo',{waitUntil:'domcontentloaded'});
p.setDefaultTimeout(9000);
try{
await p.locator('#player-name').fill('Teste');
await p.getByRole('button',{name:/Jogar com robôs/i}).click();
await p.waitForSelector('.slim .p-flat-token');
await p.waitForTimeout(500);
for(const [width,height] of [[390,844],[1366,768],[360,740]]){
 await p.setViewportSize({width,height});await p.waitForTimeout(220);
 const info=await p.evaluate(()=>{
 const rect=s=>{const {x,y,width,height}=document.querySelector(s).getBoundingClientRect();return [x,y,width,height].map(Math.round)};
 return {board:rect('.p-flat-board'),die:rect('.v-dice'),footer:rect('.p-bottom-row'),count:document.querySelectorAll('.p-flat-token').length,powers:document.querySelectorAll('.p-power').length,bonus:document.querySelectorAll('.p-flat-bonus').length,art:getComputedStyle(document.querySelector('.p-flat-board'),'::before').backgroundImage.includes('url(')}
 });
 console.log('LAYOUT',width,JSON.stringify(info));
 const shot=await p.screenshot({type:'jpeg',quality:52});
 if(width!==1366){const s=shot.toString('base64');for(let i=0;i<s.length;i+=3000)console.log('SHOT'+width+'_'+i+' '+s.slice(i,i+3000))}
 assert(info.art&&info.count>=8&&info.powers===3&&Math.abs(info.board[2]-info.board[3])<2);
 assert(Math.abs(info.board[0]+info.board[2]/2-width/2)<24);
}
await p.locator('.v-dice').click({timeout:30000});await p.waitForSelector('canvas[data-face="rolling"]');await p.waitForSelector('canvas[data-face]:not([data-face="rolling"])');
console.log('DADO',await p.locator('.v-dice canvas').getAttribute('data-face'),await p.locator('.p-flow-message').innerText());
}catch(e){console.log('VISIBLE', (await p.locator('body').innerText()).slice(0,360));throw e}
}finally{await b.close()}
})()
