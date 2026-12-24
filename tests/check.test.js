const test = require('node:test')
const assert = require('node:assert/strict')
const {spawnSync} = require('node:child_process')
const {audit} = require('../core')
const check = (a,b,...args) => audit(JSON.stringify(a),JSON.stringify(b),...args)
const en = {cart_one:'{{count}} item',cart_other:'{{count}} items'}
const id = {cart_other:'{{count}} barang'}
test('Indonesian does not require one',()=>assert.equal(check(en,id).errors,0))
test('literal keys',()=>assert.equal(check(en,id,'id',false).errors,1))
test('Arabic requires six categories',()=>assert.equal(check(en,id,'ar').errors,5))
test('optional explicit zero',()=>assert.equal(check(en,{...id,cart_zero:'{{count}} kosong'}).warnings,0))
test('isolated suffix remains literal',()=>assert.equal(check({a_one:'a'},{}).errors,1))
test('missing branch reports leaves',()=>assert.equal(check({a:{b:'x',c:'y'}},{}).errors,2))
test('path escaping',()=>assert.equal(check({'a/b~':'x'},{}).issues[0].path,'/a~1b~0'))
test('empty target',()=>assert.equal(check({a:'x'},{a:'  '}).issues[0].code,'empty'))
test('extras warn',()=>assert.equal(check({},{a:'x'}).warnings,1))
test('wrong object type',()=>assert.equal(check({a:{}},{a:null}).errors,1))
test('wrong string type',()=>assert.equal(check({a:'x'},{a:[]}).errors,1))
test('reordered variables',()=>assert.equal(check({a:'{a} {{ b }}'},{a:'{{b}} {a}'}).errors,0))
test('format and whitespace',()=>assert.equal(check({a:'{{price, number}}'},{a:'{{ price }}'}).errors,0))
test('different escape mode',()=>assert.equal(check({a:'{{user}}'},{a:'{{- user}}'}).errors,2))
test('template tokens',()=>assert.equal(check({a:'$'+'{name}'},{a:'{name}'}).errors,2))
test('BOM',()=>assert.equal(audit('\uFEFF{}','{}').errors,0))
test('prototype keys',()=>assert.equal(audit('{"__proto__":"x","constructor":"y"}','{}').errors,2))
test('duplicate escaped key',()=>assert.throws(()=>audit('{"a":1,"\\u0061":2}','{}'),/duplicate/))
test('nested scopes',()=>assert.equal(check({a:{k:'x'},b:{k:'y'}},{}).errors,2))
test('malformed JSON',()=>assert.throws(()=>audit('{}','{'),/Target/))
test('invalid root',()=>assert.throws(()=>check([],{}),/root/))
test('unsupported value',()=>assert.throws(()=>check({x:42},{}),/string/))
test('depth limit',()=>assert.throws(()=>audit('{"a":'.repeat(65)+'1'+'}'.repeat(65),'{}'),/64/))
test('invalid locale',()=>assert.throws(()=>check({}, {},'xx_YY')))
const cli = (...args) => spawnSync(process.execPath,['cli.js',...args],{encoding:'utf8'})
test('CLI reports success',()=>assert.equal(cli('examples/en.json','examples/id.json','--locale','id').status,0))
test('CLI error and JSON',()=>{
  const r=cli('examples/en.json','examples/broken.json','--locale','id','--json')
  assert.equal(r.status,1)
  assert.equal(JSON.parse(r.stdout).errors,3)
})
test('CLI input failure',()=>assert.equal(cli().status,2))
test('source validation runs before pruning',()=>assert.throws(()=>check({...en,cart_one:1},id),/string/))
test('optional unused suffix checked when present',()=>assert.equal(check(en,{...id,cart_one:'barang'}).errors,1))
test('strict treats warnings as failures',()=>{
  const args=['examples/id.json','examples/en.json','--locale','id','--literal']
  assert.equal(cli(...args).status,0)
  assert.equal(cli(...args,'--strict').status,1)
})
test('malformed placeholder with long whitespace completes',()=>{
  assert.equal(check({a:'{{'+' '.repeat(50000)+'!'},{a:'text'}).errors,0)
})
test('CLI rejects directories',()=>assert.equal(cli('examples','examples/id.json','--locale','id').status,2))
test('CLI rejects malformed UTF-8 instead of replacing bytes',()=>{
  const fs=require('node:fs')
  const dir=fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'lokalens-'))
  try {
    const name=dir+'/bad.json'
    fs.writeFileSync(name,Buffer.from('7b2261223a22ff227d','hex'))
    assert.equal(cli(name,name,'--locale','id').status,2)
  } finally {fs.rmSync(dir,{recursive:true,force:true})}
})
test('offline bundle embeds the current checker',()=>{
  const r=spawnSync(process.execPath,['bundle.js'],{encoding:'utf8'})
  assert.equal(r.status,0)
  assert.ok(r.stdout.includes(require('node:fs').readFileSync('core.js','utf8')))
  assert.doesNotMatch(r.stdout,/<script src=/)
})
test('optional formatter respects unescaped tokens',()=>{
  assert.equal(check({a:'{{-price, number}}'},{a:'{{ - price }}'}).errors,0)
})
test('printf placeholders must survive translation',()=>{
  assert.equal(check({a:'Hello %s, you have %d items'},{a:'Halo, kamu punya barang'}).errors,2)
  assert.equal(check({a:'Hello %s'},{a:'Halo %s'}).errors,0)
})
test('printf positional and named forms are distinct',()=>{
  assert.equal(check({a:'%1$s has %2$d points'},{a:'%2$d poin untuk %1$s'}).errors,0)
  assert.equal(check({a:'%(name)s has %(count)d points'},{a:'%(name)s punya poin'}).errors,1)
  assert.equal(check({a:'100% sure'},{a:'100% yakin'}).errors,0)
})
test('lost HTML markup is reported',()=>{
  const r=check({a:'Click <b>here</b> to <a href="/x">continue</a>'},{a:'Klik di sini untuk lanjut'})
  assert.deepEqual(r.issues.map(i=>i.code),['lost-tag','lost-tag'])
  assert.equal(check({a:'Click <b>here</b>'},{a:'Klik <b>di sini</b>'}).errors,0)
})
test('unexpected HTML markup is reported',()=>{
  assert.equal(check({a:'Plain text'},{a:'Teks <script>alert(1)</script>'}).issues[0].code,'new-tag')
})
test('non-string locale gets a clear error',()=>{
  assert.throws(()=>audit('{}','{}',123),/Unsupported locale/)
})
test('CLI --version prints the package version',()=>{
  const r=cli('--version')
  assert.equal(r.status,0)
  assert.equal(r.stdout.trim(),require('../package.json').version)
})
