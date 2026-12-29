// Two original Yataverse entries from 5233d49. Re-verify their group
// signatures before deriving raw CIDv1 references for the Inga experiment.
import {createHash,createPublicKey,verify} from 'node:crypto'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

export function entryIds({publicKey,plans}:any){
  assert.equal(publicKey,'c234d3e09cda2c071d8c1ee8d6ffa8570775bd9556162de1a098dd54711808ce')
  assert.equal(plans.length,2)
  const key=createPublicKey({format:'der',type:'spki',key:Buffer.from('302a300506032b6570032100'+publicKey,'hex')})
  return plans.map(({message,signature}:any,i:number)=>{
    assert.equal(message.domain,'executive/v1')
    assert.equal(message.chain,31337)
    assert.equal(message.action,i?'R':'A')
    assert.equal(message.slot,i+1)
    assert.equal(message.session,plans[0].message.session)
    if(i)assert.equal(message.parent,plans[0].message.after)
    assert.match(signature,/^[a-f0-9]{128}$/)
    assert(verify(null,Buffer.from(JSON.stringify(message)),key,Buffer.from(signature,'hex')))
    return createHash('sha256').update(JSON.stringify([publicKey,message,signature])).digest('hex')
  })
}
const entries=JSON.parse(readFileSync(new URL('./entries-v2.json',import.meta.url),'utf8'))
export const ids=entryIds(entries)
assert.deepEqual(ids,[
  '4711b2f08c2c17e32580224e8355e9d00c618c2df44902102e47f15e23d095e8',
  'cc707983bf92d91974a9fcdbccaac2bd6f82f79d828097a30adc6750fa303049'
])
const altered=structuredClone(entries)
altered.plans[1].message.epoch++
assert.throws(()=>entryIds(altered))
