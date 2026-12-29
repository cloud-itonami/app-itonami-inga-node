import {ids} from './entries-v2.mts'
// Isolated lab only. The sole network target is loopback. Each witness
// runs the Kotoba kbb engine with a fresh identity and its own disk state.
import assert from 'node:assert/strict'
import {fork} from 'node:child_process'
import {randomUUID} from 'node:crypto'
import {once} from 'node:events'
import {mkdtempSync, readdirSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {resolve,join} from 'node:path'
import {createServer,createConnection} from 'node:net'
import {setTimeout as delay} from 'node:timers/promises'

const root=resolve(import.meta.dirname,'..')
const dir=mkdtempSync(join(tmpdir(),'inga-lab-'))
const host='127.0.0.1'
const chain='inga-lab-v2-'+randomUUID()
const roster=['w1','w2','w3','w4']
const cp=[join(root,'src'),...readdirSync(join(root,'lib')).sort().map(name=>join(root,'lib',name,'src'))].join(':')
const children=[],ports:number[]=[],proxies=[],links=new Set()
const keys={},peers=roster.map(()=>({}))
const trace=[]
let split=false,blocked=0
const listen=async server=>{
  server.listen(0,host)
  await once(server,'listening')
  return server.address().port
}
async function launch(i:number){
  const child=fork(join(root,'engine/cli.js'),['--classpath',cp,join(root,'script/witness_v2.cljk')],{
    cwd:dir,env:{WITNESS:roster[i],DATA:join(dir,roster[i]),HOME:dir},
    execArgv:['--max-old-space-size=104'],silent:true
  })
  children[i]=child
  child.stdout.resume()
  child.stderr.on('data',b=>process.stderr.write(b))
  const [key]=await once(child,'message',{signal:AbortSignal.timeout(25000)})
  assert.match(key,/^[a-f0-9]{64}$/)
  if(keys[roster[i]])assert.equal(key,keys[roster[i]])
  keys[roster[i]]=key
}
function start(i:number){
  children[i].send({keys,chain,port:ports[i],peers:peers[i]})
}
async function get(i:number,path:string,body?:unknown){
  const res=await fetch('http://'+host+':'+ports[i]+path,{
    signal:AbortSignal.timeout(2500),
    ...(body?{method:'POST',body:JSON.stringify(body)}:{})
  })
  assert.equal(res.status,200)
  return res.json()
}
async function observe(){
  return Promise.all(roster.map(async(w,i)=>{
    const h=await get(i,'/health')
    assert(h.ok && h.witness===w && h['chain-id']===chain)
    assert.equal(h.equivocations,0)
    return [h['committed-height'],h.records,h['peers-in'],h['peers-out']]
  }))
}
async function waitFor(label:string,ok:Function){
  let last
  for(let n=0;n<95;n++){
    for(const p of children)assert.equal(p.exitCode,null,'witness exited')
    try{last=await observe()}catch(e){
      if(e instanceof assert.AssertionError)throw e
      await delay(200);continue
    }
    if(ok(last)){trace.push({label,last});return last}
    await delay(200)
  }
  throw Error(label+': '+JSON.stringify(last))
}
const ref='lab/revision'
// SHA-256 entry digests from Yataverse 5233d49 evidence-dkg4.json.
// Encode each digest as a raw CIDv1 using unpadded lowercase base32.
function cid(digest:string){
  const bytes=Buffer.from('01551220'+digest,'hex')
  const bits=[...bytes].map(b=>b.toString(2).padStart(8,'0')).join('')
  return 'b'+bits.match(/.{1,5}/g)!.map(x=>'abcdefghijklmnopqrstuvwxyz234567'[parseInt(x.padEnd(5,'0'),2)]).join('')
}
const a={v:'inga.head/v1',ref,seq:0,cid:cid(ids[0]),prev:null,height:null}
const r={...a,seq:1,cid:cid(ids[1]),prev:a.cid}
async function check(record:typeof a){
  const rows=await Promise.all(children.map(async(p,i)=>{
    const h=await get(i,'/committed?ref='+encodeURIComponent(ref))
    assert.deepEqual(h.head,record)
    assert.equal(typeof h.proof,'string')
    const reply=once(p,'message',{signal:AbortSignal.timeout(4000)})
    p.send({text:h.proof,record})
    const [cert]=await reply
    assert(cert.votes>=3 && cert.height>0)
    return {cert,proof:h.proof}
  }))
  assert.equal(new Set(rows.map(x=>x.cert.hash)).size,1)
  return rows
}
async function stop(p){
  if(p.exitCode===null && p.signalCode===null){
    const closed=once(p,'exit')
    p.kill('SIGKILL')
    await closed
  }
}
try{
  const holders=roster.map(()=>createServer())
  proxies.push(...holders)
  for(const server of holders)ports.push(await listen(server))
  for(const [i,from] of roster.entries())for(const [j,to] of roster.entries()){
    if(from===to)continue
    const cross=(i<2)!==(j<2)
    const proxy=createServer(socket=>{
      if(cross && split){blocked++;socket.destroy();return}
      const upstream=createConnection(ports[j],host)
      const close=()=>{socket.destroy();upstream.destroy();links.delete(close)}
      if(cross)links.add(close)
      socket.on('error',close).on('close',close)
      upstream.on('error',close).on('close',close)
      socket.pipe(upstream).pipe(socket)
    })
    proxies.push(proxy)
    peers[i][to]='ws://'+host+':'+await listen(proxy)
  }
  await Promise.all(roster.map((_,i)=>launch(i)))
  holders.forEach(h=>h.close())
  roster.forEach((_,i)=>start(i))
  await waitFor('ready',rows=>rows.every(row=>row[0]>0))
  assert((await get(0,'/submit',{record:a})).submitted)
  await waitFor('published',rows=>rows.every(row=>row[1]===1))
  const publication=await check(a)
  split=true
  const cut=links.size
  assert(cut>0)
  for(const close of links)close()
  await delay(800)
  const before=await observe()
  assert((await get(0,'/submit',{record:r})).submitted)
  await delay(5000)
  const during=await observe()
  assert.deepEqual(during.map(x=>x.slice(0,2)),before.map(x=>x.slice(0,2)))
  assert(during.every(row=>row[1]===1))
  assert(blocked>0)
  trace.push({label:'partition',cut,blocked,before,during})
  split=false
  const healed=await waitFor('rejoined',rows=>rows.every(row=>row[1]===2))
  const withdrawal=await check(r)
  await stop(children[0])
  await launch(0)
  start(0)
  await waitFor('restart',rows=>rows.every((row,i)=>row[1]===2 && row[0]>healed[i][0]))
  const restored=await check(r)
  assert.equal(restored[0].cert.hash,withdrawal[0].cert.hash)
  console.log(JSON.stringify({chain,keys,a,r,trace,publication,withdrawal,restored:restored[0].cert}))
}finally{
  split=true
  for(const server of proxies)if(server.listening)server.close()
  await Promise.all(children.map(stop))
  rmSync(dir,{recursive:true,force:true})
}
