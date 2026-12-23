import {PrismaClient} from '@prisma/client'
import {buyCosmetic} from './account/cosmetics/shop.js'
import {CATALOG} from './client3d/src/metagame/catalog.js'
import {availableNow} from './shared/seasons.js'
import assert from 'node:assert/strict'
assert.equal(new URL(process.env.DATABASE_URL).hostname,'127.0.0.1')
const db=new PrismaClient()
try{
const item=CATALOG.find(i=>i.category==='dice'&&i.price>0&&availableNow(i))
const user=coins=>db.user.create({data:{name:'Treino',googleId:'local-'+crypto.randomUUID(),coins}})
const a=await user(item.price+10),b=await user(0)
const buy=u=>db.$transaction(tx=>buyCosmetic(tx,u.id,item.id))
const check=async(u,n)=>{
const x=await db.user.findUnique({where:{id:u.id},include:{inventory:true,ledger:true}})
assert.equal(x.coins,u.coins-n*item.price);assert.equal(x.inventory.length,n);assert.equal(x.ledger.length,n)
if(n){assert.equal(x.inventory[0].itemId,item.id);assert.equal(x.ledger[0].amount,-item.price)}
}
const concurrent=await Promise.allSettled([buy(a),buy(a)])
assert.equal(concurrent.filter(x=>x.status==='fulfilled').length,1)
await check(a,1);console.log('QA PASS simultaneous purchase one charge and item')
await assert.rejects(buy(a),/já adquirido/);await check(a,1);console.log('QA PASS duplicate')
await assert.rejects(buy(b),/insuficientes/);await check(b,0);console.log('QA PASS insufficient balance')
}finally{await db.$disconnect()}
