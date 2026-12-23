'use strict'
// Exercise the exact public package from a project outside this checkout.
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const {execFileSync,spawnSync} = require('node:child_process')
const assert = require('node:assert/strict')
const cwd = fs.mkdtempSync(path.join(os.tmpdir(),'lokalens-consumer-'))
const npm = (args,dir=cwd) => execFileSync(process.execPath,[process.env.npm_execpath,...args],{cwd:dir,encoding:'utf8'})
try {
  const [tar] = JSON.parse(npm(['pack','--json','--ignore-scripts','--pack-destination',cwd],process.cwd()))
  const names = tar.files.map(f=>f.path)
  for (const name of ['core.js','cli.js','index.html','LICENSE','index.d.ts','examples/en.json','examples/id.json'])
    assert.ok(names.includes(name),name)
  assert.ok(!names.some(name=>name.startsWith('.') || name.includes('node_modules')))
  fs.writeFileSync(path.join(cwd,'package.json'),'{"private":true}')
  npm(['install','--offline','--ignore-scripts','--no-audit','--no-fund','./'+tar.filename])
  const pkg = path.join(cwd,'node_modules','lokalens-json')
  const {audit} = require(pkg)
  assert.equal(audit('{"a":"{n}"}','{"a":"X"}','id').issues[0].code,'lost-token')
  const cmd = path.join(cwd,'node_modules','.bin','lokalens')
  for(const [file,status] of [['id',0],['broken',1]]) {
    const result = spawnSync(cmd,['examples/en.json','examples/'+file+'.json','--locale','id','--json'],{cwd:pkg,encoding:'utf8',shell:process.platform==='win32'})
    assert.equal(result.status,status,result.stderr)
    assert.equal(JSON.parse(result.stdout).errors,status?3:0)
  }
  console.log(tar.filename,'passed API and installed CLI checks')
} finally {fs.rmSync(cwd,{recursive:true,force:true})}
