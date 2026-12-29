// Build a separate reproducible classpath, without modifying the v1 pins.
// Supply local repositories containing the commits below. No clone or fetch.
import {execFileSync} from 'node:child_process'
import {mkdirSync,cpSync,readFileSync,writeFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import assert from 'node:assert/strict'
const [kotoba,kbb,destination,deps]=process.argv.slice(2)
assert(kotoba && kbb && destination && deps,'usage: node script/stage-v2.mts KOTOBA_REPO KBB_ENGINE_REPO NEW_DIRECTORY DEPENDENCY_DIR')
const target=resolve(destination)
const root=resolve(import.meta.dirname,'..')
mkdirSync(target,{mode:0o700})
function exportFiles(repo:string,sha:string,paths:string[],cwd:string){
  const input=execFileSync('git',['--no-lazy-fetch','-C',resolve(repo),'archive',sha,...paths],{maxBuffer:64*1024*1024})
  execFileSync('tar',['-xf','-'],{input,cwd})
}
const libraries=['gov.nist.sha2','kotoba.arrangement','kotoba.bytes','kotoba.coll','kotoba.edn',
  'kotoba.error','kotoba.ingaCore','kotoba.io','kotoba.spec','kotoba.text']
exportFiles(kotoba,'0fa2c9b713765369e8eaa874921b565bdda6266e',libraries.map(x=>'lib/'+x+'/src'),target)
mkdirSync(join(target,'engine'))
exportFiles(kbb,'1675e6aab65d5a99e37840cc5012bc2eca6f4a07',['cli.js','lib','package.json'],join(target,'engine'))
for(const p of ['src','script','evidence'])cpSync(join(root,p),join(target,p),{recursive:true})
const dependencies={ws:'8.21.3','import-meta-resolve':'4.2.0'}
for(const [name,version] of Object.entries(dependencies)){
  const source=join(resolve(deps),name)
  assert.equal(JSON.parse(readFileSync(join(source,'package.json'),'utf8')).version,version)
  cpSync(source,join(target,'node_modules',name),{recursive:true,dereference:true})
}
writeFileSync(join(target,'package.json'),JSON.stringify({private:true,type:'module',dependencies}))
